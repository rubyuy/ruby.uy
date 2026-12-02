// Light/dark theme toggle. The initial theme is applied inline in <head>
// before paint; this only handles the click and persists the choice.
(function () {
  'use strict';

  var toggle = document.querySelector('[data-theme-toggle]');
  if (!toggle) return;

  function current() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function sync() {
    var isDark = current() === 'dark';
    toggle.setAttribute('aria-pressed', String(isDark));
  }

  toggle.addEventListener('click', function () {
    var next = current() === 'dark' ? 'light' : 'dark';
    if (next === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem('theme', next); } catch (e) {}
    sync();
  });

  sync();
})();
