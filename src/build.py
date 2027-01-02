"""Build the website: content/ and docs/results.json go in, site/index.html comes out.

Run: python3 src/build.py
"""

import json
from pathlib import Path
from typing import Any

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

# The order matters: the scripts share one scope, and each uses what came before it.
SCRIPTS = (
    "basics",
    "topics",
    "sound",
    "papers",
    "demos",
    "logo-mirror",
    "space",
    "unfold",
    "sim",
    "model",
    "engineering",
)
TANKER_SCRIPTS = ("tanker-scenes", "tanker-apart")
ANIMATION_SCRIPTS = ("kit", "getting-there", "staying-cold", "seeing-clearly", "staying-alive", "player")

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


def join_animations() -> str:
    """The lesson animations, in a block of their own so their short names stay out of the other scripts."""
    return "\n".join(["{", *(read(SRC / "js" / "animations" / f"{name}.js") for name in ANIMATION_SCRIPTS), "}"])


def join_scripts(data: dict[str, Any]) -> str:
    """The data the scripts use, then the scripts. The two tanker files share a block of their own."""
    constants = [
        f"const {name} = {json.dumps(value, ensure_ascii=False, separators=(',', ':'))};"
        for name, value in data.items()
    ]
    shared = [read(SRC / "js" / f"{name}.js") for name in SCRIPTS]
    tanker = [read(SRC / "js" / f"{name}.js") for name in TANKER_SCRIPTS]
    return "\n".join([*constants, *shared, "{", *tanker, "}", read(SRC / "js" / "start.js")])


def build() -> str:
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
        "js": lambda name: read(SRC / "js" / f"{name}.js"),
        "papers_behind": lambda topic: behind.render(total=library["total"], **papers.behind(library, topic)),
        "panels": lay_out_panels(topics),
        "tanker": tanker,
        "glossary": library["glossary"],
        "results": results,
    }
    return env.get_template("page.html").render(
        description=DESCRIPTION,
        css="\n".join(read(SRC / "css" / f"{name}.css") for name in STYLES),
        scripts=join_scripts(
            {
                "TOPICS": [[t["id"], t["title"], t["summary"]] for t in topics],
                "GLOSSARY": library["glossary"],
                "MODEL_BYTES": (SITE / "webb.json").stat().st_size,
                "RESULTS": chart_data(results),
                "TOUR": [list(step.values()) for step in tanker["tour"]],
                "PARTS": [list(part.values()) for part in tanker["parts"]],
                "HAS_VOICE": (SITE / "voice" / "0.mp3").exists(),
            }
        ),
        animations=join_animations(),
        engravings={path.stem: read(path) for path in sorted((SRC / "art").glob("*.svg"))},
        hexagon=HEXAGON,
        home=home,
        chapters=[
            chapter | {"lessons": [lessons[name] for name in chapter["lessons"]]} for chapter in home["chapters"]
        ],
        plan_pages=plan_pages,
        papers=library,
        sliders=load_sliders(results),
    )


if __name__ == "__main__":
    (SITE / "index.html").write_text(build() + "\n", encoding="utf-8")
