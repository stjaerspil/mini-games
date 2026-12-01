/* Saftbaren: scenen som SVG i kortets isometriske dag-stil. Ingen afhængigheder.
   Tavernaen.scene(svg, goal) tegner tavernaen med bar, flasker, klaver og bål.
   Tavernaen.glass(farve, niveau) og Tavernaen.guest(id) giver det, der skifter undervejs. */
(function (global) {
  'use strict';
  var W = 800, H = 1400, T = 40, C = 0.866, OX = 400, OY = 116;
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
  var HEX = { roed: '#e63b2e', gul: '#ffd23f', blaa: '#2f66d0', hvid: '#fbfbf7', orange: '#f4812a', groen: '#3fa34d', lilla: '#8e4fc2', lyseroed: '#ff9ec7', lyseblaa: '#8fd0ff', lysegul: '#fff0a0' };
  var NAMES = { roed: 'Rød saft', gul: 'Gul saft', blaa: 'Blå saft', hvid: 'Mælk' };

  function tavern() { // samme taverna som på bykortet: tre bjælkehuse i træ og en lyskæde
    var K = 1.6, Q = function (i, j, z) { return [(i - j) * C * T, (i + j) * 0.5 * T - (z || 0) * T]; };
    var q = function (a, fill, x) { return '<polygon points="' + a.map(function (p) { return Q(p[0], p[1], p[2]).map(f).join(','); }).join(' ') + '" fill="' + fill + '"' + (x || '') + '/>'; };
    var bx = function (i, j, w, d, h, c) { return q([[i + w, j, 0], [i + w, j + d, 0], [i + w, j + d, h], [i + w, j, h]], shade(c, -0.22)) + q([[i, j + d, 0], [i + w, j + d, 0], [i + w, j + d, h], [i, j + d, h]], c) + q([[i, j, h], [i + w, j, h], [i + w, j + d, h], [i, j + d, h]], shade(c, 0.25)); };
    var gb = function (i, j, w, d, h, r, c, wall) { return q([[i, j, h], [i + w, j, h], [i + w, j + d / 2, h + r], [i, j + d / 2, h + r]], shade(c, 0.2)) + q([[i + w, j, h], [i + w, j + d, h], [i + w, j + d / 2, h + r]], shade(wall, -0.22)) + q([[i, j + d, h], [i + w, j + d, h], [i + w, j + d / 2, h + r], [i, j + d / 2, h + r]], c); };
    var gbJ = function (i, j, w, d, h, r, c, wall) { return q([[i, j, h], [i, j + d, h], [i + w / 2, j + d, h + r], [i + w / 2, j, h + r]], shade(c, 0.2)) + q([[i + w, j, h], [i + w, j + d, h], [i + w / 2, j + d, h + r], [i + w / 2, j, h + r]], shade(c, -0.12)) + q([[i, j + d, h], [i + w, j + d, h], [i + w / 2, j + d, h + r]], wall); };
    var wL = function (i, j, d, u, v, ww, wh, c) { return q([[i + u, j + d, v], [i + u + ww, j + d, v], [i + u + ww, j + d, v + wh], [i + u, j + d, v + wh]], c); };
    var wR = function (i, j, w, u, v, ww, wh, c) { return q([[i + w, j + u, v], [i + w, j + u + ww, v], [i + w, j + u + ww, v + wh], [i + w, j + u, v + wh]], c); };
    var wd = '#a9785a', rf = '#c2a184', dk = '#7d573f', d = 1.6, w = 2.9, k, v;
    var planks = function (a, b, dd, ww, hh) { var o = ''; for (v = 0.2; v < hh; v += 0.2) o += wL(a, b, dd, 0, v, ww, 0.03, dk); return o; };
    var s = bx(0, 0, 1, d, 1, wd) + planks(0, 0, d, 1, 1) + gbJ(0, 0, 1, d, 1, 0.8, rf, wd) +
      bx(1, 0.2, 0.9, 1.3, 0.8, wd) + planks(1, 0.2, 1.3, 0.9, 0.8) + gb(1, 0.2, 0.9, 1.3, 0.8, 0.3, rf, wd) + wL(1, 0.2, 1.3, 0.25, 0, 0.4, 0.6, '#4a3326') +
      bx(1.9, 0, 1, d, 1, wd) + planks(1.9, 0, d, 1, 1) + gbJ(1.9, 0, 1, d, 1, 0.8, rf, wd) + wR(1.9, 0, 1, 0.5, 0.35, 0.5, 0.4, '#4a3326');
    var bc = ['#ff4d4d', '#ffd23f', '#4cd964', '#3da9fc', '#fff'], wire = 'M', bulbs = '';
    for (k = 0; k <= 12; k++) {
      var u = k / 12 * w, z = 0.92 - Math.pow(Math.sin(k / 12 * Math.PI * 3), 2) * 0.14, p = Q(u, d + 0.06, z);
      wire += (k ? 'L' : '') + f(p[0]) + ' ' + f(p[1]);
      bulbs += '<circle class="blink" cx="' + f(p[0]) + '" cy="' + f(p[1] + 3) + '" r="5.500" fill="' + bc[k % 5] + '"/>';
    }
    s += '<path d="' + wire + '" stroke="#333" stroke-width="1.200" fill="none"/>' + bulbs;
    var c0 = Q(w / 2, d / 2, 0);
    return '<ellipse cx="' + OX + '" cy="' + (OY + 64) + '" rx="270" ry="70" fill="#000" opacity=".08"/>' +
      '<g transform="translate(' + f(OX - c0[0] * K) + ',' + f(OY + 58 - c0[1] * K) + ') scale(' + K + ')">' + s + '</g>';
  }
  function tree(x, y, s) {
    var g = '#3fa34d';
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 26 * s + '" ry="' + 11 * s + '" fill="#000" opacity=".12"/><rect x="' + (x - 5 * s) + '" y="' + (y - 30 * s) + '" width="' + 10 * s + '" height="' + 30 * s + '" fill="#7a4b2a"/><circle cx="' + x + '" cy="' + (y - 52 * s) + '" r="' + 32 * s + '" fill="' + g + '"/><circle cx="' + (x - 10 * s) + '" cy="' + (y - 62 * s) + '" r="' + 14 * s + '" fill="' + shade(g, 0.25) + '"/>';
  }

  /* ---------- glas og gæster ---------- */
  /** Et glas omkring (0,0), ca. ±52 bredt og -72..70 højt. level: 0 tomt, 0.5 halvt, 1 fuldt. */
  function glass(color, level) {
    var top = level >= 1 ? -50 : level > 0 ? 10 : 70, w = function (y) { return 50 - (y + 72) / 142 * 12; }, s = '';
    if (level >= 1) s += '<path d="M12 -40 L34 -110 L58 -110" fill="none" stroke="#ff5fa2" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<polygon points="-52,-72 52,-72 40,70 -40,70" fill="#fff" opacity=".45"/>';
    if (level > 0) s += '<polygon class="liquid" points="' + f(-w(top)) + ',' + top + ' ' + f(w(top)) + ',' + top + ' 39,66 -39,66" fill="' + HEX[color] + '"/>';
    s += '<polygon points="-52,-72 52,-72 40,70 -40,70" fill="none" stroke="#1d3557" stroke-width="5" stroke-linejoin="round"/><path d="M-34 -56 L-28 52" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>';
    return s;
  }
  var GUESTS = {
    bjoern: { c: '#a9785a', shirt: '#2f66d0', ears: 'round' }, raev: { c: '#f4812a', shirt: '#3fa34d', ears: 'pointy' },
    kanin: { c: '#efe9df', shirt: '#ff5fa2', ears: 'long' }, fro: { c: '#6cc35a', shirt: '#ffd23f', ears: 'frog' },
    kat: { c: '#9ca3af', shirt: '#d8232a', ears: 'pointy' }, gris: { c: '#ffb3c7', shirt: '#8e4fc2', ears: 'pig' }
  };
  /** En gæst med hovedet i (0,0) og kroppen ned bag disken. Munden skifter med klasserne happy og no på #guest. */
  function guest(id) {
    var g = GUESTS[id], c = g.c, d = shade(c, -0.2), s = '<path d="M-92 170 Q-92 72 0 72 Q92 72 92 170Z" fill="' + g.shirt + '"/>';
    if (g.ears === 'round') s += '<circle cx="-58" cy="-58" r="28" fill="' + d + '"/><circle cx="58" cy="-58" r="28" fill="' + d + '"/>';
    if (g.ears === 'pointy') s += '<polygon points="-74,-30 -62,-112 -18,-70" fill="' + d + '"/><polygon points="74,-30 62,-112 18,-70" fill="' + d + '"/>';
    if (g.ears === 'long') s += '<ellipse cx="-30" cy="-118" rx="18" ry="58" fill="' + c + '"/><ellipse cx="-30" cy="-112" rx="8" ry="42" fill="#ffb3c7"/><ellipse cx="30" cy="-118" rx="18" ry="58" fill="' + c + '"/><ellipse cx="30" cy="-112" rx="8" ry="42" fill="#ffb3c7"/>';
    if (g.ears === 'pig') s += '<polygon points="-66,-40 -60,-96 -24,-70" fill="' + d + '"/><polygon points="66,-40 60,-96 24,-70" fill="' + d + '"/>';
    if (g.ears === 'frog') s += '<circle cx="-40" cy="-64" r="30" fill="' + c + '"/><circle cx="40" cy="-64" r="30" fill="' + c + '"/>';
    s += '<circle r="80" fill="' + c + '"/>';
    var ey = g.ears === 'frog' ? -66 : -16;
    s += '<circle cx="-30" cy="' + ey + '" r="13" fill="#fff"/><circle cx="30" cy="' + ey + '" r="13" fill="#fff"/><circle cx="-28" cy="' + (ey + 2) + '" r="8" fill="#1d3557"/><circle cx="32" cy="' + (ey + 2) + '" r="8" fill="#1d3557"/>';
    if (g.ears === 'pig') s += '<ellipse cy="22" rx="30" ry="20" fill="' + d + '"/><circle cx="-10" cy="22" r="5" fill="#9b4d64"/><circle cx="10" cy="22" r="5" fill="#9b4d64"/>';
    else if (g.ears !== 'frog') s += '<ellipse cy="24" rx="34" ry="24" fill="' + shade(c, 0.45) + '"/><ellipse cy="12" rx="11" ry="8" fill="#1d3557"/>';
    s += '<circle cx="-54" cy="22" r="12" fill="#ff8fab" opacity=".55"/><circle cx="54" cy="22" r="12" fill="#ff8fab" opacity=".55"/>';
    s += '<path class="m-ok" d="M-16 44 Q0 54 16 44" fill="none" stroke="#1d3557" stroke-width="5" stroke-linecap="round"/>' +
      '<path class="m-happy" d="M-24 38 Q0 70 24 38Z" fill="#9b2c2c" stroke="#1d3557" stroke-width="4" stroke-linejoin="round"/>' +
      '<path class="m-no" d="M-16 52 Q0 42 16 52" fill="none" stroke="#1d3557" stroke-width="5" stroke-linecap="round"/>';
    return s;
  }
  function bottle(c) { // flaske omkring (0,0), ca. ±50 bred og -106..96 høj
    var milk = c === 'hvid', s = '<g transform="scale(2.400)">';
    s += '<rect x="-8" y="-40" width="16" height="30" fill="' + HEX[c] + '" stroke="#1d3557" stroke-width="1.500"/><rect x="-10" y="-44" width="20" height="10" rx="3" fill="' + (milk ? '#2f66d0' : '#374151') + '"/>' +
      '<path d="M-8 -16 Q-20 -8 -20 6 V34 Q-20 40 -14 40 H14 Q20 40 20 34 V6 Q20 -8 8 -16Z" fill="' + HEX[c] + '" stroke="#1d3557" stroke-width="1.500"/>' +
      '<rect x="-20" y="6" width="40" height="20" fill="#fffdf2" stroke="#1d3557" stroke-width="1.200"/>' +
      (milk ? '<path d="M-6 16 q6 -9 12 0 q-6 6 -12 0z" fill="#2f66d0"/>' : '<path d="M0 9 q-7 9 0 13 q7 -4 0 -13z" fill="' + HEX[c] + '"/>') +
      '<path d="M-13 -6 V30" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/></g>';
    return s;
  }
  function piano() {
    var s = '<rect class="hit" x="-130" y="-120" width="260" height="210" rx="22"/><g class="piano-in">' +
      '<rect x="-120" y="-110" width="240" height="150" rx="10" fill="#6b3f22"/><rect x="-120" y="-110" width="240" height="16" rx="8" fill="#8a5a36"/>' +
      '<rect x="-70" y="-84" width="140" height="44" rx="6" fill="#4a2a14"/><rect x="-104" y="-26" width="208" height="54" fill="#fffdf2" stroke="#4a2a14" stroke-width="4"/>', k;
    for (k = 1; k < 8; k++) s += '<path d="M' + (-104 + k * 26) + ' -26 v54" stroke="#cbd5e1" stroke-width="3"/>';
    [1, 2, 4, 5, 6].forEach(function (k) { s += '<rect x="' + (-104 + k * 26 - 8) + '" y="-26" width="16" height="32" rx="2" fill="#1f2937"/>'; });
    s += '<rect x="-112" y="40" width="20" height="44" fill="#4a2a14"/><rect x="92" y="40" width="20" height="44" fill="#4a2a14"/></g>' +
      '<g class="notes"><path d="M-40 -130 v-34 l26 -8 v34" fill="none" stroke="#1d3557" stroke-width="6"/><circle cx="-46" cy="-130" r="9" fill="#1d3557"/><circle cx="-20" cy="-138" r="9" fill="#1d3557"/></g>';
    return s;
  }
  function fire(goal) { // bål: et brænde pr. stjerne, og flammer når alle er der
    var s = '<ellipse cy="40" rx="130" ry="30" fill="#000" opacity=".10"/>', k;
    for (k = 0; k < 9; k++) s += '<ellipse cx="' + f(Math.cos(k / 9 * 6.283) * 110) + '" cy="' + f(28 + Math.sin(k / 9 * 6.283) * 26) + '" rx="22" ry="15" fill="#9ca3af"/>';
    for (k = 0; k < goal; k++) {
      var y = 20 - Math.floor(k / 2) * 22, a = k % 2 ? 20 : -20, x = k % 2 ? 14 : -14;
      s += '<g class="log" data-k="' + k + '" transform="translate(' + x + ',' + y + ') rotate(' + a + ')"><rect x="-70" y="-11" width="140" height="22" rx="11" fill="#8a5a2b"/><circle cx="' + (k % 2 ? 62 : -62) + '" r="9" fill="#d9a35e"/></g>';
    }
    s += '<g class="flames" transform="translate(0,-34) scale(.62)"><g class="flames-in"><path d="M0 -40 C-70 -80 -40 -170 0 -230 C10 -170 70 -150 50 -80 C44 -56 22 -44 0 -40Z" fill="#f4812a"/>' +
      '<path d="M0 -44 C-36 -70 -24 -130 4 -170 C10 -120 42 -110 28 -70 C22 -54 12 -48 0 -44Z" fill="#ffd23f"/><path d="M-60 -60 C-90 -90 -70 -130 -56 -150 C-50 -120 -30 -100 -40 -70Z" fill="#e63b2e"/></g></g>';
    return s;
  }

  global.Tavernaen = global.Tavernaen || {};
  var Tv = global.Tavernaen;
  Tv.HEX = HEX; Tv.NAMES = NAMES; Tv.glass = glass; Tv.guest = guest;
  Tv.scene = function (svg, goal) {
    var B = 3000, s = '', k, r = 7;
    var R = function () { r = r * 16807 % 2147483647; return r / 2147483647; };
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    s += '<rect x="' + -B + '" y="' + -B + '" width="' + (W + 2 * B) + '" height="' + (B + 240) + '" fill="#7fd3ee"/><rect x="' + -B + '" y="110" width="' + (W + 2 * B) + '" height="130" fill="#a5e2f4"/>';
    for (k = 0; k < 22; k++) {
      var x = -300 + R() * 1400, y = 300 + R() * 1040;
      s += '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="9" ry="4" fill="#79c257"/><circle cx="' + f(x + 2) + '" cy="' + f(y - 3) + '" r="3.500" fill="' + ['#fff', '#ff8fab', '#ffd23f'][k % 3] + '"/>';
    }
    s += tree(-120, 420, 1.3) + tree(930, 400, 1.2) + tree(-200, 820, 1.5) + tree(1010, 860, 1.4) + tavern();
    s += '<g id="stars">';
    for (k = 0; k < goal; k++) s += '<path class="star" transform="translate(' + (64 + k * 58) + ',292)" d="M0 -24 L7 -8 L24 -7 L11 4 L15 21 L0 12 L-15 21 L-11 4 L-24 -7 L-7 -8Z"/>';
    s += '</g>';
    // gæsten og taleboblen med den farve, gæsten vil have
    s += '<g id="guest" transform="translate(200,600)"><g class="guest-in"></g></g>';
    s += '<g id="bubble"><rect x="380" y="324" width="390" height="220" rx="40" fill="#fffdf2"/><polygon points="400,470 300,560 440,520" fill="#fffdf2"/>' +
      '<g id="order" data-testid="order" transform="translate(575,438)"></g></g>';
    // baren med glasset, og lidt tapas
    s += '<rect x="10" y="712" width="780" height="96" rx="10" fill="#a9785a"/><rect x="10" y="712" width="780" height="20" rx="8" fill="#c2a184"/><path d="M10 770 H790" stroke="#8a5a36" stroke-width="6"/>' +
      '<g transform="translate(720,708)"><ellipse rx="56" ry="14" fill="#fff" stroke="#cbd5e1" stroke-width="3"/><circle cx="-22" cy="-8" r="10" fill="#3f6b2a"/><circle cx="-6" cy="-12" r="10" fill="#556b2f"/><circle cx="10" cy="-8" r="10" fill="#3f6b2a"/><rect x="14" y="-26" width="34" height="18" rx="8" fill="#d9a35e"/></g>';
    s += '<g id="glass" data-testid="glass" role="button" tabindex="0" aria-label="Tøm glasset" transform="translate(560,640)"><rect class="hit" x="-90" y="-130" width="180" height="210" rx="24"/><g id="glass-art"></g></g>';
    // hylden med fire flasker
    s += '<rect x="20" y="1062" width="760" height="24" rx="6" fill="#b9823f"/><rect x="30" y="1086" width="740" height="12" fill="#000" opacity=".08"/>';
    ['roed', 'gul', 'blaa', 'hvid'].forEach(function (c, k) {
      s += '<g class="bottle" role="button" tabindex="0" aria-label="' + NAMES[c] + '" data-pour="' + c + '" data-testid="bottle-' + c + '" transform="translate(' + (115 + k * 190) + ',962)">' +
        '<rect class="hit" x="-90" y="-130" width="180" height="250" rx="26"/><ellipse class="ring" rx="86" ry="118" cy="-6"/><g class="bottle-in">' + bottle(c) + '</g></g>';
    });
    s += '<g id="piano" data-testid="piano" role="button" tabindex="0" aria-label="Klaver" transform="translate(180,1230)">' + piano() + '</g>';
    s += '<g id="fire" data-testid="fire" transform="translate(630,1250)">' + fire(goal) + '</g>';
    svg.innerHTML = s;
  };
})(window);
