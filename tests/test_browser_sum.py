"""The sliders on the site must give the same kilograms as Python."""

import json
import shutil
import subprocess

import numpy as np
import pytest

from webbmodel import montecarlo as mc
from webbmodel import real_orbit
from webbmodel.__main__ import ROOT
from webbmodel.params import sample


@pytest.mark.skipif(not shutil.which("node"), reason="needs node")
def test_javascript_agrees_with_python():
    n = 300
    x = sample(mc.KEYS, n, 5)
    years = np.random.default_rng(5).uniform(1, 20, n)
    cases = [{"x": {k: float(x[k][i]) for k in x}, "y": float(years[i])} for i in range(n)]
    code = (
        (ROOT / "src/js/engineering/model.js").read_text()
        + """
    const d=JSON.parse(require('fs').readFileSync(0,'utf8'));
    console.log(JSON.stringify(d.cases.map(c=>MODEL.steer(c.x,d.g,c.y))))"""
    )
    out = json.loads(
        subprocess.run(
            ["node", "-e", code],
            input=json.dumps(
                {"cases": cases, "g": {"webb": real_orbit.gains(), "tanker": real_orbit.gains(real_orbit.TANKER_CONE)}}
            ),
            capture_output=True,
            text=True,
            check=True,
        ).stdout
    )
    for case in mc.CASES:
        base, total = mc.masses(x, case, years)
        assert np.allclose([o["refill"] for o in out], base, rtol=1e-12)
        assert np.allclose([o[case] for o in out], total, rtol=1e-12)
