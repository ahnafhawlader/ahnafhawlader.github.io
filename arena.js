(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js-enhanced');
  var toggle = document.querySelector('.arena-header .mode-toggle');
  var saved;
  try { saved = localStorage.getItem('ahnaf-mode'); } catch (e) { /* storage may be off */ }
  var mode = saved === 'light' || saved === 'dark' ? saved :
    (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  function setMode(value) {
    root.setAttribute('data-theme', value);
    if (toggle) {
      toggle.setAttribute('aria-label', 'Switch to ' + (value === 'dark' ? 'light' : 'dark') + ' mode');
      toggle.setAttribute('aria-pressed', value === 'dark' ? 'true' : 'false');
      toggle.querySelector('.mode-word').textContent = value === 'dark' ? 'Light mode' : 'Dark mode';
    }
    try { localStorage.setItem('ahnaf-mode', value); } catch (e) { /* storage may be off */ }
  }
  setMode(mode);
  if (toggle) toggle.addEventListener('click', function () {
    setMode(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  var revealed = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: .08 });
    revealed.forEach(function (el) { observer.observe(el); });
  } else revealed.forEach(function (el) { el.classList.add('visible'); });

  var portrait = document.querySelector('.hero-portrait');
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (portrait && !reduced && window.matchMedia('(min-width: 761px)').matches) {
    document.querySelector('.arena-hero').addEventListener('pointermove', function (event) {
      var ratio = event.clientY / window.innerHeight - .5;
      portrait.style.setProperty('--portrait-shift', Math.max(-14, Math.min(14, ratio * 20)) + 'px');
    });
  }

  var game = document.getElementById('practiceGame');
  if (!game) return;
  var marker = document.getElementById('timingMarker');
  var button = document.getElementById('shootButton');
  var scoreEl = document.getElementById('shotScore');
  var attemptsEl = document.getElementById('shotAttempts');
  var bestEl = document.getElementById('shotBest');
  var result = document.getElementById('shotResult');
  var score = 0, attempts = 0, streak = 0, best = 0, busy = false, timing = 0;
  try { best = Number(localStorage.getItem('ahnaf-shot-best')) || 0; } catch (e) { /* storage may be off */ }
  bestEl.textContent = best;
  function tick(now) {
    if (!busy && !document.hidden) {
      timing = 50 + 48 * Math.sin(now / 570);
      marker.style.setProperty('--timing', timing.toFixed(2));
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  function shoot() {
    if (busy) return;
    busy = true; button.disabled = true; attempts++;
    var made = timing >= 42 && timing <= 58;
    game.classList.remove('shooting', 'missed');
    void game.offsetWidth;
    game.classList.add(made ? 'shooting' : 'missed');
    if (made) {
      score += 2; streak++;
      if (streak > best) {
        best = streak; bestEl.textContent = best;
        try { localStorage.setItem('ahnaf-shot-best', String(best)); } catch (e) { /* storage may be off */ }
      }
      result.textContent = streak > 1 ? 'SWISH! ' + streak + ' in a row.' : 'SWISH! Nice shot.';
    } else { streak = 0; result.textContent = 'Off the rim. Run it back.'; }
    scoreEl.textContent = score; attemptsEl.textContent = attempts;
    window.setTimeout(function () {
      game.classList.remove('shooting', 'missed'); busy = false; button.disabled = false;
    }, reduced ? 300 : 850);
  }
  button.addEventListener('click', shoot);
  document.addEventListener('keydown', function (event) {
    if (event.code !== 'Space' || !game.getBoundingClientRect) return;
    var active = document.activeElement;
    if (active && /^(A|BUTTON|INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) return;
    var box = game.getBoundingClientRect();
    if (box.top < innerHeight && box.bottom > 0) { event.preventDefault(); shoot(); }
  });
})();
