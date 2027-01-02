// topics, panels and pages
const soften = (...L) => {
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches)
    for (const e of L)
      e && e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
};
const T = TOPICS,
  ids = T.map(t => t[0]);
document.querySelectorAll('.hx').forEach(a => {
  const t = T[ids.indexOf(a.dataset.i)],
    f = () => {
      $('pk').innerHTML = '';
      const b = document.createElement('b'),
        p = document.createElement('p');
      b.textContent = t[1];
      p.textContent = t[2];
      p.style.margin = 0;
      $('pk').append(b, p);
    };
  a.addEventListener('mouseenter', f);
  a.addEventListener('focus', f);
});
T.forEach((t, i) => {
  const n = $(t[0]).querySelector('.pn');
  [
    [i - 1, 'Previous'],
    [i + 1, 'Next'],
  ].forEach(([j, w]) => {
    if (!T[j]) return;
    const a = document.createElement('a'),
      s = document.createElement('span');
    a.href = '#' + T[j][0];
    s.textContent = w;
    if (j > i) a.className = 'nxt';
    a.append(s, T[j][1]);
    n.append(a);
  });
});
function route(first) {
  const id = location.hash.slice(1),
    el = id && $(id),
    sub = el && el.classList.contains('t');
  document.querySelectorAll('.t').forEach(e => e.classList.toggle('show', e === el));
  document.body.classList.toggle('sub', !!sub);
  if (sub && first !== true) soften(el);
  if (sub) {
    scrollTo({ top: 0, behavior: 'instant' });
    if (first !== true) el.querySelector('h2')?.focus({ preventScroll: true });
  } else if (el && id !== 'top') el.scrollIntoView({ behavior: 'instant' });
  else if (first !== true) scrollTo({ top: 0, behavior: 'instant' });
}
addEventListener('hashchange', route);
// chapter 1: stretched light
function wave() {
  const z = +$('zz').value,
    um = 0.12 * z,
    v = um < 0.38 ? 'ultraviolet' : um < 0.7 ? 'visible light' : 'infrared',
    L = 18 * Math.sqrt(z) * 1.6;
  let d = 'M0 75';
  for (let x = 0; x <= 420; x += 3) d += `L${x} ${75 + 52 * Math.sin((x / L) * 2 * Math.PI)}`;
  $('wv').setAttribute('d', d);
  $('wv').setAttribute(
    'stroke',
    v === 'infrared' ? 'var(--hot)' : v === 'ultraviolet' ? '#7b4fc9' : '#2f8f5b',
  );
  $('zo').textContent = z + ' times';
  $('zt').innerHTML =
    `<b>${um.toFixed(2)} micrometres: ${v}.</b> ` +
    (um >= 0.6 ? 'Webb can see this.' : 'Webb cannot see this. Stretch it more.');
}
$('zz').oninput = wave;
wave();
// heat
const H = [
  [
    'Conduction',
    'Atom to atom, by touch. The gaps between the layers break the chain.',
    () =>
      Array.from(
        { length: 9 },
        (_, i) =>
          `<circle cx="${66 + i * 36}" cy="95" r="15" fill="var(--pink)" stroke="var(--hot)" opacity="${1 - i * 0.09}"/>`,
      ).join(''),
  ],
  [
    'Convection',
    'Carried by moving gas or liquid. In a vacuum there is nothing to move, so this one is zero.',
    () =>
      '<path d="M60 60C160 10 260 110 360 60M60 130C160 180 260 80 360 130" fill="none" stroke="var(--mute)" stroke-width="5" stroke-dasharray="4 12"/>',
  ],
  [
    'Radiation',
    'Infrared light crosses empty space. The aluminium coat reflects most of it.',
    () =>
      [55, 95, 135]
        .map(
          y =>
            `<path d="M56 ${y}q20 -22 40 0t40 0t40 0t40 0t40 0t40 0t40 0" fill="none" stroke="var(--hot)" stroke-width="4"/>`,
        )
        .join(''),
  ],
];
function heat(i) {
  $('hg').innerHTML = H[i][2]();
  $('ht').innerHTML = '<b>' + H[i][0] + '.</b> ' + H[i][1];
  soften($('hg'), $('ht'));
  [...$('hb').children].forEach((b, j) => {
    b.classList.toggle('on', i === j);
    b.setAttribute('aria-pressed', i === j);
  });
}
H.forEach((h, i) => {
  const b = document.createElement('button');
  b.className = 'round';
  b.textContent = h[0];
  b.onclick = () => heat(i);
  $('hb').append(b);
});
heat(0);
// impacts
function hit(s) {
  $('seam').style.opacity = s ? 1 : 0;
  const r = $('rip');
  r.setAttribute(
    'd',
    s ? 'M228 90l22 16 18-8 22 20 18 6' : 'M14 60l60 26 44-14 52 34 62-14 50 30 58-12 66 40',
  );
  r.classList.remove('run');
  r.getBoundingClientRect();
  r.classList.add('run');
  $('hitT').innerHTML = s
    ? '<b>The tear stops at the seam.</b> One patch is damaged and the rest of the layer still works.'
    : '<b>The tear keeps running.</b> The film is under tension, so a small hole could split the whole layer.';
}
$('hitA').onclick = () => hit(true);
$('hitB').onclick = () => hit(false);
// mirror comparison, to scale: 34 px per metre, segments 1.32 m flat to flat
{
  let o = '';
  const k = (17 * 1.32) / Math.sqrt(3);
  for (let q = -2; q <= 2; q++)
    for (let r = -2; r <= 2; r++) {
      const d = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
      if (d < 1 || d > 2) continue;
      const S = k * 2,
        a = 130 + S * 1.5 * q,
        b = 120 + S * Math.sqrt(3) * (r + q / 2);
      o += `<polygon points="${[0, 1, 2, 3, 4, 5].map(i => `${a + S * 0.965 * Math.cos((i * Math.PI) / 3)},${b + S * 0.965 * Math.sin((i * Math.PI) / 3)}`).join(' ')}"/>`;
    }
  $('cmp').innerHTML = o;
}
// steady star
let steer = true;
function star() {
  $('star').classList.toggle('jit', !steer);
  $('trail').innerHTML = steer
    ? ''
    : Array.from(
        { length: 26 },
        (_, i) =>
          `<circle cx="${210 + Math.sin(i * 7) * 34}" cy="${115 + Math.cos(i * 5) * 30}" r="7" opacity=".28"/>`,
      ).join('');
  $('stb').textContent = steer ? 'Turn steering off' : 'Turn steering on';
  $('stt').innerHTML = steer
    ? '<b>Steering on.</b> The star stays on one spot and the picture is sharp.'
    : '<b>Steering off.</b> The star wanders during the exposure and smears into a blur.';
}
$('stb').onclick = () => {
  steer = !steer;
  star();
};
star();
