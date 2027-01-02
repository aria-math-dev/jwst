// Everything is here: open the page named in the address
linkNeighbours();
lit();
route(true);
// the film's picture waits until the film is near
new IntersectionObserver(
  ([e], me) => {
    if (!e.isIntersecting) return;
    me.disconnect();
    e.target.poster = e.target.dataset.poster;
  },
  { rootMargin: '400px' },
).observe($('film'));
// once home is quiet, fetch the lessons, so that the first one opens at once. Not on a slow or paid-for connection
addEventListener('load', () => {
  const net = navigator.connection || {};
  if (net.saveData || /2g|3g/.test(net.effectiveType)) return;
  const soon = window.requestIdleCallback || (f => setTimeout(f, 1500));
  setTimeout(
    () =>
      soon(() => {
        const l = document.createElement('link');
        l.rel = 'prefetch';
        l.as = 'script';
        l.href = PART_FILES.lessons;
        document.head.append(l);
      }),
    2500,
  );
});
