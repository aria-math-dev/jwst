"""Build the website: content/ and docs/results.json go in, site/index.html and site/parts/ come out.

Run: python3 src/build.py
"""

import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any, Literal

from jinja2 import Environment, FileSystemLoader, StrictUndefined

import papers
from content import read_toml
from panels import HEXAGON, lay_out_panels

SRC = Path(__file__).resolve().parent
ROOT = SRC.parent
CONTENT = ROOT / "content"
SITE = ROOT / "site"

DESCRIPTION = (
    "The James Webb Space Telescope explained for beginners in 15 lessons and 3D, "
    "plus a student concept for refuelling it with a robot tanker."
)

# The order matters: a later stylesheet wins over an earlier one.
STYLES = (
    "base",
    "home",
    "sunshield-stage",
    "unfolding-stage",
    "engineering",
    "tanker",
    "papers",
    "sources",
    "design",
    "photos",
    "animations",
)

# The order matters: each script uses what came before it. CORE comes with the first page.
CORE = ("basics", "sound", "progress", "pages", "photon", "start")
# The other pages come in four files in site/parts/, fetched when needed: each holds its pages and their scripts.
# Scripts named together share a block of their own, so their short names do not meet the others.
PARTS: dict[str, tuple[str | tuple[str, ...], ...]] = {
    "lessons": (
        "lessons/first-diagrams",
        "lessons/demos",
        "lessons/alignment",
        "lessons/sim",
        tuple(
            f"animations/{name}"
            for name in ("kit", "getting-there", "staying-cold", "seeing-clearly", "staying-alive", "player")
        ),
    ),
    "refuelling": ("refuelling/sums", "refuelling/space", ("refuelling/tanker-scenes", "refuelling/tanker-apart")),
    "engineering": ("engineering/model", "engineering/charts"),
    "papers": ("papers/papers",),
}
# The first two are asked for before anything else: the headline and the text of the first screen.
FONTS = ("instrument-serif-latin-400-normal", "instrument-sans-latin-400-normal")

# id, name, lowest, highest, step, unit. Each starts at the value in docs/results.json.
SLIDERS = (
    ("years", "Years of steering", 1, 20, 1, "years"),
    ("upkeep", "Upkeep allowed each year", 0.5, 3.5, 0.1, "m/s"),
    ("tanker_mass", "Weight of the craft that stays on", 100, 3000, 20, "kg"),
    ("isp_webb", "How well Webb’s thrusters use fuel", 272, 305, 0.5, "s"),
    ("isp_tanker", "How well the tanker’s thrusters use fuel", 272, 320, 0.5, "s"),
    ("srp_err", "Surprise in the push of sunlight", 0, 15, 0.5, "%"),
    ("tilt", "Average tilt away from the Sun", 0, 45, 1, "degrees"),
)
YEARS_AT_START = 15


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8").strip("\n")


def read_template(name: str) -> str:
    """A piece of a lesson that only some lessons have; empty if this one has none."""
    path = SRC / "templates" / f"{name}.html"
    return read(path) if path.exists() else ""


def number(value: float, decimals: int = 0) -> str:
    return f"{value:,.{decimals}f}"


def plain_number(value: float) -> str:
    return f"{value:,.10g}"


def round_to(value: float, step: int) -> float:
    return round(value / step) * step


def load_lessons() -> dict[str, dict[str, Any]]:
    """Every lesson by id, in teaching order, with its figures."""
    lessons = {}
    for order, path in enumerate(sorted((CONTENT / "lessons").glob("*.toml")), 1):
        lesson = read_toml(path)
        name = lesson["id"]
        lesson["number"] = order
        lesson["stage"] = read_template(f"stages/{name}")
        lesson["figure"] = read_template(f"figures/{name}")
        lesson["deeper_figure"] = read_template(f"figures/{name}-deeper")
        lessons[name] = lesson
    return lessons


def load_sliders(results: dict[str, Any]) -> list[dict[str, Any]]:
    start = {p["key"]: p["value"] for p in results["params"]} | {"years": YEARS_AT_START}
    keys = ("id", "name", "min", "max", "step", "unit")
    return [dict(zip(keys, slider, strict=True)) | {"value": start[slider[0]]} for slider in SLIDERS]


def chart_data(results: dict[str, Any]) -> dict[str, Any]:
    """Only what the charts and sliders on the engineering page need."""
    orbit, pointing = results["orbit"], results["pointing"]
    return {
        "x": {p["key"]: p["value"] for p in results["params"]},
        "g": results["gains"],
        "path": orbit["path_km"],
        "nasa": orbit["nasa_km"],
        "days": orbit["spread_days"],
        "km": orbit["spread_km"],
        "hz": pointing["hz"],
        "f": pointing["allowed_n"],
    }


def minify(code: str, kind: Literal["js", "css"]) -> str:
    """Shorter, same behaviour. Names at the top of a script stay, because the parts use the names in CORE."""
    command = [sys.executable, "-m", "esbuild_bin", "--minify", f"--loader={kind}", "--charset=utf8"]
    return subprocess.run(command, input=code, capture_output=True, text=True, check=True).stdout.strip()


def constants(data: dict[str, Any]) -> str:
    return "\n".join(
        f"const {name} = {json.dumps(value, ensure_ascii=False, separators=(',', ':'))};"
        for name, value in data.items()
    )


def join_scripts(names: tuple[str | tuple[str, ...], ...]) -> str:
    pieces = []
    for name in names:
        together = [name] if isinstance(name, str) else name
        code = "\n".join(read(SRC / "js" / f"{one}.js") for one in together)
        pieces.append(code if isinstance(name, str) else f"{{\n{code}\n}}")
    return "\n".join(pieces)


def join_part(name: str, html: str, data: dict[str, Any]) -> str:
    """One file with pages and their scripts. A plain script, so it also works from a folder with no server."""
    script = f"{constants(data)}\n{join_scripts(PARTS[name])}"
    return minify(f"openPart({json.dumps(html, ensure_ascii=False)}, () => {{\n{script}\n}});", "js")


def build() -> dict[str, str]:
    """Every file the build makes, by its path in site/."""
    lessons = load_lessons()
    home = read_toml(CONTENT / "home.toml")
    plan_pages = read_toml(CONTENT / "refuelling.toml")["pages"]
    tanker = read_toml(CONTENT / "tanker.toml")
    results = json.loads(read(ROOT / "docs" / "results.json"))
    library = papers.load(CONTENT / "papers")
    topics = [*lessons.values(), *plan_pages]

    # Text in content/ may hold links and bold, so nothing is escaped here. Paper details, which
    # come from outside catalogues, are escaped in their templates.
    env = Environment(  # noqa: S701
        loader=FileSystemLoader(SRC / "templates"),
        undefined=StrictUndefined,
        trim_blocks=True,
        lstrip_blocks=True,
    )
    env.filters |= {
        "authors": papers.short_authors,
        "key_terms": papers.link_key_terms,
        "sentence_case": papers.sentence_case,
    }
    behind = env.get_template("papers-behind.html")
    env.globals |= {
        "num": number,
        "plain": plain_number,
        "round_to": round_to,
        "js": lambda name: minify(read(SRC / "js" / f"{name}.js"), "js"),
        "papers_behind": lambda topic: behind.render(total=library["total"], **papers.behind(library, topic)),
        "panels": lay_out_panels(topics),
        "tanker": tanker,
        "glossary": library["glossary"],
        "results": results,
    }
    env.globals |= {
        "chapters": [
            chapter | {"lessons": [lessons[name] for name in chapter["lessons"]]} for chapter in home["chapters"]
        ],
        "plan_pages": plan_pages,
        "papers": library,
        "sliders": load_sliders(results),
    }
    data: dict[str, dict[str, Any]] = {
        "lessons": {},
        "refuelling": {
            "MODEL_BYTES": (SITE / "webb.json").stat().st_size,
            "TOUR": [list(step.values()) for step in tanker["tour"]],
            "PARTS": [list(part.values()) for part in tanker["parts"]],
            "HAS_VOICE": (SITE / "voice" / "0.mp3").exists(),
        },
        "engineering": {"RESULTS": chart_data(results)},
        "papers": {"GLOSSARY": library["glossary"]},
    }
    files: dict[str, str] = {}
    part_of: dict[str, str] = {}
    part_files: dict[str, str] = {}
    for name in PARTS:
        html = env.get_template(f"parts/{name}.html").render()
        part_of |= dict.fromkeys(re.findall(r'<section id="([\w-]+)" class="t', html), name)
        files[f"parts/{name}.js"] = join_part(name, html, data[name])
        mark = hashlib.sha256(files[f"parts/{name}.js"].encode()).hexdigest()[:10]
        part_files[name] = f"parts/{name}.js?v={mark}"  # a new address for new content, so the old can be kept forever
    core = {
        "TOPICS": [[t["id"], t["title"], t["summary"]] for t in topics],
        "PART_OF": part_of,
        "PART_FILES": part_files,
    }
    font_rules = read(SITE / "lib/fonts/fonts.css").replace("url(", "url(lib/fonts/")
    styles = "\n".join([font_rules, *(read(SRC / "css" / f"{name}.css") for name in STYLES)])
    files["index.html"] = env.get_template("page.html").render(
        description=DESCRIPTION,
        first_fonts=FONTS,
        css=minify(styles, "css"),
        scripts=minify("\n".join([constants(core), join_scripts(tuple(f"core/{name}" for name in CORE))]), "js"),
        engravings={path.stem: read(path) for path in sorted((SRC / "art").glob("*.svg"))},
        hexagon=HEXAGON,
        home=home,
    )
    return files


if __name__ == "__main__":
    for path, text in build().items():
        (SITE / path).parent.mkdir(exist_ok=True)
        (SITE / path).write_text(text + "\n", encoding="utf-8")
