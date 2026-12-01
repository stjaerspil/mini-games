/* Trampolinspring: gymnasten hopper af sig selv. Tryk, lige når hun lander (trampolinen lyser grønt), så hopper hun højere. */
(function () {
  'use strict';
  var Ha = window.Hallen, lyd = window.StjaerLyd;
  var svg = document.getElementById('scene'), play = document.getElementById('play');
  var game = Ha.logic.create(), last = null;
  var SCALE = [262, 294, 330, 349, 392, 440, 494, 523, 587];
  window.StjaerUI.start(document.getElementById('top'));
  Ha.game = game; // til tests
  Ha.scene(svg, game.GOAL);
  var gym = svg.querySelector('#gym'), gymIn = gym.querySelector('.gym-in'), bed = svg.querySelector('#bed'), tramp = svg.querySelector('#tramp'),
      stars = [].slice.call(svg.querySelectorAll('.star')), marks = [].slice.call(svg.querySelectorAll('.mark'));

  function phase(p) { document.body.setAttribute('data-phase', p); play.hidden = p === 'play'; }
  function draw() {
    var s = game.state, y = game.y(), u = game.u();
    gym.setAttribute('transform', 'translate(400,' + (Ha.BED - y * Ha.STEP).toFixed(1) + ')');
    gym.classList.toggle('up', y > 0.15);
    // salto, når man har vundet: én hel omgang pr. hop, omkring hoften
    gymIn.setAttribute('transform', s.phase === 'win' && s.A > 0 ? 'rotate(' + (360 * u).toFixed(1) + ' 0 -75)' : '');
    var near = Math.max(0, 1 - Math.min(s.t - s.S, s.S + s.D - s.t) / 0.12); // dugen giver efter omkring landingen
    bed.setAttribute('transform', 'translate(0,' + (near * 18).toFixed(1) + ') scale(1,' + (1 + near * 0.35).toFixed(2) + ')');
    document.body.classList.toggle('now', game.now());
    stars.forEach(function (st, k) { st.classList.toggle('on', k < s.best); });
    marks.forEach(function (m, k) { m.classList.toggle('here', s.phase !== 'idle' && k + 1 === s.h); });
    document.body.setAttribute('data-stars', s.best);
    document.body.setAttribute('data-h', s.h);
  }
  function frame(ts) {
    var dt = last === null ? 0 : Math.min(0.05, (ts - last) / 1000);
    last = ts;
    game.step(dt).forEach(function (e) {
      if (e.type === 'land' && e.result === 'good') lyd.klokke(SCALE[e.h]);
      if (e.type === 'land' && e.result === 'none') lyd.plop();
      if (e.type === 'star') lyd.rigtigt();
      if (e.type === 'win') { [523, 659, 784, 1047].forEach(function (fq, k) { lyd.klokke(fq, 0.3 + k * 0.18); }); phase('win'); }
    });
    draw();
    requestAnimationFrame(frame);
  }
  function hop(e) {
    if (game.state.phase !== 'play') return;
    if (e) e.preventDefault();
    var r = game.tap();
    if (r === 'early') lyd.tryk();
  }
  svg.addEventListener('pointerdown', hop);
  document.addEventListener('keydown', function (e) {
    if ((e.key === ' ' || e.key === 'Enter') && !(e.target.closest && e.target.closest('button,a'))) hop(e);
  });
  play.addEventListener('click', function () { lyd.tryk(); game.start(); phase('play'); draw(); });

  phase('idle'); draw();
  requestAnimationFrame(frame);
})();
