"""Propellant: the rocket equation, the two liquids, losses, and masses that change as fuel burns."""

from __future__ import annotations

import numpy as np

from .params import not_negative, positive, v


def burn(mass, dv, isp):
    """kg of propellant to change the speed of a craft of `mass` kg (before the burn) by `dv` m/s.
    Tsiolkovsky: dv = isp g0 ln(m0 / m1)."""
    positive(mass=mass, isp=isp)
    not_negative(dv=dv)
    return mass * -np.expm1(-np.asarray(dv, float) / (np.asarray(isp, float) * v("g0")))


def speed_change(mass, propellant, isp):
    """The same equation the other way round: m/s gained from burning `propellant` kg."""
    positive(mass=mass, isp=isp)
    not_negative(propellant=propellant)
    if np.any(np.asarray(propellant) >= mass):
        raise ValueError("propellant must weigh less than the whole craft")
    return -np.asarray(isp, float) * v("g0") * np.log1p(-np.asarray(propellant, float) / mass)


def refill(years, upkeep=None, webb=None, isp=None, unload=None):
    """kg that Webb uses if it steers itself with delivered propellant."""
    upkeep, webb, isp, unload = _d(upkeep, "upkeep"), _d(webb, "webb_mass"), _d(isp, "isp_webb"), _d(unload, "unload")
    return burn(webb, upkeep * years, isp) + unload * years


def steer(years, tanker=None, upkeep=None, webb=None, isp=None, unload=None, extra=0.0):
    """kg used if the tanker stays on and pushes Webb and itself. `extra` is added wheel unloading, kg a year."""
    upkeep, webb, isp, unload = _d(upkeep, "upkeep"), _d(webb, "webb_mass"), _d(isp, "isp_tanker"), _d(unload, "unload")
    tanker = _d(tanker, "tanker_mass")
    not_negative(tanker=tanker, extra=extra)
    return burn(webb + tanker, upkeep * years, isp) + (unload + extra) * years


def _d(x, key):
    return v(key) if x is None else x


def break_even_mass(webb=None, isp_webb=None, isp_tanker=None):
    """Heaviest craft that could stay attached and still burn no more than a refill would.
    For small speed changes both sides are mass x dv / (isp g0), so only the isp ratio matters."""
    webb, a, b = _d(webb, "webb_mass"), _d(isp_webb, "isp_webb"), _d(isp_tanker, "isp_tanker")
    return webb * (b / a - 1)


def yearly(
    years: int, attached: bool, upkeep=None, tanker_dry=1585.0, tanker_liquid=None, webb_dry=5860.0, webb_liquid=190.0
):
    """Burn the propellant one year at a time, with every mass updated. Checks the one-line formulas above.

    webb_dry is 6,161 - 301 kg. webb_liquid is what makes up the 6,050 kg used elsewhere.
    Returns total kg burnt and the mass pushed at the end of each year.
    """
    if years < 1 or int(years) != years:
        raise ValueError("years must be a whole number of at least 1")
    upkeep = _d(upkeep, "upkeep")
    used, track = 0.0, []
    plan = steer(years, upkeep=upkeep) if attached else refill(years, upkeep)
    liquid = plan * (1 + v("reserve") / 100) + (26.0 if attached else 0.0) if tanker_liquid is None else tanker_liquid
    fixed = webb_dry + webb_liquid + (tanker_dry if attached else 0.0)
    isp = v("isp_tanker") if attached else v("isp_webb")
    for _ in range(int(years)):
        b = float(burn(fixed + liquid, upkeep, isp)) + v("unload")
        if b > liquid:
            raise ValueError("the tanks run dry before the last year")
        liquid -= b
        used += b
        track.append(fixed + liquid)
    return used, track


def split(main_kg, mono_kg, mix=None):
    """How much of each liquid: (hydrazine, oxidiser). Large thrusters use both, small ones only hydrazine."""
    mix = _d(mix, "mix")
    positive(mix=mix)
    not_negative(main_kg=main_kg, mono_kg=mono_kg)
    hydrazine = main_kg / (1 + mix)
    return hydrazine + mono_kg, main_kg - hydrazine


def budget(years, mix=None, reserve=None, residual=None, loss=None, **kw) -> dict[str, dict[str, float]]:
    """What must be loaded on the ground, liquid by liquid, so that Webb can really use refill(years)."""
    reserve = _d(reserve, "reserve") / 100
    residual = _d(residual, "residual") / 100
    loss = _d(loss, "transfer_loss") / 100
    not_negative(reserve=reserve, residual=residual, loss=loss)
    if residual + loss >= 1:
        raise ValueError("losses must be less than everything")
    unload = kw.get("unload", v("unload")) * years
    main = float(refill(years, **kw)) - unload
    out = {}
    for name, use in zip(("hydrazine", "oxidiser"), split(main, unload, mix), strict=True):
        delivered = use * (1 + reserve)
        through_hose = delivered / (1 - loss)
        loaded = through_hose / (1 - residual)
        out[name] = {
            "used": use,
            "reserve": delivered - use,
            "lost in hoses": through_hose - delivered,
            "stuck in tanks": loaded - through_hose,
            "loaded": loaded,
        }
    out["total"] = {k: out["hydrazine"][k] + out["oxidiser"][k] for k in out["hydrazine"]}
    return out
