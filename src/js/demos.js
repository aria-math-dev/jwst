// small beginner demos
const picks = (id, L, f) =>
  L.forEach((x, i) => {
    const b = document.createElement('button');
    b.className = 'round';
    b.textContent = x[0];
    b.onclick = () => {
      [...$(id + 'b').children].forEach(y => {
        y.classList.toggle('on', y === b);
        y.setAttribute('aria-pressed', y === b);
      });
      $(id + 't').innerHTML = x[1];
      f && f(i);
      soften($(id + 'v'), $(id + 't'));
    };
    $(id + 'b').append(b);
    if (!i) b.click();
  });
{
  const f = () => {
    const a = ($('lf').value * Math.PI) / 180,
      x = 95.2 + 57 * Math.cos(a),
      y = 57 * Math.sin(a);
    $('lw1').setAttribute('d', `M305.2 140L${210 + x} ${140 + y}`);
    $('lw2').setAttribute('d', `M114.8 140L${210 - x} ${140 + y}`);
    $('lft').innerHTML =
      Math.hypot(x, y) < 112
        ? '<b>It fits.</b> This is how Webb was packed for launch.'
        : '<b>Too wide.</b> The wings stick out of the nose cone. Keep folding.';
  };
  $('lf').oninput = f;
  f();
}
picks(
  'ch',
  [
    ['Bigger mirror', 'Sees fainter things, but everything else gets harder.'],
    ['Thicker sunshield', 'Sounds safer, but it carries heat and weighs more.'],
    ['Move closer to Earth', 'Astronauts could visit, but Earth would warm it.'],
    ['More backup parts', 'Fewer single failures, but less room for science.'],
  ],
  i => {
    const E = [
      [
        ['Faint light', 1],
        ['Weight', -1],
        ['Fits in rocket', -1],
        ['Folding', -1],
      ],
      [
        ['Strength', 1],
        ['Weight', -1],
        ['Cold', -1],
        ['Folding', -1],
      ],
      [
        ['Repair visits', 1],
        ['Cold', -1],
        ['Clear view', -1],
        ['Steady temperature', -1],
      ],
      [
        ['Safety', 1],
        ['Weight', -1],
        ['Cost', -1],
        ['Space on board', -1],
      ],
    ];
    $('chv').innerHTML = E[i]
      .map(
        ([n, v]) =>
          `<div><span>${n}</span><b class="${v > 0 ? 'up' : 'dn'}">${v > 0 ? 'Better' : 'Worse'}</b></div>`,
      )
      .join('');
  },
);
picks(
  'or',
  [
    ['At L2', '<b>One shield is enough.</b> The Sun, Earth and Moon are all on the same side.'],
    ['At L1', '<b>One shield is not enough.</b> The Sun is on one side and warm Earth is on the other.'],
  ],
  i => {
    const b = (x, r, c, n) =>
        `<circle cx="${x}" cy="70" r="${r}" fill="${c}"/><text x="${x}" y="130" text-anchor="middle">${n}</text>`,
      sh = x =>
        `<path d="M${x} 30V110" stroke="var(--red)" stroke-width="6"/><circle cx="${x + 26}" cy="70" r="9" fill="#d8a530"/><text x="${x + 26}" y="130" text-anchor="middle">Webb</text>`;
    $('orv').innerHTML =
      b(40, 28, '#e0a526', 'Sun') +
      (i
        ? sh(190) +
          b(350, 15, '#3b73c4', 'Earth') +
          '<path d="M330 70H232m10-8l-10 8 10 8" fill="none" stroke="var(--red)" stroke-width="3"/>'
        : b(200, 15, '#3b73c4', 'Earth') + sh(320));
  },
);
picks(
  'mt',
  [
    ['Plain Kapton', '<b>Most sunlight goes straight through.</b> Strong, but not a shield yet.'],
    ['Add aluminium', '<b>Most sunlight bounces off.</b> A little is absorbed and warms the film.'],
    [
      'Add silicon',
      '<b>The absorbed heat is sent back out.</b> This coat is only on the two hottest layers.',
    ],
  ],
  i => {
    const ray = (x, y1, x2, y2, c) =>
        `<path d="M${x} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="4"/><circle cx="${x2}" cy="${y2}" r="6" fill="${c}"/>`,
      S = '#e0a526',
      H = 'var(--hot)';
    $('mtv').innerHTML =
      '<text x="10" y="20">Sunlight</text><rect x="40" y="110" width="340" height="16" fill="#c98a2b"/>' +
      (i ? '<rect x="40" y="102" width="340" height="8" fill="#c9ced8"/>' : '') +
      (i > 1 ? '<rect x="40" y="96" width="340" height="6" fill="var(--pink)"/>' : '') +
      [90, 190, 290]
        .map((x, k) =>
          i
            ? ray(x, 20, x + 22, i > 1 ? 92 : 98, S) + ray(x + 26, i > 1 ? 92 : 98, x + 50, 30, S)
            : ray(x, 20, x + 50, 190, S),
        )
        .join('') +
      (i > 1
        ? [150, 250, 350]
            .map(
              x => `<path d="M${x} 90q-8 -10 0 -20t0 -20t0 -20" fill="none" stroke="${H}" stroke-width="3"/>`,
            )
            .join('')
        : '');
  },
);
picks(
  'co',
  [
    ['Room temperature', 'About 300 K. The pumps sit on the warm side.'],
    ['Behind the shield', 'About 40 K, with no machine at all. The sunshield does this.'],
    ['After the pulse tube', 'Just below 20 K. Pressure waves in helium carry heat away.'],
    ['After the last stage', 'About 6 K. Helium expands through a tiny opening. MIRI can now see.'],
  ],
  i => {
    const k = [300, 40, 20, 6][i];
    $('cob').setAttribute('width', Math.max(5, k * 1.4));
    $('cov').setAttribute('x', Math.min(330, k * 1.4 + 4));
    $('cov').textContent = k + ' K, ' + (k - 273) + ' °C';
  },
);
{
  const f = () => {
    const d = +$('mm').value,
      s = (6.5 / d) ** 2;
    $('mmo').textContent = d.toFixed(1) + ' m';
    $('mmt').innerHTML =
      `<b>One photon every ${s < 1.05 ? 'second' : s < 90 ? Math.round(s) + ' seconds' : (s / 60).toFixed(1) + ' minutes'}</b> from a very faint galaxy. Webb, at 6.5 m, catches about one a second.`;
  };
  $('mm').oninput = f;
  f();
}
picks(
  'pr',
  [
    [
      'Stay near L2',
      '<b>A larger thruster fires.</b> It uses both liquids. This happens about every six weeks.',
    ],
    ['Slow the wheels', '<b>Small thrusters fire.</b> They use hydrazine only.'],
    ['Turn to a new star', '<b>No thruster fires.</b> The wheels do it with electricity.'],
  ],
  i => {
    const tank = (x, c, n, on) =>
        `<rect x="${x}" y="20" width="90" height="70" rx="30" fill="${on ? c : 'var(--tint)'}" stroke="var(--ink)" stroke-width="2"/><text x="${x + 45}" y="60" text-anchor="middle">${n}</text>`,
      pipe = (d, on) =>
        `<path d="${d}" fill="none" stroke="${on ? 'var(--red)' : 'var(--line)'}" stroke-width="5"/>`,
      th = (x, w, n, on) =>
        `<path d="M${x - w} 130h${2 * w}l${w / 2} 26h${-3 * w}z" fill="var(--mute)"/>${on ? `<path d="M${x - w} 158h${2 * w}L${x} 198z" fill="var(--red)"/>` : ''}<text x="${x + w * 2 + 6}" y="150">${n}</text>`;
    $('prv').innerHTML =
      pipe('M95 90V130', i < 1) +
      pipe('M235 90V110H95', i < 1) +
      pipe('M95 110V108H290V130', 0) +
      (i === 1 ? pipe('M95 90V118H290V130', 1) : '') +
      tank(50, 'var(--pink)', 'Hydrazine', i < 2) +
      tank(190, '#c9ced8', 'Oxidiser', i < 1) +
      th(95, 16, 'Large', i < 1) +
      th(290, 9, 'Small', i === 1);
  },
);

// sunshield lab: what it is made of, heat camera, where the heat goes
{
  const LI = [
      [
        'Layer 1',
        '0.05 mm',
        'The thickest sheet, and the only one the Sun touches. It has an aluminium coat, and a silicon coat on the Sun side that looks pink.',
        'about 85 °C',
      ],
      [
        'Layer 2',
        '0.025 mm',
        'Half as thick. It also has the pink silicon coat, because it is the second hottest. Silicon is good at sending heat back out.',
        'cooler than layer 1',
      ],
      [
        'Layer 3',
        '0.025 mm',
        'Aluminium coat only. From here on, bouncing heat away is enough.',
        'cooler again',
      ],
      ['Layer 4', '0.025 mm', 'Aluminium coat only. It is a little smaller than the layer below it.', 'cold'],
      [
        'Layer 5',
        '0.025 mm',
        'The smallest and coldest sheet, and the only one the mirror can see.',
        'about −233 °C',
      ],
    ],
    SC = ['#e39bb0', '#d9afc0', '#b9bfcd', '#c8cdd9', '#dde1ea'],
    HC = ['#ffe14a', '#ff9a2e', '#e0452f', '#8a2560', '#3d1a66'];
  const crease = [...Array(46)]
    .map((_, k) => {
      const a = Math.sin(k * 12.9898) * 43758.5453,
        f = a - Math.floor(a),
        b = (f * 9973) % 1,
        c = (f * 7919) % 1;
      return `M${f * 260} ${b * 176}l${c * 34 - 17} ${((f * 31) % 1) * 22 - 11}l${b * 26 - 9} ${c * 14 - 7}`;
    })
    .join('');
  let tab = 0,
    pickd = 0,
    nl = 5,
    ang = 7;
  const st = $('shs'),
    pn = $('shp'),
    beam = (d, c = '#ffb347') => `<path class="bead" d="${d}" stroke="${c}"/>`,
    tx = (x, y, t, a = '', s = 17) =>
      `<text x="${x}" y="${y}" ${(a.match(/text-anchor="\w+"/) || [''])[0]} style="font-size:${s}px;fill:${(a.match(/fill="(.+?)"/) || [, '#fff'])[1]}${a.includes('font-weight') ? ';font-weight:600' : ''}">${t}</text>`;
  const made = () => {
    let o =
      '<defs><pattern id="rs" width="276" height="186" patternUnits="userSpaceOnUse"><path d="' +
      [0, 1, 2, 3, 4, 5].map(k => `M0 ${k * 31}H276M${k * 46} 0V186`).join('') +
      '" stroke="#5b6480" stroke-opacity=".4"/><path d="' +
      crease +
      '" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.3"/></pattern></defs>';
    for (let i = 0; i < 5; i++) {
      const a = 54 + i * 30,
        b = 706 - i * 30,
        y = 416 - i * 68,
        d = `M${a} ${y}Q380 ${y - 58} ${b} ${y}L${b - 42} -90H${a + 42}Z`;
      o += `<g class="sl${i === pickd ? ' on' : ''}" data-i="${i}"><path d="${d}" fill="${SC[i]}"/><path d="${d}" fill="url(#rs)"/>${tx(380, y - 44, `${LI[i][0]}: ${LI[i][1]}`, 'text-anchor="middle" fill="#10213d" font-weight="600"', 19)}</g>`;
    }
    return o + tx(380, 452, 'The Sun is on this side', 'text-anchor="middle" fill="#ffe3a0"');
  };
  const cam = () => {
    const g = Math.min(4, nl - 1),
      c = HC[g];
    let o = '';
    for (const x of [150, 300, 460, 610])
      o +=
        beam(`M${x} 460V${330 + Math.abs(x - 380) * -0.09}`) +
        beam(`M${x} ${330 + Math.abs(x - 380) * -0.09}L${x + (x - 380) * 0.5} 460`);
    o += `<g fill="${c}" stroke="${c}"><path d="M352 84L378 62V212L352 190Z"/><path d="M378 70L540 120M378 200L540 130" stroke-width="5" fill="none"/><circle cx="542" cy="125" r="11"/><path d="M308 104H350V178H308Z"/><path d="M362 190H376V290H362Z"/></g>`;
    for (let i = 0; i < nl; i++) {
      const w = 330 - i * 12,
        y = 322 - i * 9,
        e = i * 15;
      o += `<path d="M${380 - w} ${y - 16 - e}Q380 ${y + 14} ${380 + w} ${y - 16 - e}L${380 + w - 5} ${y - 22 - e}Q380 ${y + 6} ${380 - w + 5} ${y - 22 - e}Z" fill="${HC[i]}" ${i ? '' : 'filter="url(#gl)"'}/>`;
    }
    return (
      '<defs><filter id="gl" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><linearGradient id="hg2" x2="0" y2="1">' +
      HC.map((h, i) => `<stop offset="${i / 4}" stop-color="${h}"/>`).join('') +
      '</linearGradient></defs>' +
      o +
      '<path d="M338 332H420V372H338Z" fill="#ffc02e"/><rect x="28" y="40" width="16" height="170" fill="url(#hg2)" stroke="#fff" stroke-width="1.5"/>' +
      tx(54, 54, 'Hot, about 85 °C', 'fill="#fff"') +
      tx(54, 208, 'Cold, about −233 °C', 'fill="#fff"') +
      tx(380, 446, 'Sunlight', 'text-anchor="middle" fill="#ffe3a0"')
    );
  };
  // real mirror reflection between two sheets that open by ang degrees
  const trace = (x, y0, s0, s1) => {
    const l = [s0, s1].map(s => (s * Math.PI) / 180),
      Y = [y0, y0 - 38],
      X0 = 120,
      wall = k => ({ m: -Math.tan(l[k]), c: Y[k] + Math.tan(l[k]) * X0 });
    let p = [x, wall(0).m * x + wall(0).c],
      d = [0.07, -1],
      k = 1,
      P = [p],
      n = 0;
    while (n < 60) {
      const w = wall(k),
        t = (w.m * p[0] + w.c - p[1]) / (d[1] - w.m * d[0]),
        q = [p[0] + t * d[0], p[1] + t * d[1]];
      if (!(t > 0) || q[0] > 600 || q[0] < X0) break;
      P.push(q);
      n++;
      const L = Math.hypot(1, w.m),
        T = [1 / L, w.m / L],
        dt = d[0] * T[0] + d[1] * T[1];
      d = [2 * dt * T[0] - d[0], 2 * dt * T[1] - d[1]];
      p = q;
      k = 1 - k;
    }
    const u = (Math.min(700, Math.max(640, 600 + 60)) - p[0]) / Math.max(0.05, d[0]),
      out = d[0] > 0.3;
    P.push(out ? [p[0] + u * d[0], p[1] + u * d[1]] : p);
    return { P, n, out };
  };
  const bounce = () => {
    let o = '',
      n0 = 0,
      out = 1;
    const sl = i => i * ang;
    for (let i = 0; i < 4; i++) {
      const r = trace(190, 372 - i * 38, sl(i), sl(i + 1));
      if (!i) ((n0 = r.n), (out = r.out));
      o += `<path d="M${r.P.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#fff" stroke-width="${5.5 - i * 1.4}" stroke-linejoin="round" ${r.out ? `marker-end="url(#ar)"` : ''}/>`;
    }
    for (let i = 0; i < 5; i++) {
      const a = (sl(i) * Math.PI) / 180,
        y = 372 - i * 38;
      o =
        `<path d="M120 ${y}L${120 + 480 * Math.cos(a)} ${y - 480 * Math.sin(a)}" stroke="${SC[i]}" stroke-width="${i ? 5 : 9}" stroke-linecap="round"/>` +
        o;
    }
    for (const x of [220, 360, 500])
      o += beam(`M${x} 462V384`, '#ffe3a0') + beam(`M${x} 384L${x + 46} 462`, '#ffe3a0');
    $('bn').innerHTML = out
      ? `<b>${n0} bounces, then it is out.</b> Each bounce turns the heat a little more toward the open edge.`
      : `<b>${n0 > 58 ? 'More than 50' : n0} bounces and still inside.</b> Between flat sheets, heat keeps hitting the next layer and warming it.`;
    return (
      '<defs><marker id="ar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#fff"/></marker></defs>' +
      tx(104, 376, '1', 'text-anchor="end" fill="#fff"') +
      tx(104, 224, '5', 'text-anchor="end" fill="#fff"') +
      o +
      tx(28, 50, 'Cold side, telescope', 'fill="#fff"') +
      tx(736, 452, 'Sunlight', 'text-anchor="end" fill="#ffe3a0"')
    );
  };
  const dr = () => {
    st.innerHTML = [made, cam, bounce][tab]();
    $('shw').classList.toggle('hot', tab === 1);
    st.querySelectorAll('.sl').forEach(
      g =>
        (g.onclick = () => {
          pickd = +g.dataset.i;
          show();
        }),
    );
  };
  const show = () => {
    if (tab === 0) {
      const l = LI[pickd];
      pn.innerHTML = `<h3>${l[0]}</h3><p>${l[2]}</p><p><b>Thickness:</b> ${l[1]}<br><b>Aluminium coat:</b> about 0.0001 mm<br><b>Silicon coat:</b> ${pickd < 2 ? 'about 0.00005 mm' : 'none'}<br><b>Temperature:</b> ${l[3]}</p><div class="chips">${LI.map((_, i) => `<button class="round${i === pickd ? ' on' : ''}" aria-pressed="${i === pickd}">Layer ${i + 1}</button>`).join('')}</div>`;
      [...pn.querySelectorAll('button')].forEach(
        (b, i) =>
          (b.onclick = () => {
            pickd = i;
            show();
            pn.querySelectorAll('button')[i]?.focus();
          }),
      );
    }
    if (tab === 1) {
      pn.innerHTML =
        '<h3>See it with a heat camera</h3><p>Sunlight hits layer 1. It bounces most of it away, but the rest makes it glow with heat.</p><label class="sl" for="nlr">Number of layers: <b id="nlv"></b><input type="range" id="nlr" min="1" max="5"></label><p id="nlt" aria-live="polite"></p><p class="cap">Colours show the idea. Only the 85 °C and −233 °C ends are real values.</p>';
      const f = () => {
        nl = +$('nlr').value;
        $('nlv').textContent = nl;
        $('nlt').innerHTML = [
          '<b>The telescope glows too.</b> The hot sheet shines its heat straight at the mirror.',
          '<b>Better, but still hot.</b> Layer 2 takes the glow and passes on less.',
          '<b>Getting cooler.</b> Each extra gap loses more heat to space.',
          '<b>Nearly there.</b> Most of the heat has gone.',
          '<b>Cold enough.</b> The mirror only sees the coldest sheet. This is the real Webb.',
        ][nl - 1];
        dr();
      };
      $('nlr').value = nl;
      $('nlr').oninput = f;
      f();
    }
    if (tab === 2) {
      pn.innerHTML =
        '<h3>Where the heat goes</h3><p>Each white line is heat bouncing in the gap between two sheets. Lines get thinner because less heat reaches each gap.</p><label class="sl" for="anr">Angle between sheets: <b id="anv"></b><input type="range" id="anr" min="0" max="10"></label><p id="bn" aria-live="polite"></p><p class="cap">Real reflection, with the angles drawn larger than on Webb.</p>';
      const f = () => {
        ang = +$('anr').value;
        $('anv').textContent = ang ? ang + '°' : 'flat';
        dr();
      };
      $('anr').value = ang;
      $('anr').oninput = f;
      f();
    } else if (tab === 0) dr();
    document.querySelectorAll('#shw .vw button').forEach((b, i) => {
      b.classList.toggle('on', i === tab);
      b.setAttribute('aria-pressed', i === tab);
    });
  };
  document.querySelectorAll('#shw .vw button').forEach(
    (b, i) =>
      (b.onclick = () => {
        tab = i;
        show();
      }),
  );
  show();
}
// push a stick, push a string
{
  let c = [],
    was = 0;
  const f = () => {
    const v = +$('psr').value;
    if (!was || v < 4) c = [1, 2, 3, 4].map(k => (Math.random() * 2 - 1) / k);
    was = v;
    $('stick').setAttribute('x', 30 + v * 1.1);
    const end = 330 - v * 0.25,
      A = Math.sqrt(v) * 9;
    let d = '';
    for (let i = 0; i <= 60; i++) {
      const u = i / 60,
        x = 30 + v * 1.1 + (end - 30 - v * 1.1) * u,
        y = 130 + A * c.reduce((a, q, k) => a + q * Math.sin(Math.PI * (k + 1) * u * 1.0), 0);
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    $('strg').setAttribute('d', d);
    $('psh').setAttribute('transform', `translate(${v * 1.1} 0)`);
    $('pst').innerHTML =
      v < 4
        ? 'Push both from the left.'
        : '<b>The stick goes where you expect. The string does not.</b> Slide back and push again: the string bends a new way each time.';
  };
  $('psr').oninput = f;
  f();
}
// 107 release pins
{
  const g = $('pins');
  g.innerHTML = '<i></i>'.repeat(107);
  const P = [...g.children];
  let tm = 0;
  const go = bad => {
    clearInterval(tm);
    P.forEach(p => (p.className = ''));
    $('pinT').textContent = 'Releasing…';
    let i = 0;
    const end = () => {
        clearInterval(tm);
        $('pinT').innerHTML =
          bad < 0
            ? '<b>All 107 are open.</b> The sheets are free, and the booms can pull. This is what happened on 31 December 2021.'
            : `<b>Pin ${bad + 1} is stuck.</b> The sheets stay caught, and nobody can go and free them.`;
      },
      step = () => {
        if (i === bad) {
          P[i].className = 'bad';
          SFX.ui('touch');
          return end();
        }
        if (i > 106) return end();
        P[i++].className = 'off';
        if (i % 5 === 1) SFX.ui('tick', i / 107);
        if (i === 107) SFX.ui('chord');
      };
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) {
      while (i < 107 && i !== bad) P[i++].className = 'off';
      step();
    } else tm = setInterval(step, 22);
  };
  $('pinA').onclick = () => go(-1);
  $('pinB').onclick = () => go(20 + Math.floor(Math.random() * 80));
}

picks(
  'fu',
  [
    ['The fuel runs low', 'Fuel is the one thing that no spare part can replace.'],
    ['A camera gets old', 'Better cameras are invented every few years.'],
    ['A wheel fails', 'Without enough wheels, a telescope cannot aim.'],
  ],
  i => {
    const E = [
      [
        ['Hubble', 'It carries no fuel', 1],
        ['Webb', 'The mission ends', -1],
      ],
      [
        ['Hubble', 'Astronauts fitted new ones', 1],
        ['Webb', 'Keeps the old one', -1],
      ],
      [
        ['Hubble', 'Astronauts could replace them', 1],
        ['Webb', 'Works on with the other five', 1],
      ],
    ];
    $('fuv').innerHTML = E[i]
      .map(([n, v, g]) => `<div><span>${n}</span><b class="${g > 0 ? 'up' : 'dn'}">${v}</b></div>`)
      .join('');
  },
);
