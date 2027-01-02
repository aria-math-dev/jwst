// research papers
const GL = GLOSSARY;
{
  let c = '',
    g = false;
  const show = () => {
    const q = $('pin').value.trim().toLowerCase();
    let n = 0;
    document.querySelectorAll('.pg').forEach(s => {
      let k = 0;
      s.querySelectorAll('.pc').forEach(a => {
        const ok =
          (!c || a.dataset.c === c) &&
          (!g || a.dataset.k === 'g') &&
          (!q || (a.textContent + ' ' + s.firstElementChild.textContent).toLowerCase().includes(q));
        a.hidden = !ok;
        a.style.display = ok ? '' : 'none';
        if (ok) k++;
      });
      s.style.display = k ? '' : 'none';
      n += k;
    });
    $('pnone').style.display = n ? 'none' : 'block';
    document.querySelector('.iso').style.display = c || g || q ? 'none' : '';
  };
  $('ps').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    c = b.dataset.c;
    [...$('ps').children].forEach(x => x.classList.toggle('on', x === b));
    show();
  };
  $('pin').oninput = show;
  $('pgo').onclick = () => {
    g = !g;
    $('pgo').classList.toggle('on', g);
    $('pgo').setAttribute('aria-pressed', g);
    show();
  };
  addEventListener('keydown', e => {
    if (
      e.key === '/' &&
      $('papers').classList.contains('show') &&
      !/INPUT|TEXTAREA/.test(document.activeElement.tagName)
    ) {
      e.preventDefault();
      $('pin').focus();
    }
  });
}
document.querySelectorAll('.guide').forEach(s => {
  const t = s.querySelector('.tc'),
    G = [...s.querySelectorAll('.gs')],
    B = [...s.querySelectorAll('.gn button')];
  s.querySelectorAll('.tm').forEach(
    b =>
      (b.onclick = () => {
        const k = b.dataset.t;
        t.querySelector('b').textContent = k[0].toUpperCase() + k.slice(1);
        t.querySelector('p').textContent = GL[k];
        t.classList.add('hit');
        s.querySelectorAll('.tm').forEach(x => x.classList.toggle('on', x === b));
      }),
  );
  B.forEach((b, i) => (b.onclick = () => G[i].scrollIntoView()));
  const kb = s.querySelector('.kb'),
    kn = s.querySelector('.kn');
  kb.onclick = () => {
    kn.hidden = !kn.hidden;
    kb.setAttribute('aria-expanded', !kn.hidden);
  };
  const cp = s.querySelector('.cp');
  cp.onclick = async () => {
    try {
      await navigator.clipboard.writeText(s.querySelector('.cd').textContent);
      cp.textContent = 'Copied';
    } catch {
      cp.textContent = 'Select the code and copy it';
    }
    setTimeout(() => (cp.textContent = 'Copy the code'), 1800);
  };
  const mk = s.querySelector('.mk'),
    K = 'webb-read-' + mk.dataset.s,
    paint = v => {
      mk.textContent = v ? 'Read' : 'Mark as read';
      mk.setAttribute('aria-pressed', v);
    };
  let v = false;
  try {
    v = localStorage.getItem(K) === '1';
  } catch {}
  paint(v);
  mk.onclick = () => {
    v = !v;
    paint(v);
    try {
      localStorage.setItem(K, v ? '1' : '0');
    } catch {}
  };
  addEventListener(
    'scroll',
    () => {
      if (!s.classList.contains('show')) return;
      let a = 0;
      G.forEach((x, i) => {
        if (x.getBoundingClientRect().top < innerHeight * 0.35) a = i;
      });
      B.forEach((b, i) => b.classList.toggle('on', i === a));
      const c = s.querySelector('.gc').getBoundingClientRect();
      s.querySelector('.gp i').style.width =
        Math.max(0, Math.min(100, ((innerHeight * 0.6 - c.top) / c.height) * 100)) + '%';
    },
    { passive: true },
  );
});
