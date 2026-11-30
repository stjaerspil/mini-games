/* Saftbaren: reglerne uden skærm og lyd, så de kan testes i Node.
   En gæst viser, hvilken farve saft den vil have. Barnet hælder to gange i glasset fra fire flasker
   (rød, gul og blå saft og mælk), og farverne blandes. Først to rene farver, så seks blandinger.
   Man kan ikke tabe: et forkert glas kan bare tømmes, og efter HINT_AFTER forkerte forsøg
   vises de to flasker, der skal bruges. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else (root.Tavernaen = root.Tavernaen || {}).logic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var GOAL = 8, HINT_AFTER = 2, POURS = 2;
  var BOTTLES = ['roed', 'gul', 'blaa', 'hvid'];
  var BASIC = ['roed', 'gul', 'blaa'];
  var MIXES = ['orange', 'groen', 'lilla', 'lyseroed', 'lyseblaa'];
  var MIX = { 'gul+roed': 'orange', 'blaa+gul': 'groen', 'blaa+roed': 'lilla', 'hvid+roed': 'lyseroed', 'blaa+hvid': 'lyseblaa', 'gul+hvid': 'lysegul' };
  var RECIPE = { roed: ['roed', 'roed'], gul: ['gul', 'gul'], blaa: ['blaa', 'blaa'], orange: ['roed', 'gul'], groen: ['gul', 'blaa'],
    lilla: ['roed', 'blaa'], lyseroed: ['roed', 'hvid'], lyseblaa: ['blaa', 'hvid'] };
  var GUESTS = ['bjoern', 'raev', 'kanin', 'fro', 'kat', 'gris'];
  function mixOf(a, b) { return a === b ? a : MIX[[a, b].sort().join('+')]; }

  function create(rng) {
    rng = rng || Math.random;
    var s = { phase: 'idle', index: 0, target: null, guest: null, glass: [], misses: 0, stars: 0, plan: [], guests: [] };
    function int(n) { return Math.floor(rng() * n); }
    function shuffle(a) { a = a.slice(); for (var k = a.length - 1; k > 0; k--) { var j = int(k + 1), t = a[k]; a[k] = a[j]; a[j] = t; } return a; }
    function plan() {
      var b = shuffle(BASIC), m = shuffle(MIXES), extra;
      do { extra = MIXES[int(MIXES.length)]; } while (extra === m[m.length - 1]);
      return [b[0], b[1]].concat(m, [extra]); // to rene farver, alle fem blandinger og én til
    }
    function round() { s.target = s.plan[s.index]; s.guest = s.guests[s.index % s.guests.length]; s.glass = []; s.misses = 0; s.phase = 'task'; }
    function mix() { return s.glass.length === 0 ? null : s.glass.length === 1 ? s.glass[0] : mixOf(s.glass[0], s.glass[1]); }
    return {
      state: s, GOAL: GOAL,
      start: function () { s.index = 0; s.stars = 0; s.plan = plan(); s.guests = shuffle(GUESTS); round(); return s.target; },
      /** Hæld fra en flaske. false, hvis der ikke er en gæst, flasken ikke findes, eller glasset er fuldt. */
      pour: function (c) { if (s.phase !== 'task' || BOTTLES.indexOf(c) < 0 || s.glass.length >= POURS) return false; s.glass.push(c); return true; },
      /** Tøm glasset. */
      empty: function () { if (s.phase !== 'task' || !s.glass.length) return false; s.glass = []; return true; },
      /** Farven i glasset lige nu, eller null for et tomt glas. */
      mix: mix,
      /** De to flasker, der skal bruges, når der skal hjælpes, ellers null. */
      hint: function () { return s.phase === 'task' && s.misses >= HINT_AFTER ? RECIPE[s.target].slice() : null; },
      /** Barnet rækker glasset frem: 'ok', 'win', 'wrong' eller 'ignore'. */
      check: function () {
        if (s.phase !== 'task') return 'ignore';
        if (s.glass.length < POURS || mix() !== s.target) { s.misses++; return 'wrong'; }
        s.stars++; s.index++;
        if (s.stars >= GOAL) { s.phase = 'win'; return 'win'; }
        s.phase = 'solved';
        return 'ok';
      },
      /** Næste gæst efter et rigtigt glas. */
      next: function () { if (s.phase !== 'solved') return null; round(); return s.target; }
    };
  }
  return { create: create, GOAL: GOAL, HINT_AFTER: HINT_AFTER, POURS: POURS, BOTTLES: BOTTLES, BASIC: BASIC, MIXES: MIXES, RECIPE: RECIPE, GUESTS: GUESTS, mixOf: mixOf };
});
