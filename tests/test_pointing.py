import numpy as np
import pytest

from webbmodel import pointing as pt
from webbmodel.params import v


def test_inertia_against_lots_of_small_masses():
    """Parallel axis theorem against a direct sum over points."""
    rng = np.random.default_rng(1)
    r, a, z = 1.1 * np.sqrt(rng.random(400_000)), 2 * np.pi * rng.random(400_000), 2.6 * (rng.random(400_000) - .5)
    p = np.c_[r * np.cos(a), r * np.sin(a), z]
    full = 1660 * (np.eye(3) * np.mean((p**2).sum(1)) - p.T @ p / len(p))
    assert np.allclose(full, pt.cylinder(1660, 1.1, 2.6), atol=6)


def test_pair():
    b = pt.together()
    m, t, d = v("webb_mass"), v("tanker_mass"), v("arm")
    assert m * b["shift"] == pytest.approx(t * (d - b["shift"]))                       # it balances
    about = m * b["shift"] ** 2 + t * (d - b["shift"]) ** 2
    assert b["reduced"] * d**2 == pytest.approx(about)
    own = pt.cylinder(t, v("tanker_radius"), v("tanker_length"))
    assert np.allclose(np.diag(b["inertia"]), np.diag(pt.webb_inertia()) + np.diag(own) + [about, about, 0])
    assert np.all(np.linalg.eigvalsh(b["inertia"]) > 0)
    i = np.linalg.eigvalsh(pt.webb_inertia())
    assert i[0] + i[1] >= i[2]                                                          # a real body obeys this
    assert np.all(b["slew_factor"] > 1)


def test_sunlight_push():
    assert pt.pressure() == pytest.approx(4.45e-6, rel=0.01)
    assert pt.twist(0)["worst"] == 0
    t = pt.twist(30)
    assert t["net"] <= t["worst"]
    assert pt.twist(30, area=322)["shield"] == pytest.approx(2 * t["shield"])
    assert pt.twist(30, absorb=0)["shield"] == 0                                        # a perfect mirror does not twist


def test_wheel_random_walk_against_a_simulation():
    torque, limit = 1.3e-4, 95.0
    step = torque * 86400
    rng, hits = np.random.default_rng(3), 0
    h = np.zeros((400, 2))
    days = 3000
    for _ in range(days):
        a = rng.random(400) * 2 * np.pi
        h += step * np.c_[np.cos(a), np.sin(a)]
        full = np.hypot(*h.T) >= limit
        hits += full.sum()
        h[full] = 0
    per_nms = 1 / (v("unload_arm") * v("isp_mono") * v("g0"))
    real = hits / 400 / days * 365.25 * limit * per_nms
    assert pt.unloading(torque)["mixed"] == pytest.approx(real, rel=0.35)               # the short sum ignores overshoot


def test_unloading_limits():
    u = pt.unloading(np.array([0.0, 1e-4, 1.0]))
    assert u["steady"][0] == u["mixed"][0] == 0
    assert np.all(u["mixed"] <= u["steady"])
    assert pt.days_to_fill(95 / 86400) == pytest.approx(1)


def test_docking_keeps_momentum():
    d = pt.docking(2, 0.1)
    pair = v("webb_mass") + v("tanker_mass")
    assert d["webb_dv_cms"] == pytest.approx(2 * v("tanker_mass") / pair)
    assert d["force_n"] * 0.05 == pytest.approx(2 * d["energy_j"])
    assert pt.docking(2, 0)["spin_nms"] == 0


def test_joint_and_shaking():
    assert pt.joint_stiffness(6) == pytest.approx(4 * pt.joint_stiffness(3))
    assert pt.wobble(2, 10) == pytest.approx(2 * pt.wobble(1, 10))
    f = 7.0
    assert pt.wobble(pt.allowed_force(f), f) == pytest.approx(v("shake_share"))
    assert pt.wobble(1, 1.0) > pt.wobble(1, 1.0, isolated=False) > pt.wobble(1, 10, isolated=False)
    # rigid turning: angle = torque / (I w^2)
    got = pt.wobble(1.0, 2.0, lever=3.0, isolated=False) * np.sqrt(2) * pt.MAS
    assert got == pytest.approx(3.0 / pt.together()["inertia"][1, 1] / (4 * np.pi) ** 2)


def test_picture_sharpness():
    assert pt.strehl(0) == pytest.approx(1)
    # for a round mirror and a tiny wobble s, 1 - S = (pi s D / lambda)^2 / 2
    s = 0.5 * pt.MAS
    assert 1 - pt.strehl(0.5) == pytest.approx((np.pi * s * 6.5 / 2e-6) ** 2 / 2, rel=0.02)
    assert pt.strehl(20) < pt.strehl(5) < 1


def test_nonsense_is_refused():
    for call in (lambda: pt.cylinder(1, 0, 1), lambda: pt.unloading(-1), lambda: pt.docking(0), lambda: pt.wobble(1, 0), lambda: pt.strehl(-1)):
        with pytest.raises(ValueError):
            call()
