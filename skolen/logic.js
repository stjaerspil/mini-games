/* Regnehelten: reglerne uden skærm og lyd, så de kan testes i Node.
   Tavlen viser en opgave, og barnet svarer ved at lægge det rigtige antal æbler i kurven.
   Plus og minus på skift. Tallene starter ved 10 og vokser til 16 i den sidste opgave. Man kan ikke tabe: et forkert svar kan bare rettes,
   og efter HINT_AFTER forkerte svar på samme opgave vises det rigtige antal som pladser i kurven. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else (root.Skolen = root.Skolen || {}).logic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var GOAL = 8, APPLES = 16, HINT_AFTER = 2;
  var PLAN = ['add', 'sub', 'add', 'sub', 'add', 'sub', 'add', 'sub'];
  var TOP = [10, 10, 11, 12, 13, 14, 15, 16]; // det største tal i hver opgave

  function create(rng) {
    rng = rng || Math.random;
    var s = { phase: 'idle', index: 0, task: null, basket: 0, misses: 0, stars: 0 };
    function int(a, b) { return a + Math.floor(rng() * (b - a + 1)); }
    function make(kind) {
      // det største tal (summen eller det, man trækker fra) er altid opgavens top, så sværhedsgraden stiger jævnt
      var top = TOP[s.index], a, b;
      if (kind === 'add') { a = int(3, top - 2); b = top - a; return { kind: kind, a: a, b: b, answer: top }; }
      b = int(2, top - 2); return { kind: kind, a: top, b: b, answer: top - b };
    }
    function next() {
      var t, prev = s.task, tries = 0;
      do { t = make(PLAN[s.index]); } while (prev && t.answer === prev.answer && ++tries < 20); // ikke samme svar to gange i træk
      s.task = t; s.basket = 0; s.misses = 0; s.phase = 'task';
    }
    return {
      state: s, GOAL: GOAL, APPLES: APPLES,
      start: function () { s.index = 0; s.stars = 0; s.task = null; next(); return s.task; },
      /** Et æble i kurven. false, hvis kurven er fuld eller der ikke er en opgave. */
      add: function () { if (s.phase !== 'task' || s.basket >= APPLES) return false; s.basket++; return true; },
      /** Et æble tilbage på træet. */
      remove: function () { if (s.phase !== 'task' || s.basket <= 0) return false; s.basket--; return true; },
      /** Antal pladser, der skal vises som hjælp i kurven, eller 0. */
      hint: function () { return s.phase === 'task' && s.misses >= HINT_AFTER ? s.task.answer : 0; },
      /** Barnet trykker på fluebenet: 'ok', 'win', 'wrong' eller 'ignore'. */
      check: function () {
        if (s.phase !== 'task') return 'ignore';
        if (s.basket !== s.task.answer) { s.misses++; return 'wrong'; }
        s.stars++; s.index++;
        if (s.stars >= GOAL) { s.phase = 'win'; return 'win'; }
        s.phase = 'solved';
        return 'ok';
      },
      /** Videre til næste opgave efter et rigtigt svar. */
      next: function () { if (s.phase !== 'solved') return null; next(); return s.task; }
    };
  }
  return { create: create, GOAL: GOAL, APPLES: APPLES, HINT_AFTER: HINT_AFTER, PLAN: PLAN, TOP: TOP };
});
