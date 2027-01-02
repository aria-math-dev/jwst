SCENES.mirror = {
  says: [
    'Light arrives like rain. A wider bucket catches more.',
    'Hubble has one round mirror, 2.4 m wide.',
    'Webb has 18 hexagons with 5.5 times the area.',
  ],
  needs: ['mirror-all', 'hubble-mirror'],
  draw: t => {
    const r = 34, // one Webb piece, drawn to the same scale as Hubble's mirror
      hx = 165,
      wx = 560,
      y = 236,
      half = 53,
      w = ramp(t, 0.4, 0.62);
    space();
    glow(hx, y, 150, [90, 120, 190], 0.14 * ramp(t, 0.15, 0.3));
    pic('hubble-mirror', hx, y, half * 2.12, { al: ramp(t, 0.15, 0.3) });
    HEX.forEach(([a, b], i) => {
      const p = sm(t, 0.38 + i * 0.012, 0.5 + i * 0.012),
        k = piece(i);
      if (p && k)
        pic(k, wx + a * r, mix(-60, y + b * r, p), (220 / PIECE.r) * r, {
          turn: (1 - p) * (rnd(i) - 0.5) * 1.2,
        });
    });
    mirrorAll(wx, y, r, sm(t, 0.7, 0.78));
    const rain = (cx, wide, n, seed, al) => {
      for (let i = 0; i < n; i++) {
        const p = frac(rnd(i + seed) + t * 6),
          x = cx + (rnd(i + seed + 31) - 0.5) * 2 * wide,
          end = y + (rnd(i + seed + 5) - 0.5) * wide * 1.3,
          at = Math.min(1, p / 0.8) * end;
        if (p < 0.8)
          line(
            [
              [x, at - 26],
              [x, at],
            ],
            1,
            '#fff4d8',
            1.4,
            al * 0.75 * cl(p * 8),
          );
        else glow(x, end, mix(8, 22, (p - 0.8) * 5), [255, 236, 190], al * (1 - p) * 5);
      }
    };
    const start = ramp(t, 0.05, 0.12);
    rain(hx, half * 0.85, 14, 1, start);
    rain(wx, 118, 14 + Math.round(w * 63), 300, start);
    text('Hubble', hx, 330, 24, WHITE, ramp(t, 0.15, 0.3));
    text('Webb', wx, 420, 24, GOLD, w);
    text('1×', hx, 138, 32, WHITE, ramp(t, 0.65, 0.75));
    text('5.5×', 752, 110, 38, GOLD, ramp(t, 0.72, 0.86));
  },
};

SCENES.calibration = {
  says: [
    'At first, 18 mirror pieces make 18 separate spots.',
    'Motors tip each piece to move its spot.',
    'All 18 stack into one sharp star.',
  ],
  needs: ['mirror-all', 'star'],
  draw: t => {
    const r = 27,
      mx = 185,
      my = 222,
      sx = 580,
      sy = 222,
      side = 318,
      done = sm(t, 0.86, 0.97);
    space();
    mirrorAll(mx, my, r);
    // what the camera sees: real detectors are black with a little noise
    c.fillStyle = '#030306';
    c.fillRect(sx - side / 2, sy - side / 2, side, side);
    c.save();
    c.beginPath();
    c.rect(sx - side / 2, sy - side / 2, side, side);
    c.clip();
    for (let i = 0; i < 130; i++)
      glow(
        sx + (rnd(i) - 0.5) * side,
        sy + (rnd(i + 300) - 0.5) * side,
        1.6,
        [200, 160, 150],
        0.25 + 0.35 * rnd(i + 9),
      );
    HEX.forEach(([a, b], i) => {
      const p = sm(t, 0.2 + i * 0.028, 0.34 + i * 0.028),
        x = mix(sx + (rnd(i) - 0.5) * 270, sx, p),
        y = mix(sy + (rnd(i + 40) - 0.5) * 270, sy, p),
        al = 1 - done;
      pic('star', x, y, 74, { al: 0.75 * al, light: true, turn: (1 - p) * rnd(i) });
      glow(x, y, mix(15, 10, p), [255, 190, 150], 0.5 * al);
    });
    pic('star', sx, sy, mix(120, side * 1.06, done), { al: done, light: true });
    c.restore();
    c.strokeStyle = '#ffffff38';
    c.lineWidth = 1;
    c.strokeRect(sx - side / 2, sy - side / 2, side, side);
    HEX.forEach(([a, b], i) => {
      const on = sm(t, 0.18 + i * 0.028, 0.22 + i * 0.028) * (1 - sm(t, 0.33 + i * 0.028, 0.38 + i * 0.028));
      if (!on) return;
      const p = sm(t, 0.2 + i * 0.028, 0.34 + i * 0.028),
        at = [mx + a * r, my + b * r];
      glow(...at, r * 1.5, [255, 246, 214], 0.75 * on);
      beam(
        [at, [mix(sx + (rnd(i) - 0.5) * 270, sx, p), mix(sy + (rnd(i + 40) - 0.5) * 270, sy, p)]],
        [255, 180, 130],
        1,
        1,
        0.45 * on,
      );
    });
    text('mirror', mx, 410, 22, GOLD);
    text('what the camera sees', sx, 410, 22, PALE);
    text('real star, photo: NASA, STScI', sx, 434, 14, PALE, 0.8 * done);
    say(
      t,
      [
        [0, '18 spots'],
        [0.2, 'stacking'],
        [0.8, 'one star'],
      ],
      sx,
      34,
      27,
    );
  },
};

SCENES.stability = {
  says: [
    'The telescope drifts very slightly, so the star wobbles.',
    'A small steering mirror tilts the opposite way.',
    'The star now stays still on the camera.',
  ],
  needs: ['webb-three-quarter', 'steering-mirror', 'camera-chip', 'star'],
  draw: t => {
    const j = Math.sin(t * TAU * 9) * 30 + Math.sin(t * TAU * 23) * 11,
      fix = sm(t, 0.42, 0.55),
      off = j * (1 - fix) * 0.9,
      top = [400 + j * 0.35, 128 + j * 0.2],
      low = [400, 322],
      spot = [662 + off, 132 + off * 0.6],
      tilt = 0.445 - (j / 220) * fix;
    lab(440, 210);
    shadow(400, 404, 120, 15, 0.6);
    // Webb seen from behind its own light: the beam leaves the mirror and goes through the bench
    c.save();
    c.translate(W * 0.25, 0);
    c.scale(-1, 1);
    pic('webb-three-quarter', W * 0.25 - 92, 156, 236);
    c.restore();
    pic('camera-chip', 662, 132, 176);
    pic('steering-mirror', ...top, 104, { turn: (-3 * Math.PI) / 4 });
    c.save();
    c.translate(...low);
    c.rotate(tilt);
    pic('steering-mirror', 0, 30, 178);
    c.restore();
    beam([[150, 128], top, low, spot], [255, 206, 120], 2.6, sm(t, 0, 0.15));
    const seen = ramp(t, 0.12, 0.16);
    glow(...low, 30, [255, 226, 170], 0.6 * seen);
    glow(...top, 24, [255, 226, 170], 0.5 * seen);
    c.save();
    c.beginPath();
    c.rect(606, 76, 112, 112);
    c.clip();
    pic('star', ...spot, 92, { light: true, al: seen });
    c.restore();
    text('light in', 92, 262, 20);
    tag('fine steering mirror', [452, 372], [452, 414], ramp(t, 0.2, 0.35));
    text('camera', 662, 240, 20);
    say(
      t,
      [
        [0, 'wobbling', HOT],
        [0.5, 'steady', GOOD],
      ],
      662,
      27,
      27,
    );
    text('16 corrections a second', 640, 320, 20, PALE, ramp(t, 0.6, 0.75));
  },
};
