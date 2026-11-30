/* Regnehelten: reglerne uden skærm og lyd, så de kan testes i Node.
   Tavlen viser en opgave, og barnet svarer ved at lægge det rigtige antal æbler i kurven.
   Først tælle, så plus, så minus. Man kan ikke tabe: et forkert svar kan bare rettes,
   og efter HINT_AFTER forkerte svar på samme opgave vises det rigtige antal som pladser i kurven. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else (root.Skolen = root.Skolen || {}).logic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var GOAL = 8, APPLES = 10, HINT_AFTER = 2;
  var PLAN = ['count', 'count', 'add', 'add', 'add', 'sub', 'sub', 'sub'];

  function create(rng) {
    rng = rng || Math.random;
    var s = { phase: 'idle', index: 0, task: null, basket: 0, misses: 0, stars: 0 };
    function int(a, b) { return a + Math.floor(rng() * (b - a + 1)); }
    function make(kind) {
      var a, b;
      if (kind === 'count') { a = int(2, 7); return { kind: kind, a: a, b: 0, answer: a }; }
      if (kind === 'add') { a = int(1, 8); b = int(1, Math.min(5, APPLES - a)); return { kind: kind, a: a, b: b, answer: a + b }; }
      a = int(3, APPLES); b = int(1, Math.min(5, a - 1)); return { kind: kind, a: a, b: b, answer: a - b };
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
  return { create: create, GOAL: GOAL, APPLES: APPLES, HINT_AFTER: HINT_AFTER, PLAN: PLAN };
});
