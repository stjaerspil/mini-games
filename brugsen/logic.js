/* Indkøbsturen: reglerne uden skærm og lyd, så de kan testes i Node.
   Sedlen viser, hvor mange der skal købes af hver vare. Barnet lægger varer i vognen og går til kassen.
   Seks sedler: dagligvarer, pant og bland selv-slik. Antallet vokser fra 5 til 16 varer i alt.
   Man kan ikke tabe: en forkert vogn kan bare rettes, og efter HINT_AFTER forkerte forsøg
   viser sedlen løbende, hvilke linjer der passer. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else (root.Brugsen = root.Brugsen || {}).logic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var GOAL = 6, HINT_AFTER = 2, MAX_EACH = 9, MAX_ON_LIST = 6;
  var SETS = {
    varer: ['maelk', 'broed', 'banan', 'ost', 'aeg', 'gulerod'],
    pant: ['flaske-groen', 'flaske-brun', 'flaske-klar', 'daase-roed', 'daase-blaa', 'daase-gul'],
    slik: ['slikkepind', 'bamse', 'lakrids', 'chokolade', 'hjerte', 'karamel']
  };
  var PLAN = [
    { set: 'varer', types: 2, total: 5 }, { set: 'varer', types: 3, total: 7 }, { set: 'pant', types: 2, total: 9 },
    { set: 'varer', types: 3, total: 11 }, { set: 'slik', types: 3, total: 13 }, { set: 'slik', types: 4, total: 16 }
  ];

  function create(rng) {
    rng = rng || Math.random;
    var s = { phase: 'idle', index: 0, round: null, cart: {}, order: [], misses: 0, stars: 0 };
    function int(a, b) { return a + Math.floor(rng() * (b - a + 1)); }
    function make(p) {
      var pool = SETS[p.set].slice(), ids = [], need = {}, left = p.total - p.types, k;
      while (ids.length < p.types) ids.push(pool.splice(int(0, pool.length - 1), 1)[0]);
      ids.forEach(function (id) { need[id] = 1; });
      while (left > 0) { k = ids[int(0, ids.length - 1)]; if (need[k] < MAX_ON_LIST) { need[k]++; left--; } }
      return { set: p.set, shelf: SETS[p.set], ids: ids, need: need, total: p.total };
    }
    function next() { s.round = make(PLAN[s.index]); s.cart = {}; s.order = []; s.misses = 0; s.phase = 'task'; }
    function wrong() {
      if (!s.round) return [];
      var out = s.round.ids.filter(function (id) { return (s.cart[id] || 0) !== s.round.need[id]; });
      s.order.forEach(function (id) { if (!(id in s.round.need)) out.push(id); });
      return out;
    }
    return {
      state: s, GOAL: GOAL,
      start: function () { s.index = 0; s.stars = 0; next(); return s.round; },
      /** En vare i vognen. false, hvis der ikke er en seddel, varen ikke er på hylden, eller der er MAX_EACH af den. */
      add: function (id) {
        if (s.phase !== 'task' || s.round.shelf.indexOf(id) < 0 || (s.cart[id] || 0) >= MAX_EACH) return false;
        if (!s.cart[id]) { s.cart[id] = 0; s.order.push(id); }
        s.cart[id]++; return true;
      },
      /** En vare tilbage på hylden. */
      remove: function (id) {
        if (s.phase !== 'task' || !s.cart[id]) return false;
        if (--s.cart[id] === 0) { delete s.cart[id]; s.order.splice(s.order.indexOf(id), 1); }
        return true;
      },
      /** De varer, der ikke passer: forkert antal på sedlen, eller noget i vognen, som ikke står på sedlen. */
      wrong: wrong,
      /** true, når sedlen skal hjælpe ved løbende at vise, hvilke linjer der passer. */
      hint: function () { return s.phase === 'task' && s.misses >= HINT_AFTER; },
      /** Barnet går til kassen: 'ok', 'win', 'wrong' eller 'ignore'. */
      check: function () {
        if (s.phase !== 'task') return 'ignore';
        if (wrong().length) { s.misses++; return 'wrong'; }
        s.stars++; s.index++;
        if (s.stars >= GOAL) { s.phase = 'win'; return 'win'; }
        s.phase = 'solved';
        return 'ok';
      },
      /** Videre til næste seddel efter en rigtig vogn. */
      next: function () { if (s.phase !== 'solved') return null; next(); return s.round; }
    };
  }
  return { create: create, GOAL: GOAL, HINT_AFTER: HINT_AFTER, MAX_EACH: MAX_EACH, MAX_ON_LIST: MAX_ON_LIST, SETS: SETS, PLAN: PLAN };
});
