"""Balance, turning, wheel unloading, docking and shaking with a tanker attached.

Axes: z runs from the spacecraft body (sunward) to the telescope. The tanker docks at the sunward end.
Rigid bodies and single-spring joints only. This is not a finite-element model.
"""

from __future__ import annotations

from functools import lru_cache

import numpy as np

from .params import not_negative, positive, v

MAS = np.pi / 180 / 3600e3  # one milliarcsecond in radians


def pressure() -> float:
    """Push of sunlight at L2 on a black surface facing the Sun, N/m2."""
    return v("sun_flux") / 1.01009**2 / v("light")


def webb_inertia() -> np.ndarray:
    return np.array([[v("ixx"), 0, v("ixz")], [0, v("iyy"), 0], [v("ixz"), 0, v("izz")]])


def cylinder(mass, radius, length) -> np.ndarray:
    """Solid cylinder about its own centre, long axis z."""
    positive(mass=mass, radius=radius, length=length)
    side = mass * (3 * radius**2 + length**2) / 12
    return np.diag([side, side, mass * radius**2 / 2])


def together(tanker=None, arm=None) -> dict:
    """Shared balance point and moments of inertia of Webb plus tanker (parallel axis theorem)."""
    tanker = v("tanker_mass") if tanker is None else tanker
    arm = v("arm") if arm is None else arm
    positive(tanker=tanker, arm=arm)
    webb = v("webb_mass")
    reduced = webb * tanker / (webb + tanker)
    inertia = (
        webb_inertia()
        + cylinder(tanker, v("tanker_radius"), v("tanker_length"))
        + reduced * arm**2 * np.diag([1.0, 1.0, 0.0])
    )
    return {
        "shift": tanker * arm / (webb + tanker),
        "reduced": reduced,
        "inertia": inertia,
        "slew_factor": np.diag(inertia) / np.diag(webb_inertia()),
    }


def twist(tilt_deg, tanker=None, arm=None, absorb=None, sunlit=None, area=None, webb=None) -> dict:
    """Extra sunlight torque in N m from attaching the tanker, at a given tilt away from the Sun line.

    Shield part: the balance point moves straight towards the Sun, so the mirrored push (at a right angle to the
    shield) still passes through it. Only the absorbed share, which pushes along the sunbeam, twists.
    Tanker part: light on the tanker itself, ahead of the balance point. It twists the other way.
    """
    tanker, arm, absorb, sunlit, area, webb = (
        v(k) if x is None else x
        for x, k in (
            (tanker, "tanker_mass"),
            (arm, "arm"),
            (absorb, "shield_absorb"),
            (sunlit, "tanker_sunlit"),
            (area, "srp_area"),
            (webb, "webb_mass"),
        )
    )
    th = np.radians(tilt_deg)
    shift = tanker * arm / (webb + tanker)
    shield = pressure() * area * absorb * shift * np.cos(th) * np.sin(th)
    body = pressure() * sunlit * v("tanker_cr") * (arm - shift) * np.sin(th)
    return {"shield": shield, "tanker": body, "net": np.abs(shield - body), "worst": np.abs(shield) + np.abs(body)}


def unloading(torque, lever=None, isp=None, visit_days=1.0, limit=None) -> dict:
    """kg a year to clear the wheels of a steady `torque` in N m.

    steady: every target twists Webb the same way in space, so all of it builds up. An upper bound.
    mixed:  each visit points the twist in a new random direction, as a mixed observing plan does. The stored
            spin is then a random walk, and the wheels are emptied when it reaches `limit`.
    """
    lever, isp = v("unload_arm") if lever is None else lever, v("isp_mono") if isp is None else isp
    limit = v("wheel_store") if limit is None else limit
    positive(lever=lever, isp=isp, visit_days=visit_days, limit=limit)
    not_negative(torque=torque)
    step = np.asarray(torque, float) * visit_days * 86400
    per_nms = 1 / (lever * isp * v("g0"))
    steady = np.asarray(torque, float) * 365.25 * 86400 * per_nms
    mixed = np.minimum(365.25 / visit_days * step**2 / limit * per_nms, steady)
    return {"steady": steady, "mixed": mixed}


def days_to_fill(torque, limit=None):
    limit = v("wheel_store") if limit is None else limit
    positive(torque=torque)
    return limit / np.asarray(torque) / 86400


def docking(speed_cms=None, offset=None, stroke=0.05, tanker=None, arm=None) -> dict:
    """A soft, sticking contact: momentum is shared. `stroke` is how far the jaw springs give, in m."""
    speed = (v("dock_speed") if speed_cms is None else speed_cms) / 100
    offset = v("dock_offset") if offset is None else offset
    positive(speed=speed, stroke=stroke)
    not_negative(offset=offset)
    both = together(tanker, arm)
    m = both["reduced"]
    spin = m * speed * offset
    return {
        "webb_dv_cms": 100 * speed * m / v("webb_mass"),
        "energy_j": m * speed**2 / 2,
        "force_n": m * speed**2 / stroke,
        "spin_nms": spin,
        "rate_arcsec_s": spin / both["inertia"][1, 1] / MAS / 1000,
        "share_of_wheels": spin / v("wheel_store"),
    }


def joint_stiffness(hz, tanker=None, arm=None) -> float:
    """How stiff the grip must be, in N m/rad, for the pair's first bending mode to sit at `hz`."""
    positive(hz=hz)
    tanker, arm = v("tanker_mass") if tanker is None else tanker, v("arm") if arm is None else arm
    a = v("iyy") + v("webb_mass") * (arm / 2) ** 2
    b = cylinder(tanker, v("tanker_radius"), v("tanker_length"))[1, 1] + tanker * (arm / 2) ** 2
    return a * b / (a + b) * (2 * np.pi * hz) ** 2


def wobble(force, hz, lever=None, damping=0.005, isolated=True):
    """Picture wobble in mas rms from a steady vibration: `force` in N (peak) at `hz`, pushing sideways at the tanker.

    Rigid pair, then Webb's own 1 Hz soft mount passes on less and less above 1 Hz. Structural modes other than
    the mount are left out, and a real one could make this many times worse.
    """
    positive(hz=hz, damping=damping)
    both = together()
    lever = v("arm") - both["shift"] if lever is None else lever
    angle = np.asarray(force, float) * lever / both["inertia"][1, 1] / (2 * np.pi * np.asarray(hz, float)) ** 2
    if isolated:
        r = np.asarray(hz, float) / v("isolator")
        angle = angle * np.sqrt((1 + (2 * damping * r) ** 2) / ((1 - r**2) ** 2 + (2 * damping * r) ** 2))
    return angle / np.sqrt(2) / MAS


def allowed_force(hz, share=None, **kw):
    """Largest vibration, in N peak, that stays within the wobble we allow the tanker."""
    return (v("shake_share") if share is None else share) / wobble(1.0, hz, **kw)


@lru_cache(maxsize=256)
def strehl(wobble_mas: float, micron: float = 2.0, mirror: float = 6.5) -> float:
    """Peak brightness kept by a perfect round mirror when the picture wobbles by `wobble_mas` rms per axis.
    Worked out from the mirror's own transfer function, with no fitted formula."""
    not_negative(wobble_mas=wobble_mas)
    positive(micron=micron, mirror=mirror)
    x = (np.arange(4000) + 0.5) / 4000  # share of the finest detail
    mtf = 2 / np.pi * (np.arccos(x) - x * np.sqrt(1 - x * x))
    blur = np.exp(-2 * (np.pi * wobble_mas * MAS * x * mirror / (micron * 1e-6)) ** 2)
    return float(np.sum(mtf * blur * x) / np.sum(mtf * x))
