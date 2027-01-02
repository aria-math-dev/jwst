"""Conservation, published benchmarks and linear-against-full checks for the three-body model."""
import numpy as np
import pytest

from webbmodel import orbit as o
from webbmodel.params import v

ROWS = [np.array([r["x"], 0, r["z"], 0, r["vy"], 0]) for r in o.JPL_ROWS]


@pytest.mark.parametrize("row,s0", list(zip(o.JPL_ROWS, ROWS)))
def test_jpl_orbit_closes_in_our_integrator(row, s0):
    w = o.fly(s0, row["period"]).y[:, -1]
    assert np.linalg.norm(w[:3] - s0[:3]) * o.LU < 0.001          # km, after a 180 day lap
    assert o.jacobi(s0) == pytest.approx(row["jacobi"], abs=1e-12)


@pytest.mark.parametrize("row", o.JPL_ROWS)
def test_our_own_search_finds_the_jpl_orbit(row):
    h = o.halo(row["z"], (row["x"] + 1e-6, row["vy"] * 1.001))
    assert abs(h.start[0] - row["x"]) * o.LU < 0.001              # km
    assert h.period == pytest.approx(row["period"], rel=1e-9)
    assert h.stability == pytest.approx(row["stability"], rel=1e-7)


def test_jacobi_constant_is_conserved(halo):
    for beta, s in ((0.0, ROWS[0]), (halo.beta, halo.start)):
        y = o.fly(s, 2 * np.pi, beta, t_eval=np.linspace(0, 2 * np.pi, 50)).y
        c = np.array([o.jacobi(p, beta) for p in y.T])
        assert np.max(np.abs(c - c[0])) < 1e-11


def test_forward_then_back_returns(halo):
    there = o.fly(halo.start, 1.0, halo.beta).y[:, -1]
    assert np.allclose(o.fly(there, -1.0, halo.beta).y[:, -1], halo.start, atol=1e-10)


def test_answer_settles_as_the_tolerance_tightens():
    from scipy.integrate import solve_ivp
    best, miss = o.fly(ROWS[0], 3.0).y[:, -1], []
    for tol in (1e-5, 1e-7, 1e-9):
        y = solve_ivp(o.rates, (0, 3.0), ROWS[0], method="DOP853", rtol=tol, atol=tol * 1e-2).y[:, -1]
        miss.append(np.linalg.norm(y - best))
    assert miss[0] > miss[1] > miss[2]


def test_l2_is_a_balance_point():
    assert np.allclose(o.rates(0, [o.l2(), 0, 0, 0, 0, 0]), 0, atol=1e-12)
    assert o.l2() == pytest.approx(1.01009043578556, abs=1e-11)       # JPL's value
    assert o.l2(4e-5) < o.l2()                                        # sunlight moves it towards the Sun


def test_gradient_against_finite_differences(halo):
    s, h = halo.start, 1e-6
    for beta in (0.0, halo.beta):
        num = np.array([(o.rates(0, s + h * e, beta) - o.rates(0, s - h * e, beta)) / (2 * h) for e in np.eye(6)]).T
        assert np.allclose(num, o.gradient(s, beta), atol=1e-5)


def test_growth_matrix_keeps_volume_and_pairs_up(halo):
    assert np.linalg.det(halo.monodromy) == pytest.approx(1, abs=1e-6)
    ev = np.linalg.eigvals(halo.monodromy)
    assert np.max(np.abs(ev)) * np.min(np.abs(ev)) == pytest.approx(1, rel=1e-4)


def test_orbit_size_matches_the_published_webb_orbit(halo):
    size = halo.size_km()                                             # Petersen 2019: 771,000 by 418,000 km, about six months
    assert size["y"] == pytest.approx(771_000, rel=0.01)
    assert size["z"] == pytest.approx(418_000, rel=0.001)
    assert halo.days == pytest.approx(180, rel=0.01)
    assert 20 < halo.e_fold_days < 30


def test_lightness():
    assert o.lightness(6050) == pytest.approx(3.67e-5, rel=0.01)
    assert o.lightness(12100) == pytest.approx(o.lightness(6050) / 2)


def test_legs_predict_the_full_equations(halo):
    """Linear error growth and the linear sunlight push, against the full equations, over one 21 day leg."""
    leg, t = o.legs(halo, laps=1)[3], 21 * o.DAY
    s0 = o.fly(halo.start, leg.share * halo.period, halo.beta).y[:, -1]
    plain = o.fly(s0, t, halo.beta).y[:, -1]
    err = np.array([50, -30, 20, 0, 0, 0]) / o.LU + np.array([0, 0, 0, 3, 2, -1]) * o.CMS
    real = o.fly(s0 + err, t, halo.beta).y[:, -1] - plain
    assert np.allclose(real, leg.phi @ err, rtol=0, atol=0.01 * np.linalg.norm(real))
    push = v("sun_flux") / v("light") * v("srp_area") * v("srp_cr") / v("webb_mass")
    real = o.fly(s0, t, halo.beta * 1.1).y[:, -1] - plain
    guess = 0.1 * push * leg.push / 1.0202                           # push is for 1 au; the orbit is 1.01 au out
    assert np.linalg.norm(real - guess) < 0.02 * np.linalg.norm(real)


def test_one_correction_stops_the_runaway(halo):
    """The same burn rule, flown in the full equations: without it the error runs away, with it the error stays small."""
    leg = o.legs(halo, laps=1)[0]
    err = np.array([0, 0, 0, 2.0, 1.0, 0.5]) * o.CMS
    fix = np.concatenate([np.zeros(3), -(err @ leg.watch) * leg.watch[3:]])
    far = lambda e: np.linalg.norm(o.fly(halo.start + e, halo.period, halo.beta).y[:3, -1] - halo.start[:3]) * o.LU
    assert far(err) > 20 * far(err + fix)


def test_holding_the_orbit(halo):
    plan = o.legs(halo)
    r = o.hold(plan, v("webb_mass"), 400)
    again = o.hold(plan, v("webb_mass"), 400)
    assert np.array_equal(r["per_year"], again["per_year"])
    assert np.max(r["drift_km"]) < 50_000                             # stays within 7% of the orbit's width
    assert np.median(o.hold(plan, v("webb_mass"), 400, skip=3)["per_year"]) != np.median(r["per_year"])


def test_allowed_burn_directions():
    away = np.array([1.0, 0, 0])
    cone = (37.0, 90.0)
    at = lambda deg: np.array([np.cos(np.radians(deg)), np.sin(np.radians(deg)), 0])
    for want, got in ((50, 50), (20, 37), (0, 37), (115, 90), (180, 90)):
        u, share = o.aim(at(want), away, cone)
        assert np.degrees(np.arccos(u @ away)) == pytest.approx(got)
        assert np.linalg.norm(u) == pytest.approx(1)
        assert share == pytest.approx(np.cos(np.radians(got - want)), abs=1e-9)
    assert o.aim(at(20), away, None)[1] == 1


def test_spread_grows(halo):
    km = o.spread(halo, np.array([1.0, 21, 90, 180]))
    assert np.all(np.diff(km) > 0)
    assert km[0] == pytest.approx(np.sqrt(3 * (3**2 + (0.4 * 0.864) ** 2)), rel=0.01)   # one day: error plus speed times time


def test_free_path_from_near_earth(halo):
    w = o.way_in(halo, points=30)
    assert w["height_km"].min() < 1000


def test_meeting(halo):
    near, far = o.meet(halo, 0.1, 7), o.meet(halo, 1, 7)
    assert far["total"] == pytest.approx(10 * near["total"], rel=0.02)
    assert o.meet(halo, 1, 30)["total"] < far["total"]
    assert o.meet(halo, 0, 7)["total"] < 1e-5
    assert o.tidal(halo, 2000) == pytest.approx(2 * o.tidal(halo, 1000))


def test_nonsense_is_refused(halo):
    for call in (lambda: o.fly(np.full(6, np.nan), 1), lambda: o.hold([], -5), lambda: o.hold([], 6050, 10, errors={"luck": 1}), lambda: o.lightness(0)):
        with pytest.raises(ValueError):
            call()
    with pytest.raises(RuntimeError):
        o.halo(-0.0028, (1.0112, -0.0100), tries=1)
