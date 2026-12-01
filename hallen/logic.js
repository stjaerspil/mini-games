/* Trampolinspring: reglerne uden skærm og lyd, så de kan testes i Node.
   Gymnasten hopper af sig selv på trampolinen. Trykker barnet, lige når hun lander,
   hopper hun et trin højere. Ingen tryk: et trin lavere. For tidligt tryk: samme højde.
   På vej op tager hun stjernen ved hvert nyt trin. Otte stjerner vinder. Man kan ikke tabe.
   Tiden styres udefra med step(dt), så reglerne kan testes uden ur. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else (root.Hallen = root.Hallen || {}).logic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var GOAL = 8, DEBOUNCE = 0.3;
  /** Et hops varighed i sekunder ved højde h (0..8): højere hop varer længere. */
  function dur(h) { return 0.45 + 0.17 * h; }
  /** Hvor mange sekunder før og efter landingen et tryk tæller. Bliver smallere højt oppe. */
  function win(h) { return 0.22 - 0.01 * h; }

  function create() {
    var s = { phase: 'idle', t: 0, h: 0, best: 0, S: 0, D: dur(0), A: 0, apex: false, cur: null, pending: null, lastTap: -9, ups: 0 };
    function jump(at) { s.S = at; s.D = dur(s.h); s.A = s.h; s.apex = false; s.cur = null; }
    function landing() { return s.S + s.D; }
    function decide(ev) {
      var p = s.pending, old = s.h;
      if (p.try === 'good') s.h = Math.min(GOAL, s.h + 1);
      else if (p.try === null) s.h = Math.max(0, s.h - 1);
      s.pending = null;
      if (s.h !== old) { s.D = dur(s.h); s.A = s.h; }
      ev.push({ type: 'land', result: p.try || 'none', h: s.h });
    }
    var api = {
      state: s, GOAL: GOAL, dur: dur, win: win,
      start: function () { s.phase = 'play'; s.h = 0; s.best = 0; s.pending = null; s.lastTap = -9; s.ups = 0; jump(s.t); },
      /** Lad tiden gå dt sekunder. Giver de hændelser, der skete: land, star og win. */
      step: function (dt) {
        var ev = [];
        if (s.phase === 'idle') { s.t += dt; return ev; }
        var end = s.t + dt;
        for (var guard = 0; guard < 50; guard++) {
          var next = end;
          if (s.pending) next = Math.min(next, s.pending.L + s.pending.W);
          if (!s.apex) next = Math.min(next, s.S + s.D / 2);
          next = Math.min(next, landing());
          s.t = next;
          if (s.pending && s.t >= s.pending.L + s.pending.W) { decide(ev); continue; }
          if (!s.apex && s.t >= s.S + s.D / 2) {
            s.apex = true;
            if (s.A > s.best && s.phase === 'play') {
              s.best = s.A; ev.push({ type: 'star', n: s.best });
              if (s.best >= GOAL) { s.phase = 'win'; ev.push({ type: 'win' }); }
            }
            continue;
          }
          if (s.t >= landing()) {
            var L = landing();
            if (s.phase === 'play') s.pending = { L: L, W: win(s.h), try: s.cur };
            jump(L);
            continue;
          }
          if (s.t >= end) break;
        }
        return ev;
      },
      /** Barnet trykker: 'good', 'early' eller 'ignore'. Højst ét forsøg pr. landing. */
      tap: function () {
        if (s.phase !== 'play' || s.t - s.lastTap < DEBOUNCE) return 'ignore';
        s.lastTap = s.t;
        if (s.pending && s.pending.try === null && s.t <= s.pending.L + s.pending.W) { s.pending.try = 'good'; s.ups++; return 'good'; }
        if (s.cur !== null) return 'ignore';
        if (s.t >= landing() - win(s.h)) { s.cur = 'good'; s.ups++; return 'good'; }
        s.cur = 'early';
        return 'early';
      },
      /** true, når et tryk lige nu ville tælle. Trampolinen lyser grønt imens. */
      now: function () {
        if (s.phase !== 'play') return false;
        if (s.pending && s.pending.try === null && s.t <= s.pending.L + s.pending.W) return true;
        return s.cur === null && s.t >= landing() - win(s.h);
      },
      /** Gymnastens højde over trampolinen i trin (0 i bunden, A på toppen af hoppet). */
      y: function () { var u = Math.min(1, Math.max(0, (s.t - s.S) / s.D)); return s.A * 4 * u * (1 - u); },
      /** Hvor langt (0..1) hoppet er nået; bruges til saltoen, når man har vundet. */
      u: function () { return Math.min(1, Math.max(0, (s.t - s.S) / s.D)); }
    };
    return api;
  }
  return { create: create, GOAL: GOAL, dur: dur, win: win };
});
