/* Indkøbsturen: sedlen viser, hvad der skal købes. Barnet trykker varer ned i vognen og går til kassen med fluebenet. */
(function () {
  'use strict';
  var Br = window.Brugsen, lyd = window.StjaerLyd;
  var svg = document.getElementById('scene'), play = document.getElementById('play'), check = document.getElementById('check');
  var game = Br.logic.create(), bad = [], timer = null, shown = null;
  var SCALE = [262, 294, 330, 349, 392, 440, 494, 523, 587, 659, 698, 784, 880, 988, 1047, 1175]; // ét trin op pr. vare
  var SAMPLE = { set: 'varer', ids: ['maelk', 'banan'], need: { maelk: 2, banan: 3 } };
  window.StjaerUI.start(document.getElementById('top'));
  Br.game = game; // til tests
  Br.scene(svg, game.GOAL);
  var note = svg.querySelector('#note'), art = svg.querySelector('#box-art'), piles = svg.querySelector('#piles'), shelf = svg.querySelector('#shelf');

  function phase(p) {
    document.body.setAttribute('data-phase', p);
    play.hidden = !(p === 'idle' || p === 'win');
    check.hidden = p !== 'task';
  }
  var total = function () { var c = game.state.cart, n = 0; for (var k in c) n += c[k]; return n; };
  function draw() {
    var s = game.state, r = s.round || SAMPLE, live = game.hint(), done = s.phase === 'solved' || s.phase === 'win', out = '';
    // sedlen: en linje pr. vare med billede og antal
    r.ids.forEach(function (id, k) {
      var y = Br.rowY(k, r.ids.length), have = s.cart[id] || 0, ok = have === r.need[id];
      out += '<g class="row' + (bad.indexOf(id) >= 0 ? ' bad' : '') + (!s.round ? ' faint' : '') + '" data-id="' + id + '" data-n="' + r.need[id] + '" transform="translate(' + Br.NOTE.x + ',' + y + ')"><g class="row-in">' +
        Br.icon(id, 70, 0, 0.82) + '<text class="need" x="190" y="24">' + r.need[id] + '</text>' +
        (s.round && (done || (live && ok)) ? '<path class="tick" d="M258 0 l18 20 l36 -42"/>' : '') + '</g></g>';
    });
    note.innerHTML = out;
    // hylden og det, varerne lægges i, skifter kun med sedlen
    if (shown !== r) {
      shown = r; out = '';
      (r.shelf || Br.logic.SETS[r.set]).forEach(function (id, k) {
        var p = Br.shelfPos(k);
        out += '<g class="item" role="button" tabindex="0" aria-label="' + Br.NAMES[id] + '" data-add="' + id + '" data-testid="item-' + id + '" transform="translate(' + p.x + ',' + p.y + ')">' +
          '<rect class="hit" x="-118" y="-98" width="236" height="190" rx="24"/><g class="item-in">' + Br.icon(id, 0, 0, 1.900) + '</g></g>';
      });
      shelf.innerHTML = out;
      art.innerHTML = Br.container(r.set);
      art.setAttribute('data-set', r.set);
    }
    // bunkerne: én pr. slags vare i vognen, med antal. Et tryk lægger én tilbage.
    var focus = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-remove');
    out = '';
    s.order.forEach(function (id, k) {
      var p = Br.pilePos(k), off = live && !(id in r.need);
      out += '<g class="pile' + (bad.indexOf(id) >= 0 || off ? ' bad' : '') + '" role="button" tabindex="0" aria-label="Læg en tilbage: ' + Br.NAMES[id] + '" data-remove="' + id + '" data-n="' + s.cart[id] + '" data-testid="pile-' + id + '" transform="translate(' + p.x + ',' + p.y + ')">' +
        '<rect class="hit" x="-56" y="-78" width="112" height="156" rx="18"/><g class="pile-in">' + Br.icon(id, -6, 22, 1.150) + '</g>' +
        '<circle class="badge" cx="30" cy="-50" r="25"/><text class="count" x="30" y="-36">' + s.cart[id] + '</text></g>';
    });
    piles.innerHTML = out;
    if (focus) { var el = piles.querySelector('[data-remove="' + focus + '"]'); if (el) el.focus(); }
    [].forEach.call(svg.querySelectorAll('.star'), function (st, k) { st.classList.toggle('on', k < s.stars); });
    document.body.setAttribute('data-stars', s.stars);
  }
  function add(id) { if (!game.add(id)) return; bad = []; lyd.klokke(SCALE[Math.min(total(), SCALE.length) - 1]); draw(); }
  function remove(id) { if (!game.remove(id)) return; bad = []; lyd.plop(); draw(); }
  function pay() {
    var r = game.check();
    if (r === 'ignore') return;
    if (r === 'wrong') { bad = game.wrong(); lyd.forkert(); draw(); return; }
    bad = []; lyd.klokke(988); lyd.klokke(1319, 0.12); lyd.rigtigt(); phase(r === 'win' ? 'win' : 'solved'); draw(); // kassens bip
    if (r === 'win') { [523, 659, 784, 1047].forEach(function (f, k) { lyd.klokke(f, 0.4 + k * 0.18); }); return; }
    timer = setTimeout(function () { game.next(); phase('task'); draw(); }, /[?&]hurtig=1/.test(location.search) ? 200 : 1500);
  }
  function act(e) {
    var t = e.target.closest ? e.target.closest('[data-add],[data-remove]') : null;
    if (!t) return;
    e.preventDefault();
    if (t.hasAttribute('data-add')) add(t.getAttribute('data-add')); else remove(t.getAttribute('data-remove'));
  }
  svg.addEventListener('pointerdown', act);
  svg.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') act(e); });
  check.addEventListener('click', pay);
  play.addEventListener('click', function () { clearTimeout(timer); lyd.tryk(); bad = []; game.start(); phase('task'); draw(); });

  phase('idle'); draw();
})();
