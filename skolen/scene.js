/* Regnehelten: scenen som SVG i kortets isometriske dag-stil. Ingen afhængigheder.
   Skolen.scene(svg) tegner skolegården; Skolen.board(task, solved) giver tavlens indhold. */
(function (global) {
  'use strict';
  var W = 800, H = 1400, T = 40, C = 0.866, OX = 400, OY = 132;
  var f = function (n) { return n.toFixed(1); };
  var hx = function (h) { return [1, 3, 5].map(function (k) { return parseInt(h.slice(k, k + 2), 16); }); };
  var toh = function (a) { return '#' + a.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join(''); };
  var shade = function (h, a) { return toh(hx(h).map(function (v) { return a < 0 ? v * (1 + a) : v + (255 - v) * a; })); };
  var P = function (i, j, z) { return [OX + (i - j) * C * T, OY + (i + j) * 0.5 * T - (z || 0) * T]; };
  var pg = function (a, fill) { return '<polygon points="' + a.map(function (p) { return P(p[0], p[1], p[2]).map(f).join(','); }).join(' ') + '" fill="' + fill + '"/>'; };
  function box(i, j, w, d, h, c, z) {
    z = z || 0;
    return pg([[i + w, j, z], [i + w, j + d, z], [i + w, j + d, z + h], [i + w, j, z + h]], shade(c, -0.22)) +
           pg([[i, j + d, z], [i + w, j + d, z], [i + w, j + d, z + h], [i, j + d, z + h]], c) +
           pg([[i, j, z + h], [i + w, j, z + h], [i + w, j + d, z + h], [i, j + d, z + h]], shade(c, 0.25));
  }
  function gable(i, j, w, d, h, r, c, wall) {
    return pg([[i, j, h], [i + w, j, h], [i + w, j + d / 2, h + r], [i, j + d / 2, h + r]], shade(c, 0.2)) +
           pg([[i + w, j, h], [i + w, j + d, h], [i + w, j + d / 2, h + r]], shade(wall, -0.22)) +
           pg([[i, j + d, h], [i + w, j + d, h], [i + w, j + d / 2, h + r], [i, j + d / 2, h + r]], c);
  }
  var wS = function (i, j, d, u, v, w, h, c) { return pg([[i + u, j + d, v], [i + u + w, j + d, v], [i + u + w, j + d, v + h], [i + u, j + d, v + h]], c); };

  function school() {
    var br = '#d2674d', rf = '#8a8f96', win = '#bfe9f7', s = '', k;
    s += '<ellipse cx="' + OX + '" cy="' + (OY + 70) + '" rx="330" ry="96" fill="#000" opacity=".08"/>';
    s += box(-3.6, 0, 3, 1.5, 1, br) + gable(-3.6, 0, 3, 1.5, 1, 0.7, rf, br);
    for (k = 0; k < 4; k++) s += wS(-3.6, 0, 1.5, 0.3 + k * 0.7, 0.35, 0.4, 0.4, win);
    s += box(-0.6, -0.1, 1.3, 1.7, 2, '#a9a39a') + wS(-0.6, -0.1, 1.7, 0.15, 1.6, 1, 0.16, '#2f66d0') + wS(-0.6, -0.1, 1.7, 0.4, 0, 0.5, 0.8, '#5d7a8c') + wS(-0.6, -0.1, 1.7, 0.2, 1, 0.9, 0.35, win);
    s += box(0.7, 0, 3, 1.5, 1, br) + gable(0.7, 0, 3, 1.5, 1, 0.7, rf, br);
    for (k = 0; k < 4; k++) s += wS(0.7, 0, 1.5, 0.3 + k * 0.7, 0.35, 0.4, 0.4, win);
    // flagstang med Dannebrog
    var a = P(4.6, 1.6, 0), b = P(4.6, 1.6, 3.4);
    s += '<line x1="' + f(a[0]) + '" y1="' + f(a[1]) + '" x2="' + f(b[0]) + '" y2="' + f(b[1]) + '" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
      '<g class="flag" transform="translate(' + f(b[0] + 2) + ',' + f(b[1] + 4) + ')"><rect width="60" height="40" fill="#d8232a"/><rect x="17" width="8" height="40" fill="#fff"/><rect y="16" width="60" height="8" fill="#fff"/></g>';
    return s;
  }
  function tree(x, y, s) {
    var g = '#3fa34d';
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 26 * s + '" ry="' + 11 * s + '" fill="#000" opacity=".12"/><rect x="' + (x - 5 * s) + '" y="' + (y - 30 * s) + '" width="' + 10 * s + '" height="' + 30 * s + '" fill="#7a4b2a"/><circle cx="' + x + '" cy="' + (y - 52 * s) + '" r="' + 32 * s + '" fill="' + g + '"/><circle cx="' + (x - 10 * s) + '" cy="' + (y - 62 * s) + '" r="' + 14 * s + '" fill="' + shade(g, 0.25) + '"/>';
  }

  /* ---------- tavlen ---------- */
  var BX = 50, BY = 330, BW = 700, BH = 330;
  function dots(n, crossed, cx, cy, r) { // rækker af fem, som en ti-ramme; de sidste "crossed" er streget ud
    var s = '', gap = r * 2.6, rows = Math.ceil(n / 5);
    for (var k = 0; k < n; k++) {
      var row = Math.floor(k / 5), inRow = Math.min(5, n - row * 5), col = k % 5;
      var x = cx + (col - (inRow - 1) / 2) * gap, y = cy + (row - (rows - 1) / 2) * gap, out = k >= n - crossed;
      s += '<circle class="dot' + (out ? ' x' : '') + '" cx="' + f(x) + '" cy="' + f(y) + '" r="' + r + '"/>';
      if (out) s += '<path class="cross" d="M' + f(x - r) + ' ' + f(y - r) + ' L' + f(x + r) + ' ' + f(y + r) + ' M' + f(x + r) + ' ' + f(y - r) + ' L' + f(x - r) + ' ' + f(y + r) + '"/>';
    }
    return s;
  }
  var num = function (n, x, y, cls) { return '<text class="chalk ' + (cls || '') + '" x="' + x + '" y="' + y + '">' + n + '</text>'; };
  function board(task, solved) {
    if (!task) return num('7 + 3', BX + BW / 2, BY + 140, 'faint') + dots(10, 0, BX + BW / 2, BY + 235, 13);
    var s = '', mid = BY + 112, low = BY + 236, ans = solved ? task.answer : '?', cls = solved ? 'answer' : 'ask';
    var op = task.kind === 'add' ? '+' : '−';
    s += num(task.a, BX + 110, mid) + num(op, BX + 235, mid) + num(task.b, BX + 360, mid) + num('=', BX + 480, mid) + num(ans, BX + 600, mid, cls);
    if (task.kind === 'add') s += dots(task.a, 0, BX + 170, low, 13) + dots(task.b, 0, BX + 470, low, 13);
    else s += dots(task.a, task.b, BX + 235, low, 13);
    return s;
  }

  function owl() {
    return '<g id="owl" transform="translate(' + (BX + BW - 70) + ',' + (BY - 14) + ')"><g class="owl-in">' +
      '<polygon points="-30,-52 34,-52 56,10 -8,-6" fill="#d8232a"/>' +
      '<ellipse cy="-44" rx="40" ry="46" fill="#a9785a"/><ellipse cy="-30" rx="26" ry="30" fill="#f3e6c4"/>' +
      '<polygon points="-36,-76 -22,-104 -10,-80" fill="#7d573f"/><polygon points="36,-76 22,-104 10,-80" fill="#7d573f"/>' +
      '<circle cx="-16" cy="-62" r="15" fill="#fff"/><circle cx="16" cy="-62" r="15" fill="#fff"/><circle cx="-14" cy="-60" r="7" fill="#1d3557"/><circle cx="14" cy="-60" r="7" fill="#1d3557"/>' +
      '<polygon points="-7,-50 7,-50 0,-38" fill="#f4a23a"/>' +
      '<path d="M-14 0 v8 M-6 0 v8 M6 0 v8 M14 0 v8" stroke="#f4a23a" stroke-width="5" stroke-linecap="round"/></g></g>';
  }

  /* ---------- æbletræ og kurv ---------- */
  var APPLE = [];
  (function () { for (var k = 0; k < 16; k++) APPLE.push({ x: 86 + (k % 4) * 108, y: 806 + Math.floor(k / 4) * 106 }); })();
  var BASKET = { x: 652, y: 1080 };
  function slot(n) { return { x: BASKET.x - 66 + (n % 4) * 44, y: BASKET.y + 26 - Math.floor(n / 4) * 40 }; }
  function appleArt() {
    return '<rect class="hit" x="-51" y="-51" width="102" height="102" rx="26" fill="#fff" opacity="0"/>' +
      '<path d="M0 -30 q4 -16 16 -18" stroke="#7a4b2a" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="-12" cy="-40" rx="12" ry="6" fill="#3fa34d" transform="rotate(-25 -12 -40)"/>' +
      '<path d="M0 -26 C-30 -44 -46 -8 -36 14 C-28 36 -10 40 0 32 C10 40 28 36 36 14 C46 -8 30 -44 0 -26Z" fill="#e63b2e"/>' +
      '<path d="M-24 -18 C-32 -8 -32 6 -26 14" stroke="#ff8f84" stroke-width="7" fill="none" stroke-linecap="round"/>';
  }

  global.Skolen = global.Skolen || {};
  global.Skolen.board = board;
  global.Skolen.APPLE = APPLE; global.Skolen.slot = slot; global.Skolen.BASKET = BASKET;
  global.Skolen.scene = function (svg, goal) {
    var B = 3000, s = '', k, r = 9;
    var R = function () { r = r * 16807 % 2147483647; return r / 2147483647; };
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    s += '<rect x="' + -B + '" y="' + -B + '" width="' + (W + 2 * B) + '" height="' + (B + 240) + '" fill="#7fd3ee"/><rect x="' + -B + '" y="110" width="' + (W + 2 * B) + '" height="130" fill="#a5e2f4"/>';
    for (k = 0; k < 22; k++) {
      var x = -300 + R() * 1400, y = 300 + R() * 820;
      s += '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="9" ry="4" fill="#79c257"/><circle cx="' + f(x + 2) + '" cy="' + f(y - 3) + '" r="3.500" fill="' + ['#fff', '#ff8fab', '#ffd23f'][k % 3] + '"/>';
    }
    s += tree(-120, 420, 1.3) + tree(930, 400, 1.2) + tree(-200, 760, 1.5) + tree(1010, 800, 1.4) + school();
    // tavlen på stativ, med stjerner på rammen
    s += '<ellipse cx="' + (BX + BW / 2) + '" cy="' + (BY + BH + 62) + '" rx="' + (BW / 2) + '" ry="20" fill="#000" opacity=".10"/>' +
      '<rect x="' + (BX + 60) + '" y="' + (BY + BH) + '" width="18" height="64" fill="#7d573f"/><rect x="' + (BX + BW - 78) + '" y="' + (BY + BH) + '" width="18" height="64" fill="#7d573f"/>' +
      '<rect x="' + (BX - 16) + '" y="' + (BY - 16) + '" width="' + (BW + 32) + '" height="' + (BH + 32) + '" rx="14" fill="#a9785a"/><rect x="' + (BX - 16) + '" y="' + (BY - 16) + '" width="' + (BW + 32) + '" height="10" rx="5" fill="#c2a184"/>' +
      '<rect x="' + BX + '" y="' + BY + '" width="' + BW + '" height="' + BH + '" rx="6" fill="#2f6b4f"/><rect x="' + BX + '" y="' + BY + '" width="' + BW + '" height="' + BH + '" rx="6" fill="none" stroke="#24523d" stroke-width="6"/>' +
      '<rect x="' + (BX + 40) + '" y="' + (BY + BH + 10) + '" width="' + (BW - 80) + '" height="12" rx="4" fill="#c2a184"/><rect x="' + (BX + 90) + '" y="' + (BY + BH + 2) + '" width="44" height="10" rx="3" fill="#fff"/>';
    s += '<g id="stars">';
    for (k = 0; k < goal; k++) s += '<polygon class="star" data-k="' + k + '" transform="translate(' + (BX + 40 + k * 52) + ',' + (BY - 54) + ')" points="0,-22 6.500,-8 22,-8 10,2 14,18 0,9 -14,18 -10,2 -22,-8 -6.500,-8"/>';
    s += '</g><g id="board" data-testid="board"></g>' + owl();
    // æbletræ: bred krone, så hvert æble kan rammes med en finger
    s += '<ellipse cx="248" cy="1290" rx="210" ry="26" fill="#000" opacity=".12"/><rect x="220" y="1160" width="56" height="130" fill="#7a4b2a"/><rect x="254" y="1160" width="22" height="130" fill="#5a3a24"/>' +
      '<rect x="14" y="734" width="468" height="462" rx="130" fill="#3fa34d"/><ellipse cx="170" cy="770" rx="120" ry="44" fill="#57b862"/><ellipse cx="370" cy="1168" rx="100" ry="30" fill="#2e8b57"/>';
    // kurv
    s += '<g id="basket" data-testid="basket" tabindex="0" role="button" aria-label="Kurv: tag et æble op igen"><g class="basket-in">' +
      '<rect class="hit" x="' + (BASKET.x - 96) + '" y="' + (BASKET.y - 190) + '" width="192" height="300" rx="24" fill="#fff" opacity="0"/>' +
      '<ellipse cx="' + BASKET.x + '" cy="' + (BASKET.y + 104) + '" rx="96" ry="14" fill="#000" opacity=".12"/>' +
      '<path d="M' + (BASKET.x - 70) + ' ' + (BASKET.y + 10) + ' Q' + BASKET.x + ' ' + (BASKET.y - 190) + ' ' + (BASKET.x + 70) + ' ' + (BASKET.y + 10) + '" fill="none" stroke="#a9785a" stroke-width="12"/>' +
      '<g id="slots"></g><g id="inbasket"></g>' +
      '<path d="M' + (BASKET.x - 92) + ' ' + (BASKET.y + 14) + ' H' + (BASKET.x + 92) + ' L' + (BASKET.x + 72) + ' ' + (BASKET.y + 100) + ' H' + (BASKET.x - 72) + 'Z" fill="#d9a35e"/>' +
      '<path d="M' + (BASKET.x - 86) + ' ' + (BASKET.y + 42) + ' H' + (BASKET.x + 86) + ' M' + (BASKET.x - 80) + ' ' + (BASKET.y + 70) + ' H' + (BASKET.x + 80) + '" stroke="#b9823f" stroke-width="7"/>' +
      '<rect x="' + (BASKET.x - 98) + '" y="' + (BASKET.y + 6) + '" width="196" height="16" rx="8" fill="#b9823f"/>' +
      '<circle cx="' + (BASKET.x + 84) + '" cy="' + (BASKET.y - 176) + '" r="36" fill="#fff" stroke="#1d3557" stroke-width="5"/><text id="count" class="count" x="' + (BASKET.x + 84) + '" y="' + (BASKET.y - 160) + '">0</text></g></g>';
    s += '<g id="apples">';
    for (k = 0; k < APPLE.length; k++) s += '<g class="apple" data-k="' + k + '" data-testid="apple-' + k + '" tabindex="0" role="button" aria-label="Æble">' + appleArt() + '</g>';
    s += '</g>';
    svg.innerHTML = s;
  };
})(window);
