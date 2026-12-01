/* Pixelmaleren: scenen som SVG i kortets isometriske dag-stil. Ingen afhængigheder.
   Bakkegaarden.scene(svg, goal) tegner Bakkegården (som på bykortet), kontorets store skærm, barnets computer
   og farverne. Bakkegaarden.grid/target tegner felterne til et billede på n x n. */
(function (global) {
  'use strict';
  var W = 800, H = 1400, T = 40, C = 0.866, OX = 400, OY = 150;
  var GX = 140, GY = 780, GS = 520;          // barnets skærm: øverste venstre hjørne og størrelse
  var MX = 400, MY = 570, MS = 250;          // kontorets store skærm: midte og størrelse
  var HEX = { '.': '#ffffff', r: '#e63b2e', y: '#ffd23f', b: '#2f66d0', g: '#3fa34d', n: '#8a5a2b', k: '#2b2f38' };
  var NAME = { r: 'Rød', y: 'Gul', b: 'Blå', g: 'Grøn', n: 'Brun', k: 'Sort' };
  var f = function (n) { return (+n).toFixed(1); };
  var hx = function (h) { return [1, 3, 5].map(function (k) { return parseInt(h.slice(k, k + 2), 16); }); };
  var toh = function (a) { return '#' + a.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join(''); };
  var shade = function (h, a) { return toh(hx(h).map(function (v) { return a < 0 ? v * (1 + a) : v + (255 - v) * a; })); };

  function office() { // samme Bakkegård som på bykortet: længe med tre ovenlysvinduer og en sidelænge med orange tag
    var K = 1.3, Q = function (i, j, z) { return [(i - j) * C * T, (i + j) * 0.5 * T - (z || 0) * T]; };
    var pg = function (a, fill) { return '<polygon points="' + a.map(function (p) { return Q(p[0], p[1], p[2]).map(f).join(','); }).join(' ') + '" fill="' + fill + '"/>'; };
    var flat = function (i0, j0, i1, j1, c) { return pg([[i0, j0, 0], [i1, j0, 0], [i1, j1, 0], [i0, j1, 0]], c); };
    var box = function (i, j, w, d, h, c) { return pg([[i + w, j, 0], [i + w, j + d, 0], [i + w, j + d, h], [i + w, j, h]], shade(c, -0.22)) + pg([[i, j + d, 0], [i + w, j + d, 0], [i + w, j + d, h], [i, j + d, h]], c) + pg([[i, j, h], [i + w, j, h], [i + w, j + d, h], [i, j + d, h]], shade(c, 0.25)); };
    var gable = function (i, j, w, d, h, r, c, wall) { return pg([[i, j, h], [i + w, j, h], [i + w, j + d / 2, h + r], [i, j + d / 2, h + r]], shade(c, 0.2)) + pg([[i + w, j, h], [i + w, j + d, h], [i + w, j + d / 2, h + r]], shade(wall, -0.22)) + pg([[i, j + d, h], [i + w, j + d, h], [i + w, j + d / 2, h + r], [i, j + d / 2, h + r]], c); };
    var gableJ = function (i, j, w, d, h, r, c, wall) { return pg([[i, j, h], [i, j + d, h], [i + w / 2, j + d, h + r], [i + w / 2, j, h + r]], shade(c, 0.2)) + pg([[i + w, j, h], [i + w, j + d, h], [i + w / 2, j + d, h + r], [i + w / 2, j, h + r]], shade(c, -0.12)) + pg([[i, j + d, h], [i + w, j + d, h], [i + w / 2, j + d, h + r]], wall); };
    var wL = function (i, j, d, u, v, ww, wh, c) { return pg([[i + u, j + d, v], [i + u + ww, j + d, v], [i + u + ww, j + d, v + wh], [i + u, j + d, v + wh]], c); };
    var br = '#b5563c', gr = '#9aa4b1', tl = '#e2703a', dk = '#3f4650', w = 3.2, k;
    var s = flat(0.9, 1, 3.2, 2.8, '#9ad66a') + box(0, 0, w, 1, 0.9, br) + gable(0, 0, w, 1, 0.9, 0.7, gr, br);
    for (k = 0; k < 3; k++) s += pg([[1 + k * 0.55, 0.88, 1.05], [1.3 + k * 0.55, 0.88, 1.05], [1.27 + k * 0.55, 0.62, 1.5], [1.03 + k * 0.55, 0.62, 1.5]], '#f4f6f8') + pg([[1.07 + k * 0.55, 0.84, 1.12], [1.23 + k * 0.55, 0.84, 1.12], [1.21 + k * 0.55, 0.66, 1.43], [1.09 + k * 0.55, 0.66, 1.43]], dk);
    for (k = 0; k < 3; k++) s += wL(0, 0, 1, 1.05 + k * 0.42, 0.3, 0.22, 0.3, dk);
    s += box(0, 1, 0.9, 1.8, 0.9, br) + gableJ(0, 1, 0.9, 1.8, 0.9, 0.7, tl, br) + wL(0, 1, 1.8, 0.3, 0.25, 0.3, 0.35, dk);
    var c0 = Q(1.6, 1.4, 0);
    return '<ellipse cx="' + OX + '" cy="' + (OY + 64) + '" rx="270" ry="72" fill="#000" opacity=".08"/>' +
      '<g transform="translate(' + f(OX - c0[0] * K) + ',' + f(OY + 60 - c0[1] * K) + ') scale(' + K + ')">' + s + '</g>';
  }
  function tree(x, y, s) {
    var g = '#3fa34d';
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 26 * s + '" ry="' + 11 * s + '" fill="#000" opacity=".12"/><rect x="' + (x - 5 * s) + '" y="' + (y - 30 * s) + '" width="' + 10 * s + '" height="' + 30 * s + '" fill="#7a4b2a"/><circle cx="' + x + '" cy="' + (y - 52 * s) + '" r="' + 32 * s + '" fill="' + g + '"/><circle cx="' + (x - 10 * s) + '" cy="' + (y - 62 * s) + '" r="' + 14 * s + '" fill="' + shade(g, 0.25) + '"/>';
  }
  var STAR = 'M0 -30 L9 -10 L30 -9 L14 5 L19 27 L0 15 L-19 27 L-14 5 L-30 -9 L-9 -10Z';
  /** Farveknappernes midte: tre i venstre side og tre i højre side af computeren. */
  function swatch(k) { return [k < 3 ? 60 : 740, GY + 80 + (k % 3) * 170]; }

  global.Bakkegaarden = global.Bakkegaarden || {};
  var B = global.Bakkegaarden;
  B.HEX = HEX;
  B.scene = function (svg, goal, colors) {
    var X = 3000, s = '', k, r = 5;
    var R = function () { r = r * 16807 % 2147483647; return r / 2147483647; };
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    s += '<rect x="' + -X + '" y="' + -X + '" width="' + (W + 2 * X) + '" height="' + (X + 220) + '" fill="#7fd3ee"/><rect x="' + -X + '" y="100" width="' + (W + 2 * X) + '" height="120" fill="#a5e2f4"/>';
    for (k = 0; k < 20; k++) {
      var x = -300 + R() * 1400, y = 280 + R() * 400;
      s += '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="9" ry="4" fill="#79c257"/><circle cx="' + f(x + 2) + '" cy="' + f(y - 3) + '" r="3.500" fill="' + ['#fff', '#ff8fab', '#ffd23f'][k % 3] + '"/>';
    }
    s += tree(-110, 420, 1.3) + tree(920, 400, 1.2) + office();
    s += '<g id="stars">';
    for (k = 0; k < goal; k++) s += '<path class="star" transform="translate(' + (400 + (k - (goal - 1) / 2) * 92) + ',382)" d="' + STAR + '"/>';
    s += '</g>';
    // kontorets store skærm på en fod: her står billedet, der skal males af
    s += '<rect x="' + (MX - 14) + '" y="' + (MY + MS / 2 + 10) + '" width="28" height="44" fill="#6b7280"/><rect x="' + (MX - 70) + '" y="' + (MY + MS / 2 + 50) + '" width="140" height="14" rx="7" fill="#4b5563"/>' +
      '<rect id="monitor" x="' + (MX - MS / 2 - 18) + '" y="' + (MY - MS / 2 - 18) + '" width="' + (MS + 36) + '" height="' + (MS + 36) + '" rx="18" fill="#2b2f38"/>' +
      '<g id="target"></g>';
    // barnets computer: skærm med felter og et tastatur under
    s += '<rect id="laptop" x="' + (GX - 22) + '" y="' + (GY - 22) + '" width="' + (GS + 44) + '" height="' + (GS + 44) + '" rx="22" fill="#4b5563"/>' +
      '<path d="M' + (GX - 60) + ' ' + (GY + GS + 22) + ' H' + (GX + GS + 60) + ' L' + (GX + GS + 90) + ' ' + (GY + GS + 70) + ' H' + (GX - 90) + 'Z" fill="#9ca3af"/>' +
      '<rect x="' + (GX + GS / 2 - 60) + '" y="' + (GY + GS + 44) + '" width="120" height="16" rx="6" fill="#6b7280"/>' +
      '<g id="grid"></g>';
    s += '<g id="palette">';
    colors.forEach(function (c, k) {
      var p = swatch(k);
      s += '<g class="swatch" data-color="' + c + '" role="button" tabindex="0" aria-label="' + NAME[c] + '" transform="translate(' + p[0] + ',' + p[1] + ')">' +
        '<circle class="ring" r="58"/><circle r="46" fill="' + HEX[c] + '" stroke="#1d3557" stroke-width="4"/></g>';
    });
    s += '</g>';
    svg.innerHTML = s;
  };
  /** Barnets felter til et billede på n x n. */
  B.grid = function (n) {
    var c = GS / n, s = '', k;
    for (k = 0; k < n * n; k++) {
      var x = GX + (k % n) * c, y = GY + Math.floor(k / n) * c;
      s += '<g class="cell" data-k="' + k + '" role="button" tabindex="0" aria-label="Felt ' + (k + 1) + '">' +
        '<rect class="hit" x="' + f(x) + '" y="' + f(y) + '" width="' + f(c) + '" height="' + f(c) + '"/>' +
        '<rect class="px" x="' + f(x + 3) + '" y="' + f(y + 3) + '" width="' + f(c - 6) + '" height="' + f(c - 6) + '" rx="8" fill="#ffffff"/>' +
        '<rect class="miss" x="' + f(x + 9) + '" y="' + f(y + 9) + '" width="' + f(c - 18) + '" height="' + f(c - 18) + '" rx="6"/></g>';
    }
    return s;
  };
  /** Billedet på den store skærm. */
  B.target = function (n, target) {
    var c = MS / n, x0 = MX - MS / 2, y0 = MY - MS / 2;
    return target.map(function (t, k) {
      return '<rect x="' + f(x0 + (k % n) * c + 1.5) + '" y="' + f(y0 + Math.floor(k / n) * c + 1.5) + '" width="' + f(c - 3) + '" height="' + f(c - 3) + '" rx="4" fill="' + HEX[t] + '"/>';
    }).join('');
  };
})(window);
