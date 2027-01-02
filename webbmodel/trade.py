"""Five ways to look after Webb, side by side. No total score: a single number would hide the choices."""

from __future__ import annotations

import numpy as np

from . import fuel, heat, pointing, real_orbit
from .params import v

YEARS = 15
OWN_DV = 154.0  # m/s the craft needs for its own trip, middle of tanker.py's 126 to 183
REFILL_LAUNCH = (1525, 1816, 2107)  # kg, tanker.py, line "at launch", new design


def _attached(mass, isp, sunlit=None):
    """Propellant, balance and turning for anything that stays clamped to Webb."""
    tw = pointing.twist(v("tilt"), mass, sunlit=sunlit)
    extra = pointing.unloading(tw["worst"])
    relief = [float(real_orbit.upkeep_ratio(mass, 1 + extra[k] / v("unload"))) for k in ("mixed", "steady")]
    both = pointing.together(mass)

    def burn(r):
        return float(fuel.burn(v("webb_mass") + mass, v("upkeep") * r * YEARS, isp))

    unload = [float((v("unload") + extra[k]) * YEARS) for k in ("mixed", "steady")]
    return {
        "propellant": {
            "simple": burn(1.0) + v("unload") * YEARS,
            "likely": burn(relief[0]) + unload[0],
            "worst": burn(relief[1]) + unload[1],
        },
        "shift_m": both["shift"],
        "slew_factor": float(both["slew_factor"].max()),
        "fill_days_worst": float(pointing.days_to_fill(pointing.twist(45, mass, sunlit=sunlit)["worst"])),
    }


def options() -> list[dict]:
    w = v("webb_mass")
    refill = float(fuel.refill(YEARS))
    tanker, pod = _attached(v("tanker_mass"), v("isp_tanker")), _attached(v("pod_mass"), v("pod_isp"), v("pod_sunlit"))
    light = fuel.break_even_mass()
    xenon = pod["propellant"]["worst"] * (1 + v("reserve") / 100)
    pod_launch = (v("pod_mass") + xenon) * np.exp(OWN_DV / (v("pod_isp") * v("g0")))
    burn_hours = v("upkeep") * 42 / 365.25 * (w + v("pod_mass")) / (v("pod_thrust") / 1000) / 3600
    left = 84.9 / v("upkeep")  # m/s left for upkeep in mid 2022, AAS 22-611, page 16
    still = {"shift_m": 0.0, "slew_factor": 1.0, "fill_days_worst": None}

    def flat(x):
        return {"simple": x, "likely": x, "worst": x}

    return [
        {
            "id": "none",
            "name": "Leave Webb alone",
            "stays_years": 0,
            "launch_kg": 0,
            "propellant": flat(refill),
            "source": "Webb's own tanks",
            "extra_years": 0.0,
            **still,
            "works_after": None,
            "new_steps": [],
            "good": "No risk and no cost. Webb already has propellant for more than 20 years",
            "bad": (
                "Ends when a part fails or the tanks run low. At the full allowance the 2022 load lasts about "
                f"{left:.0f} years"
            ),
        },
        {
            "id": "refill",
            "name": "Refill and leave",
            "stays_years": 0,
            "launch_kg": REFILL_LAUNCH[1],
            "propellant": flat(refill),
            "source": "Delivered",
            "extra_years": float(YEARS),
            **still,
            "works_after": float(heat.survives(1)),
            "new_steps": [
                "Dock with a craft not built for it, at L2",
                "Open valves closed by hand on Earth",
                "Pump hydrazine into it",
                "Pump oxidiser into it",
                "Let go cleanly",
            ],
            "good": (
                "Leaves Webb as it was: same balance, same turning speed. The tanker must work for months, not years"
            ),
            "bad": "Most first-ever steps. A leak is the worst outcome on this page",
        },
        {
            "id": "attached",
            "name": "Tanker stays and steers",
            "stays_years": YEARS,
            "launch_kg": REFILL_LAUNCH[1],
            "source": "Tanker",
            "extra_years": float(YEARS),
            **tanker,
            "works_after": float(heat.survives(YEARS)),
            "new_steps": [
                "Dock with a craft not built for it, at L2",
                "Steer Webb from outside for years",
                "Hold still enough for sharp pictures",
            ],
            "good": "Never opens a valve",
            "bad": "Webb turns more slowly, its wheels fill faster, and the tanker must last 15 years",
        },
        {
            "id": "pod",
            "name": "Small electric pod stays and steers",
            "stays_years": YEARS,
            "launch_kg": float(pod_launch),
            "source": "Pod, xenon",
            "extra_years": float(YEARS),
            **pod,
            "works_after": float(heat.survives(YEARS)),
            "new_steps": [
                "Dock with a craft not built for it, at L2",
                "Steer Webb from outside for years",
                "Hold still enough for sharp pictures",
                "Run an electric thruster beside a cold telescope",
            ],
            "burn_hours": float(burn_hours),
            "good": "Least propellant and the lightest launch",
            "bad": (
                f"Each six-week correction takes about {burn_hours:.0f} hours of weak thrust, and nobody has "
                "tested xenon exhaust near cold mirrors"
            ),
        },
        {
            "id": "light",
            "name": "Light chemical pod stays and steers",
            "stays_years": YEARS,
            "launch_kg": None,
            "source": "Pod",
            "extra_years": None,
            **_attached(light, v("isp_tanker"), v("pod_sunlit")),
            "works_after": float(heat.survives(YEARS)),
            "new_steps": ["Same as the tanker that stays"],
            "good": "Would match a refill kilogram for kilogram by the simple rule",
            "bad": f"Only if the whole craft weighs under {light:.0f} kg. We do not think that is possible",
        },
    ]
