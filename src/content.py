"""Reads the text files in content/."""

from pathlib import Path
from typing import Any

import tomllib


def read_toml(path: Path) -> dict[str, Any]:
    """These files are edited by hand, so a slip should name the file as well as the line."""
    try:
        return tomllib.loads(path.read_text(encoding="utf-8"))
    except tomllib.TOMLDecodeError as error:
        raise SystemExit(f"{path}: {error}. Check the quotes there.") from None
