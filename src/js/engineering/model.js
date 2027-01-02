// The fuel sum behind the sliders. It repeats webbmodel/montecarlo.py, masses(), and tests/test_browser_sum.py
// checks that the two agree. Inputs and the orbit's error gains (g) come from docs/results.json.
const MODEL = {
  G0: 9.80665,
  burn(m, dv, isp) {
    return m * -Math.expm1(-dv / (isp * this.G0));
  },
  steer(x, g, years) {
    const P = 1361 / 1.01009 ** 2 / 299792458,
      th = (x.tilt * Math.PI) / 180,
      M = x.webb_mass,
      m = x.tanker_mass;
    const refill = this.burn(M, x.upkeep * years, x.isp_webb) + x.unload * years;
    const shift = (m * x.arm) / (M + m),
      shield = P * 161 * x.shield_absorb * shift * Math.cos(th) * Math.sin(th),
      body = P * x.tanker_sunlit * 1.3 * (x.arm - shift) * Math.sin(th),
      twist = Math.abs(shield) + Math.abs(body);
    const per = 1 / (x.unload_arm * x.isp_mono * this.G0),
      steady = twist * 365.25 * 86400 * per,
      mixed = Math.min(((365.25 * (twist * 86400) ** 2) / 95) * per, steady);
    const sq = (a, b) => (a * b) ** 2,
      parts = q => {
        const side = sq(q.side_dv, x.side_dv);
        return [
          sq(q.od_vel, x.od_vel) + sq(q.od_pos, x.od_pos) + side * (1 - x.side_real),
          sq(q.srp_err, x.srp_err) + side * x.side_real,
          sq(q.mu_dv, x.mu_dv),
        ];
      },
      [track, sun, kick] = parts(g.webb),
      [track2, sun2, kick2] = parts(g.tanker);
    const one = (extra, same) => {
      const r = same
        ? 1
        : Math.sqrt(
            (track2 + (sun2 + kick2 * (1 + extra / x.unload)) * (M / (M + m)) ** 2) / (track + sun + kick),
          );
      return this.burn(M + m, x.upkeep * r * years, x.isp_tanker) + (x.unload + extra) * years;
    };
    return { refill, simple: one(0, true), full: one(mixed), worst: one(steady), shift };
  },
};
