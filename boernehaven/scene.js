/* Hulebyggeren: scenen som SVG i kortets isometriske dag-stil. Ingen afhængigheder.
   Boernehaven.scene(svg) tegner Børnehaven (som på bykortet), legepladsen, stjernerne, kassen med brikker og
   barnet på løbecyklen. Boernehaven.slots/tray tegner en hules pladser og brikkerne i kassen. */
(function (global) {
  'use strict';
  var W = 800, H = 1400, T = 40, C = 0.866, OX = 400, OY = 176, DX = 400, DY = 960;
  var f = function (n) { return (+n).toFixed(1); };
  var hx = function (h) { return [1, 3, 5].map(function (k) { return parseInt(h.slice(k, k + 2), 16); }); };
  var toh = function (a) { return '#' + a.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join(''); };
  var shade = function (h, a) { return toh(hx(h).map(function (v) { return a < 0 ? v * (1 + a) : v + (255 - v) * a; })); };

  function kinder() { // samme børnehave som på bykortet: to træhuse med grå tage og fire røde klodser
    var K = 1.5, Q = function (i, j, z) { return [(i - j) * C * T, (i + j) * 0.5 * T - (z || 0) * T]; };
    var q = function (a, fill) { return '<polygon points="' + a.map(function (p) { return Q(p[0], p[1], p[2]).map(f).join(','); }).join(' ') + '" fill="' + fill + '"/>'; };
    var bx = function (i, j, w, d, h, c) { return q([[i + w, j, 0], [i + w, j + d, 0], [i + w, j + d, h], [i + w, j, h]], shade(c, -0.22)) + q([[i, j + d, 0], [i + w, j + d, 0], [i + w, j + d, h], [i, j + d, h]], c) + q([[i, j, h], [i + w, j, h], [i + w, j + d, h], [i, j + d, h]], shade(c, 0.25)); };
    var gb = function (i, j, w, d, h, r, c, wall) { return q([[i, j, h], [i + w, j, h], [i + w, j + d / 2, h + r], [i, j + d / 2, h + r]], shade(c, 0.2)) + q([[i + w, j, h], [i + w, j + d, h], [i + w, j + d / 2, h + r]], shade(wall, -0.22)) + q([[i, j + d, h], [i + w, j + d, h], [i + w, j + d / 2, h + r], [i, j + d / 2, h + r]], c); };
    var wL = function (i, j, d, u, v, ww, wh, c) { return q([[i + u, j + d, v], [i + u + ww, j + d, v], [i + u + ww, j + d, v + wh], [i + u, j + d, v + wh]], c); };
    var wR = function (i, j, w, u, v, ww, wh, c) { return q([[i + w, j + u, v], [i + w, j + u + ww, v], [i + w, j + u + ww, v + wh], [i + w, j + u, v + wh]], c); };
    var wd = '#dcae6e', rf = '#4a4f5a', win = '#bfe9f7', k;
    var s = bx(0, 0, 2.2, 1.3, 1.2, wd) + gb(0, 0, 2.2, 1.3, 1.2, 1, rf, wd) + wL(0, 0, 1.3, 0.3, 0.2, 1.2, 0.6, '#6b5a45') + wR(0, 0, 2.2, 0.45, 0.3, 0.4, 0.5, win);
    s += bx(0.9, 1.3, 1.9, 1.1, 1, wd) + gb(0.9, 1.3, 1.9, 1.1, 1, 0.85, rf, wd) + wL(0.9, 1.3, 1.1, 0.3, 0.25, 0.35, 0.45, win) + wL(0.9, 1.3, 1.1, 0.9, 0, 0.35, 0.75, '#6b5a45') + wR(0.9, 1.3, 1.9, 0.35, 0.3, 0.4, 0.45, win);
    for (k = 0; k < 4; k++) s += bx(0.05 + (k % 2) * 0.35, 1.6 + (k >> 1) * 0.4, 0.25, 0.25, 0.2, '#e63b2e');
    var c0 = Q(1.4, 1.2, 0);
    return '<ellipse cx="' + OX + '" cy="' + (OY + 78) + '" rx="290" ry="78" fill="#000" opacity=".08"/>' +
      '<g transform="translate(' + f(OX - c0[0] * K) + ',' + f(OY + 70 - c0[1] * K) + ') scale(' + K + ')">' + s + '</g>';
  }
  function tree(x, y, s) {
    var g = '#3fa34d';
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 26 * s + '" ry="' + 11 * s + '" fill="#000" opacity=".12"/><rect x="' + (x - 5 * s) + '" y="' + (y - 30 * s) + '" width="' + 10 * s + '" height="' + 30 * s + '" fill="#7a4b2a"/><circle cx="' + x + '" cy="' + (y - 52 * s) + '" r="' + 32 * s + '" fill="' + g + '"/><circle cx="' + (x - 10 * s) + '" cy="' + (y - 62 * s) + '" r="' + 14 * s + '" fill="' + shade(g, 0.25) + '"/>';
  }

  // Brikkerne, tegnet om deres midte i fuld størrelse. Klassen d er pynt, som ikke vises i de stiplede pladser.
  var WOOD = '#a0682f';
  function stick(len, rot) {
    return '<g transform="rotate(' + rot + ')"><rect x="' + -len / 2 + '" y="-11" width="' + len + '" height="22" rx="11" fill="' + WOOD + '"/>' +
      '<path class="d" d="M' + (-len / 2 + 30) + ' -3 H' + (len / 2 - 40) + '" stroke="#7a4b2a" stroke-width="4" stroke-linecap="round"/><circle class="d" cx="' + len / 6 + '" cy="2" r="4" fill="#7a4b2a"/></g>';
  }
  var PIECES = {
    'pind-v': { w: 176, h: 348, name: 'Skrå pind, der hælder mod højre', svg: stick(372, -65.2) },
    'pind-h': { w: 176, h: 348, name: 'Skrå pind, der hælder mod venstre', svg: stick(372, 65.2) },
    'pind-k': { w: 22, h: 200, name: 'Kort pind', svg: stick(200, 90) },
    'pind-l': { w: 340, h: 22, name: 'Lang pind', svg: stick(340, 0) },
    taeppe: { w: 300, h: 300, name: 'Tæppe', svg: '<path d="M-150 150 L0 -150 L150 150Z" fill="#e63b2e"/><path class="d" d="M-112 74 L112 74 L100 50 L-100 50Z M-74 -2 L74 -2 L62 -26 L-62 -26Z" fill="#fff" opacity=".85"/><path class="d" d="M-42 150 L0 52 L42 150Z" fill="#7a2a20"/>' },
    lagen: { w: 390, h: 200, name: 'Lagen', svg: '<path d="M-165 -100 H165 L195 100 Q162 84 130 100 Q97 84 65 100 Q32 84 0 100 Q-33 84 -65 100 Q-98 84 -130 100 Q-163 84 -195 100Z" fill="#8fd0ff"/><path class="d" d="M-48 98 L0 -8 L48 98Z" fill="#3b6e96"/><g class="d" fill="#fff"><circle cx="-120" cy="-50" r="9"/><circle cx="-60" cy="0" r="9"/><circle cx="60" cy="-40" r="9"/><circle cx="120" cy="20" r="9"/><circle cx="0" cy="-60" r="9"/><circle cx="-140" cy="50" r="9"/><circle cx="150" cy="-80" r="9"/></g>' },
    pude: { w: 120, h: 56, name: 'Pude', svg: '<rect x="-60" y="-28" width="120" height="56" rx="26" fill="#ffd23f"/><path class="d" d="M-40 -6 Q0 10 40 -6" fill="none" stroke="#c98a00" stroke-width="5" stroke-linecap="round"/>' },
    kasse: { w: 110, h: 110, name: 'Kasse', svg: '<rect x="-55" y="-55" width="110" height="110" rx="6" fill="#c98a4b"/><path class="d" d="M-55 -18 H55 M-55 18 H55 M-40 -55 V55 M40 -55 V55" stroke="#8a5a2b" stroke-width="5"/>' },
    daek: { w: 110, h: 110, name: 'Dæk', svg: '<circle r="55" fill="#2b2b2b"/><circle class="d" r="45" fill="none" stroke="#444" stroke-width="5" stroke-dasharray="8 7"/><circle class="d" r="24" fill="#79c257"/>' },
    flag: { w: 88, h: 162, name: 'Flag', svg: '<rect x="-44" y="-62" width="8" height="162" rx="3" fill="#6b5a45"/><path d="M-36 -62 L44 -36 L-36 -10Z" fill="#2f66d0"/><circle class="d" cx="-10" cy="-36" r="9" fill="#ffd23f"/>' }
  };
  var STAR = 'M0 -30 L9 -10 L30 -9 L14 5 L19 27 L0 15 L-19 27 L-14 5 L-30 -9 L-9 -10Z';

  /** Pladsens hit-område i hulens koordinater: brikkens kasse, mindst 110 x 110. */
  function area(sl) {
    var p = PIECES[sl.type], w = Math.max(110, p.w + 20), h = Math.max(110, p.h + 20);
    return { x: sl.x - w / 2, y: sl.y - h / 2, w: w, h: h };
  }
  /** Midten af brik nr. k af n i kassen. */
  function trayPos(n, k) {
    var rows = n > 5 ? 2 : 1, per = Math.ceil(n / rows), row = Math.floor(k / per), inRow = row ? n - per : per, col = k - row * per;
    return [400 + (col - (inRow - 1) / 2) * 148, rows === 1 ? 1188 : 1126 + row * 122];
  }
  function trayScale(type) { var p = PIECES[type]; return Math.min(1, 118 / p.w, 92 / p.h); }

  function bike() { // et barn på løbecykel, kørende mod højre, med fødderne på jorden i (0,0)
    return '<g class="bike-in"><ellipse cx="2" cy="2" rx="80" ry="10" fill="#000" opacity=".12"/>' +
      '<circle cx="-44" cy="-28" r="26" fill="none" stroke="#1d3557" stroke-width="8"/><circle cx="48" cy="-28" r="26" fill="none" stroke="#1d3557" stroke-width="8"/>' +
      '<path d="M-44 -28 L-6 -60 L48 -28 M-6 -60 L36 -66 L48 -28 M36 -66 L40 -94 L54 -96" fill="none" stroke="#e63b2e" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M-10 -72 L-26 -40 L-30 -4 M-4 -72 L16 -40 L14 -4" fill="none" stroke="#2f66d0" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M-22 -68 Q-20 -120 6 -124 Q22 -118 18 -70Z" fill="#ffd23f"/><path d="M6 -112 L50 -96" stroke="#f2c29b" stroke-width="11" stroke-linecap="round"/>' +
      '<circle cx="12" cy="-142" r="21" fill="#f2c29b"/><path d="M-10 -144 Q-8 -170 14 -170 Q36 -168 34 -144Z" fill="#8e4fc2"/><circle cx="21" cy="-142" r="3.500" fill="#1d3557"/><path d="M18 -132 Q24 -128 30 -133" fill="none" stroke="#1d3557" stroke-width="3" stroke-linecap="round"/></g>';
  }

  global.Boernehaven = global.Boernehaven || {};
  var B = global.Boernehaven;
  B.DX = DX; B.DY = DY; B.PIECES = PIECES; B.area = area;
  B.scene = function (svg, goal) {
    var X = 3000, s = '', k, r = 7;
    var R = function () { r = r * 16807 % 2147483647; return r / 2147483647; };
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    s += '<rect x="' + -X + '" y="' + -X + '" width="' + (W + 2 * X) + '" height="' + (X + 240) + '" fill="#7fd3ee"/><rect x="' + -X + '" y="110" width="' + (W + 2 * X) + '" height="130" fill="#a5e2f4"/>';
    for (k = 0; k < 24; k++) {
      var x = -300 + R() * 1400, y = 300 + R() * 700;
      s += '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="9" ry="4" fill="#79c257"/><circle cx="' + f(x + 2) + '" cy="' + f(y - 3) + '" r="3.500" fill="' + ['#fff', '#ff8fab', '#ffd23f'][k % 3] + '"/>';
    }
    s += tree(-120, 430, 1.3) + tree(930, 410, 1.2) + tree(-220, 900, 1.5) + tree(1020, 940, 1.4) + kinder();
    s += '<g id="stars">';
    for (k = 0; k < goal; k++) s += '<path class="star" transform="translate(' + (400 + (k - (goal - 1) / 2) * 92) + ',402)" d="' + STAR + '"/>';
    s += '</g>';
    s += '<ellipse cx="' + DX + '" cy="' + (DY + 6) + '" rx="330" ry="34" fill="#c2a46a" opacity=".55"/>'; // jordpletten, hulen står på
    s += '<g id="den" transform="translate(' + DX + ',' + DY + ')"></g>';
    s += '<g id="bike" transform="translate(0,1044)">' + bike() + '</g>';
    s += '<rect x="14" y="1052" width="772" height="260" rx="30" fill="#c98a4b"/><rect x="28" y="1064" width="744" height="236" rx="22" fill="#e3b277"/>';
    s += '<g id="tray"></g><g id="drag" pointer-events="none"></g>';
    svg.innerHTML = s;
  };
  B.slots = function (slots) {
    return slots.map(function (sl) {
      var a = area(sl), p = PIECES[sl.type];
      return '<g class="slot" data-slot="' + sl.id + '" data-type="' + sl.type + '" role="button" tabindex="0" aria-label="Plads til ' + p.name.toLowerCase() + '">' +
        '<rect class="hit" x="' + a.x + '" y="' + a.y + '" width="' + a.w + '" height="' + a.h + '" rx="24"/>' +
        '<g transform="translate(' + sl.x + ',' + sl.y + ')"><g class="ghost">' + p.svg + '</g><g class="real">' + p.svg + '</g></g></g>';
    }).join('');
  };
  B.piece = function (type) { return PIECES[type].svg; };
  B.tray = function (tray) {
    return tray.map(function (pc, k) {
      var c = trayPos(tray.length, k);
      return '<g class="piece" data-piece="' + pc.id + '" data-type="' + pc.type + '" role="button" tabindex="0" aria-label="' + PIECES[pc.type].name + '" transform="translate(' + c[0] + ',' + c[1] + ')">' +
        '<rect class="cell" x="-70" y="-55" width="140" height="110" rx="18"/><g class="shake"><g transform="scale(' + trayScale(pc.type).toFixed(3) + ')">' + PIECES[pc.type].svg + '</g></g></g>';
    }).join('');
  };
})(window);
