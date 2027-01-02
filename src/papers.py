"""The research library: reads content/papers/ and joins each paper to its catalogue record."""

import html
import json
import re
import subprocess
import sys
import tomllib
from pathlib import Path
from typing import Any

Paper = dict[str, Any]


def tidy_title(title: str) -> str:
    """Some old records are all capitals."""
    title = html.unescape(title)
    if title.isupper() or sum(c.isupper() for c in title) > len(title) * 0.6:
        title = title.capitalize().replace("(miri)", "(MIRI)")
    return title.replace("304l", "304L").replace("MID INFRARED", "Mid infrared")


def tidy_name(name: str) -> str:
    return " ".join(word.title() if word.isupper() and len(word) > 2 else word for word in name.split())


def add_record(paper: Paper, arxiv: dict[str, Any], crossref: dict[str, Any]) -> Paper:
    """Fill in title, authors, year, venue and link, unless the paper gives its own."""
    if "key" not in paper:
        return paper
    key = paper["key"]
    if key in arxiv:
        record, url = arxiv[key], f"https://arxiv.org/abs/{key}"
    else:
        record, url = crossref[key], f"https://doi.org/{key}"
    return paper | {
        "title": tidy_title(record["t"]),
        "authors": [tidy_name(name) for name in record["a"]],
        "year": paper.get("year", record["y"]),
        "venue": html.unescape(record["v"]),
        "url": url,
    }


def run(code: str) -> str:
    """The guides show what their code prints, so run it rather than trust a copy."""
    done = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True, check=True)
    return done.stdout.rstrip()


def load(folder: Path) -> dict[str, Any]:
    def read_toml(name: str) -> dict[str, Any]:
        return tomllib.loads((folder / name).read_text(encoding="utf-8"))

    arxiv = json.loads((folder / "records-arxiv.json").read_text(encoding="utf-8"))
    crossref = json.loads((folder / "records-crossref.json").read_text(encoding="utf-8"))
    library = read_toml("library.toml")
    glossary = {t["term"]: t["meaning"] for t in read_toml("glossary.toml")["terms"]}
    all_papers = [add_record(p, arxiv, crossref) for p in library["papers"]]
    all_guides = [add_record(read_toml(f"guides/{name}.toml"), arxiv, crossref) for name in library["guide_order"]]
    for guide in all_guides:
        guide["result"] = run(guide["code"])

    chapters = []
    for chapter in library["chapters"]:
        guides = [g | {"chapter_title": chapter["title"]} for g in all_guides if g["chapter"] == chapter["id"]]
        newest_first = sorted((p for p in all_papers if p["chapter"] == chapter["id"]), key=lambda p: -p["year"])
        chapters.append(chapter | {"guides": guides, "papers": newest_first})
    return {
        "chapters": chapters,
        "guides": [g for c in chapters for g in c["guides"]],
        "papers": all_papers,
        "total": len(all_papers) + len(all_guides),
        "glossary": glossary,
    }


def behind(library: dict[str, Any], topic: str) -> dict[str, list[Paper]]:
    """A short list for one page: guides first, then papers we read, then papers mainly about this topic."""
    guides = [g for g in library["guides"] if topic in g["topics"]]
    others = [p for p in library["papers"] if topic in p["topics"]]
    others.sort(key=lambda p: (p["read"] != "summary", p["topics"][0] != topic, -p["year"]))
    return {"guides": guides[:3], "others": others[: max(2, 4 - len(guides))]}


def short_authors(names: list[str], most: int = 3) -> str:
    rest = len(names) - most
    return ", ".join(names[:most]) + (f" and {rest} others" if rest > 0 else "")


def sentence_case(text: str) -> str:
    """A capital first letter, leaving the rest alone so that names keep theirs."""
    return text.capitalize() if text[0].islower() else text


def link_key_terms(text: str) -> str:
    """Turn [[term]] into a button that shows the term's meaning."""
    return re.sub(r"\[\[([^\[\]]+)\]\]", lambda m: f'<button class="tm" data-t="{html.escape(m[1])}">{m[1]}</button>', text)
