// The logo's little mirror: each opened lesson lights one segment
let lit;
{
  let seen = {};
  try {
    seen = JSON.parse(localStorage.getItem('webb-seen')) || {};
  } catch {}
  lit = () => {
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
}
