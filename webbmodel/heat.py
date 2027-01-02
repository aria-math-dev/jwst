"""Power, warmth, exhaust and wear. Energy balances only: no thermal network, no ray tracing."""

from __future__ import annotations

import numpy as np

from .params import not_negative, positive, v


def sunlight() -> float:
    """W/m2 at L2."""
    return v("sun_flux") / 1.01009**2


def webb_power(shadow=None) -> dict[str, float]:
    """Power left over on Webb late in life, before and after the tanker's shadow."""
    shadow = v("shadow") if shadow is None else shadow
    not_negative(shadow=shadow)
    got = v("webb_array") * (1 - shadow / 100)
    return {
        "before": v("webb_array") - v("webb_load"),
        "after": got - v("webb_load"),
        "margin_pct": 100 * (got / v("webb_load") - 1),
    }


def panel_area(load=None, years=15.0, tilt_deg=45.0, eff=None, fade=None, pack=None):
    """m2 of solar panel for the tanker to still make `load` watts after `years`, at the worst tilt."""
    load, eff, fade, pack = (
        v(k) if x is None else x
        for x, k in ((load, "tanker_load"), (eff, "cell_eff"), (fade, "cell_fade"), (pack, "pack"))
    )
    positive(load=load, eff=eff, pack=pack)
    if not 0 <= tilt_deg < 90:
        raise ValueError("tilt must be from 0 up to 90 degrees")
    return load / (sunlight() * eff * pack * (1 - np.asarray(fade) / 100) ** years * np.cos(np.radians(tilt_deg)))


def battery(load=None, hours=13.0, depth=0.7, wh_per_kg=120.0) -> dict[str, float]:
    """Battery to ride out a pointing fault. L2 orbits are chosen to avoid eclipses, and 13 hours is what Webb has."""
    load = v("tanker_load") if load is None else load
    positive(load=load, hours=hours, depth=depth, wh_per_kg=wh_per_kg)
    wh = load * hours / depth
    return {"wh": wh, "kg": wh / wh_per_kg}


def balance_temperature(absorbed_w, area, emissivity):
    """Temperature in K at which heat radiated equals heat taken in."""
    positive(absorbed_w=absorbed_w, area=area, emissivity=emissivity)
    return (absorbed_w / (emissivity * v("sigma") * area)) ** 0.25


def tank_heater(tank_c=20.0, area=6.0, outside_k=100.0, mli=None):
    """Watts to keep wrapped tanks warm on the dark side. Hydrazine freezes at about 2 C."""
    mli = v("mli") if mli is None else mli
    positive(area=area, mli=mli)
    return mli * v("sigma") * area * ((tank_c + 273.15) ** 4 - outside_k**4)


def warmth_on_shield(view=0.4, load=None) -> dict[str, float]:
    """Heat the tanker adds to the Sun side of Webb's shield. `view` is the share of it aimed at the shield."""
    load = v("tanker_load") if load is None else load
    if not 0 <= view <= 1:
        raise ValueError("view must be from 0 to 1")
    sun = 218000.0  # W on the shield, Menzel et al. 2023
    return {"watts": load * view, "pct": 100 * load * view / sun, "layer1_k": 400 / 4 * load * view / sun}


def film(grams, distance, stick=1.0, spread=6.0, density=800.0):
    """Thickness in nm of a film left by thruster exhaust straight ahead, if a share `stick` freezes on.
    Exhaust is taken to thin out as cos^spread of the angle, a common rough shape for small thrusters."""
    positive(distance=distance, density=density)
    not_negative(grams=grams, stick=stick)
    return grams / 1000 * stick * (spread + 1) / (2 * np.pi * distance**2) / density * 1e9


def survives(years, already=0.0):
    """Chance that a spacecraft still works after `years`, given that it has worked for `already` years (Weibull)."""
    not_negative(years=years, already=already)
    k, s = v("rel_shape"), v("rel_scale")
    return np.exp((already / s) ** k - ((np.asarray(years, float) + already) / s) ** k)
