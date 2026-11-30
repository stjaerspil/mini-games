/* Fiskeren: scenen som SVG. Søen set fra siden, i kortets farver. Ingen afhængigheder.
   Soeen.scene(svg, w, h) tegner baggrunden; Soeen.art(item) giver tegningen af en fisk eller et stykke affald. */
(function (global) {
  'use strict';
  var S = global.Soeen.logic.SURFACE; // vandoverfladen
  var hx = function (h) { return [1, 3, 5].map(function (k) { return parseInt(h.slice(k, k + 2), 16); }); };
  var toh = function (a) { return '#' + a.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join(''); };
  var shade = function (h, a) { return toh(hx(h).map(function (v) { return a < 0 ? v * (1 + a) : v + (255 - v) * a; })); };

  var FISH = ['#ff8c42', '#ff6b9d', '#ffd23f'];
  function fish(type) {
    var c = FISH[type % FISH.length], d = shade(c, -0.22), l = shade(c, 0.45);
    return '<polygon points="-30,0 -62,-24 -54,0 -62,24" fill="' + d + '"/>' +
      '<polygon points="-8,-20 14,-36 18,-18" fill="' + d + '"/>' +
      '<ellipse rx="42" ry="24" fill="' + c + '"/>' +
      '<path d="M-34 6 Q0 26 36 8 Q10 22 -34 6Z" fill="' + l + '"/>' +
      (type % 3 === 2 ? '<path d="M-12 -22 V22 M4 -23 V23" stroke="' + d + '" stroke-width="6"/>' : '') +
      '<polygon points="-4,4 -18,16 2,14" fill="' + d + '"/>' +
      '<circle cx="24" cy="-6" r="8" fill="#fff"/><circle cx="26" cy="-6" r="4" fill="#1d3557"/>' +
      '<path d="M36 8 Q40 11 37 13" stroke="#1d3557" stroke-width="2.500" fill="none" stroke-linecap="round"/>';
  }
  var TRASH = [
    // flaske
    '<g transform="rotate(-28)"><rect x="-38" y="-15" width="56" height="30" rx="9" fill="#7ec8a4"/><rect x="16" y="-8" width="20" height="16" rx="3" fill="#7ec8a4"/><rect x="34" y="-9" width="9" height="18" rx="3" fill="#e63b2e"/><rect x="-24" y="-15" width="24" height="30" fill="#fff" opacity=".75"/><rect x="-32" y="-10" width="40" height="5" rx="2" fill="#fff" opacity=".5"/></g>',
    // dåse
    '<g transform="rotate(18)"><rect x="-22" y="-30" width="44" height="60" rx="7" fill="#c9ced6"/><rect x="-22" y="-14" width="44" height="28" fill="#e63b2e"/><ellipse cy="-30" rx="22" ry="6" fill="#9aa0aa"/><rect x="-16" y="-24" width="6" height="48" rx="3" fill="#fff" opacity=".5"/></g>',
    // gummistøvle
    '<path d="M-18 -40 H14 V8 H34 Q46 8 46 22 V32 H-22 Q-18 0 -18 -40Z" fill="#8a5a3c"/><rect x="-22" y="30" width="68" height="9" rx="3" fill="#5a3a24"/><rect x="-20" y="-42" width="36" height="10" rx="3" fill="#a9785a"/>',
    // plasticpose
    '<path d="M-28 -18 Q-34 30 -22 36 H22 Q34 30 28 -18 L16 -18 Q16 -40 6 -40 Q8 -22 0 -18 Q-8 -22 -6 -40 Q-16 -40 -16 -18Z" fill="#f4f6f8" stroke="#c0c4d4" stroke-width="3"/><path d="M-14 0 Q0 10 14 0" stroke="#e63b2e" stroke-width="5" fill="none" stroke-linecap="round"/>'
  ];

  function tree(x, y, s) {
    var g = '#3fa34d';
    return '<rect x="' + (x - 5 * s) + '" y="' + (y - 30 * s) + '" width="' + 10 * s + '" height="' + 30 * s + '" fill="#7a4b2a"/><circle cx="' + x + '" cy="' + (y - 52 * s) + '" r="' + 32 * s + '" fill="' + g + '"/><circle cx="' + (x - 10 * s) + '" cy="' + (y - 62 * s) + '" r="' + 14 * s + '" fill="' + shade(g, 0.25) + '"/>';
  }
  function house(x, y, c) {
    return '<rect x="' + x + '" y="' + (y - 44) + '" width="64" height="44" fill="' + c + '"/><polygon points="' + (x - 8) + ',' + (y - 44) + ' ' + (x + 72) + ',' + (y - 44) + ' ' + (x + 32) + ',' + (y - 80) + '" fill="#7a4b2a"/><rect x="' + (x + 12) + '" y="' + (y - 32) + '" width="16" height="16" fill="#bfe9f7"/><rect x="' + (x + 40) + '" y="' + (y - 28) + '" width="14" height="28" fill="#5a3a24"/>';
  }

  function bucket(kind, x) {
    var fishy = kind === 'fish', c = fishy ? '#3d7fd9' : '#2e9e4f', d = shade(c, -0.25), l = shade(c, 0.3);
    var icon = fishy
      ? '<g transform="translate(0,-58) scale(.62)" fill="#fff"><polygon points="-30,0 -62,-24 -54,0 -62,24"/><ellipse rx="42" ry="24"/><circle cx="24" cy="-6" r="6" fill="' + c + '"/></g>'
      : '<g transform="translate(0,-58)" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M-22 -22 H22 M-16 -22 L-12 26 H12 L16 -22 M-8 -32 H8"/><path d="M-5 -10 V14 M5 -10 V14" stroke-width="5"/></g>';
    return '<g class="bin" data-bin="' + kind + '" data-testid="bin-' + kind + '" tabindex="0" role="button" aria-label="' + (fishy ? 'Fiskespand' : 'Skraldespand') + '" transform="translate(' + x + ',' + (S - 14) + ')">' +
      '<g class="bin-in"><rect class="hit" x="-78" y="-150" width="156" height="160" rx="24" fill="#fff" opacity="0"/>' +
      (fishy ? '<path d="M-52 -112 Q0 -170 52 -112" fill="none" stroke="#5a6a7a" stroke-width="7"/>' : '<rect x="-64" y="-128" width="128" height="18" rx="7" fill="' + d + '"/><rect x="-16" y="-140" width="32" height="14" rx="5" fill="' + d + '"/>') +
      '<path d="M-58 -112 H58 L46 0 H-46Z" fill="' + c + '"/><path d="M-58 -112 H-36 L-30 0 H-46Z" fill="' + l + '"/><path d="M30 0 L38 -112 H58 L46 0Z" fill="' + d + '"/>' + icon + '</g></g>';
  }
  function jetty(x0, x1) {
    var s = '<rect x="' + x0 + '" y="' + (S - 16) + '" width="' + (x1 - x0) + '" height="16" fill="#a9785a"/><rect x="' + x0 + '" y="' + (S - 16) + '" width="' + (x1 - x0) + '" height="5" fill="#c2a184"/>';
    for (var x = Math.max(x0, 0) + 24; x < x1 - 10 && x < 5000; x += 70) s += '<rect x="' + (x - 7) + '" y="' + S + '" width="14" height="150" fill="#7d573f"/>';
    return s;
  }

  global.Soeen = global.Soeen || {};
  global.Soeen.SURFACE = S;
  global.Soeen.art = function (item) { return item.kind === 'fish' ? fish(item.type) : TRASH[item.type % TRASH.length]; };
  global.Soeen.scene = function (svg, w, h, goal, trash) {
    var B = 3000, s = '', r = 5, k, x;
    var R = function () { r = r * 16807 % 2147483647; return r / 2147483647; };
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    // himmel, sol og bredden med Stjær i baggrunden
    s += '<rect x="' + -B + '" y="' + -B + '" width="' + (w + 2 * B) + '" height="' + (B + S) + '" fill="#7fd3ee"/><rect x="' + -B + '" y="' + (S - 190) + '" width="' + (w + 2 * B) + '" height="190" fill="#a5e2f4"/>';
    s += '<circle cx="' + w * 0.3 + '" cy="' + (S - 180) + '" r="40" fill="#ffd23f"/><circle cx="' + w * 0.3 + '" cy="' + (S - 180) + '" r="56" fill="#ffd23f" opacity=".3"/>';
    s += '<path d="M' + -B + ' ' + S + ' V' + (S - 60) + ' Q' + w * 0.25 + ' ' + (S - 120) + ' ' + w * 0.5 + ' ' + (S - 74) + ' T' + (w + B) + ' ' + (S - 70) + ' V' + S + 'Z" fill="#8ed15a"/>';
    s += tree(w * 0.5 - 150, S - 78, 0.8) + house(w * 0.5 - 100, S - 80, '#ff8fab') + house(w * 0.5 - 10, S - 76, '#ffd23f') + tree(w * 0.5 + 100, S - 72, 1) + tree(w * 0.5 + 170, S - 70, 0.7);
    // vandet: lyst øverst, mørkere nedad, og sandbund
    var bands = ['#74d0f1', '#5cc3ea', '#4fbfe9', '#3fa9d6', '#3594c2'], bh = (h - S) / bands.length;
    for (k = 0; k < bands.length; k++) s += '<rect x="' + -B + '" y="' + (S + k * bh) + '" width="' + (w + 2 * B) + '" height="' + (bh + (k === bands.length - 1 ? B : 1)) + '" fill="' + bands[k] + '"/>';
    s += '<path d="M' + -B + ' ' + (h - 46) + ' Q' + w * 0.3 + ' ' + (h - 84) + ' ' + w * 0.6 + ' ' + (h - 52) + ' T' + (w + B) + ' ' + (h - 60) + ' V' + (h + B) + ' H' + -B + 'Z" fill="#f6d98a"/>';
    for (k = 0; k < 7; k++) {
      x = (k + 0.3 + R() * 0.4) * w / 7; var hh = 60 + R() * 70;
      s += '<path class="weed" d="M' + x + ' ' + (h - 50) + ' q-16 ' + -hh / 2 + ' 0 ' + -hh + ' q16 ' + hh / 2 + ' 10 ' + hh + 'Z" fill="' + (k % 2 ? '#2e8b57' : '#3fa34d') + '"/>';
      if (k % 3 === 1) s += '<ellipse cx="' + (x + 50) + '" cy="' + (h - 48) + '" rx="26" ry="14" fill="#b9b0a0"/><ellipse cx="' + (x + 44) + '" cy="' + (h - 53) + '" rx="12" ry="5" fill="#d9d2c4"/>';
    }
    for (k = 0; k < 9; k++) s += '<circle class="bubble" cx="' + (R() * w).toFixed(0) + '" cy="' + (S + 60 + R() * (h - S - 160)).toFixed(0) + '" r="' + (4 + R() * 6).toFixed(0) + '" fill="#fff" opacity=".35"/>';
    // åkander: én blomst springer ud for hvert stykke affald, der er fjernet
    s += '<g id="lilies">';
    for (k = 0; k < trash; k++) {
      x = 230 + (w - 460) * (k + 0.5) / trash;
      s += '<g class="lily" data-k="' + k + '" transform="translate(' + x.toFixed(0) + ',' + (S + 2) + ')"><ellipse rx="34" ry="9" fill="#3fa34d"/><polygon points="0,0 30,-7 30,7" fill="#74d0f1"/>' +
        '<g class="bloom"><path d="M0 -4 L-16 -16 L-6 -2 L-8 -24 L0 -6 L8 -24 L6 -2 L16 -16Z" fill="#ff8fab"/><circle cy="-6" r="5" fill="#ffd23f"/></g></g>';
    }
    s += '</g>';
    // broer med spande
    s += jetty(-B, 176) + jetty(w - 176, w + B) + bucket('fish', 92) + bucket('trash', w - 92);
    // tæller: en lille fisk pr. fanget fisk
    s += '<g id="pips" transform="translate(' + (w / 2 - (goal - 1) * 27) + ',' + (S - 236) + ')">';
    for (k = 0; k < goal; k++) s += '<g class="pip" data-k="' + k + '" transform="translate(' + k * 54 + ',0) scale(.4)"><polygon points="-30,0 -62,-24 -54,0 -62,24"/><ellipse rx="42" ry="24"/></g>';
    s += '</g>';
    // snøre, krog og båd med anden; flyttes af spillet
    s += '<g id="items"></g><line id="line" x1="0" y1="0" x2="0" y2="0" stroke="#1d3557" stroke-width="3"/>' +
      '<g id="hook"><circle r="30" fill="#fff" opacity=".18"/><circle cy="-10" r="7" fill="#e63b2e" stroke="#fff" stroke-width="3"/><path d="M0 -3 V14 Q0 26 -11 26 Q-21 26 -21 15" fill="none" stroke="#5a6a7a" stroke-width="6" stroke-linecap="round"/></g>' +
      '<g id="boat"><g class="boat-in"><line x1="-34" y1="-58" x2="0" y2="-104" stroke="#7a4b2a" stroke-width="6" stroke-linecap="round"/>' +
      '<g transform="translate(-50,-40)"><polygon points="-34,-12 -14,-16 -16,0" fill="#e8eef2"/><ellipse cy="-8" rx="24" ry="17" fill="#fff"/><circle cx="18" cy="-30" r="13" fill="#fff"/><polygon points="29,-33 44,-29 29,-25" fill="#f4a23a"/><circle cx="21" cy="-33" r="2.500" fill="#222"/><path d="M-12 -10 Q0 -24 14 -8 Q0 2 -12 -10Z" fill="#dfe7ec"/></g>' +
      '<path d="M-104 -36 H104 L80 12 H-80Z" fill="#c8553d"/><path d="M-104 -36 H104 L99 -24 H-99Z" fill="#e2775f"/><rect x="-90" y="10" width="180" height="6" fill="#8a3a2a"/></g></g>';
    svg.innerHTML = s;
  };
})(window);
