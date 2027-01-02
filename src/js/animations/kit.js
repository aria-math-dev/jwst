// The drawing kit for the lesson animations. Every frame depends only on the time t (0 to 1), so the slider
// can scrub. The pictures in scenes/ are made by tools/lesson_pictures.py from NASA's model and our own.
const W = 800,
  H = 450,
  TAU = Math.PI * 2,
  GOLD = '#ffdc8c',
  WHITE = '#fff',
  PALE = '#b8cdec',
  HOT = '#ff8a66',
  COLD = '#8fd8ff',
  GOOD = '#9cecb2';
let c; // the canvas context being drawn
let big = 1; // label scale: larger on a phone, where the picture is small
let sharp = 1; // canvas pixels for each unit of the 800 by 450 stage

const cl = x => (x < 0 ? 0 : x > 1 ? 1 : x),
  ramp = (t, a, b) => cl((t - a) / (b - a)),
  ease = x => x * x * (3 - 2 * x),
  sm = (t, a, b) => ease(ramp(t, a, b)),
  mix = (a, b, x) => a + (b - a) * x,
  frac = x => x - Math.floor(x),
  rnd = i => frac(Math.sin(i * 127.1 + 11.7) * 43758.5453);
// fades in and out at the ends of a particle's life
const life = p => cl(p * 8) * cl((1 - p) * 8);

// ---------- pictures ----------
const PICTURES = {};
const picture = name => {
  const p = PICTURES[name];
  return p && p.naturalWidth ? p : null;
};
const load = names =>
  Promise.all(
    names.map(name => {
      if (!PICTURES[name]) {
        PICTURES[name] = new Image();
        PICTURES[name].src = name.includes('.') ? name : `scenes/${name}.webp`;
      }
      return PICTURES[name].decode().catch(() => {});
    }),
  );
// a picture with its centre at x, y and w wide. light: added to what is behind it, as light is
const pic = (name, x, y, w, { al = 1, turn = 0, light = false, squash = 1 } = {}) => {
  const p = typeof name === 'string' ? picture(name) : name;
  if (!p || al <= 0) return;
  const h = (w * (p.naturalHeight || p.height)) / (p.naturalWidth || p.width);
  c.save();
  c.globalAlpha = cl(al);
  if (light) c.globalCompositeOperation = 'lighter';
  c.translate(x, y);
  c.rotate(turn);
  c.scale(squash, 1);
  c.drawImage(p, -w / 2, -h / 2, w, h);
  c.restore();
};
const offscreen = (w, h, draw) => {
  const k = document.createElement('canvas');
  k.width = w;
  k.height = h;
  draw(k.getContext('2d'), w, h);
  return k;
};
// a copy of a picture with a colour laid over it. Kept, because making one is slow
const COPIES = new Map();
const tinted = (name, color, how = 'source-atop', size = 400) => {
  const p = picture(name),
    key = name + color + how;
  if (!p) return null;
  if (!COPIES.has(key))
    COPIES.set(
      key,
      offscreen(size, Math.round((size * p.naturalHeight) / p.naturalWidth), (x, w, h) => {
        x.drawImage(p, 0, 0, w, h);
        x.globalCompositeOperation = how;
        x.fillStyle = color;
        x.fillRect(0, 0, w, h);
        x.globalCompositeOperation = 'destination-in';
        x.drawImage(p, 0, 0, w, h);
      }),
    );
  return COPIES.get(key);
};

// ---------- light ----------
// a soft round glow. Colours are [red, green, blue], each 0 to 255
const GLOWS = new Map();
const glow = (x, y, r, rgb, al = 1) => {
  if (al <= 0.003 || r <= 0) return;
  const q = rgb.map(v => Math.round(v / 12) * 12),
    key = q.join();
  if (!GLOWS.has(key))
    GLOWS.set(
      key,
      offscreen(64, 64, x => {
        const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
        [
          [0, 1],
          [0.15, 0.75],
          [0.4, 0.25],
          [0.7, 0.06],
          [1, 0],
        ].forEach(([at, a]) => g.addColorStop(at, `rgba(${key},${a})`));
        x.fillStyle = g;
        x.fillRect(0, 0, 64, 64);
      }),
    );
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = cl(al);
  c.drawImage(GLOWS.get(key), x - r, y - r, r * 2, r * 2);
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
};
// a bright grain of light: a white core in a coloured glow
const spark = (x, y, r, rgb, al = 1) => {
  glow(x, y, r * 3.2, rgb, al * 0.8);
  glow(x, y, r * 1.3, [255, 255, 255], al);
};
const between = (stops, x) => {
  const at = cl(x) * (stops.length - 1),
    i = Math.min(stops.length - 2, Math.floor(at));
  return stops[i].map((v, k) => mix(v, stops[i + 1][k], at - i));
};
// cold to hot, as a heat camera would show it, and as hot metal and gas glow
const heat = x =>
    between(
      [
        [40, 120, 255],
        [60, 200, 255],
        [150, 220, 190],
        [255, 190, 80],
        [255, 90, 30],
      ],
      x,
    ),
  css = (rgb, al = 1) => `rgba(${rgb.map(Math.round).join()},${al})`;

const path = (pts, p = 1) => {
  // the first part p of a line. Returns where it ends
  const L = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  let left = L.reduce((a, b) => a + b, 0) * cl(p),
    end = pts[0];
  c.beginPath();
  c.moveTo(...pts[0]);
  for (let i = 0; i < L.length && left > 0; i++) {
    const k = Math.min(1, left / (L[i] || 1));
    end = [mix(pts[i][0], pts[i + 1][0], k), mix(pts[i][1], pts[i + 1][1], k)];
    c.lineTo(...end);
    left -= L[i];
  }
  return end;
};
const line = (pts, p = 1, color = WHITE, w = 1.5, al = 1, dash = []) => {
  if (p <= 0 || al <= 0) return pts[0];
  c.globalAlpha = cl(al);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.lineJoin = c.lineCap = 'round';
  c.setLineDash(dash);
  const end = path(pts, p);
  c.stroke();
  c.setLineDash([]);
  c.globalAlpha = 1;
  return end;
};
// a beam of light: wide and faint, then narrow and bright
const beam = (pts, rgb, w = 3, p = 1, al = 1) => {
  if (p <= 0 || al <= 0) return;
  c.globalCompositeOperation = 'lighter';
  for (const [k, a] of [
    [9, 0.018],
    [7, 0.026],
    [5.2, 0.04],
    [3.7, 0.06],
    [2.5, 0.11],
    [1.6, 0.28],
  ])
    line(pts, p, css(rgb), w * k, al * a);
  line(pts, p, css(rgb.map(v => mix(v, 255, 0.65))), w * 0.7, al);
  c.globalCompositeOperation = 'source-over';
};

// ---------- words ----------
const text = (s, x, y, size = 22, color = WHITE, al = 1) => {
  if (al <= 0) return;
  c.globalAlpha = cl(al);
  c.fillStyle = color;
  const px = Math.round(size < 28 ? size * big : size * (1 + (big - 1) / 2));
  c.font = `${size < 26 ? 500 : 600} ${px}px 'Instrument Sans',sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.shadowColor = '#000c';
  c.shadowBlur = 7 * sharp;
  const half = c.measureText(s).width / 2 + 10;
  c.fillText(s, Math.max(half, Math.min(W - half, x)), y);
  c.shadowBlur = 0;
  c.globalAlpha = 1;
};
// words that change: the old ones fade out, then the new ones fade in. P is [start, words, colour]
const say = (t, P, x, y, size, f = 0.016) =>
  P.forEach(([a, s, color = GOLD], i) =>
    text(
      s,
      x,
      y,
      size,
      color,
      (i ? ramp(t, a, a + f) : 1) * (P[i + 1] ? 1 - ramp(t, P[i + 1][0] - f, P[i + 1][0]) : 1),
    ),
  );
// a label: a thin pointer grows first, then the words fade in
const tag = (s, from, to, p, color = WHITE, size = 20) => {
  if (p <= 0) return;
  line([from, to], ease(cl(p * 2)), color, 1.3, 0.75);
  c.globalAlpha = ramp(p, 0, 0.25);
  c.strokeStyle = color;
  c.lineWidth = 1.3;
  c.beginPath();
  c.arc(...from, 3.2, 0, TAU);
  c.stroke();
  c.globalAlpha = 1;
  text(s, to[0], to[1] + (to[1] < from[1] ? -14 : 16), size, color, ramp(p, 0.5, 1));
};

// ---------- places ----------
const backdrop = (key, draw) => {
  const k = key + Math.ceil(sharp);
  if (!COPIES.has(k))
    COPIES.set(
      k,
      offscreen(W * Math.ceil(sharp), H * Math.ceil(sharp), x => {
        x.scale(Math.ceil(sharp), Math.ceil(sharp));
        draw(x);
      }),
    );
  c.drawImage(COPIES.get(k), 0, 0, W, H);
};
// empty space: black, with faint stars that differ in size, brightness and colour
const space = (al = 1) => {
  c.fillStyle = '#020308';
  c.fillRect(0, 0, W, H);
  c.globalAlpha = al;
  backdrop('space', x => {
    x.fillStyle = '#020308';
    x.fillRect(0, 0, W, H);
    const haze = x.createRadialGradient(560, 120, 20, 480, 200, 560);
    haze.addColorStop(0, '#0c1428');
    haze.addColorStop(1, '#02030800');
    x.fillStyle = haze;
    x.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) {
      const b = rnd(i + 900) ** 7,
        r = 0.35 + b * 1.1;
      x.globalAlpha = 0.16 + 0.84 * b;
      x.fillStyle = ['#cfdcff', '#ffffff', '#fff0dc'][i % 3];
      x.beginPath();
      x.arc(rnd(i) * W, rnd(i + 400) * H, r, 0, TAU);
      x.fill();
    }
  });
  c.globalAlpha = 1;
};
// a dark workshop: soft light falls on the middle of a wall and a bench
const lab = (x0 = 400, y0 = 190) =>
  backdrop('lab' + x0 + ',' + y0, x => {
    x.fillStyle = '#06080d';
    x.fillRect(0, 0, W, H);
    const wall = x.createRadialGradient(x0, y0, 20, x0, y0, 470);
    wall.addColorStop(0, '#26303f');
    wall.addColorStop(0.45, '#131923');
    wall.addColorStop(1, '#06080d00');
    x.fillStyle = wall;
    x.fillRect(0, 0, W, H);
  });
const shadow = (x, y, rx, ry, al = 0.6) => {
  c.save();
  c.translate(x, y);
  c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(0,0,0,${al})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(-rx, -rx, rx * 2, rx * 2);
  c.restore();
};

// ---------- Webb's 18 mirror pieces, cut out of one picture ----------
const HEX = [];
for (let q = -2; q < 3; q++)
  for (let r = -2; r < 3; r++) {
    const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
    if (d && d < 3) HEX.push([1.5 * q, Math.sqrt(3) * (r + q / 2)]);
  }
const PIECE = { r: 102.5, x: 499, y: 536.5 }; // one piece's radius and the mirror's centre, in pixels of mirror-all
const piece = i => {
  const p = picture('mirror-all'),
    key = 'piece' + i;
  if (!p) return null;
  if (!COPIES.has(key))
    COPIES.set(
      key,
      offscreen(220, 220, x => {
        x.beginPath();
        for (let k = 0; k < 6; k++)
          x.lineTo(110 + 100 * Math.cos((k * Math.PI) / 3), 110 + 100 * Math.sin((k * Math.PI) / 3));
        x.clip();
        x.drawImage(p, 110 - PIECE.x - HEX[i][0] * PIECE.r, 110 - PIECE.y - HEX[i][1] * PIECE.r);
      }),
    );
  return COPIES.get(key);
};
// the whole telescope face, placed so that its pieces sit at x + HEX * r
const mirrorAll = (x, y, r, al = 1, name = 'mirror-all') =>
  pic(name, x + ((500 - PIECE.x) * r) / PIECE.r, y + ((500 - PIECE.y) * r) / PIECE.r, (1000 * r) / PIECE.r, {
    al,
  });

const SCENES = {}; // lesson: { says: three captions, needs: pictures, draw: t => one frame }
