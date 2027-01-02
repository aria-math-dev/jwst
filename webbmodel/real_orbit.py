"""Webb's orbit with the real Sun, Earth, Moon, Venus and Jupiter on real dates, checked against NASA's track of Webb.

Units: km, seconds, seconds since the first date. Origin: the centre of the Earth. Axes: J2000 equator, not turning.
Where the bodies are comes from the ERFA library (IAU models), good to about 20 km for Earth and the Moon.
"""

from __future__ import annotations

import math
from collections.abc import Sequence
from datetime import UTC, datetime, timedelta
from functools import cached_property, lru_cache
from itertools import pairwise
from pathlib import Path

import erfa
import numpy as np
from scipy.integrate import solve_ivp
from scipy.optimize import brentq

from . import orbit
from .params import positive, v

AU, DAY = v("au"), 86400.0
GM_EARTH = v("gm_earth")
GM = (v("gm_sun"), v("gm_moon"), v("gm_venus"), v("gm_jupiter"))
TILT = np.radians(84381.406 / 3600)  # ecliptic to equator, J2000
TO_EQUATOR = np.array([[1, 0, 0], [0, np.cos(TILT), -np.sin(TILT)], [0, np.sin(TILT), np.cos(TILT)]])
TRACK = Path(__file__).parent / "data" / "webb_track.csv"


def track() -> np.ndarray:
    """NASA's positions of the real Webb: day number, then x, y, z, vx, vy, vz on the J2000 equator."""
    a = np.loadtxt(TRACK, delimiter=",")
    return np.column_stack([a[:, 0], a[:, 1:4] @ TO_EQUATOR.T, a[:, 4:] @ TO_EQUATOR.T])


class Sky:
    """Places of the Sun, Moon, Venus and Jupiter as seen from Earth, as smooth curves over a span of days."""

    def __init__(self, jd: float, days: float, step: float = 0.25):
        positive(days=days)
        if not 2415020.5 <= jd <= 2488070.5 - days:
            raise ValueError("dates must lie between 1900 and 2100")
        self.jd, self.h = jd, step * DAY
        t = np.arange(-2, days + 2 + step, step)
        self.t0 = t[0] * DAY
        base = np.full(t.shape, jd)
        earth, _ = erfa.epv00(base, t)
        moon = erfa.moon98(base, t)
        sun = np.hstack([-earth["p"], -earth["v"]])
        pv = [sun, np.hstack([moon["p"], moon["v"]])]
        pv += [np.hstack([p["p"], p["v"]]) + sun for p in (erfa.plan94(base, t, 2), erfa.plan94(base, t, 5))]
        x, dx = np.hstack([q[:, :3] for q in pv]) * AU, np.hstack([q[:, 3:] for q in pv]) * AU * step
        a, b, da, db = x[:-1], x[1:], dx[:-1], dx[1:]
        self.c = np.stack([a, da, 3 * (b - a) - 2 * da - db, 2 * (a - b) + da + db], axis=1)  # cubic on each step

    @cached_property
    def _steps(self) -> list[list[tuple[float, ...]]]:
        """The same curves as plain numbers. Asked for about a million times, and for 12 numbers numpy is slower."""
        return [list(zip(*c, strict=True)) for c in self.c.tolist()]

    def places(self, t: float, count: int = 4) -> list[float]:
        """x, y, z in km of the first `count` bodies, in one list."""
        u = (t - self.t0) / self.h
        i = int(u)
        if not 0 <= i < len(self.c):
            raise ValueError("outside the dates this Sky was built for")
        u -= i
        return [a + u * (b + u * (c + u * d)) for a, b, c, d in self._steps[i][: 3 * count]]

    def at(self, t: float) -> np.ndarray:
        """4 x 3 table of places in km."""
        return np.array(self.places(t)).reshape(4, 3)


def push_at_1au(mass: float) -> float:
    """Sunlight push in km/s2 at 1 au, with the shield square to the Sun."""
    positive(mass=mass)
    return v("sun_flux") / v("light") * v("srp_area") * v("srp_cr") / mass / 1000


def rates(t: float, s: Sequence[float], sky: Sky, push: float) -> list[float]:
    """Speed and acceleration. Written out in plain numbers because the integrator calls it about a million times."""
    x, y, z, vx, vy, vz = map(float, s)
    k = -GM_EARTH / (x * x + y * y + z * z) ** 1.5
    ax, ay, az = k * x, k * y, k * z
    at = iter(sky.places(t))
    light = push * AU**2  # sunlight pushes away from the Sun, the first body
    for gm, bx, by, bz in zip(GM, at, at, at, strict=True):
        dx, dy, dz = bx - x, by - y, bz - z
        near = (gm - light) / (dx * dx + dy * dy + dz * dz) ** 1.5
        far = gm / (bx * bx + by * by + bz * bz) ** 1.5  # the same body also pulls the Earth
        ax += near * dx - far * bx
        ay += near * dy - far * by
        az += near * dz - far * bz
        light = 0.0
    return [vx, vy, vz, ax, ay, az]


def _pull(r: Sequence[float], sky: Sky, t: float, push: float) -> np.ndarray:
    """3 x 3 gradient of the acceleration."""
    x, y, z = map(float, r)
    at = iter([0.0, 0.0, 0.0, *sky.places(t)])
    gms = (GM_EARTH, GM[0] - push * AU**2, *GM[1:])  # sunlight acts like a slightly weaker Sun
    xx = xy = xz = yy = yz = zz = 0.0
    for gm, bx, by, bz in zip(gms, at, at, at, strict=True):
        dx, dy, dz = bx - x, by - y, bz - z
        n2 = dx * dx + dy * dy + dz * dz
        one = gm / n2**1.5
        k = 3 * one / n2
        xx += k * dx * dx - one
        yy += k * dy * dy - one
        zz += k * dz * dz - one
        xy += k * dx * dy
        xz += k * dx * dz
        yz += k * dy * dz
    return np.array([[xx, xy, xz], [xy, yy, yz], [xz, yz, zz]])


def _with_growth(t, w, sky, push):
    m, r = w[6:42].reshape(6, 6), w[:3]
    g = _pull(r, sky, t, push)
    away = r - sky.at(t)[0]
    unit = AU**2 * away / (away @ away) ** 1.5  # what a push of 1 km/s2 at 1 au does here
    p = w[42:48]
    return np.concatenate([rates(t, w[:6], sky, push), m[3:].ravel(), (g @ m[:3]).ravel(), p[3:], g @ p[:3] + unit])


def fly(s, t0: float, t1: float, sky: Sky, push: float, growth: bool = False, events=None, at=None):
    """From time t0 to t1 in seconds. With growth, also the 6 x 6 error matrix and the effect of a sunlight push.
    Gives the state at each time in `at`, or at each step taken."""
    w = np.concatenate([s, np.eye(6).ravel(), np.zeros(6)]) if growth else np.asarray(s, float)
    sol = solve_ivp(
        _with_growth if growth else rates,
        (t0, t1),
        w,
        method="DOP853",
        args=(sky, push),
        rtol=1e-10,
        atol=1e-6,
        events=events,
        t_eval=at,
    )
    if not sol.success:
        raise RuntimeError(sol.message)
    return sol


def _outwards(t: float, sky: Sky) -> tuple[float, float, float]:
    x, y, z = sky.places(t, 1)
    n = -math.sqrt(x * x + y * y + z * z)
    return x / n, y / n, z / n


def _sideways(t: float, sky: Sky) -> tuple[float, float, float]:
    """Square to the Sun-Earth line, in the plane the Earth moves in."""
    (x, y, z), (ax, ay, az), (bx, by, bz) = _outwards(t, sky), sky.places(t - 600, 1), sky.places(t + 600, 1)
    u, v, w = ax - bx, ay - by, az - bz  # against the Sun's movement, as x points away from the Sun
    px, py, pz = y * w - z * v, z * u - x * w, x * v - y * u  # up
    qx, qy, qz = py * z - pz * y, pz * x - px * z, px * y - py * x
    n = math.sqrt(qx * qx + qy * qy + qz * qz)
    return qx / n, qy / n, qz / n


def turning(s, t: float, sky: Sky) -> np.ndarray:
    """Axes that turn with the Sun-Earth line: outwards from the Sun, sideways, up."""
    x, y = np.array(_outwards(t, sky)), np.array(_sideways(t, sky))
    return np.array([x, y, np.cross(x, y)])


# ---------- against the real Webb ----------


def compare(
    first: int = 0, steps: int = 4, strength: float = 1.0, mass: float | None = None, moon: bool = True
) -> np.ndarray:
    """Start from one row of NASA's track and fly on. Returns how far off we are, in km, at each later row."""
    a = track()
    sky = Sky(a[first, 0], a[first + steps, 0] - a[first, 0])
    if not moon:
        sky.c[:, :, 3:6] *= 1e6  # so far away that it has no effect
    s, t, out = a[first, 1:], 0.0, []
    for row in a[first + 1 : first + steps + 1]:
        t2 = (row[0] - a[first, 0]) * DAY
        s = fly(s, t, t2, sky, strength * push_at_1au(mass or v("webb_mass"))).y[:, -1]
        t = t2
        out.append(np.linalg.norm(s[:3] - row[1:4]))
    return np.array(out)


def weeks(mass: float | None = None) -> list[dict]:
    """Read NASA's track one week at a time: how strongly did sunlight push, and what else pushed?

    For each week we find the sunlight strength and one short push (size, direction and day) that turn our
    path into the real one. Six facts per week, five unknowns, so a good fit means little by itself.
    """
    a, full = track(), push_at_1au(mass or v("webb_mass"))
    scale = np.array([1, 1, 1, 3e5, 3e5, 3e5])  # puts km and km/s on one footing
    out = []
    for p, q in pairwise(a):
        if q[0] - p[0] != 7:
            continue
        sky, end = Sky(p[0], 7), 7 * DAY
        days = np.arange(0.5, 7, 0.5)
        *parts, sol = fly(p[1:], 0, end, sky, 0.95 * full, growth=True, at=[*days * DAY, end]).y.T
        miss, whole, sun = q[1:] - sol[:6], sol[6:42].reshape(6, 6), sol[42:] * full
        plain = float(sun * scale @ (miss * scale) / (sun * scale @ (sun * scale)))
        best: tuple = (np.inf,)
        for day, part in zip(days, parts, strict=True):
            kick = whole @ np.linalg.inv(part[6:42].reshape(6, 6))[:, 3:]
            m = np.column_stack([sun, kick]) * scale[:, None]
            x = np.linalg.lstsq(m, miss * scale, rcond=None)[0]
            left = float(np.linalg.norm(m @ x - miss * scale))
            if left < best[0]:
                away = part[:3] - sky.at(day * DAY)[0]
                best = (left, day, x, away / np.linalg.norm(away))
        _, day, x, away = best
        out.append(
            {
                "jd": float(p[0]),
                "miss_km": float(np.linalg.norm(miss[:3])),
                "strength_alone": 0.95 + plain,
                "strength": 0.95 + float(x[0]),
                "kick_cms": float(np.linalg.norm(x[1:]) * 1e5),
                "away_cms": float(x[1:] @ away * 1e5),
                "day": float(day),
                "left": best[0],
            }
        )
    return out


def burns() -> list[dict]:
    """The weeks where NASA's track jumps: day, size and direction of each of Webb's own burns."""
    a, full = track(), 0.92 * push_at_1au(v("webb_mass"))
    scale = np.array([1, 1, 1, 3e5, 3e5, 3e5])
    out = []
    for w in weeks():
        if w["miss_km"] < 50:
            continue
        i = int(np.flatnonzero(a[:, 0] == w["jd"])[0])
        sky, end = Sky(w["jd"], 7), 7 * DAY
        days = np.arange(0.1, 7, 0.1)  # try each time of burn, and solve for its size and direction
        *parts, sol = fly(a[i, 1:], 0, end, sky, full, growth=True, at=[*days * DAY, end]).y.T
        miss, whole = (a[i + 1, 1:] - sol[:6]) * scale, sol[6:42].reshape(6, 6)
        best: tuple = (np.inf,)
        for day, part in zip(days, parts, strict=True):
            kick = (whole @ np.linalg.inv(part[6:42].reshape(6, 6))[:, 3:]) * scale[:, None]
            dv = np.linalg.lstsq(kick, miss, rcond=None)[0]
            left = float(np.linalg.norm(kick @ dv - miss))
            if left < best[0]:
                best = (left, day, dv)
        _, day, dv = best
        away = -sky.at(day * DAY)[0]
        size = float(np.linalg.norm(dv))
        when = datetime(2000, 1, 1, 12, tzinfo=UTC) + timedelta(days=w["jd"] + float(day) - 2451545.0)
        out.append(
            {
                "day": f"{when.day} {when:%B %Y}",
                "cms": size * 1e5,
                "from_away_deg": float(np.degrees(np.arccos(dv @ away / size / np.linalg.norm(away)))),
            }
        )
    return out


def measured() -> dict:
    """What NASA's track says about Webb: yearly upkeep, how much the sunlight push varies, and what else pushes."""
    a, full = track(), push_at_1au(v("webb_mass"))
    quiet = [w for w in weeks() if w["miss_km"] < 50]
    strong = np.array([w["strength_alone"] for w in quiet])
    left = []
    for w in quiet:
        i = int(np.flatnonzero(a[:, 0] == w["jd"])[0])
        end = fly(a[i, 1:], 0, 7 * DAY, Sky(w["jd"], 7), w["strength_alone"] * full).y[:, -1]
        left.append((a[i + 1, 4:] - end[3:]) * 1e5)
    found = burns()
    days = a[-1, 0] - a[5, 0]  # the unbroken stretch, 30 August 2023 to 31 January 2024
    return {
        "weeks": len(quiet),
        "strength": float(strong.mean()),
        "strength_sd_pct": float(100 * strong.std(ddof=1)),
        "side_cms": float(np.sqrt(np.mean(np.square(left)))),
        "burns": found,
        "days": float(days),
        "upkeep": sum(b["cms"] for b in found) / 100 / days * 365.25,
    }


# ---------- a long flight on real dates ----------

NEAR, FAR = 0.85e6, 2.15e6  # km from Earth, outwards. Webb stays between 1.1 and 1.7 million


def _later(s, t, sky, push, after_days=270.0) -> float:
    """Outward speed in km/s at the next crossing of the Sun-Earth line, at least `after_days` from now.
    A path that falls towards Earth gives -1, and one that drifts away gives +1."""

    def out(tt, w, *_):
        x = math.sumprod(_outwards(tt, sky), w[:3].tolist())
        return (x - NEAR) * (FAR - x)

    def side(tt, w, *_):
        return math.sumprod(_sideways(tt, sky), w[:3].tolist())

    for stop in (out, side):
        setattr(stop, "terminal", True)  # noqa: B010  (how scipy is told to stop here)
    tc = t
    for end, events in ((t + after_days * DAY, [out]), (t + (after_days + 130) * DAY, [out, side])):
        sol = fly(s, tc, end, sky, push, events=events)
        if len(sol.t_events[0]):
            w, tt = sol.y_events[0][0], sol.t_events[0][0]
            return 1.0 if turning(w, tt, sky)[0] @ w[:3] > 1.5e6 else -1.0
        s, tc = sol.y[:, -1], sol.t[-1]
    ax = turning(s, tc, sky)[0]
    spin = (turning(s, tc + 600, sky)[0] - turning(s, tc - 600, sky)[0]) / 1200
    return float(ax @ s[3:] + spin @ s[:3])


@lru_cache
def reference(
    years: float = 3.6, every_days: float = 42.0, strength: float = 0.91
) -> tuple[Sky, list[tuple[float, np.ndarray]], list[float]]:
    """A near-natural orbit that starts from the real Webb on 20 December 2023. Every 42 days a push along the Sun
    line keeps it going, chosen as Webb's team does: no outward speed about four crossings of the Sun-Earth
    line later (Petersen 2019).
    Returns the sky, the state after each push, and the size of each push in cm/s."""
    positive(years=years, every_days=every_days)
    row = next(r for r in track() if r[0] == 2460298.5)
    n = int(np.ceil(years * 365.25 / every_days)) + 1
    sky, push = Sky(row[0], n * every_days + 405), strength * push_at_1au(v("webb_mass"))
    s, t, out, sizes = row[1:].copy(), 0.0, [], []
    for _ in range(n):
        x = np.concatenate([np.zeros(3), turning(s, t, sky)[0] * 1e-5])

        def after(c, s=s, t=t, x=x):
            return _later(s + x * c, t, sky, push)

        size = 2.0
        while after(-size) * after(size) > 0:
            size *= 2
            if size > 100:
                raise RuntimeError("no push keeps this orbit going")
        dv = float(brentq(after, -size, size, xtol=1e-6))
        s = s + x * dv
        out.append((t, s.copy()))
        sizes.append(abs(dv))
        s = fly(s, t, t + every_days * DAY, sky, push).y[:, -1]
        t += every_days * DAY
    return sky, out, sizes


def legs(every_days: float = 42.0, years: float = 3.0) -> list[orbit.Leg]:
    """The long flight cut into legs, in the units that orbit.hold uses."""
    sky, nodes, _ = reference()
    if 42 % every_days or years > 3:
        raise ValueError("every_days must divide 42, and years must be at most 3")
    full = push_at_1au(v("webb_mass"))
    unit = np.diag([1 / orbit.LU] * 3 + [orbit.TU / orbit.LU] * 3)
    back = np.linalg.inv(unit)
    raw = []
    for t, s in nodes:
        for _ in range(round(42 / every_days)):
            w = fly(s, t, t + every_days * DAY, sky, 0.91 * full, growth=True).y[:, -1]
            raw.append((unit @ w[6:42].reshape(6, 6) @ back, unit @ w[42:] / 1000, turning(s, t, sky)[0]))
            s, t = w[:6], t + every_days * DAY
    ahead, out = round(168 / every_days), []
    for k in range(round(years * 365.25 / every_days)):
        grow = np.eye(6)
        for phi, _, _ in raw[k : k + ahead]:
            grow = phi @ grow
        row = np.linalg.svd(grow)[2][0]  # the mix of errors that grows most over the next 168 days
        out.append(orbit.Leg(raw[k][0], row / np.linalg.norm(row[3:]), raw[k][1], k * every_days, raw[k][2]))
    return out


WEBB_CONE = (v("cone_low"), v("cone_high"))
TANKER_CONE = (0.0, 90.0)  # the tanker sits on the Sun side and can push straight away from it


@lru_cache
def plan(every_days: float = 42.0) -> list[orbit.Leg]:
    return legs(every_days)


@lru_cache
def gains(cone: tuple[float, float] = WEBB_CONE, trials: int = 4000) -> dict[str, float]:
    """m/s a year caused by one unit of each error alone, for Webb's own mass, one burn every 42 days."""
    return {
        k: float(
            orbit.hold(plan(), v("webb_mass"), trials, errors={k: 1.0}, every_days=42, cone=cone)["per_year"].mean()
        )
        for k in ("od_vel", "od_pos", "srp_err", "side_dv", "mu_dv")
    }


def upkeep_ratio(added, unload_factor=1.0, errors: dict | None = None, webb=None):
    """Yearly speed change with `added` kg on board and the tanker doing the burns, divided by Webb's alone.
    Independent errors add as squares. Tracking errors do not care about mass; pushes shrink with it."""
    e = {k: v(k) for k in orbit.ERRORS} | (errors or {})
    m = v("webb_mass") if webb is None else webb
    real = e.pop("side_real", v("side_real"))

    def parts(cone):
        g = gains(cone)
        sq = {k: (g[k] * e[k]) ** 2 for k in g}
        return (
            sq["od_vel"] + sq["od_pos"] + sq["side_dv"] * (1 - real),
            sq["srp_err"] + sq["side_dv"] * real,
            sq["mu_dv"],
        )

    (track_, sun, kick), (track2, sun2, kick2) = parts(WEBB_CONE), parts(TANKER_CONE)
    return np.sqrt((track2 + (sun2 + kick2 * unload_factor) * (m / (m + added)) ** 2) / (track_ + sun + kick))
