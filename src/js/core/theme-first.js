{
  let v;
  try {
    v = localStorage.getItem('webb-theme');
  } catch {}
  document.documentElement.dataset.theme =
    v || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
}
