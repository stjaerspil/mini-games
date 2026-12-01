/* Pixelmaleren: vælg en farve og tryk på felterne, til billedet på din computer ligner billedet på den store skærm.
   Et tryk med samme farve gør feltet hvidt igen. Seks billeder; hvert færdigt billede giver en stjerne. */
(function () {
  'use strict';
  var B = window.Bakkegaarden, lyd = window.StjaerLyd;
  var svg = document.getElementById('scene'), play = document.getElementById('play');
  var game = B.logic.create(), timer = null;
  var NOTE = { r: 392, y: 440, b: 494, g: 523, n: 587, k: 659 }; // hver farve sin tone
  window.StjaerUI.start(document.getElementById('top'));
  B.game = game; // til tests
  B.scene(svg, game.GOAL, B.logic.COLORS);
  var grid = svg.querySelector('#grid'), target = svg.querySelector('#target'),
      stars = [].slice.call(svg.querySelectorAll('.star')), swatches = [].slice.call(svg.querySelectorAll('.swatch'));

  function phase(p) { document.body.setAttribute('data-phase', p); play.hidden = !(p === 'idle' || p === 'win'); }
  function render() {
    var s = game.state;
    grid.innerHTML = B.grid(s.n);
    target.innerHTML = B.target(s.n, s.target);
    draw();
  }
  function draw() {
    var s = game.state, off = game.hint() ? game.diff() : [];
    [].forEach.call(grid.querySelectorAll('.cell'), function (el, k) {
      el.querySelector('.px').setAttribute('fill', B.HEX[s.grid[k] || '.']);
      el.classList.toggle('off', off.indexOf(k) >= 0);
    });
    grid.classList.toggle('hint', off.length > 0);
    swatches.forEach(function (el) {
      var on = el.getAttribute('data-color') === s.color;
      el.classList.toggle('on', on);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    stars.forEach(function (st, k) { st.classList.toggle('on', k < s.stars); });
    document.body.setAttribute('data-stars', s.stars);
    document.body.setAttribute('data-index', s.index);
  }
  function tap(k) {
    var r = game.tap(k);
    if (r === 'ignore') return;
    if (r === 'erase') lyd.plop(); else lyd.klokke(NOTE[game.state.color]);
    draw();
    if (r === 'done' || r === 'win') {
      lyd.rigtigt();
      document.body.classList.add('done');
      if (r === 'win') { phase('win'); [523, 659, 784, 1047].forEach(function (fq, n) { lyd.klokke(fq, 0.4 + n * 0.18); }); return; }
      phase('done');
      timer = setTimeout(function () { timer = null; document.body.classList.remove('done'); game.next(); render(); phase('paint'); }, 1500);
    }
  }
  function pick(c) { if (game.pick(c)) { lyd.klokke(NOTE[c]); draw(); } }

  svg.addEventListener('click', function (e) {
    var cell = e.target.closest && e.target.closest('.cell'), sw = e.target.closest && e.target.closest('.swatch');
    if (cell) tap(+cell.getAttribute('data-k'));
    else if (sw) pick(sw.getAttribute('data-color'));
  });
  svg.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var cell = e.target.closest('.cell'), sw = e.target.closest('.swatch');
    if (!cell && !sw) return;
    e.preventDefault();
    if (cell) tap(+cell.getAttribute('data-k')); else pick(sw.getAttribute('data-color'));
  });
  play.addEventListener('click', function () {
    if (timer) { clearTimeout(timer); timer = null; }
    lyd.tryk(); document.body.classList.remove('done');
    game.start(); render(); phase('paint');
  });

  // før start: det første billede står på den store skærm, og computeren er hvid
  game.start(); game.state.phase = 'idle'; render();
  phase('idle');
})();
