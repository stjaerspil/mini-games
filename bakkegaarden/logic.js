/* Pixelmaleren: reglerne uden skærm og lyd, så de kan testes i Node.
   På kontorets store skærm hænger et lille pixelbillede. Barnet maler det af på sin egen computer ved at vælge
   en farve og trykke på felterne. Et tryk med samme farve gør feltet hvidt igen. Billedet er færdigt, når alle
   felter passer. Seks billeder, fra 3x3 med én farve til 5x5 med tre farver. Man kan ikke tabe: efter
   HINT_AFTER forkerte tryk på samme billede får de felter, der ikke passer, en rød ramme. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else (root.Bakkegaarden = root.Bakkegaarden || {}).logic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var HINT_AFTER = 3;
  var COLORS = ['r', 'y', 'b', 'g', 'n', 'k']; // rød, gul, blå, grøn, brun, sort; '.' er hvid
  var PICS = [
    ['.y.', 'yyy', '.y.'],                               // stjerneskud
    ['r..r', 'rrrr', 'rrrr', '.rr.'],                    // hjerte
    ['.rr.', 'rrrr', 'bbbb', 'b.bb'],                    // hus
    ['..g..', '.ggg.', 'ggggg', '..n..', '..n..'],       // træ
    ['kkkkk', 'kbbbk', 'kbybk', 'kkkkk', '..k..'],       // computer
    ['.kkk.', 'kykyk', 'kkkkk', 'krrrk', '.k.k.']        // robot
  ];
  var GOAL = PICS.length;

  function create() {
    var s = { phase: 'idle', index: 0, n: 0, target: [], grid: [], color: COLORS[0], wrong: 0, stars: 0 };
    function round() {
      var p = PICS[s.index];
      s.n = p.length;
      s.target = p.join('').split('');
      s.grid = s.target.map(function () { return '.'; });
      s.wrong = 0; s.phase = 'paint';
    }
    function same() { return s.grid.every(function (c, k) { return c === s.target[k]; }); }
    return {
      state: s, GOAL: GOAL,
      start: function () { s.index = 0; s.stars = 0; s.color = COLORS[0]; round(); },
      pick: function (c) { if (COLORS.indexOf(c) < 0) return false; s.color = c; return true; },
      /** Tryk på felt k: 'paint', 'erase', 'done' (billedet passer), 'win' eller 'ignore'. */
      tap: function (k) {
        if (s.phase !== 'paint' || !(k >= 0 && k < s.grid.length)) return 'ignore';
        var r = s.grid[k] === s.color ? 'erase' : 'paint';
        s.grid[k] = r === 'erase' ? '.' : s.color;
        if (s.grid[k] !== s.target[k]) s.wrong++;
        if (!same()) return r;
        s.stars++; s.index++;
        if (s.stars >= GOAL) { s.phase = 'win'; return 'win'; }
        s.phase = 'done';
        return 'done';
      },
      /** Felterne, der ikke passer endnu. */
      diff: function () { return s.grid.map(function (c, k) { return c === s.target[k] ? -1 : k; }).filter(function (k) { return k >= 0; }); },
      /** Farverne i det aktuelle billede. */
      used: function () { return COLORS.filter(function (c) { return s.target.indexOf(c) >= 0; }); },
      hint: function () { return s.phase === 'paint' && s.wrong >= HINT_AFTER; },
      next: function () { if (s.phase !== 'done') return false; round(); return true; }
    };
  }
  return { create: create, GOAL: GOAL, HINT_AFTER: HINT_AFTER, COLORS: COLORS, PICS: PICS };
});
