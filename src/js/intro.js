// Intro on every load, full length: scattered dots gather into the name, with parts of Webb drifting in at the sides.
{
  const GOLD = '#ffd978',
    EDGE = '#9fc2ff',
    TAU = Math.PI * 2;
  const clamp = x => (x < 0 ? 0 : x > 1 ? 1 : x),
    smooth = (t, a, b) => {
      const x = clamp((t - a) / (b - a));
      return x * x * (3 - 2 * x);
    },
    rnd = i => {
      const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
      return x - Math.floor(x);
    };
  const LEN = 5200,
    show = () => {
      if (document.getElementById('intro')) return;
      const box = document.createElement('div');
      box.id = 'intro';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-label', 'Webb, Refuelled. Introduction.');
      box.style.cssText =
        'position:fixed;inset:0;z-index:9999;background:radial-gradient(circle at 50% 45%,#0b1730,#03070f 70%);transition:opacity .6s';
      box.innerHTML =
        '<canvas aria-hidden="true" style="display:block;width:100%;height:100%"></canvas><button type="button" style="position:absolute;right:18px;bottom:18px;background:none;color:#dfe9f6;border:1px solid #ffffff55;border-radius:99px;padding:9px 20px;font:600 14px sans-serif;cursor:pointer">Skip</button>';
      box.tabIndex = -1;
      box.style.outline = 'none';
      document.body.appendChild(box);
      const root = document.documentElement,
        before = root.style.overflow;
      root.style.overflow = 'hidden';
      const cv = box.firstChild,
        c = cv.getContext('2d');
      let W,
        H,
        dots = [],
        start = 0,
        was = 0,
        done = false;
      const line = (pts, col = EDGE, w = 1.5, close, fill) => {
        c.beginPath();
        pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
        if (close) c.closePath();
        if (fill) {
          c.fillStyle = fill;
          c.fill();
        }
        if (col) {
          c.strokeStyle = col;
          c.lineWidth = w;
          c.stroke();
        }
      };
      const hex = r =>
        [0, 1, 2, 3, 4, 5].map(i => [r * Math.cos((i * Math.PI) / 3), r * Math.sin((i * Math.PI) / 3)]);
      const dot = (x, y, r, col) => {
        c.fillStyle = col;
        c.beginPath();
        c.arc(x, y, r, 0, TAU);
        c.fill();
      };
      // the side parts are renders of NASA's Webb model (tools/intro_parts.py); each fits a 150 x 124 box around (0,0)
      const PARTS = [
        ['mirror wing', 0.13, 0.2, 'mirror'],
        ['sunshield', 0.15, 0.52, 'sunshield'],
        ['solar panels', 0.12, 0.83, 'solar'],
        ['mirror struts', 0.86, 0.18, 'struts'],
        ['antenna', 0.86, 0.5, 'antenna'],
        ['thruster', 0.87, 0.81, 'thruster'],
      ].map(([name, px, py, file]) => {
        const img = new Image();
        img.src = 'intro/' + file + '.webp';
        return [name, px, py, img];
      });
      const place = () => {
        const dpr = Math.min(devicePixelRatio || 1, 2);
        W = box.clientWidth;
        H = box.clientHeight;
        cv.width = W * dpr;
        cv.height = H * dpr;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        // draw the words off screen, then keep one dot for every grid square they cover
        const o = document.createElement('canvas'),
          x = o.getContext('2d'),
          w = Math.min(W * (W < 700 ? 0.86 : 0.5), 620),
          h = w * 0.42;
        o.width = w;
        o.height = h;
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillStyle = '#fff';
        const fit = (s, y, max) => {
          let f = h;
          do {
            x.font = `800 ${f}px Arial,sans-serif`;
            f -= 2;
          } while (x.measureText(s).width > max && f > 8);
          x.fillText(s, w / 2, y);
        };
        fit('WEBB', h * 0.34, w * 0.7);
        fit('REFUELLED', h * 0.8, w * 0.98);
        const d = x.getImageData(0, 0, o.width, o.height).data,
          step = Math.max(4, Math.round(w / 95));
        dots = [];
        for (let py = step / 2; py < o.height; py += step)
          for (let px = step / 2; px < o.width; px += step)
            if (d[((py | 0) * o.width + (px | 0)) * 4 + 3] > 128) {
              const i = dots.length;
              dots.push([
                W / 2 - w / 2 + px,
                H * 0.54 - h / 2 + py,
                rnd(i) * W,
                rnd(i + 999) * H,
                rnd(i + 5) * 0.25,
                step * 0.36,
              ]);
            }
      };
      const draw = t => {
        c.clearRect(0, 0, W, H);
        for (let i = 0; i < 120; i++) {
          c.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t * 3 + i));
          c.fillStyle = '#fff';
          c.fillRect(rnd(i + 3) * W, rnd(i + 300) * H, 1.5, 1.5);
        }
        c.globalAlpha = 1;
        dots.forEach(([x, y, sx, sy, lag, r]) => {
          const p = smooth(t, 0.08 + lag, 0.5 + lag);
          c.globalAlpha = 0.25 + 0.75 * p;
          const shine = Math.max(
            0,
            1 - Math.abs(x + (y - H * 0.54) * 0.6 - (W * 0.18 + W * 0.64 * clamp((t - 0.68) / 0.24))) / 34,
          );
          c.fillStyle = p <= 0.97 ? '#cfe0ff' : shine > 0.45 && t < 0.93 ? '#fff' : GOLD;
          c.beginPath();
          c.arc(
            sx + (x - sx) * p,
            sy + (y - sy) * p,
            r * (1 + 0.35 * shine * (t > 0.68 && t < 0.93)),
            0,
            TAU,
          );
          c.fill();
        });
        // small mirror above the name, one hexagon at a time
        const top = H * 0.54 - Math.min(W * (W < 700 ? 0.86 : 0.5), 620) * 0.21 - 62,
          R = Math.max(7, Math.min(12, W / 55));
        let n = 0;
        for (let q = -2; q < 3; q++)
          for (let r = -2; r < 3; r++) {
            const ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
            if (!ring || ring > 2) continue;
            const a = smooth(t, 0.3 + n * 0.018, 0.4 + n * 0.018);
            n++;
            c.globalAlpha = a;
            c.save();
            c.translate(W / 2 + 1.5 * q * R, top + Math.sqrt(3) * (r + q / 2) * R - (1 - a) * 30);
            line(hex(R * 0.92), GOLD, 1, 1, '#ffd978aa');
            c.restore();
          }
        const narrow = W < 700,
          size = narrow ? Math.min(0.72, H / 1100) : Math.min(1.3, W / 1050, H / 560);
        PARTS.forEach(([name, px, py, img], i) => {
          const a = smooth(t, 0.1 + i * 0.055, 0.38 + i * 0.055),
            left = px < 0.5;
          // on a phone the parts sit in two rows, above and below the name
          const x = narrow ? W * (0.18 + 0.32 * (i % 3)) : W * px,
            y = narrow ? (left ? H * 0.14 : H * 0.81) : H * py,
            X = x + (narrow ? 0 : (left ? -1 : 1) * 180 * (1 - a)),
            Y = y + (narrow ? (left ? -1 : 1) * 100 * (1 - a) : 0) + Math.sin(t * 6 + i * 2) * 5;
          const halo = c.createRadialGradient(X, Y, 0, X, Y, 100 * size);
          halo.addColorStop(0, '#3d6fd055');
          halo.addColorStop(1, '#3d6fd000');
          c.globalAlpha = a;
          dot(X, Y, 100 * size, halo);
          if (img.naturalWidth) {
            const k = Math.min(150 / img.naturalWidth, 124 / img.naturalHeight) * size,
              w = img.naturalWidth * k,
              h = img.naturalHeight * k;
            c.save();
            c.translate(X, Y);
            c.rotate(Math.sin(t * 3 + i) * 0.04);
            c.drawImage(img, -w / 2, -h / 2, w, h);
            c.restore();
          }
          c.globalAlpha = a;
          c.fillStyle = '#d6e4ff';
          c.font = `600 ${narrow ? 12 : 15}px sans-serif`;
          c.textAlign = 'center';
          c.fillText(name, X, Y + 66 * size + 14);
        });
        c.globalAlpha = smooth(t, 0.68, 0.82);
        c.fillStyle = '#dfe9f6';
        c.textAlign = 'center';
        c.font = `${Math.max(13, Math.min(18, W / 26))}px sans-serif`;
        c.fillText(
          'Could we refuel the Webb telescope?',
          W / 2,
          H * 0.54 + Math.min(W * (W < 700 ? 0.86 : 0.5), 620) * 0.21 + 38,
        );
        c.globalAlpha = 1;
      };
      const close = () => {
        if (done) return;
        done = true;
        root.style.overflow = before;
        box.style.opacity = 0;
        box.style.pointerEvents = 'none';
        removeEventListener('keydown', key);
        removeEventListener('resize', place);
        setTimeout(() => box.remove(), 650);
      };
      const key = e => {
        if (e.key === 'Escape') close();
      };
      const tick = now => {
        if (done) return;
        start = start || now;
        const t = (now - start) / LEN;
        if (typeof SFX !== 'undefined') SFX.step('intro', was, t);
        was = t;
        draw(Math.min(t, 1));
        if (t > 1.12) close();
        else requestAnimationFrame(tick);
      };
      box.lastChild.onclick = close;
      addEventListener('keydown', key);
      addEventListener('resize', place);
      place();
      box.focus({ preventScroll: true });
      requestAnimationFrame(tick);
    };
  // every load, always at full length, except for people who asked for less motion
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) show();
  addEventListener('click', e => {
    if (e.target.closest && e.target.closest('#replay')) {
      e.preventDefault();
      show();
    }
  });
}
