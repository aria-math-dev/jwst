"""Real dates, the Moon, and NASA's track of the real Webb."""
import numpy as np
import pytest

from webbmodel import orbit
from webbmodel import real_orbit as r
from webbmodel.params import P, v


@pytest.fixture(scope="module")
def sky():
    return r.Sky(2460298.5, 200)


def test_sky_is_where_it_should_be(sky):
    sun, moon, venus, _ = np.linalg.norm(sky.at(0), axis=1)
    assert sun / r.AU == pytest.approx(0.984, abs=0.002)               # Earth is nearest the Sun in early January
    assert 356_000 < moon < 407_000
    assert 0.25 < venus / r.AU < 1.75
    places = sky.at(0)
    assert np.linalg.norm(places[2] - places[0]) / r.AU == pytest.approx(0.723, abs=0.01)      # Venus and Jupiter from the Sun
    assert 4.9 < np.linalg.norm(places[3] - places[0]) / r.AU < 5.5
    with pytest.raises(ValueError):
        sky.at(400 * r.DAY)
    with pytest.raises(ValueError):
        r.Sky(1.0, 10)


def test_sky_curve_passes_through_points_between_its_own(sky):
    fine = r.Sky(2460298.5, 200, step=0.05)
    for day in (3.1, 77.77, 190.2):
        assert np.allclose(sky.at(day * r.DAY)[:2], fine.at(day * r.DAY)[:2], atol=0.05)     # km, Sun and Moon


def test_four_weeks_against_the_real_webb():
    km = r.compare()
    assert km[0] < 5 and km[3] < 100                                   # after 7 and 28 days, out of 1.4 million km
    assert r.compare(moon=False)[3] > 50_000
    assert r.compare(strength=0)[3] > 500


def test_what_the_track_says():
    m = r.measured()
    assert m["weeks"] == 23 and len(m["burns"]) == 3
    assert 0.85 < m["strength"] < 0.95                                 # a shield tilted away from square must be pushed less
    assert v("srp_err") < m["strength_sd_pct"] < P["srp_err"].high
    assert m["side_cms"] == pytest.approx(v("side_dv"), abs=0.05)
    for b in m["burns"]:
        assert v("cone_low") - 2 < b["from_away_deg"] < v("cone_high")   # the limit we read in the paper holds in flight
        assert 10 < b["cms"] < 30


def test_growth_matrix_and_sunlight_push_against_the_full_equations(sky):
    row = next(x for x in r.track() if x[0] == 2460298.5)[1:]
    push, t = 0.9 * r.push_at_1au(6050), 30 * r.DAY
    w = r.fly(row, 0, t, sky, push, growth=True).y[:, -1]
    err = np.array([20, -10, 5, 1e-5, 2e-5, -1e-5])
    real = r.fly(row + err, 0, t, sky, push).y[:, -1] - w[:6]
    assert np.allclose(real[:3], (w[6:42].reshape(6, 6) @ err)[:3], rtol=0, atol=0.01 * np.linalg.norm(real[:3]))
    more = r.fly(row, 0, t, sky, push * 1.05).y[:, -1] - w[:6]
    assert np.allclose(more[:3], 0.05 * push * w[42:45], rtol=0, atol=0.01 * np.linalg.norm(more[:3]))
    back = r.fly(w[:6], t, 0, sky, push).y[:, -1]
    assert np.linalg.norm(back[:3] - row[:3]) < 0.1                     # km, after 60 days of flying


def test_gradient_against_finite_differences(sky):
    s, h = r.track()[21, 1:], 10.0
    for push in (r.push_at_1au(6050), 1e4 * r.push_at_1au(6050)):       # the second makes sunlight big enough to see
        num = np.array([(r.rates(0, s + h * e, sky, push) - r.rates(0, s - h * e, sky, push))[3:] / (2 * h) for e in np.eye(6)[:3]]).T
        assert np.allclose(num, r._pull(s[:3], sky, 0, push), rtol=1e-4, atol=1e-18)


def test_side_pushes_build_up_week_by_week():
    six_weeks = {"errors": {"side_dv": 1.0}, "every_days": 42}
    one_go = {"errors": {"mu_dv": np.sqrt(6)}, "every_days": 42}
    a, b = (orbit.hold(r.plan(), v("webb_mass"), 50, **k)["per_year"] for k in (six_weeks, one_go))
    assert np.allclose(a, b)


def test_long_flight_stays_near_l2_with_tiny_pushes():
    sky, nodes, sizes = r.reference()
    p = np.array([r.turning(s, t, sky) @ s[:3] for t, s in nodes])
    assert max(sizes[1:]) < 1                                          # cm/s
    assert np.all((p[:, 0] > 1.0e6) & (p[:, 0] < 1.8e6))
    assert np.max(np.abs(p[:, 1])) < 832_000 and np.max(np.abs(p[:, 2])) < 520_000      # Webb's own limits, AAS 22-610


def test_upkeep_matches_the_real_webb():
    """The errors come from weeks without a burn. The burns themselves were not used to set anything."""
    got = np.percentile(orbit.hold(r.plan(), v("webb_mass"), 2000, every_days=42, cone=r.WEBB_CONE)["per_year"], [10, 90])
    assert got[0] < r.measured()["upkeep"] < got[1]
    free = np.median(orbit.hold(r.plan(), v("webb_mass"), 2000, every_days=42)["per_year"])
    assert free < got[0]                                               # without the burn limits the model runs too low


def test_short_sum_agrees_with_the_full_simulation():
    """upkeep_ratio is a shortcut for running the simulation twice."""
    e = {k: v(k) for k in orbit.ERRORS}
    a = orbit.hold(r.plan(), v("webb_mass"), 3000, errors=e, every_days=42, cone=r.WEBB_CONE)["per_year"].mean()
    b = orbit.hold(r.plan(), v("webb_mass") + v("tanker_mass"), 3000, errors=e, every_days=42, cone=r.TANKER_CONE)["per_year"].mean()
    assert r.upkeep_ratio(v("tanker_mass"), errors={"side_real": 1.0}) == pytest.approx(b / a, rel=0.02)
    noise = {"side_real": 0.0, "srp_err": 0.0, "mu_dv": 0.0}
    assert r.upkeep_ratio(5000, errors=noise) == pytest.approx(r.upkeep_ratio(0, errors=noise))     # weight cannot help with noise
    assert r.upkeep_ratio(1660, 1.0, {"side_real": 0.5}) > r.upkeep_ratio(1660, 1.0, {"side_real": 1.0})


def test_nonsense_is_refused():
    for call in (lambda: r.push_at_1au(0), lambda: r.legs(40), lambda: r.legs(42, 10), lambda: r.reference(-1)):
        with pytest.raises(ValueError):
            call()
