// The engineering page: sliders, five small charts, two-way comparison and the input filter
{
  const D = RESULTS,
    S = $('model'),
    X = { ...D.x },
    f = (x, d = 0) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const tick = (a, b, n) => {
    const r = (b - a) / n,
      p = 10 ** Math.floor(Math.log10(r)),
      s = [1, 2, 5, 10].find(k => k * p >= r) * p,
      o = [];
    for (let v = Math.ceil(a / s) * s; v <= b + 1e-9; v += s) o.push(v);
    return o;
  };
  // one chart: lines and bands on plain or log axes. Returns the two scales
  function plot(id, o) {
    const el = $(id),
      W = Math.max(150, el.clientWidth),
      H = o.h || Math.min(340, Math.max(240, W * 0.62)),
      l = o.l ?? 46,
      r = o.r ?? 14,
      t = 24,
      b = 42,
      L = Math.log10;
    const sx = o.lx
        ? v => l + ((L(v) - L(o.x[0])) / (L(o.x[1]) - L(o.x[0]))) * (W - l - r)
        : v => l + ((v - o.x[0]) / (o.x[1] - o.x[0])) * (W - l - r),
      sy = o.ly
        ? v => H - b - ((L(v) - L(o.y[0])) / (L(o.y[1]) - L(o.y[0]))) * (H - t - b)
        : v => H - b - ((v - o.y[0]) / (o.y[1] - o.y[0])) * (H - t - b);
    const lg = (a, c) => {
        const q = [];
        for (let e = Math.ceil(L(a) - 1e-9); e <= L(c) + 1e-9; e++) q.push(10 ** e);
        return q;
      },
      tx = o.tx || (o.lx ? lg(...o.x) : tick(...o.x, W < 400 ? 4 : 6)),
      ty = o.ty || (o.ly ? lg(...o.y) : tick(...o.y, 5)),
      nm = o.nf || (v => f(v, v && Math.abs(v) < 1 ? Math.min(3, Math.ceil(-L(Math.abs(v)))) : 0));
    const path = p =>
      p.map((q, i) => (i ? 'L' : 'M') + sx(q[0]).toFixed(1) + ' ' + sy(q[1]).toFixed(1)).join('');
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" aria-hidden="true">${ty.map(v => `<path class="gl" d="M${l} ${sy(v)}H${W - r}"/><text x="${l - 8}" y="${sy(v) + 4}" text-anchor="end">${nm(v)}</text>`).join('')}${tx.map(v => `<text x="${sx(v)}" y="${H - b + 20}" text-anchor="middle">${nm(v)}</text>`).join('')}<path class="ax" d="M${l} ${H - b}H${W - r}"/><text x="${l - 38 < 0 ? 0 : l - 38}" y="11">${o.yl}</text><text x="${W - r}" y="${H - 4}" text-anchor="end">${o.xl}</text>${(o.bands || []).map(q => `<path d="${path(q.p.concat(q.q.slice().reverse()))}Z" fill="${q.c}" opacity=".28"/>`).join('')}${o.lines.map(q => `<path d="${path(q.p)}" fill="none" stroke="${q.c}" stroke-width="2" stroke-linejoin="round" ${q.d ? 'stroke-dasharray="6 5"' : ''}/>`).join('')}${o.more ? o.more(sx, sy, W, H) : ''}</svg>`;
    el.setAttribute('aria-label', o.say);
    return [sx, sy];
  }
  const val = () =>
    S.querySelectorAll('.msl input').forEach(i => {
      X[i.dataset.k] = +i.value;
      const u = i.dataset.u;
      $('o_' + i.dataset.k).textContent = f(+i.value, +i.step < 1 ? 1 : 0) + (u === '%' ? '%' : ' ' + u);
    });
  function fuel() {
    val();
    const y = X.years,
      at = k => MODEL.steer(X, D.g, k),
      m = at(y),
      K = [...Array(21).keys()],
      all = K.map(at),
      ln = k => K.map(i => [i, all[i][k]]),
      top = Math.max(all[20].worst, all[20].simple, all[20].refill) * 1.05,
      pc = v => {
        const q = Math.round(100 * (v / m.refill - 1));
        return q === 0 ? 'about the same' : Math.abs(q) + '% ' + (q > 0 ? 'more' : 'less');
      };
    const say = `Over ${y} years, refilling takes ${f(m.refill)} kg. Steering takes ${f(m.full)} kg (${pc(m.full)}), or ${f(m.worst)} kg at worst (${pc(m.worst)}). By the simple rule it takes ${f(m.simple)} kg (${pc(m.simple)}).`;
    $('m_out').textContent = say;
    plot('g_fuel', {
      x: [0, 20],
      y: [0, top],
      xl: 'Years',
      yl: 'kg of propellant',
      say: 'Line chart of propellant against years. ' + say,
      bands: [{ p: ln('full'), q: ln('worst'), c: 'var(--b)' }],
      lines: [
        { p: ln('simple'), c: 'var(--b)', d: 1 },
        { p: ln('refill'), c: 'var(--a)' },
      ],
      more: (sx, sy) =>
        `<path d="M${sx(y)} ${sy(0)}V${sy(top)}" stroke="var(--mute)" stroke-dasharray="2 4"/><circle cx="${sx(y)}" cy="${sy(m.refill)}" r="5" fill="var(--a)" stroke="var(--bg)" stroke-width="2"/><circle cx="${sx(y)}" cy="${sy(m.simple)}" r="5" fill="var(--b)" stroke="var(--bg)" stroke-width="2"/>`,
    });
  }
  function orbit() {
    const d = +$('m_day').value,
      P = D.path,
      M = 1e5,
      q = P[d / 2],
      mx = 8.9;
    $('o_day').textContent = d;
    const draw = (id, i, j, xl, yl, say) => {
      const w = $(id).clientWidth,
        h = Math.max(190, w * 0.8),
        s = mx,
        t = (s * (h - 66)) / (w - 40);
      plot(id, {
        h,
        l: 34,
        r: 6,
        x: [-s, s],
        y: [-t, t],
        tx: [-5, 0, 5],
        ty: [-5, 0, 5],
        xl,
        yl,
        say,
        lines: [{ p: P.map(k => [k[i] / M, k[j] / M]), c: 'var(--a)' }],
        more: (sx, sy) =>
          `<path d="M${sx(0) - 5} ${sy(0)}h10M${sx(0)} ${sy(0) - 5}v10" stroke="var(--ink)"/><text class="lb" x="${sx(0) + 8}" y="${sy(0) + 16}">L2</text>${D.nasa.map(k => `<circle cx="${sx(k[i] / M)}" cy="${sy(k[j] / M)}" r="3.5" fill="none" stroke="var(--ink)"/>`).join('')}<circle cx="${sx(q[i] / M)}" cy="${sy(q[j] / M)}" r="6.5" fill="var(--b)" stroke="var(--bg)" stroke-width="2"/>`,
      });
    };
    draw('g_top', 1, 0, 'Sideways', 'From above', 'Webb’s loop around L2 seen from above');
    draw('g_side', 1, 2, 'Sideways', 'From Earth', 'Webb’s loop around L2 as seen from Earth');
    $('day_t').textContent =
      `Webb is ${f(Math.round(Math.hypot(...q) / 1e3) * 1e3)} km from L2. Axes are in 100,000 km. The line is our path, from 20 December 2023. The circles are NASA’s positions for the real Webb during 2023 and January 2024.`;
  }
  function rest() {
    plot('g_grow', {
      x: [0, 180],
      y: [1, 1e4],
      ly: 1,
      l: 54,
      tx: [0, 30, 60, 90, 120, 150, 180],
      xl: 'Days with no steering',
      yl: 'km, likely error',
      say:
        'Line chart: the likely error in place grows from ' +
        f(D.km[0]) +
        ' km after 7 days to ' +
        f(D.km.at(-1)) +
        ' km after 180 days',
      lines: [{ p: D.days.map((d, i) => [d, D.km[i]]), c: 'var(--a)' }],
    });
    const lo = 1e-5,
      p = D.hz.map((h, i) => [h, D.f[i]]).filter(q => q[1] >= lo && q[1] <= 1e4);
    plot('g_shake', {
      x: [0.1, 100],
      y: [lo, 1e4],
      lx: 1,
      ly: 1,
      l: 62,
      ty: [1e-4, 1e-2, 1, 100, 1e4],
      nf: v => (v >= 1 ? f(v) : String(v)),
      xl: 'Shakes a second',
      yl: 'Newtons allowed',
      say: 'Line chart on log axes: the largest shake allowed is tiny below about 1 shake a second, lowest near 1, and rises steeply above it',
      lines: [{ p, c: 'var(--b)' }],
      more: (sx, sy) =>
        `<path d="M${sx(1)} ${sy(lo)}V${sy(1e4)}" stroke="var(--mute)" stroke-dasharray="2 4"/><text class="lb" x="${sx(1) + 10}" y="${sy(3e-5)}">Webb’s soft mount</text>`,
    });
  }
  const draw = () => {
    if (S.classList.contains('show')) {
      fuel();
      orbit();
      rest();
    }
  };
  S.querySelectorAll('.msl input').forEach(i => i.addEventListener('input', fuel));
  $('m_day').addEventListener('input', orbit);
  $('m_reset').onclick = () => {
    S.querySelectorAll('.msl input').forEach(i => (i.value = i.defaultValue));
    fuel();
  };
  const A = $('c_first'),
    B = $('c_second'),
    cmp = () => {
      const on = [A.value, B.value];
      S.querySelectorAll('#tt [data-o]').forEach(c => (c.hidden = !on.includes(c.dataset.o)));
    };
  for (const [a, b] of [
    [A, B],
    [B, A],
  ])
    a.onchange = () => {
      if (a.value === b.value) b.value = [...b.options].find(o => o.value !== a.value).value;
      cmp();
    };
  cmp();
  $('kf').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    $('kf')
      .querySelectorAll('button')
      .forEach(q => {
        q.classList.toggle('on', q === b);
        q.setAttribute('aria-pressed', q === b);
      });
    S.querySelectorAll('#pt tbody tr').forEach(
      r => (r.hidden = !!b.dataset.f && r.dataset.k !== b.dataset.f),
    );
  };
  let wide = 0;
  new ResizeObserver(() => {
    const w = S.clientWidth;
    if (w !== wide) {
      wide = w;
      requestAnimationFrame(draw);
    }
  }).observe(S);
  addEventListener('hashchange', () => requestAnimationFrame(draw));
  draw();
}
