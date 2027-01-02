// One animated diagram per lesson. Every frame depends only on the time t (0 to 1), so the slider can scrub.
{
  const W = 800,
    H = 450,
    TAU = Math.PI * 2,
    GOLD = '#ffd978',
    WHITE = '#fff',
    PALE = '#b9d4ff',
    HOT = '#ff7a59',
    COLD = '#7fd6ff',
    INK = '#081530';
  let c; // the canvas context being drawn
  const cl = x => (x < 0 ? 0 : x > 1 ? 1 : x),
    ramp = (t, a, b) => cl((t - a) / (b - a)),
    ease = x => x * x * (3 - 2 * x),
    sm = (t, a, b) => ease(ramp(t, a, b)),
    mix = (a, b, x) => a + (b - a) * x,
    frac = x => x - Math.floor(x),
    rnd = i => frac(Math.sin(i * 127.1 + 11.7) * 43758.5453);
  // colour a turning into colour b, and a value that fades in and out at the ends of a particle's life
  const blend = (a, b, x) =>
      '#' +
      [1, 3, 5]
        .map(i =>
          Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), cl(x)))
            .toString(16)
            .padStart(2, '0'),
        )
        .join(''),
    life = p => cl(p * 8) * cl((1 - p) * 8);
  // words that change: the old ones fade out, then the new ones fade in. P is [start, words, colour]
  const say = (t, P, x, y, size, f = 0.016) =>
    P.forEach(([a, s, col = GOLD], i) => {
      const al = (i ? ramp(t, a, a + f) : 1) * (P[i + 1] ? 1 - ramp(t, P[i + 1][0] - f, P[i + 1][0]) : 1);
      if (al) text(s, x, y, size, col, al);
    });
  let big = 1; // label scale: larger on a phone, where the picture is small
  const text = (s, x, y, size = 24, col = WHITE, al = 1) => {
    c.globalAlpha = al;
    c.fillStyle = col;
    c.font = `600 ${Math.round(size < 28 ? size * big : size * (1 + (big - 1) / 2))}px 'Instrument Sans',sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const h = c.measureText(s).width / 2 + 8;
    c.fillText(s, Math.max(h, Math.min(W - h, x)), y);
    c.globalAlpha = 1;
  };
  const dot = (x, y, r, col, al = 1) => {
    c.globalAlpha = al;
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
    c.globalAlpha = 1;
  };
  const box = (x, y, w, h, fill, stroke, al = 1) => {
    c.globalAlpha = al;
    if (fill) {
      c.fillStyle = fill;
      c.fillRect(x, y, w, h);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = 2.5;
      c.strokeRect(x, y, w, h);
    }
    c.globalAlpha = 1;
  };
  // a line that draws itself: p goes from 0 (nothing) to 1 (all of it)
  const line = (pts, p = 1, col = WHITE, w = 3, dash) => {
    if (p <= 0) return pts[0];
    const L = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
    let left = L.reduce((a, b) => a + b, 0) * cl(p),
      end = pts[0];
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineJoin = c.lineCap = 'round';
    c.setLineDash(dash || []);
    c.beginPath();
    c.moveTo(...pts[0]);
    for (let i = 0; i < L.length && left > 0; i++) {
      const k = Math.min(1, left / (L[i] || 1));
      end = [mix(pts[i][0], pts[i + 1][0], k), mix(pts[i][1], pts[i + 1][1], k)];
      c.lineTo(...end);
      left -= L[i];
    }
    c.stroke();
    c.setLineDash([]);
    return end;
  };
  // a label whose pointer line grows first, then the words fade in
  const tag = (s, from, to, p, col = WHITE, size = 22) => {
    if (p <= 0) return;
    line([from, to], ease(cl(p * 2)), col, 2);
    dot(...from, 4, col, ramp(p, 0, 0.25));
    text(s, to[0], to[1] + (to[1] < from[1] ? -16 : 18), size, col, ramp(p, 0.5, 1));
  };
  const poly = (pts, fill, stroke, al = 1) => {
    c.globalAlpha = al;
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.closePath();
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = 2;
      c.stroke();
    }
    c.globalAlpha = 1;
  };
  const hexPts = (x, y, r) =>
    [0, 1, 2, 3, 4, 5].map(i => [x + r * Math.cos((i * Math.PI) / 3), y + r * Math.sin((i * Math.PI) / 3)]);
  const HEX = [];
  for (let q = -2; q < 3; q++)
    for (let r = -2; r < 3; r++) {
      const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
      if (d && d < 3) HEX.push([1.5 * q, Math.sqrt(3) * (r + q / 2)]);
    } // 18 mirror places
  const mirror = (x, y, r, al = 1) =>
    HEX.forEach(([a, b]) => poly(hexPts(x + a * r, y + b * r, r * 0.95), GOLD, INK, al));
  const sun = (x, y, r) => {
    dot(x, y, r * 1.7, GOLD, 0.18);
    dot(x, y, r, GOLD);
  };
  const earth = (x, y, r) => {
    dot(x, y, r, '#3f8fe0');
    dot(x - r * 0.3, y - r * 0.2, r * 0.4, '#63b56f');
    dot(x + r * 0.35, y + r * 0.3, r * 0.28, '#63b56f');
  };
  // a tiny Webb seen from the side: gold mirror above a kite-shaped shield
  const webb = (x, y, s, al = 1) => {
    poly(
      [
        [x - 34 * s, y + 8 * s],
        [x, y + 2 * s],
        [x + 34 * s, y + 8 * s],
        [x, y + 17 * s],
      ],
      '#d7b7e8',
      WHITE,
      al,
    );
    poly(hexPts(x - 4 * s, y - 14 * s, 15 * s), GOLD, WHITE, al);
    line(
      [
        [x - 4 * s, y - 14 * s],
        [x + 18 * s, y - 20 * s],
      ],
      al,
      WHITE,
      1.5,
    );
  };

  // Webb packed for launch: narrow enough to sit inside the nose cone
  const folded = (x, y, al = 1) => {
    box(x - 15, y - 26, 30, 52, '#d7b7e8', WHITE, al);
    poly(
      [
        [x - 9, y - 20],
        [x + 9, y - 20],
        [x + 9, y + 12],
        [x - 9, y + 12],
      ],
      GOLD,
      WHITE,
      al,
    );
  };
  // Webb turned so its shield faces the Sun on the left
  const webbL = (x, y, s, al = 1) => {
    c.save();
    c.translate(x, y);
    c.rotate(Math.PI / 2);
    webb(0, 0, s, al);
    c.restore();
  };

  const A = {};
  A.webb = [
    [
      'Light leaves a very early galaxy as short waves.',
      'While it travels, space itself stretches.',
      'The stretched wave arrives as infrared, which Webb can see.',
    ],
    t => {
      const s = sm(t, 0.12, 0.85),
        len = mix(34, 150, s),
        hue = mix(205, 0, s),
        head = mix(150, 640, sm(t, 0.05, 0.9));
      for (let i = 0; i < 40; i++) {
        const x = 400 + (rnd(i) - 0.5) * 760 * mix(0.55, 1, s),
          y = 220 + (rnd(i + 50) - 0.5) * 400 * mix(0.55, 1, s);
        dot(x, y, 2, PALE, 0.5);
      }
      dot(80, 220, 26, '#c9a6ff', 0.35);
      dot(80, 220, 11, WHITE);
      text('Early galaxy', 90, 282, 22, PALE);
      const pts = [];
      for (let x = 120; x <= head; x += 3) pts.push([x, 220 + 46 * Math.sin(((x - head) / len) * TAU)]);
      if (pts.length > 1) line(pts, 1, `hsl(${hue},95%,68%)`, 5);
      webb(720, 222, 1.5);
      text('Webb', 720, 282, 22, GOLD);
      {
        const k = `hsl(${hue},95%,76%)`;
        say(
          s,
          [
            [0, 'short wave (ultraviolet)', k],
            [0.33, 'longer (visible)', k],
            [0.85, 'longest (infrared)', k],
          ],
          400,
          380,
          28,
          0.03,
        );
      }
    },
  ];

  A.launch = [
    [
      'An Ariane 5 rocket lifts off from French Guiana.',
      'High up, the nose cone splits and falls away.',
      'The last stage lets Webb go on its way to L2.',
    ],
    t => {
      const up = sm(t, 0.05, 0.35),
        y = mix(330, 200, up),
        sky = 1 - up;
      box(0, 390, W, 60, '#1d5c46', null, sky);
      for (let i = 0; i < 30; i++) {
        const yy = frac(rnd(i) + up * 0.8 + t * 0.6) * H;
        dot(rnd(i + 9) * W, yy, 1.8, WHITE, 0.25 + 0.5 * up);
      }
      const drop = sm(t, 0.62, 0.85),
        open = sm(t, 0.4, 0.62),
        x = 400;
      const core = drop * 160;
      box(x - 24, y + 10 + core, 48, 100, '#e9eef7', WHITE, 1 - drop * 0.8);
      [-1, 1].forEach(k =>
        box(
          x + k * 26 - 9 + k * sm(t, 0.28, 0.42) * 110,
          y + 30 + sm(t, 0.28, 0.42) * 190,
          18,
          80,
          '#f4a24c',
          WHITE,
          1 - sm(t, 0.3, 0.45),
        ),
      );
      if (t < 0.62)
        for (let i = 0; i < 26; i++) {
          const p = frac(rnd(i) + t * 14);
          dot(
            x + (rnd(i + 3) - 0.5) * 30 * (1 + p),
            y + 115 + core + p * 90,
            7 * (1 - p) + 2,
            blend(GOLD, HOT, p * 2),
            (1 - p) * (1 - ramp(t, 0.56, 0.62)),
          );
        }
      const wy = y - 18 - sm(t, 0.62, 1) * 70;
      folded(x, wy);
      [-1, 1].forEach(k => {
        c.save();
        c.translate(x + k * (34 + open * 150), y - 25 + open * 150);
        c.rotate(k * open * 1.3);
        poly(
          [
            [-k * 34, -80],
            [0, -30],
            [0, 35],
            [-k * 34, 35],
          ],
          '#dfe7f5',
          WHITE,
          1 - sm(t, 0.55, 0.75),
        );
        c.restore();
      });
      tag('nose cone', [x + 34, y - 40], [600, y - 70], ramp(t, 0.18, 0.3) * (1 - sm(t, 0.38, 0.45)), WHITE);
      tag('Webb, folded', [x - 15, wy], [180, wy - 50], ramp(t, 0.2, 0.34) * (1 - sm(t, 0.9, 1)), GOLD);
      say(
        t,
        [
          [0, 'Lift-off'],
          [0.38, 'Nose cone opens'],
          [0.62, 'Webb is released'],
        ],
        620,
        60,
        28,
      );
    },
  ];

  A.challenges = [
    [
      'The mirror is 6.5 m wide, but the nose cone is narrower than 5 m.',
      'So each side wing folds back for launch.',
      'In space the wings swing out and lock.',
    ],
    t => {
      const f = sm(t, 0.25, 0.45) - sm(t, 0.7, 0.9),
        R = 38,
        x = 400,
        y = 225,
        w = Math.cos(f * 1.45);
      HEX.forEach(([a, b]) => {
        const side = Math.abs(a) > 2;
        const hx = side ? Math.sign(a) * 2.25 * R + (a * R - Math.sign(a) * 2.25 * R) * w : x * 0 + a * R;
        poly(
          hexPts(x + hx, y + b * R, R * 0.95).map(([px, py]) =>
            side ? [x + hx + (px - x - hx) * w, py] : [px, py],
          ),
          side ? blend(GOLD, '#d7a94a', f) : GOLD,
          INK,
        );
      });
      const half = 113,
        ok = ramp(f, 0.6, 0.85);
      c.globalAlpha = 1 - ramp(t, 0.64, 0.7);
      [-1, 1].forEach(k =>
        line(
          [
            [x + k * half, 45],
            [x + k * half, 405],
          ],
          ramp(t, 0.05, 0.18),
          blend(HOT, '#8ef0a8', t < 0.55 ? ok : 1),
          4,
          [10, 9],
        ),
      );
      c.globalAlpha = 1;
      say(
        t,
        [
          [0, 'nose cone, under 5 m', PALE],
          [0.68, 'in space, no nose cone', PALE],
        ],
        400,
        26,
        22,
      );
      say(
        t,
        [
          [0, 'Too wide', HOT],
          [0.385, 'It fits', '#8ef0a8'],
          [0.68, 'Opening', '#8ef0a8'],
          [0.79, 'Open', '#8ef0a8'],
        ],
        680,
        225,
        30,
      );
      text('6.5 m mirror', 120, 225, 24, GOLD);
    },
  ];

  A.orbit = [
    [
      'Webb sits much farther out than the Moon.',
      'L2 is 1.5 million km from Earth, on the side away from the Sun.',
      'Webb loops around L2 about once every six months.',
    ],
    t => {
      const y = 250,
        ex = 150,
        lx = 660,
        mx = ex + (lx - ex) * 0.256;
      sun(0, y, 52);
      text('Sun', 40, y + 88, 22, GOLD);
      line(
        [
          [ex, y],
          [lx, y],
        ],
        sm(t, 0.02, 0.35),
        PALE,
        2,
        [8, 8],
      );
      earth(ex, y, 26);
      text('Earth', ex, y + 52, 22);
      {
        dot(mx, y, 9, '#c9c9d1', ramp(t, 0.08, 0.13));
        tag('Moon: 0.38 million km', [mx, y - 10], [mx + 40, y - 105], ramp(t, 0.1, 0.25));
      }
      tag('L2: 1.5 million km', [lx, y + 6], [lx - 170, y + 110], ramp(t, 0.32, 0.45), GOLD);
      dot(lx, y, 6, GOLD, ramp(t, 0.3, 0.35));
      c.strokeStyle = PALE;
      c.lineWidth = 2;
      c.globalAlpha = ramp(t, 0.45, 0.55);
      c.setLineDash([6, 7]);
      c.beginPath();
      c.ellipse(lx, y, 52, 118, 0, 0, TAU);
      c.stroke();
      c.setLineDash([]);
      c.globalAlpha = 1;
      const a = sm(t, 0.49, 1) * TAU - Math.PI / 2;
      webbL(
        t < 0.5 ? mix(ex + 40, lx, sm(t, 0.15, 0.48)) : lx + 52 * Math.cos(a),
        t < 0.5 ? mix(y, y - 118, sm(t, 0.15, 0.48)) : y + 118 * Math.sin(a),
        1,
        ramp(t, 0.14, 0.18),
      );
      text('sizes are not to scale', 400, 425, 18, PALE, 0.8);
    },
  ];

  A.shield = [
    [
      'Sunlight, about 200,000 W, hits the first layer.',
      'Each gap widens toward the edge, so heat bounces out sideways.',
      'Under 1 W reaches the telescope.',
    ],
    t => {
      const Y = [345, 300, 255, 210, 165],
        X = 170,
        E = 650;
      Y.forEach((y, i) => {
        const s = i * 13;
        line(
          [
            [X + s, y - i * 9],
            [400, y],
            [E - s, y - i * 9],
          ],
          sm(t, 0.02 + i * 0.05, 0.12 + i * 0.05),
          `hsl(${mix(12, 210, i / 4)},85%,70%)`,
          7,
        );
      });
      sun(70, 425, 34);
      for (let i = 0; i < 22; i++) {
        const p = frac(rnd(i) + t * 5),
          x = 230 + rnd(i + 4) * 340;
        if (p < 0.5) dot(x, mix(440, 353, p * 2), 4, GOLD, ramp(t, 0.2, 0.25) * cl(p * 8));
        else dot(x, 353 - (p - 0.5) * 20, 3, HOT, (1 - p) * 2 * ramp(t, 0.2, 0.25));
      }
      for (let g = 0; g < 4; g++)
        for (let i = 0; i < 5; i++) {
          const p = frac(i / 5 + t * 4 + g * 0.13),
            k = i % 2 ? 1 : -1,
            y = (Y[g] + Y[g + 1]) / 2;
          dot(
            400 + k * mix(20, 330, p),
            y - p * (g + 0.5) * 9 * 1.15,
            mix(5, 3, p) - g * 0.6,
            HOT,
            (1 - p * 0.7) * ramp(t, 0.38, 0.5) * (1 - g * 0.18),
          );
        }
      poly(hexPts(400, 92, 30), GOLD, WHITE, ramp(t, 0.15, 0.25));
      line(
        [
          [400, 92],
          [444, 80],
        ],
        ramp(t, 0.15, 0.25),
        WHITE,
        1.5,
      );
      line(
        [
          [400, 118],
          [400, 158],
        ],
        ramp(t, 0.15, 0.25),
        WHITE,
        3,
      );
      tag('heat escapes', [690, 300], [700, 95], ramp(t, 0.5, 0.65), HOT);
      text('200,000 W in', 640, 425, 26, GOLD, ramp(t, 0.22, 0.3));
      text('under 1 W through', 170, 70, 26, COLD, ramp(t, 0.72, 0.84));
      text('5 layers', 90, 250, 22, PALE, ramp(t, 0.3, 0.4));
    },
  ];

  A.materials = [
    [
      'One sunshield layer looks like a single shiny film.',
      'It is Kapton plastic with aluminium on both faces.',
      'The two layers facing the Sun also get silicon on top.',
    ],
    t => {
      const g = sm(t, 0.15, 0.55) * 70,
        si = sm(t, 0.6, 0.84),
        S = [
          ['aluminium, 100 nm', '#dfe6ee', -1, 9],
          ['Kapton plastic', '#c88a2e', 0, 34],
          ['aluminium, 100 nm', '#dfe6ee', 1, 9],
        ];
      const slab = (y, h, col, al = 1) => {
        poly(
          [
            [190, y],
            [430, y - 55],
            [560, y - 25],
            [320, y + 30],
          ],
          col,
          WHITE,
          al,
        );
        poly(
          [
            [190, y],
            [320, y + 30],
            [320, y + 30 + h],
            [190, y + h],
          ],
          col,
          WHITE,
          al,
        );
        poly(
          [
            [320, y + 30],
            [560, y - 25],
            [560, y - 25 + h],
            [320, y + 30 + h],
          ],
          col,
          WHITE,
          al,
        );
      };
      const Y = 225;
      slab(Y + g + 26, 9, S[2][1]);
      slab(Y, 34, S[1][1]);
      slab(Y - g - 2, 9, S[0][1]);
      if (si > 0) slab(mix(40, Y - g - 16, si), 11, '#8f6fd0', si);
      tag(S[0][0], [540, Y - g - 18], [660, 90], ramp(t, 0.35, 0.5));
      tag(S[1][0], [545, Y - 5], [685, Y + 10], ramp(t, 0.45, 0.6), GOLD);
      tag(S[2][0], [520, Y + g + 15], [660, 395], ramp(t, 0.52, 0.66));
      tag('silicon, 50 nm', [250, Y - g - 30], [150, 60], ramp(t, 0.78, 0.92), '#d8c2ff');
      text('thicknesses not to scale', 140, 425, 18, PALE, 0.8);
    },
  ];

  A.heat = [
    [
      'Conduction: a shake passes from atom to atom.',
      'Convection: moving air or water carries heat. Space has none.',
      'Radiation: heat crosses empty space as infrared light.',
    ],
    t => {
      const w = i =>
          ramp(t, i / 3 - 0.02, i / 3 + 0.02) ** (i ? 1 : 0) *
          (1 - (i < 2 ? ramp(t, (i + 1) / 3 - 0.02, (i + 1) / 3 + 0.02) : 0)),
        on = i => 0.28 + 0.72 * ease(w(i)),
        wob = t * 90;
      ['Conduction', 'Convection', 'Radiation'].forEach((s, i) => {
        box(20 + i * 260, 40, 240, 360, '#ffffff12', '#ffffff40', 1);
        box(20 + i * 260, 40, 240, 360, null, GOLD, w(i));
        text(s, 140 + i * 260, 75, 26, blend('#ffffff', GOLD, w(i)), on(i));
      });
      for (let r = 0; r < 3; r++)
        for (let q = 0; q < 5; q++) {
          const h = cl(ramp(t, 0, 0.3) * 6 - q),
            j = 2 + h * 7;
          dot(
            60 + q * 40 + Math.sin(wob + q * 2 + r) * j,
            190 + r * 45 + Math.cos(wob * 1.3 + q + r * 3) * j,
            11,
            `hsl(${mix(205, 12, h)},85%,66%)`,
            on(0),
          );
        }
      box(330, 345, 140, 20, HOT, null, on(1));
      for (let i = 0; i < 18; i++) {
        const a = (i / 18 + t * 3) * TAU,
          x = 400 + 68 * Math.sin(a),
          y = 230 - 90 * Math.cos(a),
          h = 0.5 + 0.5 * Math.cos(a - 1.25 * Math.PI);
        dot(x, y, 8, `hsl(${mix(205, 12, h)},85%,66%)`, on(1));
      }
      dot(590, 230, 30, HOT, on(2));
      box(730, 195, 20, 70, COLD, WHITE, on(2));
      for (let i = 0; i < 3; i++) {
        const p = [],
          head = frac(t * 5 + i / 3) * 110;
        for (let x = 0; x <= head; x += 3) p.push([622 + x, 205 + i * 25 + 7 * Math.sin((x - head) / 9)]);
        if (p.length > 1) {
          c.globalAlpha = w(2) * life(head / 110);
          line(p, 1, '#ff9b6b', 3);
          c.globalAlpha = 1;
        }
      }
      text('works in space', 140, 430, 20, '#8ef0a8', w(0));
      text('no use in space', 400, 430, 20, HOT, w(1));
      text('works in space', 660, 430, 20, '#8ef0a8', w(2));
    },
  ];

  A.deploy = [
    [
      'Day 0: launch, then the solar panel opens.',
      'Days 1 to 10: antenna, shield frames, tower, then the five films are pulled tight.',
      'Days 11 to 14: small mirror, then the two mirror wings.',
    ],
    t => {
      const S = [
        [0, 'Solar panel'],
        [1, 'Antenna'],
        [3, 'Shield frames'],
        [4, 'Tower rises'],
        [10, 'Films tight'],
        [11, 'Small mirror'],
        [14, 'Wings open'],
      ];
      const P = S.map((_, i) => [60 + i * 113, i % 2 ? 190 : 290]),
        p = sm(t, 0.03, 0.92),
        end = line(P, p, PALE, 4);
      S.forEach(([d, s], i) => {
        const on = i ? sm(p, i / 6 - 0.06, i / 6) : 1;
        if (!on) return;
        const [x, y] = P[i];
        dot(x, y, 8 + 7 * (1 - on), GOLD, on);
        const up = i % 2;
        text(s, x + (i === 0 ? 20 : i === 6 ? -20 : 0), y + (up ? -56 : 56), 20, WHITE, on);
        text('day ' + d, x, y + (up ? -30 : 30), 19, GOLD, on);
      });
      webb(end[0], end[1] - 4, 0.9);
      const d = S[Math.min(6, Math.round(p * 6))][0];
      text('Opening Webb: day', 385, 50, 30, GOLD);
      text(
        '' + d,
        385 + c.measureText('Opening Webb: day').width / 2 + 26,
        50,
        30,
        GOLD,
        cl(Math.abs(frac(p * 6) - 0.5) * 9),
      );
      text('344 single parts had to work', 400, 420, 22, PALE, ramp(t, 0.5, 0.65));
    },
  ];

  A.meteoroids = [
    [
      'A grain of dust hits the film at very high speed.',
      'It punches a small hole.',
      'Seams built into the film stop the tear from spreading.',
    ],
    t => {
      box(120, 90, 560, 300, '#6b4d8f', WHITE);
      const glow = sm(t, 0.62, 0.74),
        seam = `rgba(255,217,120,${mix(0.4, 1, glow)})`;
      [260, 400, 540].forEach(x =>
        line(
          [
            [x, 90],
            [x, 390],
          ],
          1,
          seam,
          mix(3, 5, glow),
          [14, 8],
        ),
      );
      [190, 290].forEach(y =>
        line(
          [
            [120, y],
            [680, y],
          ],
          1,
          seam,
          mix(3, 5, glow),
          [14, 8],
        ),
      );
      const H0 = [335, 240],
        p = ramp(t, 0.08, 0.3);
      if (p < 1) {
        const x = mix(790, H0[0], p),
          y = mix(20, H0[1], p);
        line(
          [
            [x + 90, y - 43],
            [x, y],
          ],
          1,
          WHITE,
          2,
        );
        dot(x, y, 7, WHITE);
      }
      if (t >= 0.3) {
        const q = ramp(t, 0.3, 0.42);
        for (let i = 0; i < 22; i++) {
          const a = rnd(i) * TAU,
            r = q * (30 + rnd(i + 7) * 110);
          dot(H0[0] + r * Math.cos(a), H0[1] + r * Math.sin(a), 3, GOLD, 1 - q);
        }
        dot(...H0, 9, '#06101f');
        [0, 2.2, 4.1].forEach((a, i) =>
          line(
            [
              H0,
              [H0[0] + 18 * Math.cos(a + 0.3), H0[1] + 18 * Math.sin(a + 0.3)],
              [H0[0] + (46 + i * 6) * Math.cos(a), H0[1] + (46 + i * 6) * Math.sin(a)],
            ],
            q,
            '#06101f',
            3,
          ),
        );
        dot(...H0, 14 + q * 70, WHITE, (1 - q) * 0.5);
      }
      tag('small hole', H0, [460, 60], ramp(t, 0.4, 0.52));
      tag('rip-stop seam', [540, 290], [620, 408], ramp(t, 0.72, 0.85), GOLD);
    },
  ];

  A.cooling = [
    [
      'Two pistons push in opposite directions, so they shake less.',
      'Their sound waves squeeze and stretch helium gas.',
      'Heat leaves at the warm end and the far end falls to about 15 K. Helium pushed through a valve then reaches about 6 K.',
    ],
    t => {
      const w = t * TAU * 10,
        push = Math.sin(w) * 22;
      box(50, 130, 110, 240, '#ffffff08', PALE);
      box(60, 145 + push, 90, 26, GOLD, WHITE);
      box(60, 329 - push, 90, 26, GOLD, WHITE);
      text('pistons', 105, 395, 22, GOLD);
      box(160, 200, 590, 100, '#ffffff10', WHITE);
      const cold = sm(t, 0.4, 0.9);
      for (let i = 0; i < 150; i++) {
        const u = rnd(i),
          x = 175 + u * 560 + Math.sin(w - u * 11) * 18 * (1 - u * 0.4),
          y = 210 + rnd(i + 200) * 80;
        dot(x, y, 4, `hsl(${mix(12, 200, cl(u * 1.25 * cold + (1 - cold) * 0.15))},90%,68%)`);
      }
      box(330, 195, 16, 110, '#ffffff55', WHITE);
      tag('warm end: heat leaves', [338, 195], [300, 100], ramp(t, 0.35, 0.5), HOT);
      for (let i = 0; i < 5; i++) {
        const p = frac(i / 5 + t * 4);
        dot(338 + Math.sin(p * 9 + i) * 8, 190 - p * 70, 4, HOT, (1 - p) * ramp(t, 0.4, 0.5));
      }
      tag('far end: about 15 K', [735, 210], [630, 130], ramp(t, 0.58, 0.7), COLD);
      const v = ramp(t, 0.72, 0.84);
      line(
        [
          [700, 300],
          [700, 345],
        ],
        v,
        COLD,
        4,
      );
      {
        const k = ramp(t, 0.82, 0.87);
        poly(
          [
            [688, 345],
            [712, 345],
            [700, 358],
          ],
          COLD,
          null,
          k,
        );
        poly(
          [
            [688, 371],
            [712, 371],
            [700, 358],
          ],
          COLD,
          null,
          k,
        );
      }
      text('valve, then MIRI: about 6 K', 560, 395, 24, COLD, ramp(t, 0.82, 0.92));
      text('simplified', 740, 430, 18, PALE, 0.8);
    },
  ];

  A.mirror = [
    [
      'Light arrives like rain. A wider bucket catches more.',
      'Hubble has one round mirror, 2.4 m wide.',
      'Webb has 18 hexagons with 5.5 times the area.',
    ],
    t => {
      const R = 34,
        hx = 170,
        wx = 560,
        y = 250,
        h = 53,
        w = ramp(t, 0.4, 0.62);
      dot(hx, y, h, '#cfd8e6', ramp(t, 0.15, 0.3));
      HEX.forEach(([a, b], i) => {
        const p = sm(t, 0.38 + i * 0.012, 0.5 + i * 0.012);
        if (p) poly(hexPts(wx + a * R, mix(-40, y + b * R, p), R * 0.95), GOLD, INK);
      });
      const rain = (cx, half, n, seed) => {
        for (let i = 0; i < n; i++) {
          const p = frac(rnd(i + seed) + t * 6),
            x = cx + (rnd(i + seed + 31) - 0.5) * 2 * half,
            yy = p * (y + (rnd(i + seed + 5) - 0.5) * half);
          dot(x, yy, 2.5, WHITE, 0.8 * ramp(t, 0.05, 0.12) * life(p));
        }
      };
      rain(hx, h, 14, 1);
      rain(wx, 150, 14 + Math.round(w * 63), 300);
      text('Hubble', hx, 390, 26, WHITE, ramp(t, 0.15, 0.3));
      text('Webb', wx, 425, 26, GOLD, w);
      text('1×', hx, 150, 34, WHITE, ramp(t, 0.65, 0.75));
      text('5.5×', wx, 60, 38, GOLD, ramp(t, 0.72, 0.86));
    },
  ];

  A.calibration = [
    [
      'At first, 18 mirror pieces make 18 separate spots.',
      'Motors tip each piece to move its spot.',
      'All 18 stack into one sharp star.',
    ],
    t => {
      const R = 24,
        mx = 180,
        my = 225,
        sx = 580,
        sy = 225;
      HEX.forEach(([a, b], i) => {
        const p = sm(t, 0.2 + i * 0.028, 0.34 + i * 0.028),
          on = sm(t, 0.18 + i * 0.028, 0.22 + i * 0.028) * (1 - sm(t, 0.33 + i * 0.028, 0.38 + i * 0.028));
        poly(hexPts(mx + a * R, my + b * R, R * 0.95), blend(GOLD, '#ff9d86', on), INK);
        const x = mix(sx + (rnd(i) - 0.5) * 330, sx, p),
          y = mix(sy + (rnd(i + 40) - 0.5) * 330, sy, p),
          bl = mix(13, 3, sm(t, 0.75, 0.95));
        dot(x, y, bl * 1.8, GOLD, 0.15);
        dot(x, y, bl, WHITE, 0.85);
        if (on) {
          c.globalAlpha = on;
          line(
            [
              [mx + a * R, my + b * R],
              [x, y],
            ],
            1,
            '#ff9d86',
            1.5,
            [6, 6],
          );
          c.globalAlpha = 1;
        }
      });
      const s = sm(t, 0.86, 0.97);
      if (s) {
        line(
          [
            [sx - 90 * s, sy],
            [sx + 90 * s, sy],
          ],
          1,
          WHITE,
          2,
        );
        line(
          [
            [sx, sy - 90 * s],
            [sx, sy + 90 * s],
          ],
          1,
          WHITE,
          2,
        );
        dot(sx, sy, 7, WHITE);
      }
      text('mirror', mx, 410, 24, GOLD);
      text('what the camera sees', sx, 410, 24, PALE);
      say(
        t,
        [
          [0, '18 spots'],
          [0.2, 'stacking'],
          [0.8, 'one star'],
        ],
        sx,
        40,
        30,
      );
    },
  ];

  A.stability = [
    [
      'The telescope drifts very slightly, so the star wobbles.',
      'A small steering mirror tilts the opposite way.',
      'The star now stays still on the camera.',
    ],
    t => {
      const j = Math.sin(t * TAU * 9) * 30 + Math.sin(t * TAU * 23) * 11,
        fix = sm(t, 0.42, 0.55),
        off = j * (1 - fix),
        m = [400, 340],
        tilt = 0.445 - (j / 220) * fix;
      webb(90, 130, 2);
      text('light in', 90, 195, 22);
      line(
        [[140, 130], [400 + j * 0.35, 130 + j * 0.2], m, [660 + off, 130 + off * 0.6]],
        sm(t, 0, 0.15),
        GOLD,
        4,
      );
      c.save();
      c.translate(...m);
      c.rotate(tilt);
      box(-52, 0, 104, 14, '#dfe6ee', WHITE);
      c.restore();
      c.save();
      c.translate(400 + j * 0.35, 130 + j * 0.2);
      c.rotate(Math.PI / 4);
      box(-34, -10, 68, 10, '#dfe6ee', WHITE);
      c.restore();
      tag('fine steering mirror', [396, 356], [396, 400], ramp(t, 0.2, 0.35));
      box(600, 70, 120, 120, '#06101f', WHITE);
      line(
        [
          [660, 80],
          [660, 180],
        ],
        1,
        '#ffffff40',
        1,
      );
      line(
        [
          [610, 130],
          [710, 130],
        ],
        1,
        '#ffffff40',
        1,
      );
      dot(660 + off, 130 + off * 0.6, 10, WHITE);
      text('camera', 660, 215, 22);
      say(
        t,
        [
          [0, 'wobbling', HOT],
          [0.5, 'steady', '#8ef0a8'],
        ],
        660,
        40,
        30,
      );
      text('16 corrections a second', 400, 55, 22, PALE, ramp(t, 0.6, 0.75));
    },
  ];

  A.propulsion = [
    [
      'Small thrusters: hydrazine flows over a catalyst.',
      'It breaks apart into very hot gas, which pushes Webb.',
      'Bigger thrusters add a second liquid, an oxidiser, that burns it.',
    ],
    t => {
      const two = sm(t, 0.64, 0.72),
        fire = sm(t, 0.28, 0.38);
      box(270, 160, 230, 130, '#ffffff12', WHITE);
      poly(
        [
          [500, 195],
          [545, 175],
          [640, 120],
          [640, 330],
          [545, 275],
          [500, 255],
        ],
        '#ffffff10',
        WHITE,
      );
      for (let i = 0; i < 70; i++)
        dot(300 + (i % 10) * 20, 178 + Math.floor(i / 10) * 16, 6, '#aeb9c9', 0.75 * (1 - two * 0.85));
      const pipe = (y, col, al, seed) => {
        line(
          [
            [60, y],
            [270, y],
          ],
          al,
          col,
          14,
        );
        for (let i = 0; i < 9; i++) {
          const p = frac(i / 9 + t * 6 + seed);
          dot(mix(60, 300, p), y, 6, WHITE, al * 0.9 * life(p));
        }
      };
      pipe(mix(225, 190, two), '#4fb8a8', 1, 0);
      pipe(265, '#c65a3c', two, 0.4);
      for (let i = 0; i < 140; i++) {
        const p = frac(rnd(i) + t * (5 + rnd(i + 3) * 4)),
          x = mix(320, 790, p),
          sp = p < 0.38 ? 36 : 36 + (p - 0.38) * 150;
        dot(
          x,
          225 + (rnd(i + 9) - 0.5) * 2 * sp,
          mix(3, 8, p),
          `hsl(${mix(52, 8, p)},100%,${mix(75, 58, p)}%)`,
          (1 - p) * fire,
        );
      }
      tag('hydrazine', [110, mix(225, 190, two)], [110, 90], ramp(t, 0.05, 0.18), '#8fe7d9');
      tag('oxidiser', [110, 265], [110, 355], two, '#ff9b7d');
      tag('catalyst bed', [390, 282], [390, 385], ramp(t, 0.14, 0.28) * (1 - two));
      text('push on Webb ←', 150, 425, 26, GOLD, fire);
      text('hot gas out →', 660, 90, 26, HOT, fire);
      text('simplified', 740, 430, 18, PALE, 0.8);
    },
  ];

  A.future = [
    [
      'Webb was not built to be refilled, and no ship can do it today.',
      'Concept: a robot tanker could fly out to L2.',
      'It would grip Webb, stay attached and do the steering.',
    ],
    t => {
      const p = sm(t, 0.2, 0.7),
        x = 480,
        y = mix(430, 262, p),
        jaw = sm(t, 0.68, 0.82);
      for (let i = 0; i < 50; i++) dot(rnd(i) * W, rnd(i + 70) * H, 1.5, WHITE, 0.4);
      webb(x, 140, 3);
      box(x - 28, 184, 56, 30, '#8f9bb3', WHITE);
      box(x - 18, 214, 36, 7, GOLD, WHITE);
      text('Webb', 640, 120, 26, GOLD);
      [-1, 1].forEach(k => {
        box(x + k * 78 - 32, y + 18, 64, 20, '#2b5cb0', PALE);
        line(
          [
            [x + k * 24, y],
            [x + k * mix(36, 27, jaw), y - 26],
            [x + k * mix(28, 17, jaw), y - 44],
          ],
          1,
          WHITE,
          5,
        );
      });
      box(x - 40, y, 80, 56, '#c9d2e2', WHITE);
      {
        const jet = sm(t, 0.19, 0.25) * (1 - sm(t, 0.62, 0.7));
        if (jet)
          for (let i = 0; i < 16; i++) {
            const q = frac(i / 16 + t * 9);
            dot(x + (rnd(i) - 0.5) * 26 * q, y + 58 + q * 70, 4 * (1 - q) + 1, COLD, (1 - q) * jet);
          }
      }
      tag('launch ring', [x + 18, 217], [650, 215], ramp(t, 0.1, 0.22), PALE);
      text('student concept, not a real mission', 400, 35, 24, PALE);
      tag('tanker', [x - 40, y + 30], [300, y + 20], ramp(t, 0.3, 0.42));
      text('gripped: tanker now steers', 400, 400, 28, '#8ef0a8', ramp(t, 0.84, 0.95));
    },
  ];

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.anim').forEach(el => {
    const id = el.dataset.a,
      [caps, draw] = A[id];
    el.innerHTML = `<h3>Watch it happen</h3><div class="av"><canvas width="16" height="9" role="img"></canvas><p aria-live="off"></p><div class="ac"><button type="button" class="round"></button><input type="range" min="0" max="1000" step="any" value="0" aria-label="Move through the animation"></div></div>`;
    const cv = el.querySelector('canvas'),
      cap = el.querySelector('p'),
      bt = el.querySelector('button'),
      sl = el.querySelector('input'),
      ctx = cv.getContext('2d'),
      LEN = 15000;
    cv.setAttribute('aria-label', caps.join(' '));
    // t: place in the film. to: where the slider wants to be. v: speed, which eases when it starts and stops. loud: only the first time through has sound
    let t = 0,
      to = null,
      v = 0,
      on = !still.matches,
      loud = true,
      again = false,
      seen = false,
      last = 0,
      raf = 0,
      said = -1,
      wide = 0;
    const paint = () => {
      if (!wide) return;
      const k = cv.width / W,
        x = Math.min(t, 1);
      c = ctx;
      big = wide < 520 ? 1.3 : 1;
      c.setTransform(k, 0, 0, k, 0, 0);
      c.fillStyle = '#050d1f';
      c.fillRect(0, 0, W, H);
      c.strokeStyle = '#ffffff10';
      c.lineWidth = 1;
      c.beginPath();
      for (let x = 0; x <= W; x += 40) {
        c.moveTo(x, 0);
        c.lineTo(x, H);
      }
      for (let y = 0; y <= H; y += 40) {
        c.moveTo(0, y);
        c.lineTo(W, y);
      }
      c.stroke();
      draw(x);
      // dip to dark between the last frame and the first, so the loop has no cut
      const dark = Math.max(sm(t, 1.2, 1.25), again ? 1 - sm(t, 0, 0.035) : 0);
      if (dark) box(0, 0, W, H, '#050d1f', null, dark);
      const n = Math.min(caps.length - 1, Math.floor(x * caps.length));
      if (n !== said) {
        if (said >= 0 && !still.matches) cap.animate([{ opacity: 0 }, { opacity: 1 }], 450);
        said = n;
        cap.textContent = `${n + 1}. ${caps[n]}`;
      }
      if (to === null) sl.value = x * 1000;
    };
    const label = () => {
      bt.textContent = on ? 'Pause' : 'Play';
    };
    const tick = now => {
      raf = 0;
      if (!seen) return;
      const dt = last ? Math.min(now - last, 50) : 0,
        was = t;
      last = now;
      if (to !== null) {
        t += (to - t) * (1 - Math.exp(-dt / 70));
        if (Math.abs(to - t) < 0.0005) {
          t = to;
          to = null;
        }
      } else {
        v += ((on ? 1 : 0) - v) * (1 - Math.exp(-dt / 90));
        t += (v * dt) / LEN;
        if (loud) SFX.step(id, was, t);
        if (t > 1.25) {
          t = 0;
          again = true;
          loud = false;
        }
      }
      paint();
      if (on || to !== null || v > 0.01) raf = requestAnimationFrame(tick);
      else v = 0;
    };
    const go = () => {
      label();
      if (seen && !raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    bt.onclick = () => {
      on = !on;
      if (on) {
        to = null;
        loud = true;
        if (t >= 1) {
          t = 0;
          again = false;
        }
      }
      go();
    };
    sl.oninput = () => {
      on = false;
      v = 0;
      again = false;
      to = sl.value / 1000;
      if (still.matches) {
        t = to;
        to = null;
        paint();
        label();
      } else go();
    };
    if (still.matches) t = 1;
    label();
    el.at = x => {
      t = x;
      paint();
    };
    new ResizeObserver(() => {
      const w = cv.clientWidth;
      if (!w || w === wide) return;
      wide = w;
      cv.width = Math.round(w * Math.min(2, devicePixelRatio || 1));
      cv.height = Math.round((cv.width * H) / W);
      paint();
    }).observe(cv);
    new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting;
        if (seen && on) go();
      },
      { threshold: 0.25 },
    ).observe(cv);
    // every visit to a lesson starts from the beginning
    addEventListener('hashchange', () => {
      if (location.hash === '#' + id && on) {
        t = 0;
        loud = true;
        again = false;
      }
    });
  });
}
