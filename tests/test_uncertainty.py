import json

import numpy as np
import pytest

from webbmodel import montecarlo as mc
from webbmodel import risks, trade
from webbmodel.__main__ import ROOT, clean, differences, main, parameters_md
from webbmodel.params import KINDS, P, Param, sample, v


def test_every_input_is_documented():
    for k, p in P.items():
        assert p.source and p.why and p.unit and p.name, k
        assert p.kind in KINDS


def test_sampling_matches_the_textbook():
    x = sample(["isp_webb", "arm"], 200_000, 1)["arm"]
    p = P["arm"]
    assert x.min() >= p.low and x.max() <= p.high
    assert x.mean() == pytest.approx((p.low + p.value + p.high) / 3, rel=2e-3)  # mean of a triangle
    a, c, b = p.low, p.value, p.high
    assert x.var() == pytest.approx((a * a + b * b + c * c - a * b - a * c - b * c) / 18, rel=1e-2)
    u = sample(["isp_tanker"], 200_000, 1)["isp_tanker"]
    assert u.std() == pytest.approx(20 / np.sqrt(12), rel=1e-2)
    assert np.all(P["g0"].quantile(np.array([0, 0.5, 1])) == 9.80665)


def test_same_seed_same_answer():
    assert np.array_equal(mc.run(5000, 3), mc.run(5000, 3))
    assert not np.array_equal(mc.run(5000, 3), mc.run(5000, 4))


def test_scatter_shrinks_like_one_over_root_n():
    c = mc.convergence(sizes=(500, 50_000), repeats=16)
    ratio = c[0]["mid_sd"] / c[1]["mid_sd"]
    assert 5 < ratio < 20  # theory: 10
    assert c[1]["high_sd"] < 0.15  # percentage points


def test_sobol_on_a_known_problem():
    """Ishigami function: the exact shares are 0.3139, 0.4424, 0 (first) and 0.5576, 0.4424, 0.2437 (total)."""

    def f(u):
        x = np.pi * (2 * u - 1)
        return np.sin(x[:, 0]) + 7 * np.sin(x[:, 1]) ** 2 + 0.1 * x[:, 2] ** 4 * np.sin(x[:, 0])

    first, total = mc.sobol(f, 3, 65_536)
    assert np.allclose(first, [0.3139, 0.4424, 0], atol=0.03)
    assert np.allclose(total, [0.5576, 0.4424, 0.2437], atol=0.03)


def test_three_cases():
    low = {c: mc.bands(mc.run(20_000, case=c)) for c in mc.CASES}
    assert low["full"]["mid"] < low["simple"]["mid"] < low["worst"]["mid"]
    for b in low.values():
        assert b["low"] < b["mid"] < b["high"]
    s = mc.sensitivity("simple", 2048)
    assert s[0]["key"] in ("isp_webb", "isp_tanker") and len(s) == len(mc.KEYS)


def test_nonsense_is_refused():
    with pytest.raises(ValueError):
        mc.run(10, case="lucky")
    with pytest.raises(ValueError):
        sample(["arm"], 0, 1)
    with pytest.raises(ValueError):
        mc.sobol(lambda u: u[:, 0], 0)
    good = {
        "name": "a",
        "value": 1,
        "unit": "kg",
        "low": 0,
        "high": 2,
        "dist": "uniform",
        "kind": "assumption",
        "source": "s",
        "why": "w",
    }
    for bad in ({"kind": "guess"}, {"dist": "normal"}, {"value": 3}, {"value": float("nan")}):
        with pytest.raises(ValueError):
            Param(**(good | bad))
    with pytest.raises(ValueError):
        risks.Risk("R0", "a", "b", 6, 1, "", "", "", "")


def test_trade_table():
    o = {x["id"]: x for x in trade.options()}
    assert o["refill"]["propellant"]["likely"] == o["none"]["propellant"]["likely"]
    assert o["pod"]["propellant"]["worst"] < o["refill"]["propellant"]["simple"]
    assert o["attached"]["slew_factor"] > o["pod"]["slew_factor"] > 1
    assert o["light"]["propellant"]["simple"] == pytest.approx(o["refill"]["propellant"]["simple"], rel=1e-3)


def test_risks():
    t = risks.table()
    assert len({r["id"] for r in t}) == len(t) >= 10
    assert [r["score"] for r in t] == sorted((r["score"] for r in t), reverse=True)
    for r in t:
        assert all(r[k] for k in ("what", "result", "plan", "evidence", "unknown"))


def test_saved_results_and_checker():
    saved = json.loads((ROOT / "docs/results.json").read_text())
    assert differences(saved, saved) == []
    changed = json.loads(json.dumps(saved))
    changed["headline"]["simple"]["mid"] *= 1.1
    assert differences(saved, changed)
    assert differences({"a": 1}, {"b": 1}) and differences([1], [1, 2]) and differences("a", "b")
    assert clean({"a": np.float64(1.23456789), "b": np.int64(3), "c": (1,)}) == {"a": 1.23457, "b": 3, "c": [1]}
    assert parameters_md(saved).count("\n| ") >= len(P)
    assert v("upkeep") == 2.5


def test_a_fresh_run_gives_the_saved_results():
    assert main(["--check"]) == 0
