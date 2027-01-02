"""Where each of the home page's 19 hexagon panels sits, as on Webb's mirror."""

import math
from typing import Any

# (column, row) in hexagon steps from the centre
PLACES = {
    (0, 0): "webb",
    (0, -1): "deploy",
    (1, -1): "shield",
    (1, 0): "cooling",
    (0, 1): "propulsion",
    (-1, 1): "mirror",
    (-1, 0): "orbit",
    (0, -2): "launch",
    (1, -2): "challenges",
    (2, -2): "materials",
    (2, -1): "heat",
    (-2, 2): "meteoroids",
    (-2, 1): "calibration",
    (-2, 0): "stability",
    (-1, -1): "future",
    (-1, 2): "q1",
    (0, 2): "q2",
    (1, 1): "q3",
    (2, 0): "need",
}
PLAN_PANELS = {"q1", "q2", "q3", "need"}
SPACING = 100
MINI_SPACING = 10


def centre(column: int, row: int, spacing: float) -> tuple[float, float]:
    return spacing * 1.5 * column, spacing * math.sqrt(3) * (row + column / 2)


def hexagon(x: float, y: float, radius: float) -> str:
    corners = (math.radians(60 * k) for k in range(6))
    return " ".join(f"{x + radius * math.cos(a):.1f},{y + radius * math.sin(a):.1f}" for a in corners)


HEXAGON = hexagon(0, 0, 95)


def lay_out_panels(topics: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """The panels in reading order. The mirror's left and right wings unfold, so each panel knows its side."""
    place_of = {name: place for place, name in PLACES.items()}
    panels = []
    for topic in topics:
        if topic["id"] not in place_of:
            continue
        column, row = place_of[topic["id"]]
        x, y = centre(column, row, SPACING)
        rings_out = max(abs(column), abs(row), abs(column + row))
        panels.append(
            {
                "id": topic["id"],
                "name": topic["panel"],
                "title": topic["title"],
                "x": f"{x:.0f}",
                "y": f"{y:.1f}",
                "ring": "in" if rings_out < 2 else "out",
                "side": {-2: "left", 2: "right"}.get(column, "middle"),
                "is_plan": topic["id"] in PLAN_PANELS,
                "mini": hexagon(*centre(column, row, MINI_SPACING), 9),
            }
        )
    return panels
