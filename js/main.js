// Mobile menu, footer year, and a light "live" feel on the demo dashboard.
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
      }
    });
  }

  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  // Sample dashboard: nudge the numbers and bars so it reads as live.
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bars = document.querySelectorAll('.bars span');
  var spindle = document.querySelector('[data-spindle]');
  var parts = document.querySelector('[data-parts]');
  if (reduce || !bars.length) return;
  var count = parts ? parseInt(parts.textContent, 10) : 0;
  setInterval(function () {
    bars.forEach(function (b) {
      b.style.height = (40 + Math.round(Math.random() * 52)) + '%';
    });
    if (spindle) {
      var rpm = 8000 + Math.round(Math.random() * 40) * 10;
      spindle.textContent = rpm.toLocaleString('en-US') + ' rpm';
    }
    if (parts && Math.random() > 0.5) parts.textContent = ++count;
  }, 2200);
})();
