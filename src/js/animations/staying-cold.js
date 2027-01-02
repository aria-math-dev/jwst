SCENES.shield = {
  says: [
    'Sunlight, about 200,000 W, hits the first layer.',
    'Each gap widens toward the edge, so heat bounces out sideways.',
    'Under 1 W reaches the telescope.',
  ],
  needs: ['sun', 'telescope-side', 'layer-1', 'layer-2', 'layer-3', 'layer-4', 'layer-5'],
  draw: t => {
    const Y = [352, 309, 266, 223, 180],
      x = 400;
    space();
    glow(70, 470, 300, [255, 160, 70], 0.5);
    glow(70, 470, 170, [255, 214, 150], 0.9);
    pic('sun', 70, 470, 130);
    // the light itself: a wide soft shaft that stops at the first layer
    const on = ramp(t, 0.16, 0.25);
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = on;
    backdrop('shaft', x => {
      const across = x.createLinearGradient(120, 0, 680, 0),
        down = x.createLinearGradient(0, H, 0, 352);
      for (const [at, a] of [
        [0, 0],
        [0.18, 0.3],
        [0.5, 0.42],
        [0.82, 0.3],
        [1, 0],
      ])
        across.addColorStop(at, css([255, 210, 140], a));
      down.addColorStop(0, '#000');
      down.addColorStop(1, '#0003');
      x.fillStyle = across;
      x.fillRect(120, 356, 560, H - 356);
      x.globalCompositeOperation = 'destination-in';
      x.fillStyle = down;
      x.fillRect(0, 0, W, H);
    });
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 46; i++) {
      const p = frac(rnd(i) + t * 7),
        px = 190 + rnd(i + 4) * 420,
        py = mix(478, 366, p);
      const streak = [
        [px - 5, py + 26],
        [px, py],
      ];
      line(streak, 1, '#ffc878', 3, on * 0.22 * life(p));
      line(streak, 1, '#fff0d0', 1, on * 0.8 * life(p));
      if (p > 0.86) glow(px, 364, 15, [255, 220, 160], on * 0.5 * (1 - p) * 7);
    }
    pic('telescope-side', x + 12, 112, 232, { al: ramp(t, 0.14, 0.24) });
    Y.forEach((y, k) => {
      const here = sm(t, 0.02 + k * 0.05, 0.12 + k * 0.05),
        warm = [1, 0.5, 0.25, 0.1, 0.03][k] * ramp(t, 0.22, 0.4);
      pic('layer-' + (k + 1), x, mix(y + 30, y, here), 530, { al: here });
      // each layer glows with its own heat: strongest at the bottom
      const hot = tinted('layer-' + (k + 1), 'rgb(255,92,34)', 'source-atop', 700);
      if (hot) pic(hot, x, y, 530, { al: warm * 0.42, light: true });
    });
    // heat trapped in a gap bounces outwards and leaves at the side as a soft stream
    for (let g = 0; g < 4; g++)
      for (let i = 0; i < 34; i++) {
        const p = frac(rnd(i + g * 50) + t * 3.2),
          k = i % 2 ? 1 : -1,
          y = (Y[g] + Y[g + 1]) / 2 + (rnd(i + 7) - 0.5) * 14;
        glow(
          x + k * mix(20, 385, p),
          y - p * p * (16 + g * 9),
          mix(20, 44, p),
          [255, 104, 44],
          0.3 * life(p) * ramp(t, 0.38, 0.5) * 0.5 ** g,
        );
      }
    tag('heat escapes', [690, 318], [704, 120], ramp(t, 0.5, 0.65), HOT);
    text('200,000 W in', 650, 425, 24, GOLD, ramp(t, 0.22, 0.3));
    text('under 1 W through', 150, 70, 24, COLD, ramp(t, 0.72, 0.84));
    text('5 layers', 78, 262, 20, PALE, ramp(t, 0.3, 0.4));
  },
};

SCENES.materials = {
  says: [
    'One sunshield layer looks like a single shiny film.',
    'It is Kapton plastic with aluminium on both faces.',
    'The two layers facing the Sun also get silicon on top.',
  ],
  needs: ['slab-aluminium', 'slab-kapton', 'slab-silicon'],
  draw: t => {
    const gap = sm(t, 0.15, 0.55) * 74,
      si = sm(t, 0.6, 0.84),
      x = 375,
      y = 232,
      w = 440;
    lab(380, 210);
    shadow(x, 415, 230, 34, 0.55);
    pic('slab-aluminium', x, y + 27 + gap, w);
    // the plastic darkens the sheet under it while they are close
    shadow(x, y + 30 + gap * 0.6, 190, 60, 0.5 * (1 - sm(t, 0.15, 0.45)));
    pic('slab-kapton', x, y, w);
    glow(x - 20, y - 10, 150, [255, 170, 60], 0.1);
    pic('slab-aluminium', x, y - 27 - gap, w);
    if (si > 0) pic('slab-silicon', x, mix(-60, y - 34 - gap, si), w, { al: si });
    tag('aluminium, 100 nm', [560, y - 18 - gap], [672, 92], ramp(t, 0.35, 0.5));
    tag('Kapton plastic', [568, y + 20], [690, y + 24], ramp(t, 0.45, 0.6), GOLD);
    tag('aluminium, 100 nm', [548, y + 46 + gap], [672, 392], ramp(t, 0.52, 0.66));
    tag('silicon, 50 nm', [235, y - 44 - gap], [122, 62], ramp(t, 0.78, 0.92), '#dcc4ff');
    text('thicknesses not to scale', 120, 428, 16, PALE, 0.75);
  },
};

SCENES.heat = {
  says: [
    'Conduction: a shake passes from atom to atom.',
    'Convection: moving air or water carries heat. Space has none.',
    'Radiation: heat crosses empty space as infrared light.',
  ],
  needs: ['atom', 'beaker', 'heater', 'cold-plate'],
  draw: t => {
    const now = i =>
        ramp(t, i / 3 - 0.02, i / 3 + 0.02) ** (i ? 1 : 0) *
        (1 - (i < 2 ? ramp(t, (i + 1) / 3 - 0.02, (i + 1) / 3 + 0.02) : 0)),
      on = i => 0.22 + 0.78 * ease(now(i));
    c.fillStyle = '#06080d';
    c.fillRect(0, 0, W, H);
    ['Conduction', 'Convection', 'Radiation'].forEach((s, i) => {
      const x = 140 + i * 260,
        lamp = c.createRadialGradient(x, 210, 10, x, 210, 190);
      lamp.addColorStop(0, css([52, 66, 88], 0.75 * now(i) + 0.15));
      lamp.addColorStop(1, '#06080d00');
      c.fillStyle = lamp;
      c.fillRect(x - 150, 20, 300, 400);
      text(s, x, 52, 24, now(i) > 0.5 ? GOLD : WHITE, on(i));
    });
    for (const x of [270, 530])
      line(
        [
          [x, 70],
          [x, 380],
        ],
        1,
        WHITE,
        1,
        0.1,
      );

    // a bar of metal touching something hot. Each atom shakes, and starts its neighbour shaking
    glow(30, 225, 110, [255, 90, 30], 0.6);
    pic('heater', 18, 225, 92);
    for (let r = 0; r < 4; r++)
      for (let q = 0; q < 5; q++) {
        const h = cl(ramp(t, 0, 0.3) * 6 - q),
          j = 0.5 + h * 3,
          x = 86 + q * 37 + (r % 2) * 8 + Math.sin(t * 90 + q * 2 + r) * j,
          y = 168 + r * 38 + Math.cos(t * 117 + q + r * 3) * j,
          red = tinted('atom', 'rgb(255,86,26)', 'multiply', 160);
        pic('atom', x, y, 38);
        if (red) pic(red, x, y, 38, { al: h * 0.92 });
        glow(x, y + 4, 27, [255, 90, 30], h * 0.34);
      }

    // water over a hot plate: warm water rises in the middle, cools at the top and sinks at the sides
    shadow(400, 356, 105, 16, 0.6);
    c.save();
    c.beginPath();
    c.rect(345, 148, 110, 190);
    c.clip();
    for (let i = 0; i < 64; i++) {
      const a = (rnd(i) + t * 3) * TAU,
        k = i % 2 ? 1 : -1,
        wide = 0.45 + 0.55 * rnd(i + 30),
        x = 400 + k * (27 - 23 * Math.cos(a)) * wide,
        y = 245 - 78 * Math.sin(a) * (0.55 + 0.45 * wide),
        h = cl(0.5 + 0.42 * Math.cos(a) - 0.3 * Math.sin(a));
      glow(x, y, 17, heat(h), 0.42);
    }
    c.restore();
    pic('beaker', 400, 238, 168);
    glow(400, 334, 100, [255, 90, 30], 0.35);

    // nothing between them but space
    glow(590, 225, 120, [255, 90, 30], 0.6);
    pic('heater', 590, 225, 84);
    pic('cold-plate', 752, 225, 62);
    for (let i = 0; i < 5; i++) {
      const pts = [],
        head = frac(t * 5 + i / 5) * 96,
        y = 185 + i * 20;
      for (let x = Math.max(0, head - 60); x <= head; x += 2)
        pts.push([636 + x, y + 5 * Math.sin((x - head) / 5)]);
      if (pts.length > 1) beam(pts, [255, 84, 44], 1.7, 1, now(2) * life(head / 96));
    }
    glow(735, 225, 70, [255, 90, 40], 0.3 * now(2));
    // the two that are not being explained go dark
    [0, 1, 2].forEach(i => {
      c.globalAlpha = 1 - on(i);
      c.fillStyle = '#06080d';
      c.fillRect(i * 260 + (i ? 11 : 0), 76, i === 1 ? 258 : 271, 310);
      c.globalAlpha = 1;
    });
    text('works in space', 140, 405, 19, GOOD, now(0));
    text('no use in space', 400, 405, 19, HOT, now(1));
    text('works in space', 660, 405, 19, GOOD, now(2));
  },
};

const OPENING = [
  // day, what opens, and the step of the 3D model in which it has finished
  [0, 'Solar panel', 1],
  [1, 'Antenna', 2],
  [3, 'Shield frames', 3],
  [4, 'Tower rises', 4],
  [10, 'Films tight', 8],
  [11, 'Small mirror', 9],
  [14, 'Wings open', 12],
];
SCENES.deploy = {
  says: [
    'Day 0: launch, then the solar panel opens.',
    'Days 1 to 10: antenna, shield frames, tower, then the five films are pulled tight.',
    'Days 11 to 14: small mirror, then the two mirror wings.',
  ],
  needs: [...Array(49)].map((_, i) => 'opening/' + String(i).padStart(2, '0')),
  draw: t => {
    const p = sm(t, 0.03, 0.92) * 6,
      i = Math.min(5, Math.floor(p)),
      step = p > 0 ? mix(OPENING[i][2], OPENING[i + 1][2], p - i) : ramp(t, 0, 0.03),
      frame = Math.min(48, step * 4),
      n = Math.floor(frame),
      name = k => 'opening/' + String(k).padStart(2, '0');
    space();
    glow(210, 60, 420, [70, 90, 140], 0.16);
    const w = 660,
      y = 236;
    pic(name(n), 400, y, w);
    pic(name(Math.min(48, n + 1)), 400, y, w, { al: frame - n });
    // a time line in days
    const day = d => 110 + (d / 14) * 580;
    line(
      [
        [day(0), 404],
        [day(14), 404],
      ],
      1,
      WHITE,
      2,
      0.2,
    );
    const at = mix(OPENING[i][0], OPENING[i + 1][0], p - i);
    line(
      [
        [day(0), 404],
        [day(at) + 0.01, 404],
      ],
      1,
      GOLD,
      2.4,
    );
    OPENING.forEach(([d], k) => {
      const done = p >= k - 0.02;
      glow(day(d), 404, done ? 15 : 7, done ? [255, 214, 130] : [140, 160, 200], done ? 1 : 0.6);
      text(d, day(d), 428, 17, done ? GOLD : PALE, done ? 1 : 0.6);
    });
    glow(day(at), 404, 20, [255, 240, 200], 0.9);
    const last = Math.min(6, Math.round(p)),
      fresh = cl(Math.abs(frac(p) - 0.5) * 9);
    text('Day ' + OPENING[last][0], 130, 52, 32, GOLD, fresh);
    text(OPENING[last][1], 130, 86, 22, WHITE, fresh);
    text('344 single parts had to work', 648, 52, 20, PALE, ramp(t, 0.5, 0.65));
  },
};

SCENES.meteoroids = {
  says: [
    'A grain of dust hits the film at very high speed.',
    'It punches a small hole.',
    'Seams built into the film stop the tear from spreading.',
  ],
  needs: ['film-panel', 'grain'],
  draw: t => {
    const hit = [322, 222],
      p = ramp(t, 0.08, 0.3),
      q = ramp(t, 0.3, 0.42),
      shake = t > 0.3 ? Math.sin((t - 0.3) * 260) * 2.4 * (1 - ramp(t, 0.3, 0.4)) : 0;
    c.fillStyle = '#000';
    c.fillRect(0, 0, W, H);
    pic('film-panel', 400 + shake, 225 + shake * 0.6, 830);
    const edge = c.createRadialGradient(360, 220, 120, 400, 225, 520);
    edge.addColorStop(0, '#00000018');
    edge.addColorStop(1, '#000000b8');
    c.fillStyle = edge;
    c.fillRect(0, 0, W, H);
    const seam = sm(t, 0.62, 0.74),
      X = [223, 400, 577],
      Y = [144, 306];
    const lit = (pts, al) => beam(pts, [255, 205, 110], 1.8, 1, al);
    X.forEach(x =>
      lit(
        [
          [x, 0],
          [x, H],
        ],
        seam * 0.55,
      ),
    );
    Y.forEach(y =>
      lit(
        [
          [0, y],
          [W, y],
        ],
        seam * 0.55,
      ),
    );
    if (q > 0) {
      // the tear runs as far as the seams and no farther
      const tear = [
        [0.15, 78],
        [2.35, 84],
        [4.05, 70],
      ];
      tear.forEach(([a, far], i) => {
        // each crack is a sliver: widest at the hole, a point at its tip. One lip catches the light
        const reach = far * ease(q),
          side = k =>
            [...Array(13)].map((_, n) => {
              const u = n / 12,
                wander = (rnd(i * 31 + n) - 0.5) * 9 * Math.sin(u * Math.PI),
                half = k * (2.6 * (1 - u) + 0.35 * (1 - u) * rnd(i * 13 + n));
              return [
                hit[0] + reach * u * Math.cos(a) - (wander + half) * Math.sin(a),
                hit[1] + reach * u * Math.sin(a) + (wander + half) * Math.cos(a),
              ];
            }),
          up = side(-1),
          down = side(1);
        line(
          down.map(([x, y]) => [x + 0.6, y + 1]),
          1,
          '#ffe9f6',
          1.5,
          0.55,
        );
        c.fillStyle = '#05020a';
        c.beginPath();
        [...up, ...down.reverse()].forEach(pt => c.lineTo(...pt));
        c.fill();
      });
      const ragged = (r, seed) => {
        c.beginPath();
        for (let k = 0; k < 22; k++) {
          const a = (k / 22) * TAU,
            d = r * (0.82 + 0.3 * rnd(seed + k));
          c.lineTo(hit[0] + d * Math.cos(a), hit[1] + d * Math.sin(a));
        }
        c.closePath();
      };
      // the film is bent down around the hole, and its melted rim shines on the side away from the light
      shadow(hit[0] - 3, hit[1] - 3, 34, 32, 0.62 * q);
      const rim = c.createLinearGradient(hit[0] - 12, hit[1] - 12, hit[0] + 12, hit[1] + 12);
      rim.addColorStop(0, '#2c1a2c');
      rim.addColorStop(0.55, '#8d6a86');
      rim.addColorStop(1, '#fff2fb');
      c.fillStyle = rim;
      ragged(12.5 * ease(q), 3);
      c.fill();
      c.fillStyle = '#020104';
      ragged(10.5 * ease(q), 3);
      c.fill();
      glow(hit[0] + 2, hit[1] + 3, 9, [120, 90, 120], 0.25 * q);
    }
    if (p < 1) {
      const x = mix(840, hit[0], p),
        y = mix(-10, hit[1], p);
      for (let k = 1; k < 26; k++)
        glow(x + k * 5, y - k * 2.2, 11 - k * 0.3, [255, 226, 196], 0.16 * (1 - k / 26));
      shadow(x - 40 * (1 - p), y + 90 * (1 - p), 22, 14, 0.4 * p);
      pic('grain', x, y, 30, { turn: t * 40 });
    } else if (q < 1) {
      glow(...hit, 40 + q * 200, [255, 220, 190], (1 - q) ** 2);
      glow(...hit, 60, [255, 255, 255], (1 - q) ** 3);
      for (let i = 0; i < 46; i++) {
        const a = rnd(i) * TAU,
          r = q ** 0.6 * (40 + rnd(i + 7) * 170),
          at = k => [hit[0] + k * Math.cos(a), hit[1] + k * Math.sin(a)];
        line([at(r * 0.82), at(r)], 1, '#ffe4c0', 1.4, (1 - q) * 0.9);
        spark(...at(r), 1.8, [255, 190, 120], 1 - q);
      }
    }
    tag('small hole', [hit[0] + 8, hit[1] - 10], [470, 62], ramp(t, 0.4, 0.52));
    tag('rip-stop seam', [577, 306], [662, 392], ramp(t, 0.72, 0.85), GOLD);
  },
};

SCENES.cooling = {
  says: [
    'Two pistons push in opposite directions, so they shake less.',
    'Their sound waves squeeze and stretch helium gas.',
    'Heat leaves at the warm end and the far end falls to about 15 K. Helium pushed through a valve then reaches about 6 K.',
  ],
  needs: ['cooler', 'cooler-mesh', 'piston'],
  draw: t => {
    const w = t * TAU * 10,
      push = Math.sin(w),
      cold = sm(t, 0.4, 0.9),
      y = 225;
    lab(400, 200);
    shadow(400, 395, 330, 24, 0.5);
    pic('cooler', 400, y, W);
    // helium: each glow is a little cloud of gas. Squeezed gas is brighter
    c.save();
    c.beginPath();
    c.rect(55, 108, 101, 234);
    c.rect(150, 188, 541, 74);
    c.clip();
    for (let i = 0; i < 190; i++) {
      const u = rnd(i),
        x = 62 + u * 625 + push * 15 * (1 - u * 0.45) * ramp(u, 0, 0.12),
        inPump = x < 158,
        half = inPump ? 52 - push * 16 : 33,
        gy = y + (rnd(i + 200) - 0.5) * 2 * half,
        squeeze = 0.5 + 0.5 * Math.cos(w - u * 9),
        h = mix(0.72 + 0.1 * squeeze, cl(1.02 - u * 1.12), cold);
      glow(x, gy, 19, heat(h), 0.2 + 0.24 * squeeze);
    }
    c.restore();
    pic('piston', 105, y - 88 + push * 17, 122);
    c.save();
    c.translate(0, 2 * (y + 88 - push * 17));
    c.scale(1, -1);
    pic('piston', 105, y + 88 - push * 17, 122);
    c.restore();
    pic('cooler-mesh', 338, y, 74);
    glow(338, y, 62, [255, 110, 50], 0.5 * ramp(t, 0.35, 0.5));
    for (let i = 0; i < 9; i++) {
      const p = frac(i / 9 + t * 4);
      glow(
        338 + Math.sin(p * 7 + i) * 9,
        168 - p * 72,
        mix(12, 30, p),
        [255, 110, 50],
        0.5 * life(p) * ramp(t, 0.4, 0.5),
      );
    }
    glow(700, y, 70, [70, 160, 255], 0.55 * ramp(t, 0.58, 0.74));
    const v = ramp(t, 0.72, 0.84);
    for (let i = 0; i < 10; i++) {
      const p = frac(i / 10 + t * 7);
      glow(655, mix(262, 352, p), 9, [110, 200, 255], 0.9 * v * life(p));
      glow(
        655 + (rnd(i) - 0.5) * 34 * p,
        368 + p * 34,
        mix(7, 20, p),
        [140, 215, 255],
        0.75 * ramp(t, 0.82, 0.87) * (1 - p),
      );
    }
    text('pistons', 105, 392, 20, GOLD);
    tag('warm end: heat leaves', [338, 180], [330, 84], ramp(t, 0.35, 0.5), HOT);
    tag('far end: about 15 K', [704, 190], [640, 112], ramp(t, 0.58, 0.7), COLD);
    text('valve, then MIRI: about 6 K', 470, 392, 22, COLD, ramp(t, 0.82, 0.92));
    text('simplified', 744, 430, 16, PALE, 0.75);
  },
};
