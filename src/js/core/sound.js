// Every sound on the site, made in the browser: the tanker scenes, the lesson animations, and the things people press.
// Space is silent: in the tanker scenes this is what the tanker's own metal would carry.
// The unfolding scene (site/unfold.html) has its own sounds and shares the same on/off choice.
const SFX = (() => {
  let c = null,
    out,
    buf,
    on = true,
    quiet = 0,
    loops,
    lv = 1;
  const read = () => {
    try {
      on = localStorage.getItem('webb-sound') !== 'off';
    } catch {}
  };
  read();
  const start = () => {
    read();
    show();
    if (!on) return;
    if (!c) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      c = new A();
      out = c.createGain();
      out.connect(c.createDynamicsCompressor()).connect(c.destination);
      buf = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const end = (n, type, f, q) => {
          const b = c.createBiquadFilter(),
            g = c.createGain();
          b.type = type;
          b.frequency.value = f;
          b.Q.value = q;
          g.gain.value = 0;
          n.connect(b).connect(g).connect(out);
          n.start();
          return g.gain;
        },
        noise = (type, f, q) => {
          const s = c.createBufferSource();
          s.buffer = buf;
          s.loop = true;
          return end(s, type, f, q);
        },
        tone = (type, f, lp) => {
          const o = c.createOscillator();
          o.type = type;
          o.frequency.value = f;
          return end(o, 'lowpass', lp, 0.7);
        };
      // each loop: its parts and how loud each one is
      loops = {
        motor: [
          [tone('sawtooth', 92, 420), 0.1],
          [tone('triangle', 510, 1400), 0.02],
          [noise('bandpass', 900, 3), 0.05],
        ],
        flow: [
          [noise('bandpass', 520, 0.8), 0.16],
          [tone('sine', 62, 200), 0.12],
        ],
        hiss: [[noise('bandpass', 5200, 0.6), 0.09]],
        burn: [
          [noise('lowpass', 300, 0.6), 0.75],
          [tone('sine', 41, 120), 0.2],
        ],
      };
    }
    if (c.state === 'suspended') c.resume();
  };
  // a knock: a falling tone with a short scrape on top
  const knock = (f, len, vol, bright) => {
      const t = c.currentTime,
        o = c.createOscillator(),
        g = c.createGain(),
        s = c.createBufferSource(),
        b = c.createBiquadFilter(),
        h = c.createGain();
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.45, t + len);
      vol *= lv;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + len);
      s.buffer = buf;
      b.type = 'bandpass';
      b.frequency.value = bright;
      b.Q.value = 2;
      h.gain.setValueAtTime(vol * 0.8, t);
      h.gain.exponentialRampToValueAtTime(0.001, t + len * 0.35);
      s.connect(b).connect(h).connect(out);
      s.start(t, Math.random() * 2);
      s.stop(t + len);
    },
    jet = vol => {
      const t = c.currentTime,
        s = c.createBufferSource(),
        b = c.createBiquadFilter(),
        g = c.createGain();
      s.buffer = buf;
      b.type = 'bandpass';
      b.frequency.value = 700;
      b.Q.value = 0.5;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol * lv, t + 0.02);
      g.gain.setValueAtTime(vol * lv, t + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      s.connect(b).connect(g).connect(out);
      s.start(t, Math.random() * 2);
      s.stop(t + 0.36);
      knock(120, 0.09, vol * 0.5, 1800);
    },
    // a soft glass note, and a breath of air that slides from one pitch to another
    ping = (n, vol = 0.1, len = 0.9) => {
      const t = c.currentTime,
        f = 262 * 2 ** ([0, 2, 4, 7, 9][n % 5] / 12 + Math.floor(n / 5));
      for (const [m, k] of [
        [1, 1],
        [2.76, 0.22],
      ]) {
        const o = c.createOscillator(),
          g = c.createGain();
        o.frequency.value = f * m;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol * k * lv, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len / m ** 0.6);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + len);
      }
    },
    wash = (a, b, len, vol) => {
      const t = c.currentTime,
        s = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      s.buffer = buf;
      s.loop = true;
      f.type = 'bandpass';
      f.Q.value = 1.2;
      f.frequency.setValueAtTime(a, t);
      f.frequency.exponentialRampToValueAtTime(b, t + len);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol * lv, t + len * 0.35);
      g.gain.linearRampToValueAtTime(0.0001, t + len);
      s.connect(f).connect(g).connect(out);
      s.start(t, Math.random() * 2);
      s.stop(t + len);
    };
  const HIT = {
    jet: () => jet(0.22),
    brake: () => jet(0.4),
    click: () => knock(260, 0.07, 0.16, 2600),
    snip: () => knock(420, 0.05, 0.16, 4200),
    plug: () => knock(150, 0.28, 0.4, 1500),
    clamp: () => {
      knock(95, 0.6, 0.6, 700);
      setTimeout(() => knock(150, 0.3, 0.35, 1700), 90);
    },
    touch: () => knock(62, 0.9, 0.55, 300),
    spring: () => {
      knock(210, 0.5, 0.35, 900);
      setTimeout(() => knock(70, 0.7, 0.4, 350), 60);
    },
    bang: () => {
      knock(70, 1.1, 0.6, 420);
      setTimeout(() => knock(64, 1, 0.45, 380), 110);
    },
    ping: n => ping(n, 0.11),
    chord: () => [5, 7, 8, 10].forEach((n, i) => setTimeout(() => ping(n, 0.08, 1.6), i * 70)),
    rise: () => wash(300, 2200, 2.4, 0.1),
    film: n => wash(1500 + n * 350, 3200 + n * 350, 0.35, 0.1),
    // things people press
    tap: () => knock(340, 0.05, 0.07, 3000),
    hover: n => ping((n % 10) + 5, 0.022, 0.35),
    panel: n => {
      knock(180, 0.1, 0.1, 2400);
      ping((n % 10) + 3, 0.12, 1.2);
    },
    page: () => wash(500, 1700, 0.3, 0.1),
    back: () => wash(1700, 500, 0.3, 0.1),
    open: () => ping(8, 0.06, 0.6),
    tick: x => knock(260 + 520 * x, 0.03, 0.05, 3600),
    seam: () => {
      knock(110, 0.25, 0.4, 1800);
      setTimeout(() => ping(7, 0.1), 260);
    },
    tear: () => {
      knock(110, 0.25, 0.4, 1800);
      setTimeout(() => wash(3400, 700, 0.9, 0.35), 120);
    },
    roll: () => wash(260, 120, 1.8, 0.3),
    burn: () => wash(240, 420, 0.8, 0.45),
  };
  const puffs = (a, b, n, s) => [...Array(n)].map((_, i) => [a + ((b - a) * i) / n, s]),
    all = (s, ...t) => t.map(x => [x, s]);
  // single sounds [time, sound] and loops [from, to, loop, loudness]. Times match make() in tank.js: change both together
  const gate = [1, 2, 3].flatMap(n => {
      const at = f => 5 + (n + f * 0.69) / 4;
      return [...puffs(at(0.04), at(0.25), 3, 'jet'), ...puffs(at(0.7), at(0.96), 4, 'brake')];
    }),
    S = {
      dock3: [
        [
          ...puffs(0.05, 0.25, 3, 'jet'),
          ...puffs(0.34, 0.6, 4, 'brake'),
          [1.04, 'jet'],
          [1.94, 'touch'],
          [2.9, 'clamp'],
          ...all(
            'click',
            3.03,
            3.28,
            3.34,
            3.56,
            3.62,
            3.79,
            3.93,
            3.98,
            4.19,
            5.95,
            6.86,
            7.09,
            7.94,
            8.395,
            8.5,
            8.72,
            8.78,
            8.98,
          ),
          ...all('snip', 3.42, 3.48),
          ...all('plug', 4.62, 6.52, 7.3, 8.235),
          [9.03, 'spring'],
          ...puffs(9.58, 9.86, 4, 'brake'),
        ],
        [
          [2.1, 2.88, 'motor', 0.9],
          [3.68, 3.73, 'motor', 1],
          [3.82, 3.87, 'motor', 1],
          [4.28, 4.5, 'motor', 0.45],
          [4.64, 5, 'hiss', 0.4],
          [5.05, 5.95, 'flow', 1],
          [6.06, 6.46, 'hiss', 1],
          [6.6, 6.76, 'motor', 0.45],
          [7.13, 7.24, 'motor', 0.45],
          [7.32, 7.46, 'hiss', 0.4],
          [7.48, 7.94, 'flow', 1],
          [8.03, 8.2, 'hiss', 1],
          [8.27, 8.35, 'motor', 0.45],
          [8.56, 8.59, 'motor', 0.7],
          [8.62, 8.65, 'motor', 0.7],
        ],
      ],
      ship3: [
        [
          [0.03, 'bang'],
          [0.43, 'spring'],
          ...all('click', 1.24, 1.48),
          [1.72, 'plug'],
          [2.35, 'plug'],
          ...puffs(4.3, 4.6, 4, 'jet'),
          ...gate,
        ],
        [
          [1.02, 1.7, 'motor', 0.9],
          [1.72, 2, 'motor', 0.4],
          [2.02, 2.33, 'motor', 0.6],
          [2.4, 2.98, 'motor', 0.5],
          [3.1, 3.36, 'burn', 1],
          [3.62, 3.66, 'burn', 0.6],
          [3.8, 3.83, 'burn', 0.6],
        ],
      ],
      intro: [
        [[0.04, 'rise'], ...[0, 1, 2, 3, 4, 5].map(i => [0.22 + i * 0.055, 'ping', i + 2]), [0.72, 'chord']],
        [],
      ],
      // one row per lesson animation. Times are the t of its drawing in anim.js: change both together
      webb: [[0.1, 0.25, 0.4, 0.55, 0.7, 0.85].map((t, i) => [t, 'ping', 11 - i * 2]), []],
      launch: [
        [
          [0.3, 'clamp'],
          [0.41, 'bang'],
          [0.63, 'spring'],
          [0.9, 'ping', 7],
        ],
        [
          [0.02, 0.3, 'burn', 0.8],
          [0.3, 0.56, 'burn', 0.45],
        ],
      ],
      challenges: [
        [
          [0.12, 'touch'],
          [0.45, 'clamp'],
          [0.68, 'jet'],
          [0.9, 'clamp'],
          [0.93, 'ping', 7],
        ],
        [
          [0.25, 0.45, 'motor', 0.7],
          [0.7, 0.9, 'motor', 0.7],
        ],
      ],
      orbit: [
        [
          [0.02, 'rise'],
          [0.1, 'ping', 3],
          [0.34, 'ping', 6],
          [0.5, 'ping', 8],
        ],
        [],
      ],
      shield: [
        [...[0, 1, 2, 3, 4].map(i => [0.03 + i * 0.05, 'film', i]), [0.5, 'ping', 5], [0.74, 'ping', 2]],
        [[0.24, 0.5, 'hiss', 0.35]],
      ],
      materials: [
        [
          [0.16, 'film', 1],
          [0.36, 'ping', 4],
          [0.46, 'ping', 5],
          [0.54, 'ping', 6],
          [0.62, 'film', 4],
          [0.82, 'touch'],
          [0.84, 'ping', 8],
        ],
        [],
      ],
      heat: [
        [
          ...[0.02, 0.07, 0.12, 0.17, 0.22, 0.27].map((t, i) => [t, 'tick', i / 6]),
          [0.7, 'ping', 9],
          [0.78, 'ping', 9],
          [0.86, 'ping', 9],
        ],
        [[0.34, 0.65, 'flow', 0.55]],
      ],
      deploy: [
        [0.03, 0.26, 0.374, 0.475, 0.576, 0.69, 0.9].flatMap((t, i) => [
          [t, 'plug'],
          [t + 0.004, 'ping', i + 2],
        ]),
        [],
      ],
      meteoroids: [
        [
          [0.08, 'film', 5],
          [0.3, 'tear'],
          [0.68, 'chord'],
        ],
        [],
      ],
      cooling: [
        [...[...Array(10)].map((_, i) => [0.025 + i * 0.1, 'touch']), [0.58, 'ping', 3], [0.86, 'ping', 0]],
        [[0.84, 0.98, 'hiss', 0.6]],
      ],
      mirror: [
        [
          ...[...Array(18)].map((_, i) => [0.49 + i * 0.012, 'tick', i / 18]),
          [0.24, 'ping', 4],
          [0.78, 'chord'],
        ],
        [
          [0.08, 0.4, 'hiss', 0.2],
          [0.4, 0.95, 'hiss', 0.45],
        ],
      ],
      calibration: [
        [...[...Array(18)].map((_, i) => [0.33 + i * 0.028, 'tick', i / 18]), [0.9, 'chord']],
        [],
      ],
      stability: [
        [
          [0.52, 'clamp'],
          [0.56, 'ping', 7],
        ],
        [[0.03, 0.44, 'motor', 0.35]],
      ],
      propulsion: [
        [
          [0.28, 'jet'],
          [0.66, 'plug'],
          [0.68, 'jet'],
        ],
        [
          [0.03, 0.28, 'flow', 0.5],
          [0.29, 0.97, 'burn', 0.4],
        ],
      ],
      future: [[...puffs(0.22, 0.66, 7, 'jet'), [0.81, 'clamp'], [0.88, 'ping', 7]], []],
    };
  const hush = () => {
      for (const n in loops) for (const [g] of loops[n]) g.setTargetAtTime(0, c.currentTime, 0.05);
    },
    bs = [],
    show = () =>
      bs.forEach(b => {
        if (b.id) b.title = 'Sound: ' + (on ? 'on' : 'off');
        else b.textContent = 'Sound: ' + (on ? 'on' : 'off');
        b.setAttribute('aria-pressed', on);
      });
  // turned on or off in the unfolding scene
  addEventListener('storage', e => {
    if (e.key === 'webb-sound') {
      read();
      show();
      if (!on && c) c.suspend();
    }
  });
  const ui = (s, n, now) => {
    if (on && c && (now || c.state === 'running')) {
      lv = 1;
      HIT[s](n);
    }
  };
  // one listener for everything that can be pressed. Presses made by code are not trusted ones, so they stay silent
  const BY = { hitA: 'seam', hitB: 'tear', sd1: 'roll', sd2: 'burn', sd3: 'burn' };
  for (const e of ['pointerdown', 'keydown']) document.addEventListener(e, start, true);
  document.addEventListener('click', e => {
    if (!e.isTrusted) return;
    start();
    const b = e.target.closest && e.target.closest('a,button,summary,g.sl,.lay');
    if (!b) return;
    const h = b.getAttribute('href');
    if (b.matches('.hx')) ui('panel', [...document.querySelectorAll('.hx')].indexOf(b), 1);
    else if (b.matches('g.sl')) ui('film', +b.dataset.i, 1);
    else if (b.matches('summary')) ui('open', 0, 1);
    else if (h)
      h[0] === '#' &&
        ui(h === '#top' || (b.parentNode.matches('.pn') && !b.matches('.nxt')) ? 'back' : 'page', 0, 1);
    else ui(BY[b.id] || 'tap', 0, 1);
  });
  document
    .querySelectorAll('.hx')
    .forEach((a, i) => a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && ui('hover', i)));
  let notch = -1;
  document.addEventListener('input', e => {
    const r = e.target;
    if (r.type !== 'range' || !e.isTrusted) return;
    const x = (r.value - r.min) / (r.max - r.min),
      n = Math.round(x * 24);
    if (n !== notch) {
      notch = n;
      ui('tick', r.id === 'zz' ? 1 - x : x);
    }
  });
  return {
    start,
    ui,
    button: b => {
      bs.push(b);
      show();
      b.onclick = () => {
        on = !on;
        try {
          localStorage.setItem('webb-sound', on ? 'on' : 'off');
        } catch {}
        show();
        if (on) start();
        else c && c.suspend();
      };
    },
    // the scene moved from time a to b. Jumps and moves backwards stay silent
    step: (id, a, b) => {
      if (!on || !c || c.state !== 'running' || b <= a || b - a > 0.12) return;
      const [H, L] = S[id],
        t = c.currentTime;
      lv = id === 'dock3' || id === 'ship3' ? 1 : 0.6;
      for (const [x, s, n] of H) if (a < x && x <= b) HIT[s](n);
      for (const n in loops) {
        const v = Math.max(0, ...L.map(([p, q, l, k]) => (l === n && b >= p && b < q ? k : 0)));
        for (const [g, k] of loops[n]) g.setTargetAtTime(k * v * lv, t, 0.06);
      }
      clearTimeout(quiet);
      quiet = setTimeout(hush, 160);
    },
  };
})();
SFX.button(document.getElementById('snd'));
