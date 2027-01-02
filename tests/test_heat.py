import numpy as np
import pytest

from webbmodel import heat
from webbmodel.params import v


def test_sunlight_at_l2():
    assert heat.sunlight() == pytest.approx(1334, abs=1)
    assert 218000 / heat.sunlight() == pytest.approx(163, abs=1)  # two sources for the shield's area agree


def test_webb_power():
    p = heat.webb_power(0)
    assert p["before"] == p["after"] == v("webb_array") - v("webb_load")
    assert heat.webb_power(3)["margin_pct"] > 0


def test_panel_makes_the_load_at_the_end():
    a = heat.panel_area(450, 15, 45)
    made = a * heat.sunlight() * v("cell_eff") * v("pack") * 0.98**15 * np.cos(np.pi / 4)
    assert made == pytest.approx(450)


def test_battery():
    b = heat.battery(450, 13, 0.7, 120)
    assert b["wh"] * 0.7 == pytest.approx(450 * 13)
    assert b["kg"] == pytest.approx(b["wh"] / 120)


def test_temperature_balance():
    # a black ball near Earth takes in S pi r2 and glows from 4 pi r2: about 278 K
    assert heat.balance_temperature(1361, 4, 1) == pytest.approx(278.3, abs=0.5)
    t = heat.balance_temperature(50, 6, 0.02)
    assert 0.02 * v("sigma") * 6 * t**4 == pytest.approx(50)


def test_heater_shield_film():
    assert heat.tank_heater(mli=0.04) == pytest.approx(2 * heat.tank_heater(mli=0.02))
    assert heat.tank_heater(tank_c=-173.15) == pytest.approx(0, abs=1e-9)
    s = heat.warmth_on_shield(0.4, 450)
    assert s["watts"] == 180 and s["pct"] < 0.1
    assert heat.film(1, 20) == pytest.approx(heat.film(1, 10) / 4)


def test_film_carries_the_whole_mass():
    """The plume shape must add up to the mass that left the nozzle."""
    th = np.linspace(0, np.pi / 2, 20001)
    per_area = heat.film(1000, 1.0, density=1e9) * np.cos(th) ** 6  # density 1e9 turns nm into kg per m2
    total = np.sum(per_area * 2 * np.pi * np.sin(th)) * (th[1] - th[0])
    assert total == pytest.approx(1.0, rel=1e-3)


def test_survival_against_the_printed_point():
    assert heat.survives(1.982) == pytest.approx(0.964, abs=0.003)  # Castet and Saleh 2010, Figure 1
    assert heat.survives(0) == 1
    assert heat.survives(10) * heat.survives(5, already=10) == pytest.approx(heat.survives(15))


def test_nonsense_is_refused():
    for call in (
        lambda: heat.panel_area(tilt_deg=90),
        lambda: heat.warmth_on_shield(1.5),
        lambda: heat.battery(-1),
        lambda: heat.film(1, 0),
        lambda: heat.survives(-1),
    ):
        with pytest.raises(ValueError):
            call()
