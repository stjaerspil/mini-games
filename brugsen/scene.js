/* Indkøbsturen: scenen som SVG i kortets isometriske dag-stil. Ingen afhængigheder.
   Brugsen.scene(svg, goal) tegner butikken; Brugsen.icon(id) er en vare tegnet omkring (0,0) inden for ±42. */
(function (global) {
  'use strict';
  var W = 800, H = 1400, T = 40, C = 0.866, OX = 400, OY = 120;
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
  var wS = function (i, j, d, u, v, w, h, c) { return pg([[i + u, j + d, v], [i + u + w, j + d, v], [i + u + w, j + d, v + h], [i + u, j + d, v + h]], c); };

  function shop() {
    var s = '<ellipse cx="' + OX + '" cy="' + (OY + 96) + '" rx="300" ry="84" fill="#000" opacity=".08"/>', k;
    s += box(-2.4, 0, 5, 2.2, 1.5, '#f2ede2') + box(-2.5, -0.1, 5.2, 2.4, 0.16, '#8a8f96', 1.5);
    s += wS(-2.4, 0, 2.2, 0, 1.05, 5, 0.38, '#d8232a'); // rødt skiltebånd
    for (k = 0; k < 3; k++) s += wS(-2.4, 0, 2.2, 0.3 + k * 1.05, 0.2, 0.8, 0.7, '#bfe9f7');
    s += wS(-2.4, 0, 2.2, 3.6, 0, 0.9, 0.95, '#5d7a8c') + wS(-2.4, 0, 2.2, 4.03, 0, 0.04, 0.95, '#f2ede2');
    // indkøbsvogne ved døren
    var a = P(3.3, 2.6, 0);
    s += '<g transform="translate(' + f(a[0]) + ',' + f(a[1]) + ')"><rect x="-22" y="-30" width="40" height="22" rx="4" fill="none" stroke="#6b7280" stroke-width="4"/><path d="M-22 -30 l-10 -8" stroke="#6b7280" stroke-width="4" stroke-linecap="round"/><circle cx="-14" cy="-2" r="5" fill="#374151"/><circle cx="10" cy="-2" r="5" fill="#374151"/></g>';
    return s;
  }
  function tree(x, y, s) {
    var g = '#3fa34d';
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 26 * s + '" ry="' + 11 * s + '" fill="#000" opacity=".12"/><rect x="' + (x - 5 * s) + '" y="' + (y - 30 * s) + '" width="' + 10 * s + '" height="' + 30 * s + '" fill="#7a4b2a"/><circle cx="' + x + '" cy="' + (y - 52 * s) + '" r="' + 32 * s + '" fill="' + g + '"/><circle cx="' + (x - 10 * s) + '" cy="' + (y - 62 * s) + '" r="' + 14 * s + '" fill="' + shade(g, 0.25) + '"/>';
  }
  function hedgehog() { // pindsvinet bag kassen, med rødt forklæde
    return '<g id="clerk" transform="translate(708,318)"><g class="clerk-in">' +
      '<polygon points="-52,0 -58,-34 -40,-24 -40,-56 -22,-40 -12,-70 0,-46 16,-66 22,-40 40,-48 36,-22 50,-16 38,0" fill="#7d573f"/>' +
      '<ellipse cx="6" cy="-18" rx="40" ry="26" fill="#a9785a"/><path d="M30 -30 q30 6 34 16 q-14 12 -36 8z" fill="#f3e6c4"/><circle cx="64" cy="-13" r="6" fill="#1d3557"/>' +
      '<circle cx="34" cy="-26" r="5" fill="#1d3557"/><path d="M-14 -8 h36 v10 h-36z" fill="#d8232a"/>' +
      '<path d="M-10 2 v6 M14 2 v6" stroke="#7d573f" stroke-width="7" stroke-linecap="round"/></g></g>';
  }

  /* ---------- varer ---------- */
  function bottle(c) {
    return '<rect x="-8" y="-40" width="16" height="30" fill="' + c + '"/><rect x="-10" y="-42" width="20" height="9" rx="3" fill="#374151"/>' +
      '<path d="M-8 -16 Q-20 -8 -20 6 V34 Q-20 40 -14 40 H14 Q20 40 20 34 V6 Q20 -8 8 -16Z" fill="' + c + '"/>' +
      '<rect x="-20" y="6" width="40" height="20" fill="#fff" opacity=".85"/><path d="M-12 -6 V30" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45"/>';
  }
  function can(c) {
    return '<rect x="-22" y="-34" width="44" height="72" rx="9" fill="' + c + '"/><ellipse cy="-33" rx="21" ry="6" fill="#cbd5e1"/><ellipse cx="4" cy="-33" rx="7" ry="2.500" fill="#64748b"/>' +
      '<path d="M-22 -4 Q0 10 22 -4 V14 Q0 28 -22 14Z" fill="#fff" opacity=".9"/><path d="M-13 -22 V30" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".4"/>';
  }
  var ICON = {
    maelk: '<polygon points="-24,-22 0,-40 24,-22" fill="#2f66d0"/><rect x="-3" y="-44" width="6" height="8" fill="#2f66d0"/><rect x="-24" y="-22" width="48" height="62" rx="4" fill="#fff" stroke="#cbd5e1" stroke-width="3"/><rect x="-24" y="-6" width="48" height="24" fill="#2f66d0"/><path d="M0 -2 q-9 11 0 16 q9 -5 0 -16z" fill="#fff"/>',
    broed: '<path d="M-40 14 Q-44 -26 0 -28 Q44 -26 40 14 Q40 26 28 26 H-28 Q-40 26 -40 14Z" fill="#c98a4b"/><path d="M-40 14 Q-40 26 -28 26 H28 Q40 26 40 14 Q20 20 0 20 Q-20 20 -40 14Z" fill="#a66a2f"/><path d="M-20 -16 l8 14 M-2 -20 l8 14 M16 -16 l8 14" stroke="#f3dcae" stroke-width="6" stroke-linecap="round"/>',
    banan: '<path d="M-36 -18 Q-34 30 22 30 Q40 28 40 16 Q8 22 -22 -24Z" fill="#ffd23f"/><path d="M-36 -18 Q-30 12 8 22 Q-16 8 -22 -24Z" fill="#f4b400"/><rect x="-40" y="-30" width="12" height="12" rx="3" fill="#7a4b2a" transform="rotate(-20 -34 -24)"/>',
    ost: '<polygon points="-40,10 30,-30 40,-10 40,28 -40,28" fill="#ffd23f"/><polygon points="-40,10 40,-10 40,28 -40,28" fill="#f4b400"/><circle cx="-12" cy="14" r="7" fill="#c98a00"/><circle cx="18" cy="6" r="5" fill="#c98a00"/><circle cx="24" cy="20" r="4" fill="#c98a00"/>',
    aeg: '<path d="M0 -40 C26 -40 34 6 30 16 C26 34 12 40 0 40 C-12 40 -26 34 -30 16 C-34 6 -26 -40 0 -40Z" fill="#f6e7cf" stroke="#d9c3a0" stroke-width="3"/><path d="M-14 -18 q-8 14 -4 26" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>',
    gulerod: '<path d="M-6 -30 l-10 -12 M0 -30 v-14 M6 -30 l10 -12" stroke="#3fa34d" stroke-width="7" stroke-linecap="round"/><path d="M-20 -26 Q0 -36 20 -26 Q14 20 0 42 Q-14 20 -20 -26Z" fill="#f4812a"/><path d="M-12 -8 h10 M4 6 h8 M-8 18 h8" stroke="#c8611a" stroke-width="4" stroke-linecap="round"/>',
    'flaske-groen': bottle('#2e8b57'), 'flaske-brun': bottle('#8a5a2b'), 'flaske-klar': bottle('#7fc4e8'),
    'daase-roed': can('#d8232a'), 'daase-blaa': can('#2f66d0'), 'daase-gul': can('#f4b400'),
    slikkepind: '<rect x="-4" y="0" width="8" height="42" rx="4" fill="#f3e6c4"/><circle cy="-12" r="28" fill="#ff5fa2"/><path d="M0 -12 m-18 0 a18 18 0 1 1 18 18 a12 12 0 1 1 12 -12 a6 6 0 1 1 -6 -6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
    bamse: '<circle cx="-16" cy="-32" r="9" fill="#3fa34d"/><circle cx="16" cy="-32" r="9" fill="#3fa34d"/><circle cy="-20" r="20" fill="#57b862"/><ellipse cy="14" rx="22" ry="24" fill="#57b862"/><circle cx="-26" cy="4" r="9" fill="#3fa34d"/><circle cx="26" cy="4" r="9" fill="#3fa34d"/><circle cx="-14" cy="36" r="9" fill="#3fa34d"/><circle cx="14" cy="36" r="9" fill="#3fa34d"/><circle cx="-7" cy="-24" r="3" fill="#1d3557"/><circle cx="7" cy="-24" r="3" fill="#1d3557"/><ellipse cy="-14" rx="6" ry="4" fill="#d7f2d0"/>',
    lakrids: '<circle r="36" fill="#1f2937"/><path d="M0 0 m-6 0 a6 6 0 1 1 6 6 a13 13 0 1 1 13 -13 a20 20 0 1 1 -20 20 a27 27 0 1 1 27 -27" fill="none" stroke="#6b7280" stroke-width="4" stroke-linecap="round"/>',
    chokolade: '<rect x="-34" y="-38" width="68" height="76" rx="8" fill="#6b3f22"/><path d="M-34 -12 H34 M-34 13 H34 M0 -38 V38" stroke="#4a2a14" stroke-width="5"/><rect x="-28" y="-32" width="22" height="14" rx="3" fill="#8a5a36"/>',
    hjerte: '<path d="M0 36 C-52 2 -40 -38 -16 -34 C-6 -32 0 -24 0 -16 C0 -24 6 -32 16 -34 C40 -38 52 2 0 36Z" fill="#e63b2e"/><path d="M-24 -16 q-6 10 2 20" stroke="#ff9d93" stroke-width="7" fill="none" stroke-linecap="round"/>',
    karamel: '<polygon points="-22,0 -42,-18 -42,18" fill="#f4b400"/><polygon points="22,0 42,-18 42,18" fill="#f4b400"/><ellipse rx="26" ry="20" fill="#f4812a"/><path d="M-10 -18 q-8 18 0 36 M8 -19 q-8 19 0 38" stroke="#ffd23f" stroke-width="6" fill="none"/>'
  };
  var NAMES = {
    maelk: 'Mælk', broed: 'Brød', banan: 'Banan', ost: 'Ost', aeg: 'Æg', gulerod: 'Gulerod',
    'flaske-groen': 'Grøn flaske', 'flaske-brun': 'Brun flaske', 'flaske-klar': 'Blå flaske', 'daase-roed': 'Rød dåse', 'daase-blaa': 'Blå dåse', 'daase-gul': 'Gul dåse',
    slikkepind: 'Slikkepind', bamse: 'Vingummibamse', lakrids: 'Lakridssnegl', chokolade: 'Chokolade', hjerte: 'Vingummihjerte', karamel: 'Karamel'
  };
  var icon = function (id, x, y, s) { return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' + ICON[id] + '</g>'; };

  /* ---------- seddel, vogn og hylde ---------- */
  var NOTE = { x: 24, y: 352, w: 356, h: 380 }, BOX = { x: 410, y: 352, w: 366, h: 380 }, SHELF = { x: 20, y: 760, w: 760, h: 440 };
  var rowY = function (k, n) { return NOTE.y + NOTE.h / 2 + (k - (n - 1) / 2) * 86; };
  var pilePos = function (k) { return { x: BOX.x + 69 + (k % 3) * 116, y: BOX.y + 112 + Math.floor(k / 3) * 162 }; };
  var shelfPos = function (k) { return { x: SHELF.x + 130 + (k % 3) * 250, y: SHELF.y + 104 + Math.floor(k / 3) * 220 }; };
  /** Det, varerne lægges i: indkøbsvogn, pantautomat eller slikpose. Tegnes bag bunkerne. */
  function container(set) {
    var x = BOX.x, y = BOX.y, w = BOX.w, h = BOX.h, s = '', k;
    if (set === 'pant') {
      s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="22" fill="#94a3b8"/><rect x="' + (x + 12) + '" y="' + (y + 12) + '" width="' + (w - 24) + '" height="' + (h - 24) + '" rx="14" fill="#334155"/>' +
        '<rect x="' + (x + 16) + '" y="' + (y - 26) + '" width="84" height="44" rx="10" fill="#1f2937"/><circle cx="' + (x + 40) + '" cy="' + (y - 4) + '" r="9" fill="#34d399"/><circle cx="' + (x + 76) + '" cy="' + (y - 4) + '" r="9" fill="#64748b"/>';
    } else if (set === 'slik') {
      s += '<path d="M' + x + ' ' + (y + 24) + ' l' + [0, 1, 2, 3, 4, 5].map(function () { return '30.500 -24 l30.500 24'; }).join(' l') + ' V' + (y + h) + ' H' + x + 'Z" fill="#fff"/>';
      for (k = 0; k < 6; k++) s += '<rect x="' + (x + 30 + k * 61) + '" y="' + (y + 26) + '" width="30" height="' + (h - 26) + '" fill="#ffc2dc"/>';
    } else {
      s += '<path d="M' + (x - 2) + ' ' + (y - 16) + ' h30 l14 30" fill="none" stroke="#6b7280" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<rect x="' + (x + 14) + '" y="' + (y + 10) + '" width="' + (w - 20) + '" height="' + (h - 44) + '" rx="18" fill="#eef2f6" stroke="#6b7280" stroke-width="8"/>';
      for (k = 1; k < 5; k++) s += '<path d="M' + (x + 14 + k * (w - 20) / 5) + ' ' + (y + 14) + ' V' + (y + h - 38) + '" stroke="#cbd5e1" stroke-width="5"/>';
      s += '<circle cx="' + (x + 80) + '" cy="' + (y + h - 12) + '" r="18" fill="#374151"/><circle cx="' + (x + w - 70) + '" cy="' + (y + h - 12) + '" r="18" fill="#374151"/>';
    }
    return s;
  }

  global.Brugsen = global.Brugsen || {};
  global.Brugsen.icon = icon; global.Brugsen.NAMES = NAMES; global.Brugsen.container = container;
  global.Brugsen.NOTE = NOTE; global.Brugsen.rowY = rowY; global.Brugsen.pilePos = pilePos; global.Brugsen.shelfPos = shelfPos;
  global.Brugsen.scene = function (svg, goal) {
    var B = 3000, s = '', k, r = 5;
    var R = function () { r = r * 16807 % 2147483647; return r / 2147483647; };
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    s += '<rect x="' + -B + '" y="' + -B + '" width="' + (W + 2 * B) + '" height="' + (B + 240) + '" fill="#7fd3ee"/><rect x="' + -B + '" y="110" width="' + (W + 2 * B) + '" height="130" fill="#a5e2f4"/>';
    for (k = 0; k < 22; k++) {
      var x = -300 + R() * 1400, y = 300 + R() * 1040;
      s += '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="9" ry="4" fill="#79c257"/><circle cx="' + f(x + 2) + '" cy="' + f(y - 3) + '" r="3.500" fill="' + ['#fff', '#ff8fab', '#ffd23f'][k % 3] + '"/>';
    }
    s += tree(-120, 420, 1.3) + tree(930, 400, 1.2) + tree(-200, 800, 1.5) + tree(1010, 840, 1.4) + shop();
    // stjerner og pindsvinet
    s += '<g id="stars">';
    for (k = 0; k < goal; k++) s += '<path class="star" data-testid="star" transform="translate(' + (64 + k * 58) + ',306)" d="M0 -24 L7 -8 L24 -7 L11 4 L15 21 L0 12 L-15 21 L-11 4 L-24 -7 L-7 -8Z"/>';
    s += '</g>' + hedgehog();
    // indkøbssedlen
    s += '<rect x="' + (NOTE.x + 8) + '" y="' + (NOTE.y + 10) + '" width="' + NOTE.w + '" height="' + NOTE.h + '" rx="10" fill="#000" opacity=".12"/>' +
      '<rect x="' + NOTE.x + '" y="' + NOTE.y + '" width="' + NOTE.w + '" height="' + NOTE.h + '" rx="10" fill="#fffdf2"/>' +
      '<rect x="' + (NOTE.x + NOTE.w / 2 - 44) + '" y="' + (NOTE.y - 14) + '" width="88" height="30" rx="6" fill="#ffd23f" opacity=".85"/><g id="note" data-testid="note"></g>';
    s += '<g id="box-art"></g><g id="piles"></g>';
    // hylden
    s += '<rect x="' + (SHELF.x + 10) + '" y="' + (SHELF.y + SHELF.h) + '" width="' + (SHELF.w - 20) + '" height="26" fill="#000" opacity=".10"/>' +
      '<rect x="' + SHELF.x + '" y="' + SHELF.y + '" width="' + SHELF.w + '" height="' + SHELF.h + '" rx="12" fill="#e9d8b4"/>' +
      '<rect x="' + SHELF.x + '" y="' + (SHELF.y + 196) + '" width="' + SHELF.w + '" height="24" fill="#b9823f"/><rect x="' + SHELF.x + '" y="' + (SHELF.y + 416) + '" width="' + SHELF.w + '" height="24" rx="6" fill="#b9823f"/>' +
      '<rect x="' + SHELF.x + '" y="' + SHELF.y + '" width="' + SHELF.w + '" height="' + SHELF.h + '" rx="12" fill="none" stroke="#b9823f" stroke-width="10"/><g id="shelf"></g>';
    svg.innerHTML = s;
  };
})(window);
