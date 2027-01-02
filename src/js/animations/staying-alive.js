SCENES.propulsion = {
  says: [
    'Small thrusters: hydrazine flows over a catalyst.',
    'It breaks apart into very hot gas, which pushes Webb.',
    'Bigger thrusters add a second liquid, an oxidiser, that burns it.',
  ],
  needs: ['thruster', 'catalyst', 'pipe'],
  draw: t => {
    const two = sm(t, 0.64, 0.72),
      fire = sm(t, 0.28, 0.38),
      y = 225;
    lab(360, 200);
    shadow(400, 400, 320, 22, 0.5);
    const feed = (at, rgb, al, seed) => {
      if (al <= 0) return;
      pic('pipe', 158, at, 232, { al });
      for (let i = 0; i < 12; i++) {
        const p = frac(i / 12 + t * 6 + seed);
        glow(mix(44, 274, p), at, 13, rgb, 0.85 * al * life(p));
      }
    };
    feed(mix(y, y - 34, two), [60, 235, 205], 1, 0);
    feed(y + 34, [255, 110, 60], two, 0.4);
    pic('thruster', 400, y, W);
    pic('catalyst', 325, y, 164, { al: 1 - two * 0.92 });
    // the gas: dense in the chamber, squeezed at the throat, then faster, wider and fainter. The wall holds it in
    const WALL = [
      [242, 49],
      [410, 49],
      [435, 41],
      [460, 21],
      [470, 19],
      [492, 29],
      [535, 55],
      [585, 81],
      [640, 101],
    ];
    const radius = x => {
      const k = WALL.findIndex(w => w[0] > x);
      if (k < 1) return k ? 101 + (x - 640) * 0.55 : 49;
      const [a, b] = [WALL[k - 1], WALL[k]];
      return mix(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
    };
    c.save();
    c.beginPath();
    WALL.forEach(([x, r]) => c.lineTo(x, y - r));
    c.lineTo(W, y - 330);
    c.lineTo(W, y + 330);
    [...WALL].reverse().forEach(([x, r]) => c.lineTo(x, y + r));
    c.clip();
    glow(330, y, 110, [255, 120, 40], 0.7 * fire);
    glow(400, y, 75, [255, 200, 120], 0.7 * fire);
    glow(466, y, 42, [255, 246, 224], 0.95 * fire);
    for (let i = 0; i < 9; i++) {
      const x = 486 + i * 36;
      glow(
        x,
        y,
        radius(x) * 1.12 + 10,
        [255, mix(190, 90, i / 8), mix(120, 50, i / 8)],
        0.34 * fire * (1 - i / 9.5) ** 1.3,
      );
    }
    for (let i = 0; i < 130; i++) {
      const p = frac(rnd(i) + t * (7 + rnd(i + 3) * 5)),
        lane = (rnd(i + 9) - 0.5) * 2,
        x = mix(250, 815, p ** 1.15);
      glow(
        x,
        y + lane * radius(x) * 0.86,
        x < 470 ? 14 : 14 + (x - 470) * 0.12,
        between(
          [
            [255, 236, 190],
            [255, 170, 80],
            [255, 90, 50],
          ],
          p,
        ),
        fire * 0.36 * (1 - p) * cl(p * 10),
      );
    }
    c.restore();
    tag('hydrazine', [104, mix(y, y - 34, two) - 14], [104, 100], ramp(t, 0.05, 0.18), '#8ff0dc');
    tag('oxidiser', [104, y + 48], [104, 345], two, '#ffa98c');
    tag('catalyst bed', [330, 270], [330, 358], ramp(t, 0.14, 0.28) * (1 - two));
    text('push on Webb ←', 140, 425, 24, GOLD, fire);
    text('hot gas out →', 672, 62, 24, HOT, fire);
    text('simplified', 744, 430, 16, PALE, 0.75);
  },
};

SCENES.future = {
  says: [
    'Webb was not built to be refilled, and no ship can do it today.',
    'Concept: a robot tanker could fly out to L2.',
    'It would grip Webb, stay attached and do the steering.',
  ],
  needs: ['webb-above-tanker', 'tanker-open', 'tanker-gripping'],
  draw: t => {
    const metre = 21, // both craft are drawn to the same scale
      p = sm(t, 0.2, 0.7),
      jaw = sm(t, 0.68, 0.82),
      ring = [440, 272],
      x = ring[0] + 2,
      y = mix(530, ring[1] + 43, p) - jaw * 3;
    space();
    glow(60, 470, 420, [255, 190, 120], 0.16);
    const jet = sm(t, 0.19, 0.25) * (1 - sm(t, 0.62, 0.7));
    for (let i = 0; i < 20; i++) {
      const q = frac(i / 20 + t * 9);
      glow(
        x - 2 + (rnd(i) - 0.5) * 38 * q,
        y + 42 + q * 76,
        mix(7, 34, q),
        [150, 200, 255],
        0.42 * (1 - q) * jet,
      );
    }
    pic('webb-above-tanker', ring[0] + 13, 212, 25 * metre);
    pic('tanker-open', x, y, 9 * metre, { al: 1 - jaw });
    pic('tanker-gripping', x, y, 9 * metre, { al: jaw });
    glow(...ring, 50, [140, 240, 170], 0.5 * sm(t, 0.8, 0.84) * (1 - sm(t, 0.88, 0.98)));
    text('Webb', 660, 120, 24, GOLD);
    tag('launch ring', ring, [672, 312], ramp(t, 0.1, 0.22), PALE);
    text('student concept, not a real mission', 400, 24, 20, PALE);
    tag('tanker', [x - 34, y + 4], [205, y + 22], ramp(t, 0.3, 0.42));
    text('gripped: tanker now steers', 400, 424, 26, GOOD, ramp(t, 0.84, 0.95));
  },
};
