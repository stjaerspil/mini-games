/* Trampolinspring: scenen som SVG i kortets isometriske dag-stil. Ingen afhængigheder.
   Hallen.scene(svg, goal) tegner Hallen (som på bykortet), trampolinen, målestokken og stjernerne. */
(function (global) {
  'use strict';
  var W = 800, H = 1400, T = 40, C = 0.866, OX = 400, OY = 116;
  var BED = 1200, STEP = 90, HAND = 100; // HAND: hvor højt over fødderne hænderne når op // trampolinens dug og pixels pr. trin
  var f = function (n) { return n.toFixed(1); };
  var hx = function (h) { return [1, 3, 5].map(function (k) { return parseInt(h.slice(k, k + 2), 16); }); };
  var toh = function (a) { return '#' + a.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join(''); };
  var shade = function (h, a) { return toh(hx(h).map(function (v) { return a < 0 ? v * (1 + a) : v + (255 - v) * a; })); };

  function hall() { // samme hal som på bykortet: røde mure, gråt tag og et vinduesbånd
    var K = 1.5, Q = function (i, j, z) { return [(i - j) * C * T, (i + j) * 0.5 * T - (z || 0) * T]; };
    var q = function (a, fill) { return '<polygon points="' + a.map(function (p) { return Q(p[0], p[1], p[2]).map(f).join(','); }).join(' ') + '" fill="' + fill + '"/>'; };
    var bx = function (i, j, w, d, h, c) { return q([[i + w, j, 0], [i + w, j + d, 0], [i + w, j + d, h], [i + w, j, h]], shade(c, -0.22)) + q([[i, j + d, 0], [i + w, j + d, 0], [i + w, j + d, h], [i, j + d, h]], c) + q([[i, j, h], [i + w, j, h], [i + w, j + d, h], [i, j + d, h]], shade(c, 0.25)); };
    var gb = function (i, j, w, d, h, r, c, wall) { return q([[i, j, h], [i + w, j, h], [i + w, j + d / 2, h + r], [i, j + d / 2, h + r]], shade(c, 0.2)) + q([[i + w, j, h], [i + w, j + d, h], [i + w, j + d / 2, h + r]], shade(wall, -0.22)) + q([[i, j + d, h], [i + w, j + d, h], [i + w, j + d / 2, h + r], [i, j + d / 2, h + r]], c); };
    var wL = function (i, j, d, u, v, ww, wh, c) { return q([[i + u, j + d, v], [i + u + ww, j + d, v], [i + u + ww, j + d, v + wh], [i + u, j + d, v + wh]], c); };
    var wR = function (i, j, w, u, v, ww, wh, c) { return q([[i + w, j + u, v], [i + w, j + u + ww, v], [i + w, j + u + ww, v + wh], [i + w, j + u, v + wh]], c); };
    var ln = function (a, b, c, w) { var p = Q(a[0], a[1], a[2]), r = Q(b[0], b[1], b[2]); return '<line x1="' + f(p[0]) + '" y1="' + f(p[1]) + '" x2="' + f(r[0]) + '" y2="' + f(r[1]) + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>'; };
    var w = 3, d = 2.2, h = 1, br = '#c9573d';
    var s = bx(0, 0, w, d, h, br) + gb(0, 0, w, d, h, 1.3, '#5a5f68', '#e6d9c8') + wR(0, 0, w, 0.5, 1.08, 1.2, 0.2, '#3f4650') +
      ln([w, 0, h], [w, d / 2, h + 1.3], '#b5423a', 4) + ln([w, d, h], [w, d / 2, h + 1.3], '#b5423a', 4) +
      wR(0, 0, w, 0.9, 0, 0.4, 0.6, '#7a3b34') + q([[w, 0.8, 0.68], [w, 1.4, 0.68], [w + 0.25, 1.4, 0.6], [w + 0.25, 0.8, 0.6]], '#3f4650') + wL(0, 0, d, 0.3, 0, 0.3, 0.6, '#b5423a');
    var c0 = Q(w / 2, d / 2, 0);
    return '<ellipse cx="' + OX + '" cy="' + (OY + 70) + '" rx="270" ry="72" fill="#000" opacity=".08"/>' +
      '<g transform="translate(' + f(OX - c0[0] * K) + ',' + f(OY + 66 - c0[1] * K) + ') scale(' + K + ')">' + s + '</g>';
  }
  function tree(x, y, s) {
    var g = '#3fa34d';
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 26 * s + '" ry="' + 11 * s + '" fill="#000" opacity=".12"/><rect x="' + (x - 5 * s) + '" y="' + (y - 30 * s) + '" width="' + 10 * s + '" height="' + 30 * s + '" fill="#7a4b2a"/><circle cx="' + x + '" cy="' + (y - 52 * s) + '" r="' + 32 * s + '" fill="' + g + '"/><circle cx="' + (x - 10 * s) + '" cy="' + (y - 62 * s) + '" r="' + 14 * s + '" fill="' + shade(g, 0.25) + '"/>';
  }
  /** Gymnasten med fødderne i (0,0), ca. 150 høj. Armene skifter med klassen up på #gym. */
  function gymnast() {
    return '<g class="gym-in">' +
      '<path class="arms-down" d="M-22 -96 L-40 -56 M22 -96 L40 -56" stroke="#f2c29b" stroke-width="12" stroke-linecap="round"/>' +
      '<path class="arms-up" d="M-22 -100 L-44 -146 M22 -100 L44 -146" stroke="#f2c29b" stroke-width="12" stroke-linecap="round"/>' +
      '<path d="M-12 -40 L-16 0 M12 -40 L16 0" stroke="#f2c29b" stroke-width="13" stroke-linecap="round"/>' +
      '<path d="M-26 -104 Q0 -114 26 -104 L20 -54 Q14 -34 0 -34 Q-14 -34 -20 -54Z" fill="#8e4fc2"/><path d="M-22 -96 L22 -60 M22 -96 L-22 -60" stroke="#ffd23f" stroke-width="5" opacity=".8"/>' +
      '<circle cy="-130" r="24" fill="#f2c29b"/><path d="M-24 -134 Q-22 -158 0 -158 Q22 -158 24 -134 Q12 -146 -24 -134Z" fill="#7a4b2a"/><circle cx="0" cy="-160" r="11" fill="#7a4b2a"/>' +
      '<circle cx="-9" cy="-130" r="3.500" fill="#1d3557"/><circle cx="9" cy="-130" r="3.500" fill="#1d3557"/><path d="M-8 -119 Q0 -112 8 -119" fill="none" stroke="#1d3557" stroke-width="3" stroke-linecap="round"/></g>';
  }
  var STAR = 'M0 -30 L9 -10 L30 -9 L14 5 L19 27 L0 15 L-19 27 L-14 5 L-30 -9 L-9 -10Z';

  global.Hallen = global.Hallen || {};
  global.Hallen.BED = BED; global.Hallen.STEP = STEP;
  global.Hallen.scene = function (svg, goal) {
    var B = 3000, s = '', k, r = 11;
    var R = function () { r = r * 16807 % 2147483647; return r / 2147483647; };
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    s += '<rect x="' + -B + '" y="' + -B + '" width="' + (W + 2 * B) + '" height="' + (B + 240) + '" fill="#7fd3ee"/><rect x="' + -B + '" y="110" width="' + (W + 2 * B) + '" height="130" fill="#a5e2f4"/>';
    for (k = 0; k < 22; k++) {
      var x = -300 + R() * 1400, y = 300 + R() * 1040;
      s += '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="9" ry="4" fill="#79c257"/><circle cx="' + f(x + 2) + '" cy="' + f(y - 3) + '" r="3.500" fill="' + ['#fff', '#ff8fab', '#ffd23f'][k % 3] + '"/>';
    }
    s += tree(-120, 420, 1.3) + tree(930, 400, 1.2) + tree(-200, 820, 1.5) + tree(1010, 860, 1.4) + hall();
    // målestok med et tal for hvert trin
    s += '<rect x="96" y="' + (BED - goal * STEP - HAND - 40) + '" width="20" height="' + (goal * STEP + HAND) + '" rx="10" fill="#fff" stroke="#cbd5e1" stroke-width="4"/>';
    for (k = 1; k <= goal; k++) {
      var yk = BED - k * STEP - HAND;
      s += '<g class="mark" data-k="' + k + '"><path d="M116 ' + yk + ' h28" stroke="#1d3557" stroke-width="6" stroke-linecap="round"/><text class="num" x="64" y="' + (yk + 16) + '">' + k + '</text></g>';
    }
    // ringe i et stativ til højre
    s += '<path d="M640 1240 V560 H780 V1240" fill="none" stroke="#9ca3af" stroke-width="14" stroke-linejoin="round"/><path d="M680 560 V820 M740 560 V820" stroke="#6b7280" stroke-width="4"/>' +
      '<circle cx="680" cy="850" r="28" fill="none" stroke="#a66a2f" stroke-width="10"/><circle cx="740" cy="850" r="28" fill="none" stroke="#a66a2f" stroke-width="10"/>';
    // stjernerne hænger i den højde, man skal op i
    s += '<g id="stars">';
    for (k = 1; k <= goal; k++) s += '<path class="star" data-k="' + k + '" transform="translate(' + (400 + (k % 2 ? -46 : 46)) + ',' + (BED - k * STEP - HAND) + ')" d="' + STAR + '"/>';
    s += '</g>';
    // trampolinen: et tryk på den (eller hvor som helst på scenen) er et hop
    s += '<ellipse cx="400" cy="' + (BED + 84) + '" rx="220" ry="34" fill="#000" opacity=".12"/>' +
      '<path d="M250 ' + BED + ' L232 ' + (BED + 84) + ' M550 ' + BED + ' L568 ' + (BED + 84) + ' M330 ' + (BED + 30) + ' L320 ' + (BED + 92) + ' M470 ' + (BED + 30) + ' L480 ' + (BED + 92) + '" stroke="#374151" stroke-width="12" stroke-linecap="round"/>' +
      '<ellipse class="glow" cx="400" cy="' + BED + '" rx="200" ry="56"/>' +
      '<ellipse cx="400" cy="' + BED + '" rx="170" ry="40" fill="#2f66d0"/><g id="bed-g" transform="translate(400,' + BED + ')"><ellipse id="bed" rx="146" ry="30" fill="#1f2937"/></g>' +
      '<ellipse cx="400" cy="' + BED + '" rx="170" ry="40" fill="none" stroke="#ffd23f" stroke-width="10" stroke-dasharray="26 14"/>';
    s += '<g id="gym" transform="translate(400,' + BED + ')">' + gymnast() + '</g>';
    s += '<g id="tramp" data-testid="tramp" role="button" tabindex="0" aria-label="Hop"><rect class="hit" x="220" y="' + (BED - 110) + '" width="360" height="210" rx="40"/></g>';
    svg.innerHTML = s;
  };
})(window);
