// Runs before first paint to apply the saved or preferred theme (no inline script, CSP-friendly).
(function () {
  var d = document.documentElement;
  d.classList.add('js');
  try {
    var t = localStorage.getItem('theme');
    if (!t) t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    d.setAttribute('data-theme', t);
  } catch (e) { /* storage blocked: keep default */ }
})();
