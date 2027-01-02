// Topics, panels and pages. Home comes with the page itself. The rest comes in four parts (PART_FILES), each fetched the
// first time one of its pages is opened, or a little earlier when a link to it is touched.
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
// the links at the foot of each page, for the pages that are here and have none yet
const linkNeighbours = () =>
  T.forEach((t, i) => {
    const n = $(t[0])?.querySelector('.pn');
    if (!n || n.firstChild) return;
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

const fetched = {};
const part = name =>
  (fetched[name] ??= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = PART_FILES[name];
    s.onload = ok;
    s.onerror = () => {
      delete fetched[name]; // so that the next try asks again
      s.remove();
      no(Error(name));
    };
    document.head.append(s);
  }));
// each part calls this with its pages and the scripts that bring them to life
const openPart = (html, run) => {
  $('content').insertAdjacentHTML('beforeend', html);
  linkNeighbours();
  run();
  lit();
};

let asked = 0;
async function route(first) {
  const id = location.hash.slice(1),
    mine = ++asked,
    wait = $('wait');
  if (id && !$(id) && PART_OF[id]) {
    document.body.classList.add('sub');
    wait.hidden = false;
    wait.textContent = 'Loading this page';
    scrollTo({ top: 0, behavior: 'instant' });
    try {
      await part(PART_OF[id]);
    } catch {
      if (mine !== asked) return;
      wait.textContent = 'This page could not be loaded. Check your connection. ';
      const again = document.createElement('button');
      again.className = 'round';
      again.textContent = 'Try again';
      again.onclick = () => route();
      return wait.append(again);
    }
    if (mine !== asked) return; // another page was asked for in the meantime
  }
  wait.hidden = true;
  const el = id && $(id),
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

// a link that is touched or pointed at is probably about to be opened
for (const type of ['pointerover', 'touchstart', 'focusin'])
  addEventListener(
    type,
    e => {
      const name = PART_OF[e.target.closest?.('a[href^="#"]')?.getAttribute('href').slice(1)];
      if (name) part(name).catch(() => {});
    },
    { passive: true },
  );
