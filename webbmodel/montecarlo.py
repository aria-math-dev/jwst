"""Uncertainty and sensitivity of the main question: how much more propellant does steering need than refilling?"""

from __future__ import annotations

from collections.abc import Callable

import numpy as np

from . import fuel, pointing, real_orbit
from .params import P, sample

KEYS = [
    "tanker_mass",
    "isp_webb",
    "isp_tanker",
    "webb_mass",
    "upkeep",
    "unload",
    "arm",
    "tilt",
    "shield_absorb",
    "tanker_sunlit",
    "unload_arm",
    "isp_mono",
    "od_vel",
    "od_pos",
    "srp_err",
    "side_dv",
    "side_real",
    "mu_dv",
]
YEARS = 15.0
CASES = ("simple", "full", "worst")


def masses(x: dict[str, np.ndarray], case: str = "full", years: float = YEARS) -> tuple[np.ndarray, np.ndarray]:
    """kg for (refilling, steering). src/model.js repeats this sum for the sliders, and a test compares the two.

    simple: both need the same m/s a year, and wheels are unloaded as often as today. The site's first result.
    full:   the heavier pair is pushed about less, and its wheels fill faster with a mixed set of targets.
    worst:  like full, but every target twists the pair the same way, so the wheels fill as fast as they can.
    """
    if case not in CASES:
        raise ValueError(f"case must be one of {CASES}")
    base = fuel.refill(years, x["upkeep"], x["webb_mass"], x["isp_webb"], x["unload"])
    up, extra = x["upkeep"], 0.0
    if case != "simple":
        tw = pointing.twist(
            x["tilt"], x["tanker_mass"], x["arm"], x["shield_absorb"], x["tanker_sunlit"], None, x["webb_mass"]
        )
        extra = pointing.unloading(tw["worst"], x["unload_arm"], x["isp_mono"])["mixed" if case == "full" else "steady"]
        up = up * real_orbit.upkeep_ratio(
            x["tanker_mass"],
            1 + extra / x["unload"],
            {k: x[k] for k in ("od_vel", "od_pos", "srp_err", "side_dv", "side_real", "mu_dv")},
            x["webb_mass"],
        )
    return base, fuel.steer(
        years, x["tanker_mass"], up, x["webb_mass"], x["isp_tanker"], x["unload"], 0.0
    ) + extra * years


def penalty(x: dict[str, np.ndarray], case: str = "full") -> np.ndarray:
    """% more propellant to steer than to refill, over 15 years."""
    base, total = masses(x, case)
    return 100 * (total / base - 1)


def run(n: int = 200_000, seed: int = 7, case: str = "full") -> np.ndarray:
    return penalty(sample(KEYS, n, seed), case)


def bands(x: np.ndarray) -> dict[str, float]:
    lo, mid, hi = np.percentile(x, [10, 50, 90])
    return {"low": float(lo), "mid": float(mid), "high": float(hi)}


def convergence(case: str = "full", sizes=(200, 2_000, 20_000, 200_000), repeats: int = 12) -> list[dict[str, float]]:
    """How much the three answers still move when the whole run is repeated with other random numbers."""
    out = []
    for n in sizes:
        got = np.array([list(bands(run(n, 100 + r, case)).values()) for r in range(repeats)])
        out.append(
            {
                "n": n,
                **{f"{k}_sd": float(s) for k, s in zip(("low", "mid", "high"), got.std(axis=0, ddof=1), strict=True)},
            }
        )
    return out


def sobol(
    f: Callable[[np.ndarray], np.ndarray], d: int, n: int = 16_384, seed: int = 11
) -> tuple[np.ndarray, np.ndarray]:
    """First-order and total Sobol indices (Saltelli 2010 and Jansen 1999 estimators).
    f takes an n x d array of uniform numbers from 0 to 1."""
    if d < 1 or n < 2:
        raise ValueError("need at least one input and two samples")
    rng = np.random.default_rng(seed)
    a, b = rng.random((n, d)), rng.random((n, d))
    fa, fb = f(a), f(b)
    var = np.var(np.concatenate([fa, fb]))
    first, total = np.empty(d), np.empty(d)
    for i in range(d):
        ab = a.copy()
        ab[:, i] = b[:, i]
        fab = f(ab)
        first[i] = np.mean(fb * (fab - fa)) / var
        total[i] = np.mean((fa - fab) ** 2) / 2 / var
    return first, total


def sensitivity(case: str = "full", n: int = 16_384) -> list[dict]:
    """Which inputs matter. `swing` is the answer with one input at its low and high end, all others central."""

    def f(u):
        return penalty({k: P[k].quantile(u[:, i]) for i, k in enumerate(KEYS)}, case)

    first, total = sobol(f, len(KEYS), n)
    mid = {k: np.array([P[k].value]) for k in KEYS}
    rows = []
    for i, k in enumerate(KEYS):
        ends = [float(penalty(mid | {k: np.array([e])}, case)[0]) for e in (P[k].low, P[k].high)]
        rows.append(
            {
                "key": k,
                "name": P[k].name,
                "first": float(first[i]),
                "total": float(total[i]),
                "low": ends[0],
                "high": ends[1],
            }
        )
    return sorted(rows, key=lambda r: -r["total"])
