"""How much a visitor may have to download. A limit is 10 to 20% above today's size: raise one only on purpose."""

import gzip
import re
from pathlib import Path

import pytest

SITE = Path(__file__).resolve().parent.parent / "site"
PAGE = (SITE / "index.html").read_text()


def packed(*names: str) -> float:
    """Size in kB as it travels: text is gzipped, pictures and fonts are not (Vercel's brotli is a little smaller)."""
    plain = {".webp", ".woff2", ".mp4", ".mp3"}
    files = [(SITE / name).read_bytes() for name in names]
    return (
        sum(len(b) if Path(n).suffix in plain else len(gzip.compress(b, 9)) for n, b in zip(names, files, strict=True))
        / 1000
    )


LIMITS = {
    "first page": (["index.html"], 42),
    "lessons": (["parts/lessons.js"], 65),
    "refuelling": (["parts/refuelling.js"], 55),
    "engineering": (["parts/engineering.js"], 23),
    "papers": (["parts/papers.js"], 34),
    "opening pictures": ([f"intro/{p.name}" for p in (SITE / "intro").iterdir()], 100),
    "3D library, tanker": (["lib/three.min.js", *(str(p.relative_to(SITE)) for p in SITE.glob("lib/js/**/*.js"))], 185),
    "3D model, tanker": (["webb.json"], 1200),
    "unfolding scene": (["unfold.html", *(str(p.relative_to(SITE)) for p in SITE.glob("lib/three160/**/*.js"))], 230),
    "3D model, unfolding": (["webb-model.js"], 1500),
}


@pytest.mark.parametrize("name", LIMITS)
def test_stays_light(name):
    files, limit = LIMITS[name]
    assert packed(*files) < limit


def test_first_page_asks_for_nothing_heavy():
    """3D libraries, models, other pages and the film come later, when they are needed."""
    asked = re.findall(r'<(?:script|link|img|iframe|video)[^>]*?\b(?:src|href)="([^"#]+)"', PAGE)
    heavy = [f for f in asked if re.search(r"\blib/.*\.js|parts/|webb|unfold|voice", f)]
    assert not heavy
    assert 'preload="none"' in PAGE  # the film
