// Home: one particle of light, drawn as you scroll. The step that crosses a line 62% down the window is the current one
{
  const p = $('phl'),
    L = p.getTotalLength(),
    S = [...document.querySelectorAll('.phs li')],
    stop = [0.2, 0.281, 0.513, 0.793, 0.89, 1];
  p.style.strokeDasharray = L;
  const draw = k => (p.style.strokeDashoffset = L * (1 - k));
  draw(0);
  p.getBoundingClientRect();
  if (!calm) p.style.transition = 'stroke-dashoffset 0.9s cubic-bezier(0.45, 0, 0.55, 1)';
  const watch = new IntersectionObserver(
    all =>
      all.forEach(({ target, isIntersecting, boundingClientRect: r }) => {
        const i = S.indexOf(target);
        if (isIntersecting) {
          SFX.ui('ping', i + 3);
          S.forEach(x => x.classList.toggle('on', x === target));
          document
            .querySelectorAll('#phv [data-p]')
            .forEach(x => x.classList.toggle('on', +x.dataset.p === i));
          draw(stop[i]);
        } else if (!i && r.top > innerHeight * 0.62) draw(0);
      }),
    { rootMargin: '-62% 0px -38% 0px' },
  );
  S.forEach(e => watch.observe(e));
}
