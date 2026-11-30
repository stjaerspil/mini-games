/* Klokkeringeren: klokkerne spiller et mønster, og barnet gentager det. Ét lys tændes pr. klaret runde. */
(function () {
  'use strict';
  var K = window.Kirken, lyd = window.StjaerLyd;
  var TONES = [261.63, 329.63, 392.0, 523.25]; // C E G C: den største klokke er dybest
  var svg = document.getElementById('scene'), play = document.getElementById('play'),
      again = document.getElementById('again'), turn = document.getElementById('turn');
  var game = K.logic.create(K.BELLS), timers = [], fast = /[?&]hurtig=1/.test(location.search) ? 0.25 : 1;

  K.scene(svg, game.goal);
  var bells = [].slice.call(svg.querySelectorAll('.bell')), candles = [].slice.call(svg.querySelectorAll('.candle'));
  window.StjaerUI.start(document.getElementById('top'));

  function later(fn, ms) { timers.push(setTimeout(fn, ms * fast)); }
  function stop() { timers.forEach(clearTimeout); timers = []; }
  function phase(p) {
    document.body.setAttribute('data-phase', p);
    turn.textContent = p === 'show' ? '👂' : p === 'input' ? '👆' : p === 'win' ? '🎉' : '';
    play.hidden = !(p === 'idle' || p === 'win');
    again.hidden = p !== 'input';
  }
  function ring(n, cls) {
    var b = bells[n];
    clearTimeout(b.ringTimer);
    b.classList.remove('ring', 'no'); void b.getBoundingClientRect(); // start animationen forfra
    b.classList.add(cls || 'ring');
    if (!cls) lyd.klokke(TONES[n]);
    b.ringTimer = setTimeout(function () { b.classList.remove('ring', 'no'); }, 450);
    // Til tests og senere udvidelser: hvilken klokke ringede, og var det spillet selv, der viste mønsteret?
    document.dispatchEvent(new CustomEvent('kirken:ring', { detail: { n: n, demo: document.body.getAttribute('data-phase') !== 'input', miss: !!cls } }));
  }
  function light() {
    candles.forEach(function (c, k) { c.classList.toggle('lit', k < game.state.lit); });
    document.body.setAttribute('data-lit', game.state.lit);
  }
  function hint() {
    var h = game.hint();
    bells.forEach(function (b, n) { b.classList.toggle('hint', n === h); });
  }
  function show() {
    stop(); phase('show'); bells.forEach(function (b) { b.classList.remove('hint'); });
    var seq = game.state.seq, step = Math.max(480, 760 - seq.length * 40);
    seq.forEach(function (n, k) { later(function () { ring(n); }, 500 + k * step); });
    later(function () { phase('input'); hint(); }, 500 + seq.length * step);
  }
  function win() {
    phase('win');
    [0, 1, 2, 3, 2, 1, 0, 2, 3].forEach(function (n, k) { later(function () { ring(n); }, 300 + k * 260); });
  }
  function press(n) {
    if (document.body.getAttribute('data-phase') !== 'input') return;
    var r = game.press(n);
    if (r === 'miss') { ring(n, 'no'); lyd.forkert(); phase('show'); later(show, 900); return; }
    ring(n);
    if (r === 'ok') { hint(); return; }
    light(); phase('show');
    later(function () { lyd.rigtigt(); }, 350);
    if (r === 'win') later(win, 900); else later(show, 1100);
  }

  bells.forEach(function (b, n) {
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); press(n); });
    b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(n); } });
  });
  play.addEventListener('click', function () { lyd.tryk(); game.start(); light(); show(); });
  again.addEventListener('click', function () { lyd.tryk(); show(); });
  phase('idle'); light();
})();
