"""Rocket equation, liquids, losses."""

import math

import numpy as np
import pytest

from webbmodel import fuel
from webbmodel.params import v


def test_rocket_equation_against_hand_sum():
    # 1,000 kg, 980.665 m/s, 100 s: dv / (isp g0) is exactly 1, so the craft keeps 1/e of its mass
    assert fuel.burn(1000, 980.665, 100) == pytest.approx(1000 * (1 - 1 / math.e), rel=1e-12)


def test_rocket_equation_against_step_by_step_integration():
    # dm/dt = -F / (isp g0), dv/dt = F / m, fired in 200,000 small steps
    m, v_, isp, push = 6050.0, 0.0, 288.5, 22.0
    while v_ < 37.5:
        dt = 0.05
        mid = m - push / (isp * 9.80665) * dt / 2
        v_ += push / mid * dt
        m -= push / (isp * 9.80665) * dt
    assert 6050 - m == pytest.approx(fuel.burn(6050, v_, isp), rel=1e-6)


def test_burn_and_speed_change_undo_each_other():
    for dv in (0.0, 1e-6, 2.5, 154, 3000):
        assert fuel.speed_change(6050, fuel.burn(6050, dv, 290), 290) == pytest.approx(dv, rel=1e-9, abs=1e-12)


def test_two_burns_equal_one():
    a = fuel.burn(6050, 20, 290)
    assert a + fuel.burn(6050 - a, 17.5, 290) == pytest.approx(fuel.burn(6050, 37.5, 290), rel=1e-12)


def test_units_scale():
    # kg in, kg out. And (m/s) / (s x m/s2) has no unit, so scaling both leaves the answer alone
    assert fuel.burn(2 * 6050, 30, 290) == pytest.approx(2 * fuel.burn(6050, 30, 290))
    assert fuel.burn(6050, 2 * 30, 2 * 290) == pytest.approx(fuel.burn(6050, 30, 290))


def test_site_numbers():
    assert [round(float(x)) for x in (fuel.refill(15), fuel.steer(15), fuel.refill(20), fuel.steer(20))] == [
        82,
        101,
        109,
        135,
    ]


def test_with_no_tanker_weight_steering_wins():
    assert fuel.steer(20, tanker=0) < fuel.refill(20)


def test_break_even_mass():
    m = fuel.break_even_mass()
    assert fuel.steer(1, tanker=m) == pytest.approx(fuel.refill(1), rel=1e-5)
    assert 100 < m < 200


@pytest.mark.parametrize("attached,short", [(False, fuel.refill), (True, fuel.steer)])
def test_year_by_year_masses_agree_with_the_short_formula(attached, short):
    used, track = fuel.yearly(15, attached)
    assert used == pytest.approx(short(15), rel=0.02)
    assert track == sorted(track, reverse=True)


def test_year_by_year_refuses_empty_tanks_and_bad_years():
    with pytest.raises(ValueError, match="run dry"):
        fuel.yearly(15, False, tanker_liquid=10)
    for bad in (0, 2.5):
        with pytest.raises(ValueError):
            fuel.yearly(bad, True)


def test_liquids_add_up():
    h, o = fuel.split(100, 3, 0.95)
    assert h + o == pytest.approx(103)
    assert o / (h - 3) == pytest.approx(0.95)


def test_budget_closes():
    b = fuel.budget(20)
    for name in ("hydrazine", "oxidiser", "total"):
        x = b[name]
        assert x["used"] + x["reserve"] + x["lost in hoses"] + x["stuck in tanks"] == pytest.approx(x["loaded"])
    assert b["total"]["used"] == pytest.approx(fuel.refill(20))
    assert fuel.budget(20, reserve=0, residual=0, loss=0)["total"]["loaded"] == pytest.approx(fuel.refill(20))


@pytest.mark.parametrize(
    "call",
    [
        lambda: fuel.burn(-1, 1, 1),
        lambda: fuel.burn(1, -1, 1),
        lambda: fuel.burn(1, 1, 0),
        lambda: fuel.burn(math.nan, 1, 1),
        lambda: fuel.speed_change(10, 10, 300),
        lambda: fuel.split(1, 1, -1),
        lambda: fuel.budget(5, residual=90, loss=10),
        lambda: fuel.steer(5, tanker=-1),
    ],
)
def test_nonsense_is_refused(call):
    with pytest.raises(ValueError):
        call()


def test_arrays_work():
    assert np.all(np.diff(fuel.refill(np.arange(5))) > 0)
    assert v("upkeep") == 2.5
