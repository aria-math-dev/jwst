// two animated 3D scenes: docking the tanker to Webb (dock3) and opening and flying it (ship3)
const calm3 = matchMedia('(prefers-reduced-motion:reduce)').matches,
  { sm, cl } = SP;
const built = new Set(); // scenes that hold graphics memory now
const scene = (id, ST, D, CAM, views, make, o = {}) => {
  const root = $(id),
    N = ST.length - 1;
  let picked = -1,
    t = 0,
    shown = -1,
    play = 0,
    view = 0,
    hud = false,
    draw = () => {},
    aim = () => {},
    slow = 0,
    ease = () => {};
  root.innerHTML = `<div class="stage"><div class="vw"><span role="group" aria-label="What to show">${views.map((v, i) => `<button class="${i ? '' : 'on'}" aria-pressed="${!i}">${v}</button>`).join('')}</span><button class="hb" aria-pressed="false">HUD</button>${o.call ? '' : '<button class="hb snd"></button>'}</div><div class="zm"><button data-z="1.2" aria-label="Zoom out">−</button><button data-z=".83" aria-label="Zoom in">+</button></div><div class="zk" hidden></div><p class="cue">Drag to turn.</p></div><div class="sp"><p class="ev"></p><div aria-live="polite"><h3></h3><p class="w1"></p><p class="w2"></p></div><p class="ct3"></p><div class="nx"><button class="round">Back</button> <button class="round go2">Next</button> <button class="round">Play all</button>${o.call ? ' <button class="round say" aria-pressed="false">Listen to the tour</button>' : ''}</div></div><div class="tl"><label class="sl" style="margin:0">Move through it yourself<input type="range" min="0" max="${N}" step="0.005" value="0"></label><ol style="grid-template-columns:repeat(${N + 1},minmax(0,1fr))"></ol></div>${o.parts ? `<div class="pt"><div><h3>Pick a part</h3><div class="chips">${o.parts.map((p, i) => `<button class="round" data-k="${i}">${i + 1}. ${p[1]}</button>`).join('')}</div></div><div class="pinf" aria-live="polite"></div></div>` : ''}`;
  const q = s => root.querySelector(s),
    [bk, nx, pl] = root.querySelectorAll('.nx button'),
    rg = q('input'),
    stage = q('.stage'),
    cue = q('.cue');
  ST.forEach((s, i) => {
    const l = document.createElement('li'),
      b = document.createElement('button');
    b.textContent = s[1];
    b.onclick = () => run(i, 26000);
    l.append(b);
    q('ol').append(l);
  });
  if (!o.call) SFX.button(q('.snd'));
  const set = v => {
    if (!o.call && stage.clientWidth) SFX.step(id, t, v);
    t = v;
    rg.value = v;
    const n = Math.min(N, Math.ceil(v - 0.02));
    if (n !== shown) {
      const old = shown;
      shown = n;
      const s = ST[n];
      q('.ev').textContent = s[4];
      q('.ev').className = 'ev ' + s[5];
      q('h3').textContent = s[0];
      q('.w1').textContent = s[2];
      q('.w2').innerHTML = '<b>' + (s[6] || 'Why?') + '</b> ' + s[3];
      [...q('ol').children].forEach((l, i) => {
        const b = l.firstChild;
        b.classList.toggle('on', i <= n);
        b.classList.toggle('now', i === n);
        b.setAttribute('aria-current', i === n ? 'step' : 'false');
      });
      bk.disabled = !n;
      nx.disabled = n === N;
      aim(n, old);
    }
    draw();
  };
  const stop = () => {
      cancelAnimationFrame(play);
      play = 0;
      pl.textContent = 'Play all';
    },
    run = (to, cap) => {
      stop();
      if (calm3) return set(to);
      const d = to > t ? 1 : -1;
      let all = 0,
        s = 0;
      for (let i = 1; i <= N; i++)
        all += D[i] * Math.max(0, Math.min(i, Math.max(t, to)) - Math.max(i - 1, Math.min(t, to)));
      const k = Math.max(1, all / cap),
        f = n => {
          const dt = Math.min(400, s ? n - s : 16);
          s = n;
          slow = dt > 42 ? slow + 1 : Math.max(0, slow - 1);
          if (slow > 18) {
            slow = 0;
            ease();
          }
          const v =
            t +
            (d * k * dt) /
              D[Math.max(1, Math.min(N, d > 0 ? Math.floor(t + 1e-6) + 1 : Math.ceil(t - 1e-6)))];
          if ((to - v) * d <= 0) {
            stop();
            set(to);
          } else {
            set(v);
            play = requestAnimationFrame(f);
          }
        };
      play = requestAnimationFrame(f);
    };
  rg.oninput = () => {
    stop();
    set(+rg.value);
  };
  bk.onclick = () => run(Math.max(0, shown - 1), 9000);
  nx.onclick = () => run(Math.min(N, shown + 1), 32000);
  pl.onclick = () => {
    if (play) return stop();
    if (t > N - 0.1) set(0);
    run(N, 1e9);
    if (play) pl.textContent = 'Pause';
  };
  const vb = [...root.querySelectorAll('.vw span button')];
  vb.forEach(
    (b, i) =>
      (b.onclick = () => {
        view = i;
        vb.forEach((x, j) => {
          x.classList.toggle('on', i === j);
          x.setAttribute('aria-pressed', i === j);
        });
        picked = -1;
        if (o.in) aim(shown, shown);
        draw();
      }),
  );
  q('.hb').onclick = e => {
    hud = !hud;
    e.target.classList.toggle('on', hud);
    e.target.setAttribute('aria-pressed', hud);
    draw();
  };
  set(0);
  const choose = (i, stay) => {
    if (!o.parts) return;
    picked = picked === i && !stay ? -1 : i;
    const p = o.parts[picked],
      c = [...root.querySelectorAll('.pt .chips button')];
    c.forEach((b, j) => {
      b.classList.toggle('on', j === picked);
      b.setAttribute('aria-pressed', j === picked);
    });
    q('.pinf').innerHTML = p
      ? `<b>${picked + 1}. ${p[1]}</b><p>${p[2]}.</p><p><b>Made of:</b> ${p[3]}.</p><p><b>Has it flown?</b> ${p[4]}.</p>`
      : '<b>No part picked</b><p>Press a label in the picture, or a name here.</p>';
    if (p && shown !== 4 && shown !== p[5]) run(4, 2500);
    draw();
  };
  if (o.parts) {
    choose(-1);
    root.querySelectorAll('.pt .chips button').forEach((b, i) => (b.onclick = () => choose(i)));
  }
  // the spoken tour: a recorded clip for each step, or the browser's own voice if there is none
  if (o.call) {
    const sb = q('.say'),
      SS = window.speechSynthesis;
    let live = 0,
      au = null,
      tm = 0;
    const end = () => {
        live = 0;
        if (au) au.pause();
        au = null;
        clearTimeout(tm);
        SS && SS.cancel();
        sb.textContent = 'Listen to the tour';
        sb.setAttribute('aria-pressed', false);
      },
      say = i => {
        if (!live) return;
        const me = ++live,
          nxt = () => {
            if (live !== me) return;
            tm = setTimeout(() => {
              if (live !== me) return;
              if (i === N) return end();
              run(i + 1, 1e9);
              say(i + 1);
            }, 700);
          };
        if (HAS_VOICE) {
          au = new Audio(`voice/${i}.mp3`);
          au.onended = nxt;
          au.onerror = nxt;
          au.play().catch(end);
        } else if (SS) {
          const u = new SpeechSynthesisUtterance(ST[i][2]);
          u.rate = 0.92;
          u.pitch = 0.8;
          u.lang = 'en-GB';
          u.onend = nxt;
          u.onerror = () => live === me && end();
          SS.cancel();
          SS.speak(u);
        } else end();
      };
    sb.onclick = () => {
      if (live) return end();
      stop();
      live = 1;
      sb.textContent = 'Stop the voice';
      sb.setAttribute('aria-pressed', true);
      const i = shown === N ? 0 : shown;
      if (i !== shown || Math.abs(t - i) > 0.02) set(i);
      say(i);
    };
    for (const b of [bk, nx, pl, rg]) b.addEventListener(b === rg ? 'input' : 'click', () => live && end());
    q('ol').addEventListener('click', () => live && end());
    addEventListener('hashchange', () => live && end());
  }
  const fail = () => {
    cue.className = 'cue big';
    cue.textContent = 'The 3D scene could not start in this browser. The steps beside it still work.';
  };
  let up = 0;
  const start = async () => {
    up = 1;
    cue.classList.add('big');
    cue.textContent = o.call ? 'Loading the 3D scene' : 'Loading NASA’s Webb model';
    try {
      for (const old of built) if (!old.stage.clientWidth) old.end(); // on pages that are closed
      const [parts] = await Promise.all([
        o.call ? null : SP.webbParts(p => (cue.textContent = `Loading NASA’s Webb model: ${p}%`)),
        SP.libs(),
      ]);
      const P = parts && SP.whole(parts);
      const T = THREE,
        R = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
      R.debug.checkShaderErrors = false;
      R.domElement.setAttribute('aria-label', 'Animated 3D scene');
      const S = new T.Scene(),
        C = new T.PerspectiveCamera(34, 1, 0.15, 9000),
        O = new T.OrbitControls(C, R.domElement);
      O.enableZoom = O.enablePan = false;
      const K = SP.kit(R, S, C),
        paint = make(K, P),
        V = K.V,
        tags = {};
      let req = 0,
        to = null,
        tg = null;
      const cam = n => {
        const c = (view === 1 && o.in && o.in[n]) || CAM[n] || CAM[0];
        return stage.clientWidth < 600 && c[3] ? [c[3], c[1]] : c;
      };
      const jump = n => {
        const c = cam(n);
        C.position.set(...c[0]);
        O.target.set(...c[1]);
        to = null;
        O.update();
      };
      aim = (n, old) => {
        const a = (CAM[n] && CAM[n][2]) || 0,
          b = (CAM[old] && CAM[old][2]) || 0;
        if (a !== b) return jump(n);
        const c = cam(n);
        to = V(...c[0]);
        tg = V(...c[1]);
        draw();
      };
      O.addEventListener('start', () => (to = null));
      O.addEventListener('change', () => draw());
      draw = () => {
        if (!req) req = requestAnimationFrame(f);
      };
      const pr = V();
      const ctag = {},
        over = stage.appendChild(Object.assign(document.createElement('div'), { className: 'co' })),
        pen = over.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg'));
      pen.innerHTML = '<path class="a"/><path class="d"/><path class="a on"/>';
      const lay = ts => {
        const w = stage.clientWidth,
          h = stage.clientHeight,
          few = w < (o.parts ? 700 : 560),
          L = [];
        for (const n in ctag) ctag[n].hidden = true;
        for (const [n, p, k, inner] of ts) {
          if (w < 760 && !o.parts && !inner) continue;
          pr.copy(p).project(C);
          if (pr.z > 1) continue;
          let e = ctag[n + (k || '')];
          if (!e) {
            e = ctag[n + (k || '')] = over.appendChild(document.createElement(k ? 'button' : 'span'));
            e.innerHTML = (k ? `<i>${k}</i>` : '') + `<b>${n}</b>`;
            if (k)
              e.onclick = () =>
                o.parts ? choose(k - 1) : ((picked = picked === k - 1 ? -1 : k - 1), draw());
          }
          e.hidden = few && !k && ts.length > 6;
          if (e.hidden) continue;
          e.classList.toggle('sm', few && !!k);
          e.classList.toggle('on', k === picked + 1);
          L.push({ e, x: ((pr.x + 1) / 2) * w, y: ((1 - pr.y) / 2) * h, w: e.offsetWidth, k });
        }
        let a = '',
          d = '',
          on = '';
        const put = (q, X, Y, ex) => {
          q.e.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;
          if (ex === undefined) return;
          const s = `M${ex.toFixed(1)} ${(Y + 13).toFixed(1)}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
          if (q.k && q.k === picked + 1) on += s;
          else a += s;
          d += `M${q.x.toFixed(1)} ${q.y.toFixed(1)}h.01`;
        };
        if (few && L.some(q => q.k))
          for (const q of L)
            put(q, Math.max(2, Math.min(w - 26, q.x - 12)), Math.max(54, Math.min(h - 60, q.y - 12)));
        else {
          L.sort((p, q) => p.x - q.x);
          const c = Math.ceil(L.length / 2);
          [L.slice(0, c), L.slice(c)].forEach((S, side) => {
            S.sort((p, q) => p.y - q.y);
            const top = 62,
              bot = h - (side ? 84 : 54),
              gap = Math.min(34, (bot - top) / Math.max(1, S.length));
            let y = top;
            const ys = S.map(q => (y = Math.max(y + gap, q.y - 13, top)));
            for (let i = S.length - 1, m = bot - 26; i >= 0; i--) {
              ys[i] = Math.min(ys[i], m);
              m = ys[i] - gap;
            }
            S.forEach((q, i) =>
              side ? put(q, w - 14 - q.w, ys[i], w - 18 - q.w) : put(q, 14, ys[i], 18 + q.w),
            );
          });
        }
        const [p1, p2, p3] = pen.children;
        p1.setAttribute('d', a);
        p2.setAttribute('d', d);
        p3.setAttribute('d', on);
      };
      let last = 0;
      const f = now => {
        req = 0;
        if (!stage.clientWidth) return;
        const dt = Math.min(0.4, Math.max(0.008, (now - last) / 1000));
        last = now;
        if (to) {
          const k = calm3 ? 1 : 1 - Math.exp(-2.1 * Math.min(dt, 0.25));
          C.position.lerp(to, k);
          O.target.lerp(tg, k);
          if (C.position.distanceTo(to) > 0.03) draw();
          else to = null;
          O.update();
        }
        const r = paint(t, view, hud);
        K.film.uniforms.fade.value = r.fade ?? 1;
        q('.ct3').textContent = [
          r.say,
          ...(r.call && stage.clientWidth < 560
            ? [
                r.call
                  .filter(c => c[3])
                  .map(c => c[2] + ' ' + c[0])
                  .join(', '),
              ]
            : []),
        ]
          .filter(Boolean)
          .join('. ');
        const z = q('.zk');
        z.hidden = !r.key;
        if (r.key && z.innerHTML !== r.key) z.innerHTML = r.key;
        C.updateMatrixWorld();
        over.style.display = o.call || r.call ? '' : 'none';
        if (o.call || r.call) {
          lay(r.call || r.tags);
          for (const n in tags) tags[n].hidden = true;
        } else
          for (const [n, p] of r.tags || []) {
            const e = (tags[n] ??= stage.appendChild(
              Object.assign(document.createElement('span'), { className: 'tg', textContent: n }),
            ));
            pr.copy(p).project(C);
            const X = ((pr.x + 1) / 2) * stage.clientWidth,
              Y = ((1 - pr.y) / 2) * stage.clientHeight;
            e.hidden =
              !hud ||
              pr.z > 1 ||
              X < 4 ||
              Y < 60 ||
              X > stage.clientWidth - 20 ||
              Y > stage.clientHeight - 20;
            if (!e.hidden) e.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;
          }
        if (!o.call) for (const n in tags) if (!(r.tags || []).some(a => a[0] === n)) tags[n].hidden = true;
        K.draw();
      };
      K.on(() => draw());
      root.querySelectorAll('.zm button').forEach(
        b =>
          (b.onclick = () => {
            const v = C.position.clone().sub(O.target);
            v.setLength(Math.max(2, Math.min(o.call && shown > 3 ? 18 : 110, v.length() * +b.dataset.z)));
            C.position.copy(O.target).add(v);
            to = null;
            O.update();
            draw();
          }),
      );
      let big = null,
        q1 = 1;
      ease = () => {
        if (q1 > 0.5) {
          q1 *= 0.75;
          size();
        }
      };
      const size = () => {
        const w = stage.clientWidth,
          h = stage.clientHeight;
        if (!w) return;
        C.aspect = w / h;
        C.fov = w < 600 ? 44 : 32;
        C.updateProjectionMatrix();
        K.size(w, h, Math.min([1, 1.5, 2][SP.level], devicePixelRatio) * q1);
        if (big !== w < 600) {
          big = w < 600;
          jump(shown);
        }
        draw();
      };
      stage.prepend(R.domElement);
      cue.classList.remove('big');
      cue.textContent = 'Drag to turn.';
      const resized = new ResizeObserver(size);
      resized.observe(stage);
      size();
      const me = {
        stage,
        end: () => {
          built.delete(me);
          resized.disconnect();
          cancelAnimationFrame(req);
          draw = aim = ease = () => {};
          O.dispose();
          R.dispose();
          R.forceContextLoss(); // gives back all graphics memory at once
          for (const e of [R.domElement, over, ...Object.values(tags)]) e.remove();
          up = 0; // built again when it is next on screen
        },
      };
      built.add(me);
      // draw the inside once while “Loading” still shows, or the first press of “See inside” freezes for a second
      if (!o.call) {
        paint(t, 1, false);
        K.draw();
      }
    } catch (err) {
      console.warn(err);
      fail();
    }
  };
  // when its page opens, fetch the files; build the scene when it is about to come on screen
  new ResizeObserver((_, me) => {
    if (!stage.clientWidth) return;
    me.disconnect();
    if (SP.saving) return;
    SP.libs().catch(() => {});
    if (!o.call) SP.webbParts().catch(() => {});
  }).observe(stage);
  new IntersectionObserver(all => !up && all[all.length - 1].isIntersecting && start(), {
    rootMargin: '50% 0px',
  }).observe(stage);
};
// small bright patches stand in for nearby sunlit structure, so each foil facet catches something different
const glints = (V, k) =>
  [
    [-0.8, -0.1, 0.6],
    [0.3, -0.35, 0.9],
    [0.9, 0.1, 0.4],
    [-0.3, 0.45, 0.84],
    [0.55, -0.8, 0.2],
    [-0.9, 0.4, -0.2],
    [0.1, 0.9, 0.4],
  ].map(([x, y, z], i) => [V(x, y, z).normalize(), 70, [2.6, 2.4, 2.2].map(c => c * k * (i % 3 ? 0.6 : 1))]);
const sunDir = V => V(...SP.SUN).normalize(),
  pulse = (u, a, b, n) => {
    const f = (((u - a) / (b - a)) * n) % 1;
    return u > a && u < b && f < 0.6 ? Math.max(0.001, f / 0.6) : 0;
  }; // age of a short thruster puff, 0 when there is none
const tube = (K, a, b, r, c) => {
  const m = new K.T.Mesh(
    K.cyl(r, r, a.distanceTo(b), 6),
    new K.T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.6 }),
  );
  m.position.copy(a).lerp(b, 0.5);
  m.quaternion.setFromUnitVectors(K.V(0, 1, 0), b.clone().sub(a).normalize());
  return m;
};

// nose cone halves, adapter and upper stage
const nose = K => {
  const { T, S, V, add, grp, mat } = K;
  const prof = [
      [2.35, -2.9],
      [2.35, -2.7],
      [2.35, 1.9],
      ...[...Array(15)].map((_, i) => {
        const a = (i + 1) / 15;
        return [2.35 * Math.sqrt(1 - Math.pow(a, 2.1)), 1.9 + 3.3 * a];
      }),
    ],
    skin = mat('#a6a5a1', 0.5, 0),
    lin = mat('#8f9296', 0.6, 0.35, 0.1, 0.5, { side: T.BackSide }),
    across = V(0.857, 0, 0.514),
    tip = V(0.514, 0, -0.857),
    fair = [-1, 1].map(s => {
      const g = grp(S);
      [skin, lin].forEach((m, j) => {
        add(
          g,
          K.lathe(
            prof.map(p => [Math.max(0, p[0] - j * 0.05), p[1] - j * 0.03]),
            64,
            (s > 0 ? -0.172 : 0.828) * Math.PI + 0.007,
            Math.PI - 0.014,
          ),
          m,
        );
      });
      if (s < 0)
        for (const o of [-0.172, 0.828]) {
          const q = new T.Mesh(
            K.lathe(
              prof.map(p => [Math.max(0, p[0] - 0.035), p[1] - 0.02]),
              6,
              o * Math.PI - 0.05,
              0.1,
            ),
            mat('#3a3b3e', 0.7, 0.2, 0, 1, { side: T.DoubleSide }),
          );
          g.add(q);
        }
      for (const y of [-2.2, -0.6, 1])
        add(
          g,
          K.box(0.1, 0.16, 0.05),
          mat('#77797d', 0.5, 0.8),
          2.37 * Math.sin((s > 0 ? -0.172 : 0.828) * Math.PI + 0.03),
          y,
          2.37 * Math.cos((s > 0 ? -0.172 : 0.828) * Math.PI + 0.03),
        );
      return g;
    });
  const stg = grp(S, 0, -1.16),
    paint = K.cv(512, 256, (x, w, h) => {
      x.fillStyle = '#e7e6e1';
      x.fillRect(0, 0, w, h);
      x.strokeStyle = '#b9b9b4';
      x.lineWidth = 1;
      for (let i = 0; i <= 16; i++) {
        x.beginPath();
        x.moveTo(i * 32, 0);
        x.lineTo(i * 32, h);
        x.stroke();
      }
      for (let j = 0; j < 5; j++) {
        x.beginPath();
        x.moveTo(0, j * 60);
        x.lineTo(w, j * 60);
        x.stroke();
      }
      x.fillStyle = '#2b2b2e';
      x.fillRect(0, 0, w, 16);
    }),
    alu = mat('#b9bcc2', 0.6, 0.95, 0, 1, { roughnessMap: K.brushed }),
    blk = mat('#18181b', 0.45, 0.25);
  add(stg, K.cyl(0.64, 0.64, 0.06, 64), alu, 0, -0.02);
  add(stg, K.cyl(0.64, 1.25, 0.85, 64, true), blk, 0, -0.48);
  add(stg, K.cyl(1.25, 1.25, 0.05, 64), alu, 0, -0.92);
  add(stg, K.cyl(1.3, 1.8, 0.35, 64), mat('#c3a064', 0.35, 0.8, 0.4, 1.6), 0, -1.1);
  add(stg, K.cyl(1.9, 1.9, 5.5, 96), mat('#ffffff', 0.5, 0, 0, 1, { map: paint }), 0, -4);
  for (let i = 0; i < 14; i++)
    add(
      stg,
      K.box(0.16, 0.1, 0.12),
      i % 3 ? blk : alu,
      1.42 * Math.cos(i * 0.4488),
      -0.93,
      1.42 * Math.sin(i * 0.4488),
    );
  return { fair, stg, across, tip, paint };
};
// ---------- docking. The launch ring sits at y = 0 and the clamps 2.05 m above the tanker's centre
// what is inside the tanker. Shown when it hangs apart, and by the “See inside” button
const guts = (K, k) => {
  const { T, V, add, grp, mat, box, cyl, ball, ring, lathe } = K,
    m = k.m,
    D = { side: T.DoubleSide },
    ti = mat('#a9a7a3', 0.3, 1, 0, 1, { ...D, roughnessMap: K.brushed }),
    rubber = mat('#1a1a1c', 0.75, 0, 0, 1, D),
    P = {},
    G = (n, x, y, z) => {
      const g = (P[n] = grp(k.core, x, y, z));
      return g;
    },
    half = (r, top) => new T.SphereGeometry(r, 48, 24, 0, Math.PI * 2, top ? 0 : Math.PI / 2, Math.PI / 2),
    lid = [];
  const tank = (n, x, c) => {
    const g = G(n, x, 0, 0),
      liq = mat(c, 0.12, 0),
      a = grp(g),
      b = grp(g);
    add(a, half(0.39, 1), ti);
    add(b, half(0.39, 0), ti);
    for (const q of [a, b]) add(q, ring(0.395, 0.014), m.steel);
    for (let i = 0; i < 20; i++)
      add(b, cyl(0.009, 0.009, 0.05, 8), m.steel, 0.4 * Math.cos(i * 0.314), 0, 0.4 * Math.sin(i * 0.314));
    add(a, cyl(0.03, 0.045, 0.08), m.steel, 0, 0.42);
    add(b, cyl(0.045, 0.03, 0.08), m.steel, 0, -0.42);
    add(b, half(0.375, 0), liq);
    const top = add(b, cyl(0.375, 0.375, 0.004, 48), liq);
    for (let i = 0; i < 3; i++) {
      const h = add(b, ring(0.3 - 0.07 * i, 0.012), mat('#c0762a', 0.4, 0.6), 0, -0.26 - 0.055 * i);
      h.scale.setScalar(1.02);
    }
    lid.push([a, 1], [b, -1]);
    return { g, a, b, liq, top };
  };
  const h = tank('hyd', -0.4, '#f2b53a'),
    o = tank('oxy', 0.4, '#a5441f');
  {
    const g = (P.rub = grp(h.g));
    const q = half(0.36, 1);
    q.scale(1, 0.55, 1);
    add(g, q, rubber);
    add(g, ring(0.362, 0.016), rubber);
    for (const r of [0.12, 0.22, 0.3])
      add(g, ring(r, 0.006), rubber, 0, 0.198 * Math.sqrt(1 - (r / 0.36) ** 2) + 0.002);
  }
  for (let i = 0; i < 6; i++) {
    const v = add(
      o.b,
      box(0.3, 0.34, 0.006),
      m.alu,
      0.19 * Math.cos(i * 1.047),
      0.12,
      -0.19 * Math.sin(i * 1.047),
    );
    v.rotation.y = i * 1.047;
  }
  {
    const g = G('bot', 0, 0.6, 0);
    for (const s of [-1, 1]) {
      const b = grp(g, s * 0.24);
      add(b, ball(0.17), mat('#1c1c20', 0.35, 0.2));
      for (const y of [-0.06, 0, 0.06])
        add(b, ring(Math.sqrt(0.0292 - y * y) + 0.001, 0.004), mat('#3b3b42', 0.4, 0.2), 0, y);
      add(b, cyl(0.03, 0.04, 0.07), m.steel, 0, 0.19);
      add(b, cyl(0.012, 0.012, 0.12, 10), m.steel, 0, 0.28);
    }
  }
  {
    const g = G('pipe', 0, 0.1, 0.42),
      tb = (c, r, a) => add(g, new T.TubeGeometry(new T.CatmullRomCurve3(a.map(p => V(...p))), 40, r, 12), c);
    add(g, box(0.72, 0.5, 0.02), m.alu);
    for (const [s, c] of [
      [-1, mat('#f2b53a', 0.4, 0.1)],
      [1, mat('#a5441f', 0.4, 0.1)],
    ]) {
      tb(m.steel, 0.016, [
        [s * 0.5, -0.34, 0.06],
        [s * 0.28, -0.34, 0.06],
        [s * 0.24, -0.2, 0.06],
        [s * 0.24, 0.06, 0.06],
        [s * 0.2, 0.2, 0.06],
        [s * 0.2, 0.42, 0.06],
      ]);
      tb(m.steel, 0.011, [
        [s * 0.08, -0.36, 0.05],
        [s * 0.08, -0.1, 0.05],
        [s * 0.16, 0, 0.05],
        [s * 0.24, 0.02, 0.06],
      ]);
      for (const y of [-0.12, 0.12]) {
        add(g, cyl(0.045, 0.045, 0.07, 20), m.alu, s * 0.235, y, 0.06);
        add(g, cyl(0.03, 0.03, 0.1, 20).rotateX(Math.PI / 2), m.dark, s * 0.235, y, 0.13);
        add(g, cyl(0.034, 0.034, 0.016, 20).rotateX(Math.PI / 2), c, s * 0.235, y, 0.185);
      }
      add(g, cyl(0.03, 0.03, 0.05, 6), m.steel, s * 0.2, 0.34, 0.06);
      add(g, cyl(0.028, 0.028, 0.09, 18).rotateX(Math.PI / 2), m.steel, s * 0.08, -0.2, 0.08);
    }
  }
  {
    const g = G('bat', -0.5, -0.75, -0.3);
    add(g, box(0.52, 0.26, 0.34), mat('#2c2f35', 0.45, 0.6));
    add(g, box(0.56, 0.03, 0.38), m.alu, 0, 0.145);
    for (let i = 0; i < 9; i++) add(g, box(0.02, 0.05, 0.34), m.alu, -0.22 + i * 0.055, 0.18);
    for (const x of [-0.16, 0.16]) {
      add(g, cyl(0.03, 0.03, 0.06, 18).rotateX(Math.PI / 2), mat('#c4622a', 0.5, 0), x, 0.03, 0.19);
      add(g, cyl(0.02, 0.02, 0.1, 12).rotateX(Math.PI / 2), m.dark, x, 0.03, 0.22);
    }
  }
  {
    const g = G('cpu', 0, -0.72, -0.35);
    add(g, box(0.44, 0.3, 0.34), mat('#8f949b', 0.5, 0.85, 0, 1, { roughnessMap: K.brushed }));
    for (let i = 0; i < 11; i++) add(g, box(0.012, 0.3, 0.05), m.alu, -0.2 + i * 0.04, 0, -0.19);
    for (let i = 0; i < 4; i++) {
      add(g, box(0.075, 0.03, 0.03), m.dark, -0.15 + i * 0.1, -0.07, 0.18);
      add(g, box(0.075, 0.03, 0.03), m.dark, -0.15 + i * 0.1, 0.0, 0.18);
    }
    const pcb = add(g, box(0.4, 0.012, 0.3), mat('#1d5a3c', 0.5, 0.1), 0, 0.17);
    for (const [x, z, a] of [
      [-0.1, 0, 0.1],
      [0.08, 0.05, 0.07],
      [0.09, -0.08, 0.05],
    ])
      add(g, box(a, 0.02, a), m.dark, x, 0.186, z);
  }
  {
    const g = G('whl', 0.52, -0.7, -0.2);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.785,
        w = grp(g, 0.19 * Math.cos(a), 0, 0.19 * Math.sin(a));
      w.rotation.set(0.6 * Math.sin(a), 0, -0.6 * Math.cos(a));
      add(w, cyl(0.15, 0.15, 0.02, 40), m.alu, 0, -0.05);
      add(
        w,
        lathe(
          [
            [0.145, -0.035],
            [0.15, 0],
            [0.145, 0.035],
            [0.11, 0.045],
            [0.1, 0.02],
            [0.035, 0.02],
            [0.035, -0.02],
            [0.1, -0.02],
            [0.11, -0.045],
            [0.145, -0.035],
          ],
          40,
        ),
        m.steel,
      );
      add(w, cyl(0.04, 0.04, 0.1, 20), m.dark);
      for (let j = 0; j < 3; j++) {
        const b = add(
          w,
          box(0.1, 0.012, 0.022),
          m.alu,
          0.07 * Math.cos(j * 2.094),
          0.0,
          -0.07 * Math.sin(j * 2.094),
        );
        b.rotation.y = j * 2.094;
      }
    }
  }
  add(k.parts.frame, box(1.6, 0.03, 1.6), m.alu, 0, -0.9);
  for (let i = 0; i < 5; i++)
    for (const s of [0, 1])
      add(
        k.parts.frame,
        box(s ? 0.02 : 1.6, 0.05, s ? 1.6 : 0.02),
        m.alu,
        s ? -0.6 + i * 0.3 : 0,
        -0.87,
        s ? 0 : -0.6 + i * 0.3,
      );
  for (const [i, x, z] of [
    [0, 0, 1],
    [1, -1, 0],
    [2, 0, -1],
    [3, 1, 0],
  ]) {
    const g = G('skin' + i, x * 0.8, 0, z * 0.8),
      q = add(g, K.puff(1.58, 1.88, 0.05, 3, 4, 1, 0.022), m.gold);
    q.rotation.y = x ? Math.PI / 2 : 0;
  }
  return { P, lid, ti, h, o };
};
// the cutaway: real parts, near walls taken off, glass-like tanks so the levels show. Built the first time it is asked for
const PID = PARTS.map(p => p[0]),
  INNER = ['hyd', 'oxy', 'rub', 'bot', 'pipe', 'bat', 'cpu', 'whl'],
  inside = (K, k) => {
    const { T, V, grp, add } = K,
      MID = {
        vent: 0,
        tool: 0,
        rack: 2,
        jaws: 0,
        bot: 0,
        track: 0,
        hose: 3,
        arm: 1,
        frame: 1,
        hyd: 1,
        oxy: 0,
      },
      AS = { wing: 'wing1', pods: 'pods02', skin: 'skin2' };
    let q = null,
      lv = [1, 1];
    const build = () => {
      const { P, ti, h, o } = guts(K, k),
        glass = ti.clone();
      Object.assign(glass, { transparent: true, opacity: 0.26, depthWrite: false });
      Object.assign(P, k.parts);
      const dome = [h, o].map((c, i) => {
        c.g.traverse(m => {
          if (m.material === ti) {
            m.material = glass;
            m.castShadow = false;
          }
        });
        c.top.visible = false;
        return add(
          c.b,
          new T.SphereGeometry(i ? 0.368 : 0.35, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2),
          c.liq,
        );
      });
      k.core.traverse(m => (m.frustumCulled = false));
      const lamp = new T.PointLight(0xfff4e6, 1, 0, 0);
      K.S.add(lamp);
      k.g.updateMatrixWorld(true);
      const bb = new T.Box3(),
        inv = new T.Matrix4(),
        mid = {};
      for (const id of PID) {
        const n = AS[id] || id,
          g = P[n],
          c = id in MID ? g.children[MID[id]] : g;
        bb.makeEmpty();
        c.traverse(m => {
          if (!m.isMesh) return;
          m.geometry.computeBoundingBox();
          bb.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld));
        });
        mid[id] = [g, bb.getCenter(V()).applyMatrix4(inv.copy(g.matrixWorld).invert())];
      }
      return { P, dome, lamp, mid, skins: [0, 1, 2, 3].map(i => P['skin' + i]) };
    };
    const n = new T.Vector3(),
      d = new T.Vector3();
    return {
      level: (a, b) => (lv = [a, b]),
      see: on => {
        if (on && !q) q = build();
        k.hull[0].visible = !on;
        if (!on) {
          k.parts.rad.rotation.y = 0;
          k.parts.rad.position.set(0, 0, 0);
        }
        if (!q) return;
        k.core.visible = q.lamp.visible = on;
        if (!on) return;
        k.g.updateMatrixWorld(true);
        k.g.getWorldPosition(d).negate().add(K.C.position);
        q.lamp.position.copy(K.C.position);
        // walls that face the viewer come off
        q.skins.forEach(s => {
          n.copy(s.children[0].position);
          s.getWorldPosition(n).sub(k.g.getWorldPosition(new T.Vector3()));
          s.visible = n.dot(d) < 0;
        });
        {
          const r = k.parts.rad,
            a = q.skins[0].visible ? 0 : -2;
          r.rotation.y = a;
          r.position
            .set(0.865, 0, -0.6)
            .sub(new T.Vector3(0.865, 0, -0.6).applyAxisAngle(new T.Vector3(0, 1, 0), a));
        }
        q.back = !q.skins[2].visible ? 0 : 1;
        // the liquid fills the lower half and a dome above it; the rubber sheet rides on the hydrazine
        lv.forEach((f, i) => {
          const s = Math.max(0.02, Math.min(0.97, 2 * f - 1));
          q.dome[i].scale.y = s;
          if (!i) q.P.rub.scale.y = s / 0.55;
        });
      },
      tags: () =>
        PID.map((id, i) => {
          const [g, p] = q.mid[id];
          return [
            PARTS[i][1] + (q.back && (id === 'track' || id === 'dish') ? ' (behind)' : ''),
            g.localToWorld(p.clone()),
            i + 1,
            INNER.includes(id),
          ];
        }),
    };
  };
const H = 2.05;
scene(
  'dock3',
  [
    [
      'Wait at the last stop',
      'Wait',
      'The tanker stops about ten metres below Webb, on the sunlit side. People on Earth check the pictures and say yes or no.',
      'A signal takes about 5 seconds each way, so nobody can steer this live.',
      'Flown near Earth',
      'ok',
    ],
    [
      'Brake, lock the jets, coast',
      'Coast',
      'It turns until its marks match the decals on Webb. It does all its braking more than 5 m out. Then the braking jets lock and it drifts in along the middle of the ring.',
      'To slow down, a jet must blow partly towards Webb. Closer than about 5 m, that gas would brush the sunshield.',
      'Our rule, from our own geometry check',
      'mid',
    ],
    [
      'Touch softly',
      'Touch',
      'It drifts in at about 2 cm per second. Each jaw rides on a spring and a piston, with force sensors under the pads, so the touch is spread over about 5 cm.',
      'By our sums that is a push of about 6 newtons, like the weight of 600 grams. If a sensor feels more, the jaws stay open and it bounces gently away.',
      'Planned by NASA, never flown',
      'no',
    ],
    [
      'Close the jaws',
      'Grip',
      'The jaws close and pull tight, so both craft move as one. The tanker takes over the steering.',
      'Jaws are needed because Webb has no single engine in the middle to hold on to, which is how real docking tugs grip.',
      'Steering another craft: flown. These jaws: never flown',
      'mid',
    ],
    [
      'Uncover the valves',
      'Uncover',
      'The first arm swaps tools from a rack: a hook folds the blanket back, a cutter snips the lock wires, and a socket unscrews both caps. The second arm holds a camera and lamp.',
      'Each job needs its own tool. And if the first arm jams, the second can take over.',
      'Tested outside the Space Station, 2012 to 2013',
      'mid',
      'Why so many tools?',
    ],
    [
      'Seal and leak test',
      'Seal',
      'The arm pulls the hydrazine hose off its reel and seals it onto the valve. Harmless helium gas goes in first, to find any leak.',
      'A hydrazine leak could coat the sunshield or react with the other liquid.',
      'Tested outside the Space Station, with alcohol',
      'mid',
    ],
    [
      'Pump and measure the hydrazine',
      'Hydrazine',
      'Gas pressure pushes the fuel across slowly. A flow meter counts every kilogram. Choose “See inside” to watch the tanks change.',
      'Nobody can react from Earth in time. So the tanker stops by itself if the amount, the time or the pressure reaches its limit.',
      'Flown in 2007, through a port built for it',
      'mid',
      'Why measure?',
    ],
    [
      'Empty the hose, then unplug',
      'Vent',
      'The valve shuts. What is left in the hose is blown out through a small vent that faces away from Webb. Only then does the arm unplug it, and the reel winds it in.',
      'Unplugging a full hose would spray hydrazine beside the sunshield. Emptied first, only traces escape.',
      'Designed and water-tested by NASA, never flown',
      'no',
    ],
    [
      'Pump and measure the oxidiser',
      'Oxidiser',
      'The second hose goes to the other valve, with its own leak test, meter and limits. The two fittings are different, so they cannot be mixed up.',
      'The two liquids catch fire when they touch, so they never share a pipe, a meter or a vent.',
      'Done at the Space Station, through a port built for it',
      'mid',
    ],
    [
      'Empty, shut and cover',
      'Close up',
      'The second hose is emptied through its own vent on the opposite corner. A valve key checks that both valves are shut, and the hook folds the blanket back.',
      'Webb has to stay warm and sealed for the next 20 years. The old caps stay on the tanker.',
      'Our plan, never flown',
      'no',
    ],
    [
      'Spring off, then fire',
      'Leave',
      'The jaws open and springs push the tanker away with no gas at all. It fires its braking jets only after 5 m.',
      'Its exhaust must never touch the sunshield or the cold mirrors.',
      'Springs: routine. This use: our plan',
      'mid',
    ],
  ],
  [0, 10000, 11000, 6500, 30000, 10000, 13000, 12000, 20000, 22000, 12000],
  {
    0: [[-25, -19, 31], [0, -3.4, 0], 0, [-33, -24, 40]],
    1: [
      [-10, -10.5, 14.5],
      [0, -3.6, 0],
    ],
    2: [
      [6.4, -3.3, 4.3],
      [0.1, -1.1, 0.1],
    ],
    3: [
      [1.9, -2.3, 4.7],
      [0.25, -0.5, 0.2],
    ],
    4: [
      [1.9, -1.75, 5.2],
      [0.1, -0.5, 0.7],
    ],
    5: [
      [2.6, -1.5, 4.6],
      [0.2, -0.4, 0.9],
    ],
    6: [
      [5.4, -1.9, 4],
      [0, -0.9, 0.3],
    ],
    7: [
      [6.2, -5.2, 4.6],
      [0, -2, 0.1],
    ],
    8: [
      [1.1, -1.8, 5.1],
      [0, -0.45, 0.8],
    ],
    9: [
      [1.9, -1.9, 5.3],
      [0.05, -0.55, 0.7],
    ],
    10: [[-21, -17, 27], [0, -3.2, 0], 0, [-29, -22, 36]],
  },
  ['Outside', 'See inside', 'Danger zones'],
  (K, P) => {
    const { T, S, V } = K,
      sd = sunDir(V),
      w = K.webb(P),
      k = K.tanker(),
      cut = inside(K, k);
    const e = K.earth(true),
      ed = sd
        .clone()
        .multiplyScalar(0.91)
        .add(V(0.16, -0.1, -0.4))
        .normalize();
    e.dir.value.copy(sd);
    K.sky.add(e.g);
    e.g.position.copy(ed).multiplyScalar(3400);
    e.g.scale.setScalar(3400 * Math.tan((0.243 * Math.PI) / 180));
    S.environment = K.env([
      [sd, 2.2, [0.8, 0.74, 0.68]],
      [sd, 160, [9, 8.6, 8]],
      [V(0, 1, 0), 1.2, [0.3, 0.24, 0.26]],
      ...glints(V, 0.75),
    ]);
    k.open(1);
    k.dish.rotation.set(0, 0, 0);
    k.g.traverse(o => (o.frustumCulled = false));
    const pts = [0.62, 0].map(x => V(x, -0.05 + H, 1.52)),
      cad = k.caddy.map(c => c.clone().add(V(0, 0.02, 0))),
      park = V(0.45, 1.84, 1),
      up = (p, d = 0.0) => p.clone().add(V(0, -d, 0));
    // arm keyframes: time, tip, grip. The gripper holds a tool .14 m below where that tool touches
    const TL = 0.14,
      R = i => k.RK(i),
      F = i => R(i).add(V(0, -0.04, 0.24)),
      hook = a => {
        const c = Math.cos(a),
          s = Math.sin(a);
        return V(0.31, 0.06 - 0.2 * c + 0.26 * s + H - TL, 1.67 - 0.2 * s - 0.26 * c);
      },
      capAt = k.CP,
      cu = (i, z = TL) => up(pts[i], z),
      clip = i => capAt[i].clone().add(V(0, -TL, 0)),
      hs = i => cad[i].clone().add(V(0, 0.1, 0.03)),
      get = (t, i) => [
        [t, F(i), 0],
        [t + 0.02, R(i), 0],
        [t + 0.03, R(i), 1],
        [t + 0.05, F(i), 1],
      ],
      put = (t, i) => [
        [t, F(i), 1],
        [t + 0.02, R(i), 1],
        [t + 0.03, R(i), 0],
        [t + 0.05, F(i), 0],
      ];
    const key = [
        [0, park, 1],
        [2.95, park, 0],
        ...get(3, 0),
        [3.1, hook(0), 1],
        [3.13, hook(-0.5), 1],
        [3.155, hook(-1), 1],
        [3.18, hook(-1.5), 1],
        [3.21, hook(-1.9), 1],
        ...put(3.25, 0),
        ...get(3.31, 1),
        [3.4, cu(0), 1],
        [3.43, cu(0), 1],
        [3.46, cu(1), 1],
        [3.49, cu(1), 1],
        ...put(3.53, 1),
        ...get(3.59, 2),
        [3.68, cu(0), 1],
        [3.73, cu(0), 1],
        [3.75, cu(0, 0.24), 1],
        [3.78, clip(0), 1],
        [3.79, clip(0), 1],
        [3.82, cu(1), 1],
        [3.87, cu(1), 1],
        [3.89, cu(1, 0.24), 1],
        [3.92, clip(1), 1],
        [3.93, clip(1), 1],
        ...put(3.95, 2),
        [4.1, up(cad[0], 0.08), 0],
        [4.16, cad[0], 0],
        [4.19, cad[0], 1],
        [4.28, hs(0), 1],
        [4.5, up(pts[0], 0.2), 1],
        [4.62, pts[0], 1],
        [6.5, pts[0], 1],
        [6.6, up(pts[0], 0.2), 1],
        [6.76, hs(0), 1],
        [6.84, cad[0], 1],
        [6.87, cad[0], 0],
        [6.92, up(cad[0], 0.08), 0],
        [7.04, up(cad[1], 0.08), 0],
        [7.07, cad[1], 0],
        [7.09, cad[1], 1],
        [7.13, hs(1), 1],
        [7.24, up(pts[1], 0.2), 1],
        [7.3, pts[1], 1],
        [8.22, pts[1], 1],
        [8.27, up(pts[1], 0.2), 1],
        [8.35, hs(1), 1],
        [8.39, cad[1], 1],
        [8.4, cad[1], 0],
        [8.43, up(cad[1], 0.08), 0],
        ...get(8.47, 3),
        [8.56, cu(0), 1],
        [8.59, cu(0), 1],
        [8.62, cu(1), 1],
        [8.65, cu(1), 1],
        ...put(8.69, 3),
        ...get(8.75, 0),
        [8.83, hook(-1.9), 1],
        [8.86, hook(-1.5), 1],
        [8.88, hook(-1), 1],
        [8.9, hook(-0.5), 1],
        [8.93, hook(0), 1],
        ...put(8.95, 0),
        [9.12, park, 1],
        [10, park, 1],
      ],
      held = [
        [
          [3.03, 3.28],
          [8.78, 8.98],
        ],
        [[3.34, 3.56]],
        [[3.62, 3.98]],
        [[8.5, 8.72]],
      ],
      hinge = [
        [0, 0],
        [3.1, 0],
        [3.13, -0.5],
        [3.155, -1],
        [3.18, -1.5],
        [3.21, -1.9],
        [8.83, -1.9],
        [8.86, -1.5],
        [8.88, -1],
        [8.9, -0.5],
        [8.93, 0],
        [11, 0],
      ],
      SAFE = 5;
    const at = t => {
        let i = 1;
        while (i < key.length - 1 && key[i][0] < t) i++;
        const [a, p, g] = key[i - 1],
          [b, q, h] = key[i],
          u = sm((t - a) / (b - a));
        return [p.clone().lerp(q, u), g + (h - g) * u];
      },
      out = V(0.25, -0.25, 1),
      caps = w.val.map(c => ({ c, p: c.position.clone(), r: c.parent }));
    // HUD and danger zones: hidden unless chosen
    const G = K.grp(S),
      cone = new T.LineBasicMaterial({ color: 0x7fd6a4, transparent: true, opacity: 0.75 }),
      line = (a, b, m = cone) => {
        const l = new T.Line(new T.BufferGeometry().setFromPoints([a, b]), m);
        G.add(l);
        return l;
      };
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      line(V(1.3 * Math.cos(a), -0.05, 1.3 * Math.sin(a)), V(3.4 * Math.cos(a), -12, 3.4 * Math.sin(a)));
    }
    line(V(0, -0.05, 0), V(0, -12, 0));
    for (const y of [-3, -10]) {
      const r = 1.3 - 0.1757 * y;
      G.add(
        new T.LineLoop(
          new T.BufferGeometry().setFromPoints(
            [...Array(64)].map((_, i) => V(r * Math.cos(i * 0.0982), y, r * Math.sin(i * 0.0982))),
          ),
          cone,
        ),
      );
    }
    const Z = K.grp(S),
      zone = (p, g, c, o) => {
        const m = new T.Mesh(
          g,
          new T.MeshBasicMaterial({
            color: c,
            transparent: true,
            opacity: o,
            depthWrite: false,
            side: T.DoubleSide,
          }),
        );
        p.add(m);
        return m;
      };
    zone(Z, K.cyl(1.3, 3.4, 12, 48, true), 0x3f9a68, 0.06).position.y = -6;
    P.film1 && zone(Z, P.film1, 0xff2a10, 0.16);
    const jz = [],
      brk = [];
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        const m = zone(k.g, K.cyl(0.03, 0.75, 3, 24, true).translate(0, -1.5, 0), 0xff3a18, 0.16);
        m.position.set(x * 0.9, -0.8, z * 0.9);
        const c = zone(k.g, K.cyl(0.03, 0.8, 4, 24, true).translate(0, -2, 0), 0xff3a18, 0.1);
        c.position.set(x, -0.45, z);
        c.quaternion.setFromUnitVectors(V(0, -1, 0), V(x, 0.4, z).normalize());
        jz.push(m);
        brk.push(c);
      }
    const beads = [0, 1].map(() => {
        const m = new T.InstancedMesh(K.ball(0.028, 10), new T.MeshBasicMaterial({ color: 0xffe08a }), 14);
        m.frustumCulled = false;
        k.g.add(m);
        return m;
      }),
      mx = new T.Matrix4();
    return (t, view, hud) => {
      const Q = n => sm(t - n + 1),
        u = t - Math.floor(t);
      let y = -10 - H + 7 * Q(1) + 3 * Q(2) - 10 * Q(10),
        off = 1 - Q(1);
      const vA = t > 6.06 && t < 6.46,
        vB = t > 8.03 && t < 8.2,
        sq =
          t > 1.94 && t < 2.5
            ? 0.05 * Math.sin(Math.PI * cl((t - 1.94) / 0.5)) * (1 - 0.4 * cl((t - 1.94) / 0.5))
            : 0;
      y += sq;
      k.soft(sq);
      k.g.position.set(-0.8 * off, y, 0.6 * off);
      k.g.rotation.set(0.05 * off, 0.5 * off, -0.07 * off);
      k.aim(sd);
      k.point(ed);
      K.light(sd, t < 1.6 || t > 9.4 ? 17 : 8.5, V(0, t < 1.6 || t > 9.4 ? -1 : -0.5, 0));
      k.fire(
        t < 1 ? pulse(u, 0.05, 0.25, 3) : t > 1 && t < 2 ? pulse(u, 0.04, 0.12, 1) : 0,
        t < 1 ? pulse(u, 0.34, 0.6, 4) : t > 9 && -H - y > SAFE ? pulse(u, 0.58, 0.86, 4) : 0,
        0,
        vA ? 0.2 + 0.05 * Math.sin(t * 300) : 0,
        vB ? 0.2 + 0.05 * Math.sin(t * 300) : 0,
      );
      k.jaw(Q(3) * (1 - sm((t - 9.02) * 9)));
      const [tip, gr] = at(t);
      k.arm(tip, out, gr);
      {
        let n = 1;
        while (n < hinge.length - 1 && hinge[n][0] < t) n++;
        const [a, p] = hinge[n - 1],
          [b, q] = hinge[n];
        w.flap.rotation.x = p + (q - p) * sm((t - a) / (b - a));
      }
      k.tools.forEach((o, i) => {
        const on = held[i].some(([a, b]) => t > a && t < b);
        o.position.copy(on ? tip : R(i));
        o.rotation.y =
          i === 2 && on
            ? -9 * (sm((t - 3.68) / 0.05) + sm((t - 3.82) / 0.05))
            : i === 3 && on
              ? 1.6 * (sm((t - 8.56) / 0.03) + sm((t - 8.62) / 0.03))
              : 0;
      });
      k.arm2(
        V(-0.5, 1.72, -0.02).lerp(V(-0.62, 1.66, 0.98), sm((t - 2.9) / 0.25) * (1 - sm((t - 9) / 0.15))),
        V(-1, -0.15, -0.1),
        1,
      );
      caps.forEach((o, i) => {
        const a = i ? 3.87 : 3.73,
          b = i ? 3.93 : 3.79;
        if (t <= a) {
          o.r.add(o.c);
          o.c.position.copy(o.p);
          o.c.rotation.y = -9 * sm((t - a + 0.05) / 0.05);
          o.c.visible = true;
        } else {
          k.g.add(o.c);
          o.c.position.copy(t < b ? tip.clone().add(V(0, TL, 0)) : capAt[i]);
          o.c.rotation.y = -9;
        }
      });
      const h0 = t > 4.17 && t < 6.86,
        h1 = t > 7.08 && t < 8.395;
      k.hose[0].to(tip, h0);
      k.hose[1].to(tip, h1);
      const a = cl((t - 5.05) / 0.9),
        b = cl((t - 7.48) / 0.46);
      k.lamp(0, t > 5.04 && t < 5.96 ? 0x52ff8a : vA ? 0xffb840 : 0x223022);
      k.lamp(1, t > 7.47 && t < 7.95 ? 0x52ff8a : vB ? 0xffb840 : 0x223022);
      cut.level(1 - 0.34 * a, 1 - 0.4 * b);
      w.level(0.1 + 0.34 * a, 0.1 + 0.39 * b);
      cut.see(view === 1);
      w.see(view === 1);
      G.visible = hud;
      Z.visible = view === 2;
      jz.forEach(m => (m.visible = view === 2));
      brk.forEach(m => (m.visible = view === 2 && -H - y > SAFE));
      beads.forEach((m, i) => {
        const on = (hud || view === 1) && (i ? b > 0 && b < 1 : a > 0 && a < 1);
        m.visible = on;
        if (!on) return;
        const c = k.hose[i].c;
        for (let j = 0; j < 14; j++) {
          const p = c.getPoint((j / 14 + t * 3) % 1);
          m.setMatrixAt(j, mx.makeTranslation(p.x, p.y, p.z));
        }
        m.instanceMatrix.needsUpdate = true;
      });
      const gap = Math.max(0, -H - y),
        at0 = p => k.g.localToWorld(p.clone());
      k.g.updateMatrixWorld();
      return {
        key:
          view === 2
            ? '<span style="--c:#4fae7c">Safe way in</span><span style="--c:#ff5a3a">Never touch: sunshield and jet exhaust</span>' +
              (gap > SAFE
                ? '<span style="--c:#ff5a3a">Braking jets: allowed</span>'
                : '<span style="--c:#8a8f98">Braking jets: locked</span>')
            : '',
        call:
          view === 1
            ? [
                ...cut.tags(),
                ...(t > 1.6 && t < 9.2
                  ? [
                      ['Webb’s hydrazine tank', V(-0.5, 0.72, 0.5)],
                      ['Webb’s oxidiser tank', V(0.5, 0.72, -0.45)],
                    ]
                  : []),
              ]
            : null,
        tags: [
          ['Launch ring', V(1.2, 0, -0.5)],
          ['Sunshield', V(-5, 1.6, 3)],
          ...(t > 2 && t < 9.1 ? [['Service panel (our guess)', V(0.9, 0.05, 1.52)]] : []),
          ...(t < 2 ? [[`Gap ${gap.toFixed(1)} m`, V(1, (y + H) / 2, 0.4)]] : []),
          ...(t > 4.62 && t < 5.05 ? [['Helium leak check', pts[0].clone().add(V(0, -H - 0.2, 0))]] : []),
          ...(t > 3 && t < 9.1
            ? [
                ['Tool rack', at0(V(0.2, 1.72, 0.05))],
                ['Second arm', at0(V(-0.62, 1.3, 0.9))],
                ['Hose reels', at0(V(-0.5, 1.2, 0.75))],
              ]
            : []),
          ...(t > 5 && t < 8 ? [['Flow meters', at0(V(-0.62, 1.16, 0.38))]] : []),
          ...(vA || vB ? [['Vent', at0(V(vA ? 0.52 : -0.52, -1.15, vA ? 0.52 : -0.52))]] : []),
          ...(t > 1.6 && t < 3 ? [['Springs and force sensors', at0(V(1.1, 1.85, 0.62))]] : []),
          ['Tanker', at0(V(0.9, -0.3, 0.9))],
          ['Earth', K.C.position.clone().addScaledVector(ed, 3300)],
          ['Sun', K.C.position.clone().addScaledVector(sd, 3300)],
        ],
        say:
          t < 2
            ? `Gap to the ring: ${gap.toFixed(1)} m. Braking jets ${gap > SAFE ? 'allowed' : 'locked'}`
            : t < 3
              ? 'Gap to the ring: 0 m'
              : t > 4.62 && t < 5.04
                ? 'Helium leak check: pressure holding'
                : t > 5.04 && t < 6
                  ? `Flow meter: ${Math.round(57 * a)} of 57 kg hydrazine` +
                    (a >= 1 ? '. Stopped by itself' : '')
                  : t > 6.05 && t < 7
                    ? t < 6.46
                      ? `Emptying the hose: ${Math.round(100 * cl((t - 6.06) / 0.4))}%`
                      : 'Hose empty. Safe to unplug'
                    : t > 7.3 && t < 7.47
                      ? 'Helium leak check: pressure holding'
                      : t >= 7.47 && t < 8.02
                        ? `Flow meter: ${Math.round(52 * b)} of 52 kg oxidiser` +
                          (b >= 1 ? '. Stopped by itself' : '')
                        : t >= 8.02 && t < 8.4
                          ? t < 8.2
                            ? `Emptying the hose: ${Math.round(100 * cl((t - 8.03) / 0.17))}%`
                            : 'Hose empty. Safe to unplug'
                          : t > 9.05
                            ? `Gap to the ring: ${gap.toFixed(1)} m. Braking jets ${gap > SAFE ? 'allowed' : 'locked'}`
                            : '',
      };
    };
  },
  {
    in: Object.fromEntries(
      [...Array(11)].map((_, n) => {
        const y = n === 0 || n === 10 ? -12.05 : n === 1 ? -5.05 : -2.05,
          near = n > 1 && n < 10,
          x = near ? 0 : -0.8,
          z = near ? 0 : 0.6;
        return [
          n,
          near
            ? [[7.2, -2.3, 1.9], [0, -1.25, 0], 0, [5.5, -1.9, 1.5]]
            : [[x + 6.2, y + 0.7, z + 1.7], [x, y + 0.35, z], 0, [x + 5.2, y + 0.7, z + 1.4]],
        ];
      }),
    ),
  },
);

// ---------- opening the tanker and travelling. Steps 0 to 4 are near Earth, 5 and 6 at L2
scene(
  'ship3',
  [
    [
      'Folded in the rocket',
      'Rocket',
      'Solar wings lie flat against the sides. Both arms are folded on the deck. Both tanks are full and every valve is locked. Choose “See inside” to look past the nose cone.',
      'Everything has to fit inside the nose cone and survive the shaking of launch.',
      'Routine',
      'ok',
    ],
    [
      'Nose cone off, springs push',
      'Release',
      'The nose cone splits into two halves, and they fall away. Springs push the tanker gently off the rocket.',
      'Springs are simple. They need no fuel, and no flame comes near the tanks.',
      'Routine',
      'ok',
    ],
    [
      'Solar wings open',
      'Wings',
      'Each wing unfolds like a map: three panels on one side, then three on the other. Then they turn to face the Sun.',
      'Power comes first. Hydrazine freezes at about 2 °C, so the tank heaters have to start soon.',
      'Routine',
      'ok',
    ],
    [
      'Dish and arm wake up',
      'Dish, arm',
      'The dish swings out towards Earth. Both arms wake up. The first one practises the moves it will make at Webb.',
      'If anything jams here, the mission stops close to home and Webb is never at risk.',
      'Robot arms have flown',
      'ok',
    ],
    [
      'Cruise for about 100 days',
      'Cruise',
      'One long burn, then mostly coasting. Small burns correct the path on the way. In space the exhaust is almost invisible.',
      'A slow path needs less fuel. What the tanker does not burn, it can give to Webb.',
      'Many craft have flown to L2',
      'ok',
    ],
    [
      'Join Webb’s loop',
      'Join',
      'The tanker slips into the same wide loop around L2. Look back: the Sun and Earth are on the same side, and Earth is now only a tiny, mostly dark dot.',
      'Coming from the sunlit side keeps the tanker’s warmth and exhaust away from the cold mirrors.',
      'Two craft have never met at L2',
      'no',
    ],
    [
      'Move in, stop, check, repeat',
      'Stops',
      'It moves closer in steps: 5 km, 1 km, 100 m, then 10 m. At every stop it waits for permission. Sizes and distances here are true to scale, so Webb starts as a bright dot.',
      'Each stop is a chance to say no. The tanker can always back away from here.',
      'Flown near Earth',
      'ok',
      'Why stop?',
    ],
  ],
  [0, 12000, 12000, 13000, 15000, 10000, 22000],
  {
    0: [[-7.5, 2.6, 12.5], [0, 0.5, 0], 0, [-9.5, 3.4, 16]],
    1: [[-8, 3.4, 12], [0, -0.3, 0], 0, [-10, 4.4, 15]],
    2: [[-4.5, -3.2, 11.6], [0.1, 0.1, 0], 0, [-6.2, -4.4, 16]],
    3: [
      [-3.9, 1.9, 5.1],
      [0.15, 0.95, 0.25],
    ],
    4: [
      [-7, -3.4, 10],
      [0, 0, 0],
    ],
    5: [[4.5, 10.8, 7.9], [-1.3, -1.9, 1], 1, [6.2, 14, 9.6]],
    6: [[-7, -17.5, 11.5], [0.4, 5.2, -1], 1, [-9, -22, 14.5]],
  },
  ['Outside', 'See inside'],
  (K, P) => {
    const { T, S, V, add, grp, mat } = K,
      k = K.tanker(),
      cut = inside(K, k),
      sd = sunDir(V),
      d0 = V(0.78, 0.455, -0.44),
      dm = V(0.75, -0.1, -0.75),
      d1 = V(0.29, -0.49, -0.8),
      ed = V(),
      el = sd
        .clone()
        .multiplyScalar(0.93)
        .add(V(0.12, -0.02, -0.36))
        .normalize();
    const envA = K.env([
        [sd, 2.2, [0.8, 0.74, 0.68]],
        [sd, 160, [9, 8.6, 8]],
        [d0.clone().normalize(), 1.4, [0.3, 0.42, 0.6]],
        ...glints(V, 0.8),
      ]),
      envB = K.env([
        [sd, 2.2, [0.8, 0.74, 0.68]],
        [sd, 160, [9, 8.6, 8]],
        [V(0, 1, 0), 1.5, [0.05, 0.05, 0.055]],
        ...glints(V, 0.8),
      ]);
    const { fair, stg, across, tip } = nose(K);
    const e = K.earth();
    let W = null;
    const pose = [V(0.5, 1.72, 0.86), V(1, 2.1, 1.5), V(0.35, 2.2, 1.5), V(0.62, 2, 1.52), V(0.45, 1.84, 1)],
      gate = [5000, 1000, 100, 10],
      hg = new T.LineBasicMaterial({ color: 0x7fd6a4, transparent: true, opacity: 0.8 }),
      path = new T.Line(new T.BufferGeometry().setFromPoints([V(0, 2.1, 0), V(0, 2.2, 0)]), hg);
    S.add(path);
    path.frustumCulled = false;
    return (t, view, hud) => {
      const Q = n => sm(t - n + 1),
        far = t > 4.01;
      if (far && !W) {
        W = K.webb(P);
        W.g.traverse(o => (o.frustumCulled = false));
      }
      S.environment = far ? envB : envA;
      let fade = far ? 0.02 + 0.98 * cl((t - 4.03) / 0.13) : 1;
      fair.forEach((g, i) => {
        const s = i ? 1 : -1,
          u = cl(t * 1.25),
          m = u * u * (1.6 - 0.6 * u);
        g.visible = u < 1 && view !== 1;
        g.position
          .copy(across)
          .multiplyScalar(s * 13 * m)
          .add(V(0, -5 * m, 0));
        g.quaternion.setFromAxisAngle(tip, s * 1.1 * m);
      });
      stg.position.y = -1.16 - 2.4 * sm(cl(t - 0.42) / 0.58) - 9 * Q(2);
      stg.visible = t < 2.01;
      k.open(cl((t - 1) / 0.72));
      const d = sm(cl((t - 2) / 0.35));
      k.dish.rotation.set(0, 1.5 * (1 - d), 0);
      k.point(far ? el : ed, d);
      k.arm2(
        V(-0.5, 1.5, -0.02).lerp(
          V(-0.75, 1.9, -0.1),
          sm(cl((t - 2.3) / 0.3)) * (1 - sm(cl((t - 2.75) / 0.25))),
        ),
        V(-1, -0.2, -0.3),
        1,
      );
      const r = cl((t - 2.3) / 0.7) * 4,
        i = Math.min(3, Math.floor(r)),
        fold = 1 - sm(cl((t - 2.15) / 0.25));
      k.arm(
        far ? pose[4] : pose[i].clone().lerp(pose[i + 1], sm(r - i)),
        V(0.25 - 1.25 * fold, -0.25 * (1 - fold), 1 - 0.9 * fold),
        t > 2.3 && t < 3 ? 0.5 + 0.5 * Math.cos(r * 6.283) : 1,
      );
      k.hose[0].to(V(), false);
      k.hose[1].to(V(), false);
      k.jaw(t > 2.5 && t < 3 ? 1 - sm((t - 2.5) / 0.5) : t >= 3 ? 0 : 1);
      const c = cl(t - 3),
        main =
          c > 0.1 && c < 0.36
            ? c < 0.14
              ? (c - 0.1) * 12.5
              : c < 0.32
                ? 0.5
                : 0.5 + (c - 0.32) * 12.4
            : pulse(c, 0.62, 0.66, 1) || pulse(c, 0.8, 0.83, 1);
      e.g.visible = true;
      if (!far) {
        const dist = 900 + 14000 * Math.pow(c, 2.4);
        {
          const u = sm(c * 1.5);
          ed.copy(d0)
            .multiplyScalar((1 - u) * (1 - u))
            .addScaledVector(dm, 2 * u * (1 - u))
            .addScaledVector(d1, u * u)
            .normalize();
        }
        e.g.position.copy(ed).multiplyScalar(dist);
        e.g.scale.setScalar(620);
        e.dir.value.copy(sd);
      } else {
        e.g.position.copy(K.C.position).addScaledVector(el, 3400);
        e.g.scale.setScalar(3400 * Math.tan((0.243 * Math.PI) / 180));
        e.dir.value.copy(sd);
      }
      e.g.rotation.y = 2.2 + t * 0.05;
      e.c.rotation.y = t * 0.012;
      k.g.rotation.set(
        far ? 0 : 0.1 * Q(4),
        far ? 0 : -Math.PI / 2 - 0.25 * Q(4),
        far ? 0 : -0.35 * sm(c * 4),
      );
      k.aim(sd, far ? 1 : sm((t - 1.7) / 0.3));
      K.light(sd, t < 1.9 ? 9 : far && t > 5.75 ? 19 : 7, V(0, far && t > 5.75 ? 6 : 0, 0));
      let gap = 0,
        fire = 0,
        brake = 0;
      if (far) {
        const u = cl(t - 5) * 4,
          n = Math.min(3, Math.floor(u)),
          m = sm((u - n) * 1.45),
          from = n ? gate[n - 1] : 5000,
          lg = Math.exp(Math.log(from) + (Math.log(gate[n]) - Math.log(from)) * m);
        gap = t <= 5 ? 5000 : lg;
        const a = cl(Math.log10(gap / 10));
        W.g.position.set(0.29 * gap * a, gap + 2.05, -0.42 * gap * a);
        W.g.visible = t > 4.9;
        if (t > 5 && n) {
          fire = pulse((u - n) / 0.69, 0.04, 0.25, 3);
          brake = pulse((u - n) / 0.69, 0.7, 0.96, 4);
        }
        path.visible = hud && t > 5;
        path.geometry.setFromPoints([V(0, 2.1, 0), W.g.position]);
      } else path.visible = false;
      k.fire(fire || (far && t < 5 ? pulse(cl(t - 4), 0.3, 0.6, 4) : 0), brake, main);
      cut.see(view === 1);
      const tg = [
        ['Solar wing', k.g.localToWorld(V(0, 0, 2.6))],
        ['Arm', k.g.localToWorld(V(0.6, 1.4, 1.3))],
        ['Engine', k.g.localToWorld(V(0, -1.5, 0))],
      ];
      if (far)
        tg.push(
          ['Earth', K.C.position.clone().addScaledVector(el, 3300)],
          ['Sun', K.C.position.clone().addScaledVector(sd, 3300)],
        );
      if (t > 5)
        tg.push([
          gap >= 1000 ? `Webb, ${(gap / 1000).toFixed(1)} km` : `Webb, ${Math.round(gap)} m`,
          W.g.position.clone().add(V(0, 0, 0)),
        ]);
      if (t < 1.5) tg.push(['Nose cone', V(-2.2, 2.5, -1)], ['Upper stage', V(-1.6, -4, 0.9)]);
      const near = gap >= 1000 ? `${(gap / 1000).toFixed(1)} km` : `${Math.round(gap)} m`;
      return {
        fade,
        call: view === 1 ? cut.tags() : null,
        tags: tg,
        say:
          t > 3 && t < 4.02
            ? `Day ${Math.round(100 * c)} of about 100`
            : t > 5
              ? `Distance to Webb: ${near}`
              : '',
      };
    };
  },
  {
    in: Object.fromEntries(
      [...Array(7)].map((_, n) => [
        n,
        n < 5
          ? [[-1.7, 1, 6.2], [0, 0.35, 0], 0, [-1.4, 0.9, 5.2]]
          : [[6.2, 1, 1.7], [0, 0.35, 0], 1, [5.2, 0.9, 1.4]],
      ]),
    ),
  },
);
