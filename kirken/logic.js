/* Klokkeringeren: selve reglerne, uden skærm og lyd, så de kan testes i Node.
   Mønsteret vokser med én klokke pr. runde. Fejl koster ikke noget: samme mønster vises igen,
   og efter HINT_AFTER fejl i samme runde lyser den rigtige klokke som hjælp. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else (root.Kirken = root.Kirken || {}).logic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var GOAL = 6, HINT_AFTER = 2;

  function create(bells, rng) {
    rng = rng || Math.random;
    var s = { seq: [], pos: 0, misses: 0, lit: 0, won: false };
    function grow() {
      var n, last = s.seq[s.seq.length - 1], prev = s.seq[s.seq.length - 2];
      do { n = Math.floor(rng() * bells); } while (n === last && n === prev); // aldrig tre ens i træk
      s.seq.push(n); s.pos = 0; s.misses = 0;
    }
    return {
      state: s,
      goal: GOAL,
      /** Ny omgang: ét slag i mønsteret. */
      start: function () { s.seq = []; s.lit = 0; s.won = false; grow(); return s.seq.slice(); },
      /** Den klokke, der skal lyse som hjælp, eller -1. */
      hint: function () { return s.misses >= HINT_AFTER ? s.seq[s.pos] : -1; },
      /** Et tryk: 'ok' (videre i mønsteret), 'round' (runden klaret), 'win' (alle lys tændt) eller 'miss'. */
      press: function (n) {
        if (s.won || !s.seq.length) return 'ignore';
        if (n !== s.seq[s.pos]) { s.misses++; s.pos = 0; return 'miss'; }
        s.pos++;
        if (s.pos < s.seq.length) return 'ok';
        s.lit = s.seq.length;
        if (s.lit >= GOAL) { s.won = true; return 'win'; }
        grow();
        return 'round';
      }
    };
  }
  return { create: create, GOAL: GOAL, HINT_AFTER: HINT_AFTER };
});
