/* Regnehelten: tavlen viser en opgave, og barnet lægger det rigtige antal æbler i kurven og trykker på fluebenet. */
(function () {
  'use strict';
  var Sk = window.Skolen, lyd = window.StjaerLyd;
  var svg = document.getElementById('scene'), play = document.getElementById('play'), check = document.getElementById('check');
  var game = Sk.logic.create(), order = [], timer = null;
  var SCALE = [262, 294, 330, 349, 392, 440, 494, 523, 587, 659, 698, 784, 880, 988, 1047, 1175]; // ét trin op pr. æble
  window.StjaerUI.start(document.getElementById('top'));
  Sk.game = game; // til tests
  Sk.scene(svg, game.GOAL);
  var apples = [].slice.call(svg.querySelectorAll('.apple')), basket = svg.querySelector('#basket'),
      board = svg.querySelector('#board'), slots = svg.querySelector('#slots'), count = svg.querySelector('#count');

  function phase(p) {
    document.body.setAttribute('data-phase', p);
    play.hidden = !(p === 'idle' || p === 'win');
    check.hidden = p !== 'task';
  }
  function put(el, x, y, s) { el.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; }
  function draw() {
    var s = game.state;
    apples.forEach(function (a, k) {
      var n = order.indexOf(k), inside = n >= 0;
      a.classList.toggle('in', inside);
      // i kurven er æblet ikke længere en knap: det er kurven, man trykker på for at tage det op igen
      if (inside) { a.removeAttribute('role'); a.setAttribute('tabindex', '-1'); } else { a.setAttribute('role', 'button'); a.setAttribute('tabindex', '0'); }
      if (inside) { var p = Sk.slot(n); put(a, p.x, p.y, 0.42); } else put(a, Sk.APPLE[k].x, Sk.APPLE[k].y, 1);
    });
    count.textContent = s.basket;
    board.innerHTML = Sk.board(s.task, s.phase === 'solved' || s.phase === 'win');
    var h = game.hint(), out = '';
    for (var n = 0; n < h; n++) { var q = Sk.slot(n); out += '<circle class="slot" cx="' + q.x + '" cy="' + q.y + '" r="17"/>'; }
    slots.innerHTML = out;
    [].forEach.call(svg.querySelectorAll('.star'), function (st, k) { st.classList.toggle('on', k < s.stars); });
    document.body.setAttribute('data-stars', s.stars);
  }
  function pick(k) {
    if (order.indexOf(k) >= 0 || !game.add()) return;
    order.push(k); lyd.klokke(SCALE[game.state.basket - 1]); draw();
  }
  function back() {
    if (!game.remove()) return;
    order.pop(); lyd.plop(); draw();
  }
  function shake(cls) { basket.classList.remove('yes', 'no'); void basket.getBoundingClientRect(); basket.classList.add(cls); }
  function answer() {
    var r = game.check();
    if (r === 'ignore') return;
    if (r === 'wrong') { lyd.forkert(); shake('no'); draw(); return; }
    lyd.rigtigt(); shake('yes'); phase(r === 'win' ? 'win' : 'solved'); draw();
    if (r === 'win') { [523, 659, 784, 1047].forEach(function (f, k) { lyd.klokke(f, 0.3 + k * 0.18); }); return; }
    timer = setTimeout(function () { game.next(); order = []; phase('task'); draw(); }, /[?&]hurtig=1/.test(location.search) ? 200 : 1500);
  }

  apples.forEach(function (a, k) {
    a.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); pick(k); });
    a.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(k); } });
  });
  basket.addEventListener('pointerdown', function (e) { e.preventDefault(); back(); });
  basket.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); back(); } });
  check.addEventListener('click', answer);
  play.addEventListener('click', function () { clearTimeout(timer); lyd.tryk(); game.start(); order = []; phase('task'); draw(); });

  phase('idle'); draw();
})();
