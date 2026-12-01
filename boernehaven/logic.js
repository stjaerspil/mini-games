/* Hulebyggeren: reglerne uden skærm og lyd, så de kan testes i Node.
   Hver hule er en tegning med stiplede pladser. Barnet trækker brikker (pinde, tæppe, lagen, puder,
   kasser, dæk og flag) fra kassen ned på den plads, der har samme form. Seks huler, fra 3 til 8 brikker,
   og de sidste tre har ekstra brikker, der ikke skal bruges. Man kan ikke tabe: en forkert brik
   hopper bare tilbage, og efter HINT_AFTER forkerte i samme hule lyser de pladser, en brik passer til. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else (root.Boernehaven = root.Boernehaven || {}).logic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var HINT_AFTER = 2;
  // Pladserne står i den rækkefølge, de tegnes (bagerst først). x,y er midten i forhold til hulens fod.
  var DENS = [
    { slots: [['pind-v', -62, -169], ['pind-h', 62, -169], ['flag', 40, -400]], extra: [] },
    { slots: [['pind-v', -62, -169], ['pind-h', 62, -169], ['taeppe', 0, -150], ['flag', 40, -400]], extra: [] },
    { slots: [['pind-k', -150, -100], ['pind-k', 150, -100], ['pind-l', 0, -200], ['lagen', 0, -100], ['pude', 0, -28]], extra: [] },
    { slots: [['pind-k', -150, -100], ['pind-k', 150, -100], ['pind-l', 0, -200], ['lagen', 0, -100], ['pude', 0, -28], ['flag', 190, -311]], extra: ['taeppe'] },
    { slots: [['pind-v', -62, -169], ['pind-h', 62, -169], ['daek', -230, -55], ['daek', 230, -55], ['taeppe', 0, -150], ['pude', 0, -28], ['flag', 40, -400]], extra: ['kasse'] },
    { slots: [['kasse', -150, -55], ['kasse', 150, -55], ['pind-k', -150, -210], ['pind-k', 150, -210], ['pind-l', 0, -310], ['lagen', 0, -210], ['pude', 0, -28], ['flag', 190, -421]], extra: ['daek', 'taeppe'] }
  ];
  var GOAL = DENS.length;

  function create(rng) {
    rng = rng || Math.random;
    var s = { phase: 'idle', index: 0, slots: [], tray: [], misses: 0, stars: 0 };
    function shuffle(a) { a = a.slice(); for (var k = a.length - 1; k > 0; k--) { var j = Math.floor(rng() * (k + 1)), t = a[k]; a[k] = a[j]; a[j] = t; } return a; }
    function round() {
      var d = DENS[s.index];
      s.slots = d.slots.map(function (x, k) { return { id: k, type: x[0], x: x[1], y: x[2], filled: false }; });
      s.tray = shuffle(d.slots.map(function (x) { return x[0]; }).concat(d.extra)).map(function (t, k) { return { id: k, type: t, used: false }; });
      s.misses = 0; s.phase = 'build';
    }
    function piece(id) { return s.tray.filter(function (p) { return p.id === id; })[0]; }
    function slot(id) { return s.slots.filter(function (p) { return p.id === id; })[0]; }
    return {
      state: s, GOAL: GOAL,
      start: function () { s.index = 0; s.stars = 0; round(); },
      /** Læg brik pid på plads sid: 'ok', 'done' (hulen er færdig), 'win', 'wrong' eller 'ignore'. */
      place: function (pid, sid) {
        var p = piece(pid), sl = slot(sid);
        if (s.phase !== 'build' || !p || !sl || p.used || sl.filled) return 'ignore';
        if (p.type !== sl.type) { s.misses++; return 'wrong'; }
        p.used = true; sl.filled = true;
        if (s.slots.some(function (x) { return !x.filled; })) return 'ok';
        s.stars++; s.index++;
        if (s.stars >= GOAL) { s.phase = 'win'; return 'win'; }
        s.phase = 'done';
        return 'done';
      },
      /** De tomme pladser, brik pid passer på. */
      fits: function (pid) { var p = piece(pid); return p ? s.slots.filter(function (x) { return !x.filled && x.type === p.type; }).map(function (x) { return x.id; }) : []; },
      /** true, når pladserne skal lyse som hjælp. */
      hint: function () { return s.phase === 'build' && s.misses >= HINT_AFTER; },
      /** Næste hule efter en færdig hule. */
      next: function () { if (s.phase !== 'done') return false; round(); return true; }
    };
  }
  return { create: create, GOAL: GOAL, HINT_AFTER: HINT_AFTER, DENS: DENS };
});
