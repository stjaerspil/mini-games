/* Hulebyggeren: træk brikkerne fra kassen op på den stiplede plads med samme form. Man kan også trykke på en
   brik og så på pladsen. Seks huler; når en hule er færdig, kører et barn forbi på løbecykel. */
(function () {
  'use strict';
  var B = window.Boernehaven, lyd = window.StjaerLyd;
  var svg = document.getElementById('scene'), play = document.getElementById('play');
  var game = B.logic.create(), sel = null, drag = null, timer = null;
  var SCALE = [392, 440, 494, 523, 587, 659, 698, 784]; // ét trin op pr. brik i hulen
  window.StjaerUI.start(document.getElementById('top'));
  B.game = game; // til tests
  B.scene(svg, game.GOAL);
  var den = svg.querySelector('#den'), tray = svg.querySelector('#tray'), ghost = svg.querySelector('#drag'),
      stars = [].slice.call(svg.querySelectorAll('.star'));

  function phase(p) { document.body.setAttribute('data-phase', p); play.hidden = !(p === 'idle' || p === 'win'); }
  function render() {
    den.innerHTML = B.slots(game.state.slots);
    tray.innerHTML = B.tray(game.state.tray);
    sel = null; draw();
  }
  function draw() {
    var s = game.state, cur = drag && drag.moved ? drag.pid : sel, fit = cur !== null && game.hint() ? game.fits(cur) : [];
    s.slots.forEach(function (sl) {
      var el = den.querySelector('[data-slot="' + sl.id + '"]');
      if (!el) return;
      el.classList.toggle('filled', sl.filled);
      el.classList.toggle('glow', fit.indexOf(sl.id) >= 0);
      if (sl.filled) { el.removeAttribute('role'); el.setAttribute('tabindex', '-1'); }
    });
    s.tray.forEach(function (p) {
      var el = tray.querySelector('[data-piece="' + p.id + '"]');
      if (!el) return;
      el.classList.toggle('used', p.used);
      el.classList.toggle('sel', sel === p.id);
      el.setAttribute('aria-pressed', sel === p.id ? 'true' : 'false');
    });
    stars.forEach(function (st, k) { st.classList.toggle('on', k < s.stars); });
    document.body.setAttribute('data-stars', s.stars);
    document.body.setAttribute('data-index', s.index);
  }
  function ride() {
    document.body.classList.remove('ride');
    void svg.getBoundingClientRect(); // så animationen starter forfra
    document.body.classList.add('ride');
    lyd.klokke(1568, 0.5); lyd.klokke(1568, 0.68); // ring ring
  }
  function shake(pid) {
    var el = tray.querySelector('[data-piece="' + pid + '"]');
    if (!el) return;
    el.classList.remove('no'); void el.getBoundingClientRect(); el.classList.add('no');
  }
  /** Læg brik pid på plads sid og reagér på svaret. */
  function place(pid, sid) {
    var r = game.place(pid, sid);
    if (r === 'ignore') return r;
    if (r === 'wrong') { lyd.forkert(); shake(pid); draw(); return r; }
    sel = null;
    var n = game.state.slots.filter(function (x) { return x.filled; }).length;
    lyd.klokke(SCALE[Math.min(SCALE.length - 1, n - 1)]);
    draw();
    if (r === 'done' || r === 'win') {
      lyd.rigtigt(); ride(); phase(r === 'win' ? 'win' : 'done');
      if (r === 'win') [523, 659, 784, 1047].forEach(function (fq, k) { lyd.klokke(fq, 0.9 + k * 0.18); });
      else timer = setTimeout(function () { timer = null; document.body.classList.remove('ride'); game.next(); render(); phase('build'); }, 2100);
    }
    return r;
  }
  /** Find pladsen under punktet (x,y) i scenens koordinater. Ligger flere oven på hinanden, vinder den, brikken passer på. */
  function slotAt(pid, x, y) {
    var dx = x - B.DX, dy = y - B.DY, piece = game.state.tray.filter(function (p) { return p.id === pid; })[0], best = null;
    game.state.slots.forEach(function (sl) {
      if (sl.filled) return;
      var a = B.area(sl);
      if (dx < a.x || dx > a.x + a.w || dy < a.y || dy > a.y + a.h) return;
      var d = Math.hypot(dx - sl.x, dy - sl.y) - (piece && piece.type === sl.type ? 1e4 : 0);
      if (!best || d < best.d) best = { id: sl.id, d: d };
    });
    return best && best.id;
  }
  function pt(e) {
    var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }

  svg.addEventListener('pointerdown', function (e) {
    if (game.state.phase !== 'build') return;
    var el = e.target.closest && e.target.closest('.piece'), p = pt(e);
    if (el && !el.classList.contains('used')) {
      e.preventDefault();
      drag = { pid: +el.getAttribute('data-piece'), type: el.getAttribute('data-type'), x0: p.x, y0: p.y, moved: false, el: el };
      try { svg.setPointerCapture(e.pointerId); } catch (_) { /* ikke alle browsere */ }
      return;
    }
    if (sel !== null) { // trykket først på en brik, nu på hulen
      var sid = slotAt(sel, p.x, p.y);
      if (sid !== null) place(sel, sid);
    }
  });
  svg.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var p = pt(e);
    if (!drag.moved && Math.hypot(p.x - drag.x0, p.y - drag.y0) > 14) {
      drag.moved = true; sel = null;
      ghost.innerHTML = B.piece(drag.type);
      drag.el.classList.add('lift');
      draw();
    }
    if (drag.moved) ghost.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ')');
  });
  function end(e, cancel) {
    if (!drag) return;
    var d = drag; drag = null;
    ghost.innerHTML = ''; d.el.classList.remove('lift');
    if (cancel) { draw(); return; }
    if (!d.moved) { sel = sel === d.pid ? null : d.pid; lyd.tryk(); draw(); return; }
    var p = pt(e), sid = slotAt(d.pid, p.x, p.y);
    if (sid === null) { lyd.plop(); draw(); return; } // sluppet ved siden af hulen: brikken hopper tilbage i kassen
    place(d.pid, sid);
  }
  svg.addEventListener('pointerup', function (e) { end(e, false); });
  svg.addEventListener('pointercancel', function (e) { end(e, true); });
  svg.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (game.state.phase !== 'build') return;
    var pe = e.target.closest('.piece'), se = e.target.closest('.slot');
    if (pe) { e.preventDefault(); var id = +pe.getAttribute('data-piece'); sel = sel === id ? null : id; lyd.tryk(); draw(); }
    else if (se && sel !== null) { e.preventDefault(); place(sel, +se.getAttribute('data-slot')); }
  });
  play.addEventListener('click', function () {
    if (timer) { clearTimeout(timer); timer = null; }
    lyd.tryk(); document.body.classList.remove('ride');
    game.start(); render(); phase('build');
  });

  // før start: den første hule ses som stiplede omrids, og kassen er tom
  den.innerHTML = B.slots(B.logic.DENS[0].slots.map(function (x, k) { return { id: k, type: x[0], x: x[1], y: x[2] }; }));
  phase('idle'); draw();
})();
