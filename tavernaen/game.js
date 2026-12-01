/* Saftbaren: gæsten viser en farve. Barnet hælder to gange fra flaskerne, så farverne blandes, og rækker glasset frem med fluebenet. */
(function () {
  'use strict';
  var Tv = window.Tavernaen, lyd = window.StjaerLyd;
  var svg = document.getElementById('scene'), play = document.getElementById('play'), check = document.getElementById('check');
  var game = Tv.logic.create(), timer = null, tune = 0;
  var NOTE = { roed: 392, gul: 440, blaa: 330, hvid: 523 };
  var TUNE = [262, 294, 330, 262, 262, 294, 330, 262, 330, 349, 392, 330, 349, 392]; // Mester Jakob
  window.StjaerUI.start(document.getElementById('top'));
  Tv.game = game; // til tests
  Tv.scene(svg, game.GOAL);
  var guestEl = svg.querySelector('#guest'), guestIn = guestEl.querySelector('.guest-in'), order = svg.querySelector('#order'),
      glass = svg.querySelector('#glass'), art = svg.querySelector('#glass-art'), fire = svg.querySelector('#fire'), piano = svg.querySelector('#piano'),
      bottles = [].slice.call(svg.querySelectorAll('.bottle')), shownGuest = null;

  function phase(p) {
    document.body.setAttribute('data-phase', p);
    play.hidden = !(p === 'idle' || p === 'win');
    check.hidden = p !== 'task';
  }
  function mood(m) { guestEl.classList.remove('happy', 'no'); void guestEl.getBoundingClientRect(); if (m) guestEl.classList.add(m); }
  function draw() {
    var s = game.state, g = s.guest || 'bjoern', mix = game.mix(), help = game.hint() || [];
    if (shownGuest !== g) { shownGuest = g; guestIn.innerHTML = Tv.guest(g); }
    guestEl.setAttribute('data-guest', g);
    order.innerHTML = s.target && s.phase !== 'win' ? Tv.glass(s.target, 1) : '';
    svg.querySelector('#bubble').classList.toggle('empty', !order.innerHTML);
    order.setAttribute('data-want', s.phase === 'task' || s.phase === 'solved' ? s.target : '');
    art.innerHTML = Tv.glass(mix || 'roed', s.glass.length === 2 ? 1 : s.glass.length ? 0.5 : 0);
    glass.setAttribute('data-mix', mix || '');
    bottles.forEach(function (b) { b.classList.toggle('hint', help.indexOf(b.getAttribute('data-pour')) >= 0); });
    [].forEach.call(svg.querySelectorAll('.star'), function (st, k) { st.classList.toggle('on', k < s.stars); });
    [].forEach.call(fire.querySelectorAll('.log'), function (l, k) { l.classList.toggle('on', k < s.stars); });
    fire.classList.toggle('lit', s.phase === 'win');
    document.body.setAttribute('data-stars', s.stars);
  }
  function pour(c) { if (!game.pour(c)) return; mood(null); lyd.klokke(NOTE[c]); draw(); }
  function empty() { if (!game.empty()) return; mood(null); lyd.plop(); draw(); }
  function serve() {
    var r = game.check();
    if (r === 'ignore') return;
    if (r === 'wrong') { lyd.forkert(); mood('no'); draw(); return; }
    lyd.rigtigt(); mood('happy'); phase(r === 'win' ? 'win' : 'solved'); draw();
    if (r === 'win') { TUNE.slice(0, 8).forEach(function (f, k) { lyd.klokke(f, 0.4 + k * 0.22); }); return; }
    timer = setTimeout(function () { game.next(); mood(null); phase('task'); draw(); }, /[?&]hurtig=1/.test(location.search) ? 200 : 1600);
  }
  function music() {
    lyd.klokke(TUNE[tune++ % TUNE.length]);
    piano.classList.remove('play'); void piano.getBoundingClientRect(); piano.classList.add('play');
  }
  function act(e) {
    var t = e.target.closest ? e.target.closest('[data-pour],#glass,#piano') : null;
    if (!t) return;
    e.preventDefault();
    if (t.id === 'glass') empty(); else if (t.id === 'piano') music(); else pour(t.getAttribute('data-pour'));
  }
  svg.addEventListener('pointerdown', act);
  svg.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') act(e); });
  check.addEventListener('click', serve);
  play.addEventListener('click', function () { clearTimeout(timer); lyd.tryk(); game.start(); mood(null); phase('task'); draw(); });

  phase('idle'); draw();
})();
