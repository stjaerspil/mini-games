/* Klokkeringeren: scenen som SVG, tegnet i browseren i samme isometriske dag-stil som forsidens kort.
   Ingen afhængigheder. Kirken.scene(svg) tegner; klokkerne er <g class="bell" data-n="0..3">. */
(function (global) {
  'use strict';
  var T = 46, C = 0.866, OX = 400, OY = 250;
  var f = function (n) { return n.toFixed(1); };
  var hx = function (h) { return [1, 3, 5].map(function (k) { return parseInt(h.slice(k, k + 2), 16); }); };
  var toh = function (a) { return '#' + a.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join(''); };
  var shade = function (h, a) { return toh(hx(h).map(function (v) { return a < 0 ? v * (1 + a) : v + (255 - v) * a; })); };
  var P = function (i, j, z) { return [OX + (i - j) * C * T, OY + (i + j) * 0.5 * T - (z || 0) * T]; };
  var pg = function (a, fill) { return '<polygon points="' + a.map(function (p) { return P(p[0], p[1], p[2]).map(f).join(','); }).join(' ') + '" fill="' + fill + '"/>'; };
  var flat = function (i0, j0, i1, j1, c, z) { z = z || 0; return pg([[i0, j0, z], [i1, j0, z], [i1, j1, z], [i0, j1, z]], c); };
  function box(i, j, w, d, h, c, z) {
    z = z || 0;
    return pg([[i + w, j, z], [i + w, j + d, z], [i + w, j + d, z + h], [i + w, j, z + h]], shade(c, -0.22)) +
           pg([[i, j + d, z], [i + w, j + d, z], [i + w, j + d, z + h], [i, j + d, z + h]], c) +
           pg([[i, j, z + h], [i + w, j, z + h], [i + w, j + d, z + h], [i, j + d, z + h]], shade(c, 0.25));
  }
  function gable(i, j, w, d, h, r, c, wall) { // tagryg langs i
    return pg([[i, j, h], [i + w, j, h], [i + w, j + d / 2, h + r], [i, j + d / 2, h + r]], shade(c, 0.2)) +
           pg([[i + w, j, h], [i + w, j + d, h], [i + w, j + d / 2, h + r]], shade(wall, -0.22)) +
           pg([[i, j + d, h], [i + w, j + d, h], [i + w, j + d / 2, h + r], [i, j + d / 2, h + r]], c);
  }
  // vindue/dør på væggen der vender mod syd (j+d): u langs i, v op
  var wS = function (i, j, d, u, v, w, h, c) { return pg([[i + u, j + d, v], [i + u + w, j + d, v], [i + u + w, j + d, v + h], [i + u, j + d, v + h]], c); };
  // ... og på væggen der vender mod øst (i+w): u langs j
  var wE = function (i, j, w, u, v, ww, h, c) { return pg([[i + w, j + u, v], [i + w, j + u + ww, v], [i + w, j + u + ww, v + h], [i + w, j + u, v + h]], c); };

  function fir(x, y, s) {
    var g = '#2e8b57', o = '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 22 * s + '" ry="' + 10 * s + '" fill="#000" opacity=".12"/><rect x="' + (x - 4) + '" y="' + (y - 14 * s) + '" width="8" height="' + 14 * s + '" fill="#7a4b2a"/>';
    for (var k = 0; k < 3; k++) { var w = (26 - k * 6) * s, b = y - (10 + k * 22) * s; o += '<polygon points="' + (x - w) + ',' + b + ' ' + (x + w) + ',' + b + ' ' + x + ',' + (b - 34 * s) + '" fill="' + shade(g, k * 0.12) + '"/>'; }
    return o;
  }
  function tree(x, y, s) {
    var g = '#3fa34d';
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + 26 * s + '" ry="' + 11 * s + '" fill="#000" opacity=".12"/><rect x="' + (x - 5) + '" y="' + (y - 30 * s) + '" width="10" height="' + 30 * s + '" fill="#7a4b2a"/><circle cx="' + x + '" cy="' + (y - 52 * s) + '" r="' + 32 * s + '" fill="' + g + '"/><circle cx="' + (x - 10 * s) + '" cy="' + (y - 62 * s) + '" r="' + 14 * s + '" fill="' + shade(g, 0.25) + '"/>';
  }

  function church() {
    var wh = '#fbf7ee', st = '#e9dcc6', rd = '#d9603a', gl = '#3b4a6b', dr = '#7a4b2a', s = '';
    s += '<ellipse cx="' + OX + '" cy="' + (OY + 60) + '" rx="215" ry="92" fill="#000" opacity=".10"/>';
    // tårn (vest) med kamtakker
    var ti = -1.5, tj = 0.05, tw = 1.5, td = 1.5, th = 2.7;
    s += box(ti, tj, tw, td, th, wh);
    s += wS(ti, tj, td, 0.5, 1.75, 0.5, 0.6, gl) + wS(ti, tj, td, 0.55, 1.8, 0.4, 0.07, '#8fa0c4') + wS(ti, tj, td, 0.55, 2.0, 0.4, 0.07, '#8fa0c4') + wS(ti, tj, td, 0.55, 2.2, 0.4, 0.07, '#8fa0c4');
    s += wS(ti, tj, td, 0.5, 0, 0.5, 0.8, dr) + wS(ti, tj, td, 0.72, 0.32, 0.07, 0.1, '#ffd23f');
    s += gable(ti, tj, tw, td, th, 0.85, rd, wh);
    // kamtakker på østgavlen
    for (var k = 0; k < 3; k++) { s += wE(ti, tj, tw, 0.1 + k * 0.22, th + k * 0.27, 0.2, 0.2, shade(wh, -0.12)) + wE(ti, tj, tw, td - 0.3 - k * 0.22, th + k * 0.27, 0.2, 0.2, shade(wh, -0.12)); }
    // kors
    var c0 = P(ti + tw / 2, tj + td / 2, th + 0.85);
    s += '<g stroke="#ffd23f" stroke-width="6" stroke-linecap="round"><line x1="' + f(c0[0]) + '" y1="' + f(c0[1]) + '" x2="' + f(c0[0]) + '" y2="' + f(c0[1] - 44) + '"/><line x1="' + f(c0[0] - 13) + '" y1="' + f(c0[1] - 29) + '" x2="' + f(c0[0] + 13) + '" y2="' + f(c0[1] - 29) + '"/></g>';
    // skib
    var ni = 0, nj = 0.15, nw = 2.6, nd = 1.3, nh = 1.25;
    s += box(ni, nj, nw, nd, nh, st) + gable(ni, nj, nw, nd, nh, 0.8, rd, st);
    for (k = 0; k < 3; k++) s += wS(ni, nj, nd, 0.35 + k * 0.8, 0.35, 0.3, 0.6, gl) + wS(ni, nj, nd, 0.35 + k * 0.8, 0.9, 0.3, 0.06, '#8fa0c4');
    // kor (øst)
    var ki = 2.6, kj = 0.3, kw = 0.9, kd = 1.0, kh = 0.95;
    s += box(ki, kj, kw, kd, kh, st) + gable(ki, kj, kw, kd, kh, 0.6, rd, st) + wE(ki, kj, kw, 0.35, 0.3, 0.3, 0.45, gl);
    return s;
  }

  var ICON = [
    '<path d="M0 16 C-24 0 -17 -20 0 -9 C17 -20 24 0 0 16Z"/>',
    '<polygon points="0,-20 6,-7 20,-7 9,2 13,17 0,9 -13,17 -9,2 -20,-7 -6,-7"/>',
    '<circle r="10"/><g stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M0 -21 V-16 M0 16 V21 M-21 0 H-16 M16 0 H21 M-15 -15 L-11.500 -11.500 M11.500 11.500 L15 15 M-15 15 L-11.500 11.500 M11.500 -11.500 L15 -15"/></g>',
    '<path d="M6 -19 A19 19 0 1 0 19 6 A15 15 0 0 1 6 -19Z"/>'
  ];
  var BELLS = [
    { x: 136, s: 1.12, c: '#e63b2e' }, { x: 322, s: 1.02, c: '#ffb703' },
    { x: 498, s: 0.93, c: '#3fa34d' }, { x: 664, s: 0.85, c: '#3d7fd9' }
  ];
  var BEAM_Y = 418;

  function bell(n) {
    var b = BELLS[n], c = b.c;
    return '<g class="bell" data-n="' + n + '" data-testid="bell-' + n + '" tabindex="0" role="button" aria-label="Klokke ' + (n + 1) + '" transform="translate(' + b.x + ',' + (BEAM_Y + 22) + ')">' +
      '<g class="swing"><g transform="scale(' + b.s + ')">' +
      '<rect class="hit" x="-88" y="-14" width="176" height="212" rx="30" fill="#fff" opacity="0"/>' +
      '<rect x="-7" y="-8" width="14" height="30" fill="#5a3a24"/>' +
      '<g class="clap"><line x1="0" y1="120" x2="0" y2="166" stroke="#5a3a24" stroke-width="7"/><circle cy="170" r="15" fill="#ffd23f" stroke="#c98a00" stroke-width="3"/></g>' +
      '<path d="M-24 34 C-24 4 24 4 24 34 C30 92 50 120 74 148 L-74 148 C-50 120 -30 92 -24 34Z" fill="' + c + '"/>' +
      '<path d="M-14 36 C-14 20 0 16 6 16 C-4 60 -22 110 -52 142 L-66 142 C-44 116 -22 92 -14 36Z" fill="' + shade(c, 0.3) + '"/>' +
      '<path d="M-74 148 L74 148 L80 162 Q0 176 -80 162Z" fill="' + shade(c, -0.25) + '"/>' +
      '<circle class="glow" cy="92" r="34" fill="#fff" opacity=".0"/>' +
      '<g transform="translate(4,96) scale(1.25)" fill="#fff">' + ICON[n] + '</g>' +
      '</g></g></g>';
  }

  function frame() {
    var w = '#a9785a', d = shade(w, -0.25), l = shade(w, 0.2), s = '';
    [40, 760].forEach(function (x) {
      s += '<ellipse cx="' + x + '" cy="706" rx="40" ry="14" fill="#000" opacity=".12"/>' +
        '<rect x="' + (x - 13) + '" y="' + (BEAM_Y - 6) + '" width="26" height="306" fill="' + w + '"/><rect x="' + (x + 5) + '" y="' + (BEAM_Y - 6) + '" width="8" height="306" fill="' + d + '"/>' +
        '<polygon points="' + (x - 30) + ',712 ' + (x + 30) + ',712 ' + (x + 13) + ',684 ' + (x - 13) + ',684" fill="' + d + '"/>';
    });
    s += '<line x1="52" y1="500" x2="112" y2="' + (BEAM_Y + 10) + '" stroke="' + d + '" stroke-width="12" stroke-linecap="round"/><line x1="748" y1="500" x2="688" y2="' + (BEAM_Y + 10) + '" stroke="' + d + '" stroke-width="12" stroke-linecap="round"/>';
    s += '<rect x="14" y="' + (BEAM_Y - 12) + '" width="772" height="30" rx="6" fill="' + w + '"/><rect x="14" y="' + (BEAM_Y - 12) + '" width="772" height="9" rx="4" fill="' + l + '"/><rect x="14" y="' + (BEAM_Y + 9) + '" width="772" height="9" rx="4" fill="' + d + '"/>';
    return s;
  }

  function dove() {
    return '<g class="dove" transform="translate(410,' + (BEAM_Y - 12) + ')"><g class="dove-in">' +
      '<polygon points="-34,-12 -14,-14 -16,-2" fill="#e8eef2"/><ellipse cx="0" cy="-12" rx="20" ry="12" fill="#fff"/>' +
      '<circle cx="17" cy="-24" r="10" fill="#fff"/><polygon points="25,-26 36,-23 25,-20" fill="#f4a23a"/><circle cx="19" cy="-26" r="2" fill="#222"/>' +
      '<path class="wing" d="M-12 -14 Q-2 -30 12 -14 Q0 -6 -12 -14Z" fill="#dfe7ec"/>' +
      '<path d="M-4 0 v7 M6 0 v7" stroke="#f4a23a" stroke-width="3" stroke-linecap="round"/></g></g>';
  }

  function candles(count) {
    var s = '<g class="candles" transform="translate(400,790)">', span = 62, x0 = -span * (count - 1) / 2;
    s += '<polygon points="' + (x0 - 62) + ',26 ' + (-x0 + 62) + ',26 ' + (-x0 + 40) + ',-2 ' + (x0 - 40) + ',-2" fill="#d9d2c4"/><rect x="' + (x0 - 62) + '" y="26" width="' + (-2 * x0 + 124) + '" height="18" fill="#b9b0a0"/>';
    for (var k = 0; k < count; k++) {
      var x = x0 + k * span;
      s += '<g class="candle" data-k="' + k + '" transform="translate(' + x + ',0)"><ellipse cy="14" rx="19" ry="7" fill="#000" opacity=".12"/>' +
        '<rect x="-11" y="-38" width="22" height="52" rx="4" fill="#fff8e7"/><rect x="4" y="-38" width="7" height="52" rx="3" fill="#ecdcb8"/>' +
        '<line x1="0" y1="-38" x2="0" y2="-46" stroke="#5a3a24" stroke-width="3" stroke-linecap="round"/>' +
        '<g class="flame"><circle cy="-56" r="22" fill="#ffd23f" opacity=".3"/><path d="M0 -76 C12 -62 11 -46 0 -44 C-11 -46 -12 -62 0 -76Z" fill="#ff9f1c"/><path d="M0 -64 C6 -56 5 -48 0 -47 C-5 -48 -6 -56 0 -64Z" fill="#fff3b0"/></g></g>';
    }
    return s + '</g>';
  }

  function ground() {
    var s = '<rect x="-3000" y="-3000" width="6800" height="3200" fill="#7fd3ee"/><rect x="-3000" y="60" width="6800" height="140" fill="#a5e2f4"/>', r = 11;
    var R = function () { r = r * 16807 % 2147483647; return r / 2147483647; };
    // sti fra kirkedøren ned mod klokkerne
    s += '<path d="M318 318 C300 380 380 400 400 470 C420 560 330 640 300 900 L290 3000 L510 3000 L500 900 C500 680 500 560 470 470 C440 392 372 372 372 300Z" fill="#f3e6c4"/>';
    for (var k = 0; k < 26; k++) {
      var x = 20 + R() * 760, y = 300 + R() * 540;
      if (x > 280 && x < 520) continue;
      var col = ['#ffffff', '#ff8fab', '#ffd23f'][k % 3];
      s += '<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="9" ry="4" fill="#79c257"/><circle cx="' + f(x + 2) + '" cy="' + f(y - 3) + '" r="3.500" fill="' + col + '"/>';
    }
    return s;
  }

  global.Kirken = global.Kirken || {};
  global.Kirken.BELLS = BELLS.length;
  global.Kirken.scene = function (svg, candleCount) {
    svg.setAttribute('viewBox', '0 0 800 860');
    svg.innerHTML = ground() + fir(96, 250, 1.5) + fir(40, 330, 1.1) + tree(690, 262, 1.25) + fir(760, 350, 1.2) + tree(160, 380, 0.8) +
      church() + candles(candleCount || 6) + frame() + [0, 1, 2, 3].map(bell).join('') + dove();
  };
})(window);
