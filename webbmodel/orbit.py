"""Motion near Sun-Earth L2 in the circular restricted three-body problem (CRTBP).

Units inside this file: 1 length = 1 au, 1 time = 5,022,635 s, turning with the Sun-Earth line.
State = x, y, z, vx, vy, vz. The Sun is at (-mu, 0, 0), Earth at (1 - mu, 0, 0).
Left out: the Moon, the other planets, the 1.7% oval shape of Earth's orbit, and Webb's burn direction limits.
"""

from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache

import numpy as np
from scipy.integrate import solve_ivp
from scipy.optimize import brentq

from .params import P, not_negative, positive, v

MU, LU, TU = v("mu"), v("au"), v("tu")  # ratio, km, s
DAY = 86400 / TU
CMS = TU / (LU * 1e5)  # 1 cm/s in model units
RTOL, ATOL = 1e-12, 1e-14


def lightness(mass: float, area: float | None = None, cr: float | None = None) -> float:
    """Sunlight push divided by the Sun's pull. Both fall with distance squared, so the ratio is a constant."""
    positive(mass=mass)
    area, cr = area or v("srp_area"), cr or v("srp_cr")
    push = v("sun_flux") / v("light") * area * cr / mass  # m/s2 at 1 au
    pull = (1 - MU) * LU * 1e3 / TU**2  # m/s2 at 1 au
    return push / pull


def _terms(s, beta):
    x, y, z = s[0], s[1], s[2]
    r1 = np.sqrt((x + MU) ** 2 + y * y + z * z)
    r2 = np.sqrt((x - 1 + MU) ** 2 + y * y + z * z)
    return x, y, z, r1, r2, (1 - MU) * (1 - beta), MU


def rates(t, s, beta=0.0):
    """Equations of motion."""
    x, y, z, r1, r2, a, b = _terms(s, beta)
    return np.array(
        [
            s[3],
            s[4],
            s[5],
            2 * s[4] + x - a * (x + MU) / r1**3 - b * (x - 1 + MU) / r2**3,
            -2 * s[3] + y - a * y / r1**3 - b * y / r2**3,
            -a * z / r1**3 - b * z / r2**3,
        ]
    )


def jacobi(s, beta=0.0):
    """The one quantity the CRTBP conserves. Uses the same definition as the JPL database."""
    x, y, _, r1, r2, a, b = _terms(s, beta)
    return x * x + y * y + 2 * (a / r1 + b / r2) - (s[3] ** 2 + s[4] ** 2 + s[5] ** 2)


def gradient(s, beta=0.0):
    """6 x 6 matrix of partial derivatives of `rates`."""
    x, y, z, r1, r2, a, b = _terms(s, beta)
    d1, d2 = np.array([x + MU, y, z]), np.array([x - 1 + MU, y, z])
    g = 3 * a * np.outer(d1, d1) / r1**5 + 3 * b * np.outer(d2, d2) / r2**5
    g -= np.eye(3) * (a / r1**3 + b / r2**3)
    g[0, 0] += 1
    g[1, 1] += 1
    m = np.zeros((6, 6))
    m[:3, 3:] = np.eye(3)
    m[3:, :3] = g
    m[3, 4], m[4, 3] = 2, -2
    return m


def _with_stm(t, w, beta):
    return np.concatenate([rates(t, w[:6], beta), (gradient(w[:6], beta) @ w[6:].reshape(6, 6)).ravel()])


def fly(s0, t, beta=0.0, stm=False, **kw):
    """Integrate from s0 for time t with an 8th order Runge-Kutta method."""
    if not np.all(np.isfinite(s0)):
        raise ValueError("the starting state must be finite")
    w0 = np.concatenate([s0, np.eye(6).ravel()]) if stm else np.asarray(s0, float)
    sol = solve_ivp(_with_stm if stm else rates, (0, t), w0, method="DOP853", args=(beta,), rtol=RTOL, atol=ATOL, **kw)
    if not sol.success:
        raise RuntimeError(sol.message)
    return sol


@lru_cache
def l2(beta: float = 0.0) -> float:
    """x of the balance point beyond Earth."""
    return brentq(lambda x: rates(0, [x, 0, 0, 0, 0, 0], beta)[3], 1 - MU + 1e-3, 1 - MU + 0.05, xtol=1e-15)


@dataclass(frozen=True)
class Halo:
    start: np.ndarray  # state at the crossing of the y = 0 plane
    period: float  # model time units
    beta: float
    monodromy: np.ndarray  # how a small error grows over one lap

    @property
    def days(self) -> float:
        return self.period / DAY

    @property
    def unstable(self) -> float:
        """Growth of an error over one lap."""
        return float(np.max(np.abs(np.linalg.eigvals(self.monodromy))))

    @property
    def stability(self) -> float:
        """Stability index as JPL defines it: half of (growth + 1 / growth). 1 would be stable."""
        return (self.unstable + 1 / self.unstable) / 2

    @property
    def e_fold_days(self) -> float:
        """Days for an error to grow 2.7 times."""
        return self.days / np.log(self.unstable)

    def path(self, n: int = 400) -> np.ndarray:
        sol = fly(self.start, self.period, self.beta, t_eval=np.linspace(0, self.period, n))
        return sol.y.T

    def size_km(self) -> dict[str, float]:
        p = self.path(4000) * LU
        return {
            "y": float(np.max(np.abs(p[:, 1]))),
            "z": float(np.max(np.abs(p[:, 2]))),
            "x": float(np.ptp(p[:, 0]) / 2),
        }


def _half_lap(s0, beta):

    def hit(t, w, b):
        return w[1]

    hit.terminal, hit.direction = True, np.sign(-s0[4])
    w0 = np.concatenate([s0, np.eye(6).ravel()])
    sol = solve_ivp(_with_stm, (0, 6), w0, method="DOP853", args=(beta,), rtol=RTOL, atol=ATOL, events=_late(hit))
    if not len(sol.t_events[0]):
        raise RuntimeError("the orbit never came back through the y = 0 plane")
    return sol.t_events[0][0], sol.y_events[0][0]


def _late(hit):
    """Ignore the crossing that we start on."""

    def f(t, w, b):
        return w[1] if t > 0.1 else -hit.direction

    f.terminal, f.direction = True, hit.direction
    return f


def halo(z0: float, guess: tuple[float, float], beta: float = 0.0, tries: int = 30) -> Halo:
    """Find the halo orbit that crosses y = 0 at height z0, by Newton's method on (x0, vy0).
    By symmetry the orbit closes if it also crosses y = 0 at a right angle half a lap later."""
    x, vy = guess
    for _ in range(tries):
        s0 = np.array([x, 0, z0, 0, vy, 0])
        t, w = _half_lap(s0, beta)
        f, phi = w[:6], w[6:].reshape(6, 6)
        miss = np.array([f[3], f[5]])
        if np.max(np.abs(miss)) < 1e-12:
            full = fly(s0, 2 * t, beta, stm=True).y[:, -1]
            return Halo(s0, 2 * t, beta, full[6:].reshape(6, 6))
        acc = rates(t, f, beta)
        jac = np.array([[phi[3, 0], phi[3, 4]], [phi[5, 0], phi[5, 4]]])
        jac -= np.outer([acc[3], acc[5]], [phi[1, 0], phi[1, 4]]) / f[4]
        x, vy = np.array([x, vy]) - np.linalg.solve(jac, miss)
    raise RuntimeError("the halo search did not settle")


# Two rows copied from the JPL database on 2 January 2027 (Sun-Earth, L2, halo, southern branch, 179.90 to 179.92 days)
JPL_ROWS = (
    {
        "x": 1.0112003094982129,
        "z": -2.8169122899499802e-03,
        "vy": -1.0028845826681388e-02,
        "jacobi": 3.00078206642206,
        "period": 3.0947308465936936,
        "stability": 690.729780153511,
    },
    {
        "x": 1.0112023078569794,
        "z": -2.7900893858808355e-03,
        "vy": -1.0010883056638080e-02,
        "jacobi": 3.00078291410922,
        "period": 3.0948869240329255,
        "stability": 693.379464340386,
    },
)


@lru_cache
def webb_like(mass: float | None = None, sunlight: bool = True) -> Halo:
    """A halo of Webb's size. The height comes from Petersen 2019: about 418,000 km."""
    row = JPL_ROWS[1]
    beta = lightness(mass or v("webb_mass")) if sunlight else 0.0
    return halo(-418000 / LU, (row["x"], row["vy"]), beta)


# ---------- holding the orbit ----------


@dataclass(frozen=True)
class Leg:
    phi: np.ndarray  # error growth over one 21 day leg
    watch: np.ndarray  # row that reads the growing part of an error at the start of the leg
    push: np.ndarray  # where a constant 1 m/s2 push from the Sun ends up after the leg
    share: float
    away: np.ndarray | None = None  # unit vector straight away from the Sun


def legs(orbit: Halo, every_days: float = 21.0, laps: int = 20) -> list[Leg]:
    """Break the orbit into 21 day legs. Errors are tiny next to the orbit, so they are followed linearly."""
    positive(every_days=every_days)
    n = round(laps * orbit.days / every_days)
    step = every_days * DAY
    vals, left = np.linalg.eig(orbit.monodromy.T)
    row0 = np.real(left[:, np.argmax(np.abs(vals))])
    one = 1.0 / (LU * 1e3) * TU**2

    def rhs(t, w):
        s, m = w[:6], w[6:42].reshape(6, 6)
        a = gradient(s, orbit.beta)
        out = np.array([s[0] + MU, s[1], s[2]])
        drive = np.concatenate([np.zeros(3), one * out / np.linalg.norm(out)])
        return np.concatenate([rates(t, s, orbit.beta), (a @ m).ravel(), a @ w[42:48] + drive])

    out = []
    for k in range(n):
        phase = (k * step) % orbit.period
        s0 = fly(orbit.start, phase, orbit.beta).y[:, -1] if phase else orbit.start
        to_here = fly(orbit.start, phase, orbit.beta, stm=True).y[6:, -1].reshape(6, 6) if phase else np.eye(6)
        w = solve_ivp(
            rhs,
            (0, step),
            np.concatenate([s0, np.eye(6).ravel(), np.zeros(6)]),
            method="DOP853",
            rtol=1e-10,
            atol=1e-12,
        ).y[:, -1]
        watch = np.linalg.solve(to_here.T, row0)
        out.append(Leg(w[6:42].reshape(6, 6), watch / np.linalg.norm(watch[3:]), w[42:48], phase / orbit.period))
    return out


ERRORS = ("od_vel", "od_pos", "burn_err", "srp_err", "side_dv", "mu_dv")


def aim(want: np.ndarray, away: np.ndarray | None, cone: tuple[float, float] | None) -> tuple[np.ndarray, float]:
    """The allowed direction closest to `want`, and the share of a burn there that does the wanted job.
    `cone` is the smallest and largest angle a burn may make with the line straight away from the Sun."""
    if away is None or cone is None:
        return want, 1.0
    angle = np.degrees(np.arccos(np.clip(want @ away, -1, 1)))
    best = np.clip(angle, *cone)
    side = want - (want @ away) * away
    n = np.linalg.norm(side)
    side = side / n if n > 1e-12 else np.cross(away, [0.0, 0.0, 1.0]) / np.linalg.norm(np.cross(away, [0.0, 0.0, 1.0]))
    u = np.cos(np.radians(best)) * away + np.sin(np.radians(best)) * side
    return u, float(u @ want)


def hold(
    plan: list[Leg],
    mass: float,
    trials: int = 2000,
    seed: int = 7,
    unloads: float = 1.0,
    skip: float = 0.0,
    errors: dict[str, float] | None = None,
    every_days: float = 21.0,
    cone: tuple[float, float] | None = None,
) -> dict[str, np.ndarray]:
    """Hold the orbit along `plan`, many times, with random errors. At the start of each leg one burn removes the
    growing part of the error (the Floquet mode method). Returns m/s a year for each trial and the largest drift in km.

    `errors` fixes the error sizes (any left out are 0). Without it, each trial draws its own from params.py.
    `unloads` is how many wheel unloadings happen in each leg. `skip` is the smallest burn worth doing, cm/s.
    `cone` limits where burns may point, see aim().
    A heavier craft is pushed less by the same sunlight and the same unloading, so both shrink with mass.
    """
    positive(mass=mass, trials=trials, every_days=every_days)
    not_negative(unloads=unloads, skip=skip)
    rng = np.random.default_rng(seed)
    if errors is None:
        u = rng.random((trials, len(ERRORS)))
        e = {k: P[k].quantile(u[:, i]) for i, k in enumerate(ERRORS)}
    else:
        if set(errors) - set(ERRORS):
            raise ValueError(f"unknown errors: {sorted(set(errors) - set(ERRORS))}")
        e = {k: np.full(trials, float(errors.get(k, 0))) for k in ERRORS}
    sun = v("sun_flux") / v("light") * v("srp_area") * v("srp_cr") / mass  # m/s2
    kick = np.sqrt(e["mu_dv"] ** 2 * unloads + e["side_dv"] ** 2 * every_days / 7) * v("webb_mass") / mass
    dev = np.zeros((trials, 6))
    total, far = np.zeros(trials), np.zeros(trials)
    for leg in plan:
        seen = dev + np.hstack(
            [
                rng.normal(size=(trials, 3)) * e["od_pos"][:, None] / LU,
                rng.normal(size=(trials, 3)) * e["od_vel"][:, None] * CMS,
            ]
        )
        grow = seen @ leg.watch  # the part that would run away
        want = np.empty((trials, 3))
        for sign in (1, -1):
            to, share = aim(-sign * leg.watch[3:], leg.away, cone)
            row = np.sign(grow) == sign if sign == 1 else np.sign(grow) != 1
            want[row] = np.abs(grow[row])[:, None] / share * to
        size = np.linalg.norm(want, axis=1) / CMS
        want[size < skip] = 0
        done = want * (1 + rng.normal(size=trials) * e["burn_err"] / 100)[:, None]
        total += np.linalg.norm(done, axis=1) / CMS / 100
        dev = dev.copy()
        dev[:, 3:] += done + rng.normal(size=(trials, 3)) * kick[:, None] * CMS
        dev = dev @ leg.phi.T + np.outer(rng.normal(size=trials) * e["srp_err"] / 100 * sun, leg.push)
        far = np.maximum(far, np.linalg.norm(dev[:, :3], axis=1) * LU)
    years = len(plan) * every_days / 365.25
    return {"per_year": total / years, "drift_km": far}


def spread(orbit: Halo, days: np.ndarray, vel_cms: float | None = None, pos_km: float | None = None) -> np.ndarray:
    """1 sigma position spread in km after coasting with no steering (linear covariance)."""
    vel, pos = (v("od_vel") if vel_cms is None else vel_cms), (v("od_pos") if pos_km is None else pos_km)
    cov = np.diag([(pos / LU) ** 2] * 3 + [(vel * CMS) ** 2] * 3)
    days = np.asarray(days, float)
    sol = fly(orbit.start, days[-1] * DAY, orbit.beta, stm=True, t_eval=days * DAY)
    out = []
    for w in sol.y.T:
        phi = w[6:].reshape(6, 6)
        out.append(np.sqrt(np.trace((phi @ cov @ phi.T)[:3, :3])) * LU)
    return np.array(out)


# ---------- getting there and meeting ----------


def way_in(orbit: Halo, points: int = 60, nudge_km: float = 200.0, days: float = 300.0) -> dict[str, np.ndarray]:
    """Follow the stable manifold backwards: paths that fall onto the orbit for free. Returns the closest
    each one starts to Earth, as height in km, and the days it takes."""
    vals, vecs = np.linalg.eig(orbit.monodromy)
    stable = np.real(vecs[:, np.argmin(np.abs(vals))])
    high, trip, at = [], [], []

    def near(t, s, b):
        return (s[0] - 1 + MU) * s[3] + s[1] * s[4] + s[2] * s[5]

    for share in np.arange(points) / points:
        w = (
            fly(orbit.start, share * orbit.period, orbit.beta, stm=True).y[:, -1]
            if share
            else np.concatenate([orbit.start, np.eye(6).ravel()])
        )
        d = w[6:].reshape(6, 6) @ stable
        d /= np.linalg.norm(d[:3])
        if d[0] > 0:
            d = -d  # the branch that comes from Earth's side
        sol = fly(w[:6] + d * nudge_km / LU, -days * DAY, orbit.beta, events=near)
        ev = sol.y_events[0]
        if len(ev):
            r = np.linalg.norm(ev[:, :3] - [1 - MU, 0, 0], axis=1)
            k = int(np.argmin(r))
            high.append(r[k] * LU - 6378.0)
            trip.append(-sol.t_events[0][k] / DAY)
            at.append(share)
    return {"height_km": np.array(high), "days": np.array(trip), "share": np.array(at)}


def meet(orbit: Halo, behind_days: float, trip_days: float, share: float = 0.0) -> dict[str, float]:
    """Speed change for the tanker to leave a point `behind_days` behind Webb on the same orbit and arrive
    beside Webb `trip_days` later, stopped. Two burns, full equations, Newton's method."""
    positive(trip_days=trip_days)
    t0 = share * orbit.period
    webb = fly(orbit.start, t0 + behind_days * DAY, orbit.beta).y[:, -1] if t0 + behind_days * DAY else orbit.start
    me = fly(orbit.start, t0, orbit.beta).y[:, -1] if t0 else np.array(orbit.start)
    goal = fly(webb, trip_days * DAY, orbit.beta).y[:, -1]
    s = me.copy()
    for _ in range(25):
        w = fly(s, trip_days * DAY, orbit.beta, stm=True).y[:, -1]
        miss = w[:3] - goal[:3]
        if np.linalg.norm(miss) * LU < 1e-3:
            break
        s[3:] -= np.linalg.solve(w[6:].reshape(6, 6)[:3, 3:], miss)
    else:
        raise RuntimeError("the meeting path did not settle")
    first = np.linalg.norm(s[3:] - me[3:]) / CMS / 100
    last = np.linalg.norm(goal[3:] - w[3:6]) / CMS / 100
    return {
        "gap_km": float(np.linalg.norm(webb[:3] - me[:3]) * LU),
        "first": float(first),
        "last": float(last),
        "total": float(first + last),
    }


def tidal(orbit: Halo, distance_m: float) -> float:
    """Largest drift acceleration in m/s2 between two craft `distance_m` apart: how hard L2 pulls them apart."""
    not_negative(distance_m=distance_m)
    worst = max(np.linalg.norm(gradient(s, orbit.beta)[3:, :3], 2) for s in orbit.path(60))
    return float(worst * distance_m / TU**2)
