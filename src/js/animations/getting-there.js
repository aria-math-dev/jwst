SCENES.webb = {
  says: [
    'Light leaves a very early galaxy as short waves.',
    'While it travels, space itself stretches.',
    'The stretched wave arrives as infrared, which Webb can see.',
  ],
  needs: ['early-galaxy', 'webb-three-quarter', 'photos/webb.webp'],
  draw: t => {
    const s = sm(t, 0.12, 0.85),
      head = mix(150, 612, sm(t, 0.05, 0.9)),
      length = mix(30, 150, s);
    c.fillStyle = '#000';
    c.fillRect(0, 0, W, H);
    // Webb's own first deep field drifts apart behind the wave
    pic('photos/webb.webp', 400, 225, 860 * mix(1, 1.32, s), { al: 0.85 });
    const calm = c.createLinearGradient(0, 0, 0, H);
    calm.addColorStop(0, '#00000033');
    calm.addColorStop(0.5, '#000000c0');
    calm.addColorStop(1, '#00000099');
    c.fillStyle = calm;
    c.fillRect(0, 0, W, H);
    pic('early-galaxy', 84, 215, 230, { light: true });
    const color = between(
      [
        [150, 110, 255],
        [70, 150, 255],
        [90, 235, 150],
        [255, 205, 70],
        [255, 90, 40],
        [230, 45, 35],
      ],
      s,
    );
    const pts = [];
    for (let x = 118; x <= head; x += 3)
      pts.push([x, 215 + 42 * ramp(x, 118, 170) * Math.sin(((x - head) / length) * TAU)]);
    if (pts.length > 1) beam(pts, color, 4);
    glow(head, 215, 26, color, 0.5);
    pic('webb-three-quarter', 690, 240, 290);
    text('Early galaxy', 90, 318, 20, PALE);
    text('Webb', 690, 336, 20, GOLD);
    const k = css(color.map(v => mix(v, 255, 0.45)));
    say(
      s,
      [
        [0, 'short wave (ultraviolet)', k],
        [0.33, 'longer (visible)', k],
        [0.85, 'longest (infrared)', k],
      ],
      390,
      385,
      27,
      0.03,
    );
  },
};

SCENES.launch = {
  says: [
    'An Ariane 5 rocket lifts off from French Guiana.',
    'High up, the nose cone splits and falls away.',
    'The last stage lets Webb go on its way to L2.',
  ],
  needs: [
    'rocket-first-stage',
    'rocket-upper-stage',
    'rocket-booster',
    'rocket-nose-left',
    'rocket-nose-right',
    'webb-folded',
    'smoke',
    'earth-edge',
  ],
  draw: t => {
    const up = sm(t, 0.1, 0.36);
    space(up);
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, css([42, 84, 140], 1 - up));
    sky.addColorStop(1, css([158, 186, 210], 1 - sm(t, 0.16, 0.4)));
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    pic('earth-edge', 400, mix(600, 372, sm(t, 0.3, 0.55)), 1060, { al: sm(t, 0.3, 0.46) });

    // the camera moves in once the rocket has left the air. m: stage units for one metre
    const near = sm(t, 0.36, 0.48),
      m = mix(6.6, 13, near),
      x = 400,
      base = mix(mix(400, 352, sm(t, 0, 0.12)), 620, near); // the rocket's foot, 0 m
    const puff = (px, py, w, al, turn) => pic('smoke', px, py, w, { al, turn });
    for (let i = 0; i < 9; i++) {
      const p = frac(rnd(i) + t * 3.4),
        side = rnd(i + 5) * W;
      puff(side, mix(-160, 640, p), 260 + 240 * rnd(i + 8), 0.55 * (1 - sm(t, 0.14, 0.3)), i);
    }
    // exhaust: a white core, an orange sheath and smoke that spreads as it falls behind
    const plume = (px, py, w, long, al) => {
      if (al <= 0) return;
      for (let i = 0; i < 16; i++) {
        const p = frac(i / 16 + t * 16),
          y = py + p * long;
        glow(px + (rnd(i) - 0.5) * w * p * 1.3, y, w * mix(0.95, 2.1, p), [255, 130, 50], al * 0.5 * (1 - p));
      }
      for (let i = 0; i < 12; i++) {
        const p = frac(i / 12 + t * 22);
        glow(px, py + p * long * 0.6, w * mix(0.8, 1.1, p), [255, 236, 200], al * 0.85 * (1 - p) ** 1.4);
      }
    };
    const off = sm(t, 0.28, 0.44), // boosters
      open = sm(t, 0.41, 0.62), // nose cone
      first = sm(t, 0.52, 0.66), // first stage falls back
      free = sm(t, 0.62, 1); // Webb leaves
    const stage = (name, metresUp, tall, px = 0, more = {}) =>
      pic(name, x + px * m, base - metresUp * m + (more.drop || 0), more.wide * m, {
        al: more.al,
        turn: more.turn,
      });
    const burn = ramp(t, 0.01, 0.04);
    if (t < 0.3)
      for (let i = 0; i < 20; i++) {
        const p = frac(rnd(i + 20) + t * 5);
        puff(
          x + (rnd(i + 3) - 0.5) * 120 * p,
          base + 40 + p * 190,
          50 + 170 * p,
          0.5 * (1 - p) * burn * (1 - sm(t, 0.2, 0.3)),
          i * 2 + t * 4,
        );
      }
    plume(x, base + 1 * m, 1.6 * m, 9 * m, burn * 0.8 * (1 - ramp(t, 0.5, 0.56)));
    stage('rocket-first-stage', 15, 36, 0, { wide: 9, drop: first * 420, al: 1 - sm(t, 0.6, 0.68) });
    for (const k of [-1, 1]) {
      const bx = k * (4.3 + off * 9),
        drop = off * off * 300;
      plume(x + bx * m, base + 1.6 * m + drop, 2.4 * m, 15 * m, burn * (1 - ramp(t, 0.27, 0.31)));
      stage('rocket-booster', 15, 36, bx, {
        wide: 4.5,
        drop,
        turn: k * off * 0.5,
        al: 1 - sm(t, 0.37, 0.45),
      });
    }
    plume(x, base - 23.7 * m, 1 * m, 4 * m, 0.7 * ramp(t, 0.57, 0.6) * (1 - ramp(t, 0.62, 0.66)));
    stage('rocket-upper-stage', 15, 36, 0, { wide: 9, drop: free * 150, al: 1 - sm(t, 0.86, 1) * 0.7 });
    pic('webb-folded', x, base - 37.1 * m - free * 30, 6.75 * m);
    for (const k of [-1, 1])
      stage(k < 0 ? 'rocket-nose-left' : 'rocket-nose-right', 39.7, 17, k * open * 11, {
        wide: 6,
        drop: open * open * 300,
        turn: k * open * 0.9,
        al: 1 - sm(t, 0.57, 0.68),
      });
    tag('nose cone', [x - 2 * m, base - 42 * m], [215, 150], ramp(t, 0.14, 0.24) * (1 - sm(t, 0.34, 0.38)));
    tag(
      'Webb, folded',
      [x - 2.2 * m, base - 37 * m],
      [170, 190],
      ramp(t, 0.52, 0.62) * (1 - sm(t, 0.93, 1)),
      GOLD,
    );
    say(
      t,
      [
        [0, 'Lift-off', WHITE],
        [0.38, 'Nose cone opens', WHITE],
        [0.62, 'Webb is released', WHITE],
      ],
      640,
      52,
      27,
    );
  },
};

SCENES.challenges = {
  says: [
    'The mirror is 6.5 m wide, but the nose cone is narrower than 5 m.',
    'So each side wing folds back for launch.',
    'In space the wings swing out and lock.',
  ],
  needs: ['mirror-middle', 'mirror-wing-left', 'mirror-wing-right', 'nose-back'],
  draw: t => {
    const f = sm(t, 0.25, 0.45) - sm(t, 0.7, 0.9), // 1: folded
      r = 39,
      x = 400,
      y = 228,
      metre = r / 0.7585; // stage units
    space(1);
    const cone = 1 - ramp(t, 0.64, 0.72);
    c.globalAlpha = cone;
    c.fillStyle = '#05070b';
    c.fillRect(0, 0, W, H);
    c.globalAlpha = 1;
    pic('nose-back', x, 246, 7.4 * metre, { al: cone });
    // the wings turn on hinges 1.52 m from the middle, so from the front they get narrower
    const turn = Math.cos(f * 1.47),
      hinge = 1.52 * metre;
    for (const [k, name] of [
      [-1, 'mirror-wing-left'],
      [1, 'mirror-wing-right'],
    ]) {
      const dim = tinted(name, `rgba(4,6,12,${(Math.round(f * 12) / 12) * 0.75})`, 'source-atop', 800);
      if (!dim) continue;
      c.save();
      c.translate(x + k * hinge, 0);
      c.scale(turn, 1);
      c.translate(-x - k * hinge, 0);
      mirrorAll(x, y, r, 1, dim);
      c.restore();
    }
    mirrorAll(x, y, r, 1, 'mirror-middle');
    const fits = t < 0.55 ? ramp(f, 0.6, 0.85) : 1,
      wall = between(
        [
          [255, 110, 70],
          [120, 235, 150],
        ],
        fits,
      );
    for (const k of [-1, 1])
      beam(
        [
          [x + k * 2.3 * metre, 22],
          [x + k * 2.3 * metre, 428],
        ],
        wall,
        1.6,
        ramp(t, 0.05, 0.18),
        0.8 * cone,
      );
    say(
      t,
      [
        [0, 'nose cone, under 5 m', PALE],
        [0.68, 'in space, no nose cone', PALE],
      ],
      660,
      52,
      20,
    );
    say(
      t,
      [
        [0, 'Too wide', HOT],
        [0.385, 'It fits', GOOD],
        [0.68, 'Opening', GOOD],
        [0.79, 'Open', GOOD],
      ],
      690,
      225,
      29,
    );
    text('6.5 m mirror', 112, 225, 22, GOLD);
  },
};

SCENES.orbit = {
  says: [
    'Webb sits much farther out than the Moon.',
    'L2 is 1.5 million km from Earth, on the side away from the Sun.',
    'Webb loops around L2 about once every six months.',
  ],
  needs: ['sun', 'earth', 'moon', 'webb-side'],
  draw: t => {
    const y = 240,
      ex = 165,
      lx = 640,
      mx = ex + (lx - ex) * 0.256,
      there = sm(t, 0.15, 0.48),
      a = sm(t, 0.49, 1) * TAU - Math.PI / 2;
    space();
    glow(-30, y, 330, [255, 150, 60], 0.55);
    glow(-30, y, 190, [255, 210, 140], 0.9);
    pic('sun', -30, y, 200);
    glow(-30, y, 130, [255, 220, 160], 0.35);
    line(
      [
        [ex + 42, y],
        [lx, y],
      ],
      sm(t, 0.02, 0.35),
      PALE,
      1.2,
      0.55,
      [2, 7],
    );
    glow(ex - 4, y, 62, [60, 120, 255], 0.28);
    pic('earth', ex, y, 76);
    const loop = ramp(t, 0.45, 0.55),
      at = k => [lx + 50 * Math.cos(k), y + 124 * Math.sin(k)];
    // the loop is seen almost edge on: the near side is brighter
    for (let i = 0; i < 60; i++) {
      const k = (i / 60) * TAU;
      line([at(k), at(k + TAU / 60)], 1, PALE, 1.3, loop * (0.28 + 0.3 * Math.cos(k)));
    }
    if (t > 0.5)
      for (let i = 0; i < 26; i++)
        line([at(a - i * 0.045), at(a - (i + 1) * 0.045)], 1, GOLD, 2.4, (1 - i / 26) * 0.8);
    glow(lx, y, 12, [255, 220, 140], ramp(t, 0.3, 0.35));
    pic('moon', mx, y, 21, { al: ramp(t, 0.08, 0.13) });
    const place = t < 0.5 ? [mix(ex + 60, lx, there), mix(y, y - 124, there)] : at(a);
    pic('webb-side', ...place, 128, { al: ramp(t, 0.14, 0.18) });
    text('Sun', 46, y + 132, 20, GOLD);
    text('Earth', ex, y + 62, 20);
    tag('Moon: 0.38 million km', [mx, y - 15], [mx + 30, y - 105], ramp(t, 0.1, 0.25));
    tag('L2: 1.5 million km', [lx - 5, y + 5], [lx - 190, y + 112], ramp(t, 0.32, 0.45), GOLD);
    text('sizes are not to scale', 400, 428, 16, PALE, 0.75);
  },
};
