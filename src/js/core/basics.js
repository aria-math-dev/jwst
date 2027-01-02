// What every page uses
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
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const soften = (...L) => {
  if (!calm)
    for (const e of L)
      e && e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
};
