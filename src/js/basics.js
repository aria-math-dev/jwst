const $ = id => document.getElementById(id),
  NS = 'http://www.w3.org/2000/svg';
const root = document.documentElement;
const theme = v => {
  root.dataset.theme = v;
  document.querySelectorAll('#theme button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === v));
};
document.querySelectorAll('#theme button').forEach(
  b =>
    (b.onclick = () => {
      theme(b.dataset.m);
      try {
        localStorage.setItem('webb-theme', b.dataset.m);
      } catch {}
    }),
);
theme(root.dataset.theme || 'light');
addEventListener(
  'scroll',
  () => {
    $('prog').style.width = (scrollY / Math.max(1, root.scrollHeight - innerHeight)) * 100 + '%';
  },
  { passive: true },
);
// sunshield
const L = [
  [
    'Layer 1 faces the Sun',
    '0.05 mm Kapton, the thickest. Aluminium coating, plus doped silicon on its Sun side. It takes the full heat load.',
  ],
  ['Layer 2', '0.025 mm Kapton with aluminium and doped silicon. One of the two hottest layers.'],
  ['Layer 3', '0.025 mm Kapton with aluminium. Middle of the stack.'],
  ['Layer 4', '0.025 mm Kapton with aluminium. Much of the heat has already escaped sideways.'],
  [
    'Layer 5 faces the mirror',
    '0.025 mm Kapton with aluminium. The smallest and coldest layer, the only one the mirror sees.',
  ],
];

// question 1: tank
const P = [
  ['Shell', 'Ti-6Al-4V titanium. Holds the pressure and barely reacts with hydrazine.'],
  ['Diaphragm', 'AF-E-332 rubber. Keeps gas out of the fuel and squeezes the liquid toward the outlet.'],
  ['Hydrazine', 'N₂H₄, a clear toxic liquid. Kept warm, clean and away from iron, copper and molybdenum.'],
  ['Push gas', 'Nitrogen or helium. As fuel leaves, the gas expands and keeps pushing.'],
  ['Outlet pipe', '304L stainless steel with a filter and shut-off valves, leading to the hose.'],
  ['Heater blanket', 'Heaters and layered insulation stop the fuel freezing at about 2 °C.'],
];
function part(i) {
  document.querySelectorAll('#tank [data-p]').forEach(e => e.classList.toggle('on', +e.dataset.p === i));
  [...$('tb').children].forEach((b, j) => {
    b.classList.toggle('on', i === j);
    b.setAttribute('aria-pressed', i === j);
  });
  $('ti').innerHTML = '<b>' + P[i][0] + '.</b> ' + P[i][1];
}
P.forEach((x, i) => {
  const b = document.createElement('button');
  b.className = 'round';
  b.textContent = x[0];
  b.onclick = () => part(i);
  $('tb').appendChild(b);
});
part(0);
function lvl() {
  const v = +$('lvl').value,
    y = 150,
    c = y + (50 - v) * 3.6;
  $('lvo').textContent = v + '%';
  $('dia').setAttribute('d', `M104 ${y}Q210 ${c} 316 ${y}`);
  $('liq').setAttribute('d', `M104 ${y}Q210 ${c} 316 ${y}V270H104Z`);
}
$('lvl').oninput = lvl;
lvl();
// push calculator. Webb taken as 6,050 kg
function push() {
  const m = +$('tm').value,
    v = +$('tv').value,
    d = (m * v) / (m + 6050);
  $('tmo').textContent = m.toLocaleString('en') + ' kg';
  $('tvo').textContent = v + ' cm/s';
  $('tr').innerHTML =
    `<b>Webb gets a push of ${d.toFixed(2)} cm/s.</b> An average early orbit burn was 7.8 cm/s, so this is ${Math.round((d / 7.8) * 100)}% of one. ` +
    (d < 2
      ? 'That is below the 2 cm/s accuracy to which Webb’s speed has to be known.'
      : 'That is above the 2 cm/s accuracy to which Webb’s speed has to be known, so slow down.');
}
$('tm').oninput = $('tv').oninput = push;
push();
// life: manuscript Eq. (3). refill: rocket equation, 288.5 s, 0.14 kg/yr of unloading
function life() {
  const r = +$('rk').value,
    f = +$('rf').value / 100,
    T = ((109.8 - 24.29 - 0.7) * (1 - f)) / r;
  $('rko').textContent = r.toFixed(1) + ' m/s';
  $('rfo').textContent = $('rf').value + '%';
  $('rl').textContent = T.toFixed(1) + ' years, until about ' + Math.floor(2022.07 + T);
  $('rn').textContent =
    r === 2.5
      ? '2.5 m/s a year is NASA’s budget figure.'
      : r < 2
        ? 'Close to the 2025 report if its 67% figure is read as a rate, which is our interpretation.'
        : r > 4.2
          ? 'At this rate Webb falls short of 20 years.'
          : 'Counted from the last course correction in January 2022.';
}
$('rk').oninput = $('rf').oninput = life;
life();
function fill() {
  const y = +$('ya').value,
    x = +$('mx').value,
    m = 6050 * (1 - Math.exp((-2.5 * y) / (288.5 * 9.80665))),
    h = m / (1 + x) + 0.14 * y,
    ox = (m * x) / (1 + x);
  $('yao').textContent = y;
  $('mxo').textContent = x.toFixed(2);
  $('yl').textContent = `${Math.round(h)} kg hydrazine + ${Math.round(ox)} kg N₂O₄`;
  $('yn').textContent =
    (h > 168 || ox > 133
      ? 'More than Webb’s tanks held at launch. '
      : 'Fits inside Webb’s launch load of 168 kg and 133 kg. ') +
    'Assumes 2.5 m/s a year and empty tanks to fill.';
}
$('ya').oninput = $('mx').oninput = fill;
fill();
