"""python3 -m webbmodel           run everything, write docs/results.json and the two generated documents
python3 -m webbmodel --check   run everything and fail if the answers differ from the saved ones"""

from __future__ import annotations

import json
import logging
import math
import sys
from pathlib import Path

import numpy as np
from scipy.integrate import solve_ivp

from . import fuel, heat, montecarlo, orbit, pointing, real_orbit, risks, trade
from .params import KINDS, P, sample, v

ROOT = Path(__file__).resolve().parent.parent
log = logging.getLogger("webbmodel")


def clean(x, digits=6):
    """Plain numbers with 6 figures, so the saved file is short and the same on every computer."""
    if isinstance(x, dict):
        return {k: clean(y, digits) for k, y in x.items()}
    if isinstance(x, (list, tuple, np.ndarray)):
        return [clean(y, digits) for y in x]
    if isinstance(x, (float, np.floating)):
        return float(f"{x:.{digits}g}")
    return x.item() if isinstance(x, np.generic) else x


def curves() -> dict:
    """kg against years, with the middle 80% of runs."""
    x, years = sample(montecarlo.KEYS, 20_000, 7), list(range(21))
    out: dict = {"years": years, "refill": []}
    for case in montecarlo.CASES:
        out[case] = []
        for y in years:
            base, total = montecarlo.masses(x, case, y)
            out[case].append(np.percentile(total, [10, 50, 90]))
            if case == "simple":
                out["refill"].append(np.percentile(base, [10, 50, 90]))
    return out


def everything() -> dict:
    log.info("orbit")
    halo, pair = orbit.webb_like(), v("webb_mass") + v("tanker_mass")

    def hold(mass, days, cone):
        return orbit.hold(real_orbit.plan(days), mass, 4000, unloads=days / 42, every_days=days, cone=cone)

    alone, often = hold(v("webb_mass"), 42, real_orbit.WEBB_CONE), hold(v("webb_mass"), 21, real_orbit.WEBB_CONE)
    both, free = hold(pair, 42, real_orbit.TANKER_CONE), hold(v("webb_mass"), 42, None)
    sky, nodes, sizes = real_orbit.reference()
    way = orbit.way_in(halo)
    days = np.array([7, 14, 21, 42, 63, 90, 120, 150, 180.0])
    l2 = np.array([(orbit.l2() - 1 + orbit.MU) * orbit.LU, 0, 0])
    path, half = [], 0.91 * real_orbit.push_at_1au(v("webb_mass"))
    for t, s in nodes[:9]:
        every = t + np.arange(0, 42, 2) * real_orbit.DAY
        w = solve_ivp(
            real_orbit.rates, (t, every[-1]), s, method="DOP853", args=(sky, half), rtol=1e-9, atol=1e-6, t_eval=every
        ).y.T
        path += [real_orbit.turning(q, x, sky) @ q[:3] - l2 for q, x in zip(w, every, strict=True)]
    nasa = [real_orbit.turning(q[1:], 0.0, real_orbit.Sky(q[0], 1)) @ q[1:4] - l2 for q in real_orbit.track()]
    row = orbit.JPL_ROWS[0]
    bench = orbit.halo(row["z"], (row["x"], row["vy"]))
    log.info("uncertainty")
    hz = np.geomspace(0.1, 100, 121)
    central = {k: np.array([v(k)]) for k in montecarlo.KEYS}
    return {
        "headline": {
            c: montecarlo.bands(montecarlo.run(case=c)) | {"central": float(montecarlo.penalty(central, c)[0])}
            for c in montecarlo.CASES
        },
        "curves": curves(),
        "convergence": montecarlo.convergence(),
        "sensitivity": {c: montecarlo.sensitivity(c) for c in ("simple", "full")},
        "gains": {"webb": real_orbit.gains(), "tanker": real_orbit.gains(real_orbit.TANKER_CONE)},
        "fuel": {
            "refill15": float(fuel.refill(15)),
            "steer15": float(fuel.steer(15)),
            "yearly_refill15": fuel.yearly(15, False)[0],
            "yearly_steer15": fuel.yearly(15, True)[0],
            "break_even_kg": float(fuel.break_even_mass()),
            "budget20": fuel.budget(20),
        },
        "orbit": {
            "days": halo.days,
            "size_km": halo.size_km(),
            "e_fold_days": halo.e_fold_days,
            "growth_21d": math.exp(21 / halo.e_fold_days),
            "lap_growth": halo.unstable,
            "l2_km": (orbit.l2() - 1 + orbit.MU) * orbit.LU,
            "path_km": np.round(path, -2),
            "nasa_km": np.round(nasa, -2),
            "largest_kept_cms": max(sizes[1:]),
            "measured": real_orbit.measured(),
            "miss_km": real_orbit.compare(),
            "miss_no_moon_km": real_orbit.compare(moon=False),
            "hold_webb": montecarlo.bands(alone["per_year"]),
            "hold_21": montecarlo.bands(often["per_year"]),
            "hold_free": montecarlo.bands(free["per_year"]),
            "hold_pair": montecarlo.bands(both["per_year"]),
            "drift_km": montecarlo.bands(alone["drift_km"]),
            "spread_days": days,
            "spread_km": orbit.spread(halo, days),
            "way_in_height_km": float(way["height_km"].min()),
            "way_in_days": float(way["days"][np.argmin(way["height_km"])]),
            "meet": [
                {"behind_days": b, "trip_days": t} | orbit.meet(halo, b, t)
                for b, t in ((0.1, 7), (1, 7), (1, 30), (5, 30), (10, 60))
            ],
            "tidal_1km": orbit.tidal(halo, 1000.0),
            "bench": {
                "period_jpl": row["period"],
                "period_ours": bench.period,
                "stability_jpl": row["stability"],
                "stability_ours": bench.stability,
                "x_off_m": round(abs(bench.start[0] - row["x"]) * orbit.LU * 1000, 2),
            },
        },
        "pointing": {
            "together": dict(pointing.together()),
            "twist45": pointing.twist(45),
            "twist_mean": pointing.twist(v("tilt")),
            "unload_mean": pointing.unloading(pointing.twist(v("tilt"))["worst"]),
            "fill_days45": float(pointing.days_to_fill(pointing.twist(45)["worst"])),
            "dock": pointing.docking(),
            "dock_bad": pointing.docking(5, 0.15),
            "joint_3hz": pointing.joint_stiffness(3.0),
            "allowed_1hz_n": float(pointing.allowed_force(1.0)),
            "hz": hz,
            "allowed_n": pointing.allowed_force(hz),
            "strehl": {str(m): pointing.strehl(m) for m in (1.0, 3.0, 6.6, 10.0, 20.0)},
        },
        "heat": {
            "webb": heat.webb_power(),
            "panel_m2": float(heat.panel_area()),
            "panel_range_m2": [
                float(heat.panel_area(300, 15, 45, 0.32, 1, 0.9)),
                float(heat.panel_area(700, 15, 45, 0.28, 3, 0.7)),
            ],
            "battery": heat.battery(),
            "heater_w": heat.tank_heater(),
            "heater_range_w": [heat.tank_heater(mli=0.01), heat.tank_heater(mli=0.05)],
            "shield": heat.warmth_on_shield(),
            "film_nm_per_g": heat.film(1, 10),
            "works_15y": float(heat.survives(15)),
        },
        "options": trade.options(),
        "risks": risks.table(),
        "kinds": KINDS,
        "params": [
            {
                "key": k,
                "name": p.name,
                "value": p.value,
                "unit": p.unit,
                "low": p.low,
                "high": p.high,
                "kind": p.kind,
                "source": p.source,
                "why": p.why,
            }
            for k, p in P.items()
        ],
    }


def differences(a, b, where="", tol=0.02) -> list[str]:
    """Places where two result trees disagree by more than 2%. Tiny rounding changes between computers are fine."""
    if isinstance(a, dict) and isinstance(b, dict):
        if a.keys() != b.keys():
            return [f"{where}: different entries"]
        return [d for k in a for d in differences(a[k], b[k], f"{where}/{k}", tol)]
    if isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            return [f"{where}: different lengths"]
        return [d for i, (x, y) in enumerate(zip(a, b, strict=True)) for d in differences(x, y, f"{where}/{i}", tol)]
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return [] if math.isclose(a, b, rel_tol=tol, abs_tol=1e-9) else [f"{where}: {a} and {b}"]
    return [] if a == b else [f"{where}: {a!r} and {b!r}"]


def _num(x) -> str:
    return f"{x:,.10g}"


def parameters_md(r: dict) -> str:

    def cell(t):
        return str(t).replace("|", "\\|")

    def spread(p):
        return "exact or not varied" if p["low"] == p["high"] else f"{_num(p['low'])} to {_num(p['high'])}"

    out = [
        "# Every engineering input",
        "",
        "Written by `python3 -m webbmodel` from `webbmodel/params.py`. Do not edit by hand.",
        "",
        "| Kind | What it means | How many |",
        "|---|---|---|",
    ]
    for k, text in KINDS.items():
        out.append(f"| {k} | {text} | {sum(p['kind'] == k for p in r['params'])} |")
    for k in KINDS:
        rows = [p for p in r["params"] if p["kind"] == k]
        if rows:
            out += [
                "",
                f"## {k.capitalize()}",
                "",
                "| Input | Value | Range used | Source | Why |",
                "|---|---|---|---|---|",
            ]
            out += [
                f"| {cell(p['name'])} | {_num(p['value'])} {p['unit']} | {spread(p)} "
                f"| {cell(p['source'])} | {cell(p['why'])} |"
                for p in rows
            ]
    return "\n".join(out) + "\n"


def risks_md(r: dict) -> str:
    out = [
        "# Risk register",
        "",
        "Written by `python3 -m webbmodel` from `webbmodel/risks.py`. Do not edit by hand.",
        "",
        "Scores are severity times likelihood, each from 1 to 5. They are our own judgement, not statistics.",
        "",
        "Severity: " + ", ".join(f"{k} = {t.lower()}" for k, t in risks.SEVERITY.items()) + ".",
        "",
        "Likelihood: " + ", ".join(f"{k} = {t.lower()}" for k, t in risks.LIKELIHOOD.items()) + ".",
        "",
    ]
    for x in r["risks"]:
        out += (
            [
                f"## {x['id']} {x['area']}: {x['score']} ({x['severity']} x {x['likelihood']})",
                "",
                f"- **What:** {x['what']}",
                f"- **Then:** {x['result']}",
                f"- **Plan:** {x['plan']}",
                f"- **Evidence:** {x['evidence']}",
                f"- **Still unknown:** {x['unknown']}",
            ]
            + (
                [f"- **Tested in:** `webbmodel/{x['model'].split('.')[0]}.py`, `{x['model'].split('.', 1)[1]}`"]
                if x["model"]
                else []
            )
            + [""]
        )
    return "\n".join(out)


def main(argv: list[str]) -> int:
    logging.basicConfig(level=logging.INFO, format="%(name)s: %(message)s")
    raw = everything()
    result = json.loads(json.dumps(clean(raw) | {"params": raw["params"]}))
    saved = ROOT / "docs" / "results.json"
    docs = {"PARAMETERS.md": parameters_md(result), "RISKS.md": risks_md(result)}
    if "--check" in argv:
        wrong = differences(json.loads(saved.read_text()), result)
        wrong += [f"docs/{f} is out of date" for f, text in docs.items() if (ROOT / "docs" / f).read_text() != text]
        for w in wrong:
            log.error(w)
        log.info("matches the saved results" if not wrong else "%d differences", *([len(wrong)] if wrong else []))
        return 1 if wrong else 0
    saved.write_text(json.dumps(result, separators=(",", ":")) + "\n")
    for f, text in docs.items():
        (ROOT / "docs" / f).write_text(text)
    for c, b in result["headline"].items():
        log.info("steering needs %.0f%% more (%.0f to %.0f), case %s", b["mid"], b["low"], b["high"], c)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
