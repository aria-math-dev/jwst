// plays each scene in its lesson: a canvas, a caption, a button and a slider
const still = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.anim').forEach(el => {
  const id = el.dataset.a,
    { says: caps, needs, draw } = SCENES[id];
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
    ready = false,
    wide = 0;
  const paint = () => {
    if (!wide) return;
    const k = cv.width / W,
      x = Math.min(t, 1);
    c = ctx;
    big = wide < 520 ? 1.3 : 1;
    sharp = k;
    c.setTransform(k, 0, 0, k, 0, 0);
    if (ready) draw(x);
    else {
      c.fillStyle = '#020308';
      c.fillRect(0, 0, W, H);
    }
    // dip to dark between the last frame and the first, so the loop has no cut
    const dark = Math.max(sm(t, 1.2, 1.25), again ? 1 - sm(t, 0, 0.035) : 0);
    if (dark) {
      c.globalAlpha = dark;
      c.fillStyle = '#020308';
      c.fillRect(0, 0, W, H);
      c.globalAlpha = 1;
    }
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
    const dt = last && ready ? Math.min(now - last, 50) : 0,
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
  // the pictures are fetched shortly before the animation scrolls into view
  new IntersectionObserver(
    ([e], me) => {
      if (!e.isIntersecting) return;
      me.disconnect();
      load(needs).then(() => {
        ready = true;
        paint();
      });
    },
    { rootMargin: '600px' },
  ).observe(cv);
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
