// logo mirror: each opened lesson lights one segment
{
  let seen = {};
  try {
    seen = JSON.parse(localStorage.getItem('webb-seen')) || {};
  } catch {}
  const lit = () => {
    const id = location.hash.slice(1);
    if (ids.includes(id)) {
      seen[id] = 1;
      seen._last = id;
      try {
        localStorage.setItem('webb-seen', JSON.stringify(seen));
      } catch {}
    }
    document.querySelectorAll('.mm [data-i]').forEach(p => {
      p.classList.toggle('lit', !!seen[p.dataset.i]);
      p.classList.toggle('now', p.dataset.i === id);
    });
    const n = ids.filter(i => seen[i]).length;
    document
      .querySelectorAll('.mn')
      .forEach(e => (e.textContent = n + ' of ' + ids.length + ' lessons opened'));
    // home: a way back to the last page opened
    const last = T[ids.indexOf(seen._last)],
      go = $('go');
    go.hidden = !last;
    if (last) {
      go.href = '#' + last[0];
      go.textContent = 'Continue: ' + last[1];
    }
  };
  addEventListener('hashchange', lit);
  lit();
}
const G = window.gsap,
  calm = matchMedia('(prefers-reduced-motion:reduce)').matches || !G,
  mv = (t, v) => (calm ? (G ? G.set(t, { ...v, duration: 0, stagger: 0 }) : 0) : G.to(t, v));
// home: one particle of light, drawn as you scroll
if (G && window.ScrollTrigger) {
  G.registerPlugin(ScrollTrigger);
  const p = $('phl'),
    L = p.getTotalLength(),
    S = [...document.querySelectorAll('.phs li')],
    stop = [0.2, 0.281, 0.513, 0.793, 0.89, 1];
  G.set(p, { strokeDasharray: L, strokeDashoffset: L });
  S.forEach((e, i) =>
    ScrollTrigger.create({
      trigger: e,
      start: 'top 62%',
      end: 'bottom 62%',
      onToggle: s => {
        if (s.isActive) {
          SFX.ui('ping', i + 3);
          S.forEach(x => x.classList.toggle('on', x === e));
          document
            .querySelectorAll('#phv [data-p]')
            .forEach(x => x.classList.toggle('on', +x.dataset.p === i));
          mv(p, {
            strokeDashoffset: L * (1 - stop[i]),
            duration: 0.9,
            ease: 'power2.inOut',
            overwrite: true,
          });
        }
      },
      onLeaveBack: () => {
        if (!i) mv(p, { strokeDashoffset: L, duration: 0.4, overwrite: true });
      },
    }),
  );
  addEventListener('hashchange', () => setTimeout(() => ScrollTrigger.refresh(), 60));
} else document.querySelectorAll('.phs li').forEach(e => e.classList.add('on'));
// calibration: eighteen stars into one
{
  const hx = [];
  for (let q = -2; q <= 2; q++)
    for (let r = -2; r <= 2; r++) {
      const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
      if (d && d < 3) hx.push([1.5 * q, Math.sqrt(3) * (r + q / 2)]);
    }
  const rnd = i => {
      const v = Math.sin(i * 91.7 + 3) * 43758.5;
      return v - Math.floor(v);
    },
    far = hx.map((_, i) => [205 + (rnd(i) - 0.5) * 330, 190 + (rnd(i + 40) - 0.5) * 310]),
    arr = hx.map(([x, y]) => [205 + x * 44, 190 + y * 44]);
  $('als').innerHTML =
    '<defs><radialGradient id="sg"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#ffe2a0"/><stop offset=".6" stop-color="#e59a3a" stop-opacity=".45"/><stop offset="1" stop-color="#e59a3a" stop-opacity="0"/></radialGradient><linearGradient id="sp"><stop offset="0" stop-color="#ffe2a0" stop-opacity="0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></linearGradient></defs><rect x="15" y="10" width="380" height="360" fill="#05070c"/><g id="alk">' +
    [90, 30, 150]
      .map(
        a =>
          `<rect x="35" y="187.5" width="340" height="5" rx="2.5" fill="url(#sp)" transform="rotate(${a} 205 190)"/>`,
      )
      .join('') +
    '<rect x="125" y="188.5" width="160" height="3" rx="1.5" fill="url(#sp)"/>' +
    [
      [70, 60],
      [330, 90],
      [95, 300],
      [345, 290],
      [280, 45],
      [60, 200],
      [300, 340],
    ]
      .map(
        ([x, y], i) =>
          `<ellipse cx="${x}" cy="${y}" rx="${4 + (i % 3) * 2}" ry="${2 + (i % 2)}" fill="#e8b36a" transform="rotate(${i * 40} ${x} ${y})"/>`,
      )
      .join('') +
    '</g><clipPath id="alc"><rect x="15" y="10" width="380" height="360"/></clipPath><g id="alg" clip-path="url(#alc)">' +
    hx.map((_, i) => `<circle r="30" fill="url(#sg)"/>`).join('') +
    '</g><g id="alm">' +
    hx
      .map(
        ([x, y], i) =>
          `<polygon points="${[0, 1, 2, 3, 4, 5].map(k => `${(565 + x * 33 + 30 * Math.cos((k * Math.PI) / 3)).toFixed(1)},${(190 + y * 33 + 30 * Math.sin((k * Math.PI) / 3)).toFixed(1)}`).join(' ')}"/>`,
      )
      .join('') +
    '</g>';
  const A = [
    [
      'Eighteen separate stars',
      'Webb pointed at one star and saw eighteen. Each mirror piece was still working as its own small telescope.',
      'Off by up to millimetres',
    ],
    [
      'Find out which is which',
      'The team tilted one mirror at a time and watched which dot moved. Then they placed the dots in the same pattern as the mirrors.',
      'Pattern matches the mirror',
    ],
    [
      'Sharpen each dot',
      'The small mirror in front was moved back a little to blur the picture on purpose. The blur showed what was wrong with each piece.',
      '18 sharp dots',
    ],
    [
      'Stack them',
      'All eighteen dots were moved on top of each other. It looks like one star, but it is still eighteen telescopes looking at the same spot.',
      'Stacked, not yet one',
    ],
    [
      'Match the heights, roughly',
      'Some pieces still sat a little higher than others. Light from pairs of mirrors made stripes, and the slant of the stripes showed the height difference.',
      'Within a few micrometres',
    ],
    [
      'Match the heights, finely',
      'The last steps were a few nanometres, about 1/10,000 of a hair. Now light from all eighteen arrives together and acts as one mirror.',
      'Within tens of nanometres',
    ],
    [
      'Check every camera',
      'Each instrument looks at a slightly different patch of sky. The team checked them all and shared out the focus. Galaxies now show up behind the star.',
      'Done, 28 April 2022',
    ],
  ];
  const C = [...$('alg').children],
    M = [...$('alm').children];
  let at = 0,
    inv = 0;
  const sz = [0.95, 0.95, 0.42, 1.5, 1.05, 0.6, 0.5];
  const show = (n, jump) => {
    at = n;
    if (!jump) SFX.ui(n === 6 ? 'chord' : 'ping', n + 3);
    $('alh').textContent = A[n][0];
    $('alp').textContent = A[n][1];
    $('alx').textContent = A[n][2];
    $('alb').disabled = !n;
    $('aln').textContent = n === 6 ? 'Start again' : 'Next step';
    [...$('ald').children].forEach((d, i) => {
      d.classList.toggle('on', i <= n);
      d.setAttribute('aria-current', i === n ? 'step' : 'false');
    });
    const T = jump || calm ? 0 : 1.1;
    C.forEach((c, i) => {
      const [x, y] =
          n === 0
            ? far[i]
            : n < 3
              ? arr[i]
              : [
                  205 + (n === 3 ? (rnd(i + 9) - 0.5) * 26 : n === 4 ? (rnd(i + 9) - 0.5) * 8 : 0),
                  190 + (n === 3 ? (rnd(i + 70) - 0.5) * 26 : n === 4 ? (rnd(i + 70) - 0.5) * 8 : 0),
                ],
        s = sz[n] * (n < 2 ? 0.7 + rnd(i + 20) * 0.7 : 1),
        o = n < 3 ? 1 : 0.5;
      G
        ? G.to(c, {
            x,
            y,
            scale: s,
            opacity: o,
            transformOrigin: '50% 50%',
            duration: T,
            delay: T ? i * 0.03 : 0,
            ease: 'power3.inOut',
            overwrite: true,
          })
        : (c.setAttribute('transform', `translate(${x} ${y}) scale(${s})`), c.setAttribute('opacity', o));
    });
    M.forEach((m, i) => {
      const e = [1, 0.95, 0.75, 0.6, 0.25, 0, 0][n],
        l = 48 + (rnd(i + 5) - 0.5) * 52 * e;
      m.style.fill = `hsl(43 ${74 - e * 22}% ${l + 8 * (1 - e)}%)`;
    });
    G
      ? G.to('#alk', { opacity: n < 5 ? 0 : n === 5 ? 0.75 : 1, duration: T, delay: T * 0.8 })
      : $('alk').setAttribute('opacity', n < 5 ? 0 : 1);
  };
  A.forEach((a, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'Step ' + (i + 1) + ': ' + a[0]);
    b.onclick = () => show(i);
    $('ald').append(b);
  });
  $('alb').onclick = () => show(Math.max(0, at - 1));
  $('aln').onclick = () => show(at === 6 ? 0 : at + 1);
  show(0, 1);
}
// why Webb's stars have eight points
picks(
  'sk',
  [
    ['Mirror edges', '<b>Six long spikes.</b> Light bends a little at the straight edges of every hexagon.'],
    [
      'Support legs',
      '<b>Six more, but four hide.</b> The three legs of the small mirror bend light too. Engineers angled two of them so their spikes fall on top of the others.',
    ],
    [
      'Together',
      '<b>Eight points.</b> Six long spikes and two short ones to the sides. That is how you recognise a Webb picture.',
    ],
  ],
  i => {
    const s = (a, l, w, c) =>
        `<path d="M${210 - l * Math.cos(a)} ${110 - l * Math.sin(a)}L${210 + l * Math.cos(a)} ${110 + l * Math.sin(a)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`,
      D = Math.PI / 180;
    $('skv').innerHTML =
      '<rect width="420" height="220" rx="8" fill="#05070c"/>' +
      (i !== 1 ? [90, 30, 150].map(a => s(a * D, 96, 4, '#ffd98a')).join('') : '') +
      (i
        ? s(0, i === 1 ? 60 : 50, 3, '#fff') +
          (i === 1 ? [30, 150].map(a => s(a * D, 60, 3, '#fff')).join('') : '')
        : '') +
      '<circle cx="210" cy="110" r="11" fill="#fff"/>';
  },
);
// one motor, coarse and fine: the follower disc has 330 degrees of free play
{
  let th = 0,
    co = 0;
  const f = () => {
    th = +$('mo').value;
    const was = co;
    if (th - co > 165) co = th - 165;
    if (th - co < -165) co = th + 165;
    const push = co !== was;
    $('dA').setAttribute('transform', `rotate(${th} 110 105)`);
    $('dB').setAttribute('transform', `rotate(${co} 110 105)`);
    const y = (co / 1080) * 52;
    $('seg2').setAttribute('transform', `translate(0 ${-y})`);
    $('fin').setAttribute('transform', `translate(0 ${-y - 5 * Math.sin(((th - co) * Math.PI) / 330)})`);
    $('mot').innerHTML = push
      ? '<b>Coarse: the pins touch.</b> The whole mirror piece travels.'
      : '<b>Fine: the pins are apart.</b> Only the top plate shifts, by a tiny amount.';
  };
  $('mo').oninput = f;
  f();
}
// balancing near L2
{
  const b = $('sdb');
  let x = -26,
    busy = 0;
  const Y = v => 62 + v * v * 0.0042,
    put = () => b.setAttribute('transform', `translate(${210 + x} ${Y(x) - 9})`),
    go = (to, t, msg, end) => {
      $('sdt').innerHTML = msg;
      if (calm) {
        x = to;
        put();
        end && end();
        return;
      }
      const o = { x };
      busy && busy.kill();
      busy = G.to(o, {
        x: to,
        duration: t,
        ease: 'power2.in',
        onUpdate: () => {
          x = o.x;
          put();
        },
        onComplete: () => end && end(),
      });
    };
  $('sd1').onclick = () =>
    go(
      -150,
      2.4,
      'Webb rolls slowly back toward Earth…',
      () => ($('sdt').innerHTML = '<b>It drifted toward Earth.</b> A small burn can still push it back up.'),
    );
  $('sd2').onclick = () => {
    if (x > 20) return ($('sdt').innerHTML = '<b>Too late.</b> The engines only push outward. Start again.');
    go(
      -26,
      1.3,
      'A small burn pushes it back…',
      () =>
        ($('sdt').innerHTML =
          '<b>Back near the top, just on the Earth side.</b> Webb does this about every six weeks.'),
    );
  };
  $('sd3').onclick = () =>
    go(
      165,
      2.2,
      'Pushed past the top…',
      () =>
        ($('sdt').innerHTML =
          '<b>Lost.</b> To come back, Webb would have to turn its cold side to the Sun. So it is never pushed this hard.'),
    );
  $('sd4').onclick = () => {
    busy && busy.kill();
    x = -26;
    put();
    $('sdt').textContent = 'Webb sits just short of the top, on the side nearer Earth.';
  };
  put();
}
