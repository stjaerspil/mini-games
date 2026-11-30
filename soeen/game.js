/* Fiskeren: krogen følger fingeren, fangsten hales op, og barnet vælger spand. */
(function () {
  'use strict';
  var So = window.Soeen, lyd = window.StjaerLyd, NS = 'http://www.w3.org/2000/svg';
  var svg = document.getElementById('scene'), play = document.getElementById('play'), turn = document.getElementById('turn');
  var game = So.logic.create(), S = So.SURFACE, nodes = {}, flying = [], last = 0, els = {};
  window.StjaerUI.start(document.getElementById('top'));
  So.game = game; // til tests

  function layout() {
    // Spillets enheder: 800 brede i højformat, 860 høje i bredformat, så tingene altid har nogenlunde samme størrelse.
    var r = svg.getBoundingClientRect(), a = r.width / Math.max(1, r.height);
    var w = a < 800 / 860 ? 800 : Math.round(860 * a), h = a < 800 / 860 ? Math.round(800 / a) : 860;
    game.resize(w, h);
    So.scene(svg, w, h, game.GOAL, game.TRASH);
    ['items', 'line', 'hook', 'boat'].forEach(function (id) { els[id] = svg.querySelector('#' + id); });
    nodes = {};
    [].forEach.call(svg.querySelectorAll('.bin'), function (b) {
      var kind = b.getAttribute('data-bin');
      b.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); sort(kind); });
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sort(kind); } });
    });
    counters(); draw();
  }
  function phase(p) {
    document.body.setAttribute('data-phase', p);
    turn.textContent = p === 'win' ? '🎉' : '';
    play.hidden = !(p === 'idle' || p === 'win');
  }
  function counters() {
    var s = game.state;
    [].forEach.call(svg.querySelectorAll('.pip'), function (p, k) { p.classList.toggle('on', k < s.fish); });
    [].forEach.call(svg.querySelectorAll('.lily'), function (l, k) { l.classList.toggle('on', k < s.trash); });
    document.body.setAttribute('data-fish', s.fish); document.body.setAttribute('data-trash', s.trash);
  }
  function node(it) {
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'item'); g.setAttribute('data-id', it.id); g.setAttribute('data-kind', it.kind);
    g.innerHTML = So.art(it);
    els.items.appendChild(g);
    return g;
  }
  function place(g, x, y, dir, extra) { g.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') scale(' + dir + ',1)' + (extra || '')); }
  function draw() {
    var s = game.state, seen = {};
    s.items.forEach(function (it) {
      seen[it.id] = 1;
      var g = nodes[it.id] || (nodes[it.id] = node(it));
      place(g, it.x, it.y, it.kind === 'fish' ? it.dir : 1, it === s.caught ? ' rotate(' + (it.kind === 'fish' ? -70 * it.dir : 0) + ')' : '');
    });
    Object.keys(nodes).forEach(function (id) { if (!seen[id]) { if (!nodes[id].flying) nodes[id].remove(); delete nodes[id]; } });
    var bx = Math.max(290, Math.min(s.w - 290, s.hook.x));
    els.boat.setAttribute('transform', 'translate(' + bx.toFixed(1) + ',' + (S + 8) + ')');
    els.hook.setAttribute('transform', 'translate(' + s.hook.x.toFixed(1) + ',' + s.hook.y.toFixed(1) + ')');
    els.line.setAttribute('x1', bx.toFixed(1)); els.line.setAttribute('y1', S - 96);
    els.line.setAttribute('x2', s.hook.x.toFixed(1)); els.line.setAttribute('y2', (s.hook.y - 16).toFixed(1));
  }
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    if (game.state.phase !== 'idle') {
      var ev = game.step(dt);
      if (ev === 'hooked') lyd.tryk();
      if (ev === 'surfaced') { lyd.plop(); phase('sort'); }
    }
    for (var k = flying.length - 1; k >= 0; k--) { // fangsten flyver over i spanden
      var f = flying[k]; f.t += dt / 0.35;
      var u = Math.min(1, f.t), x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * u - Math.sin(u * Math.PI) * 90;
      f.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ') scale(' + (1 - u * 0.6).toFixed(2) + ')');
      if (u >= 1) { f.g.remove(); flying.splice(k, 1); }
    }
    draw();
    requestAnimationFrame(frame);
  }
  function sort(kind) {
    var s = game.state, it = s.caught, bin = svg.querySelector('.bin[data-bin="' + kind + '"]');
    var r = game.sort(kind);
    if (r === 'ignore') return;
    bin.classList.remove('yes', 'no'); void bin.getBoundingClientRect();
    bin.classList.add(r === 'wrong' ? 'no' : 'yes');
    if (r === 'wrong') { lyd.forkert(); phase('fish'); return; }
    var g = nodes[it.id];
    if (g) { g.flying = true; flying.push({ g: g, t: 0, x0: it.x, y0: it.y, x1: kind === 'fish' ? 92 : s.w - 92, y1: S - 120 }); }
    lyd.rigtigt(); counters();
    if (r === 'win') { phase('win'); [523, 659, 784, 1047].forEach(function (f, k) { lyd.klokke(f, 0.3 + k * 0.18); }); } else phase('fish');
  }
  function aim(e) {
    var m = svg.getScreenCTM();
    if (!m) return;
    var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    game.aim(p.x, p.y);
  }
  svg.addEventListener('pointerdown', function (e) { e.preventDefault(); aim(e); });
  svg.addEventListener('pointermove', aim);
  document.addEventListener('keydown', function (e) {
    var d = { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] }[e.key];
    if (!d || game.state.phase !== 'fish') return;
    e.preventDefault(); game.aim(game.state.target.x + d[0], game.state.target.y + d[1]);
  });
  play.addEventListener('click', function () { lyd.tryk(); game.start(); nodes = {}; els.items.textContent = ''; counters(); phase('fish'); });
  var again; window.addEventListener('resize', function () { clearTimeout(again); again = setTimeout(layout, 120); });

  phase('idle'); layout();
  game.start(); game.state.phase = 'idle'; // fisk i vandet allerede på startskærmen
  requestAnimationFrame(frame);
})();
