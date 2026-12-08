// Stjær Spillet: fælles top til minispillene.
//   StjaerUI.start(document.getElementById("top"), { punkter: [...] }).then(function (mig) { ... });
// Tegner den fælles top fra stjaer-top.js: tilbage-pil (ét skridt tilbage, se StjaerTop.tilbage) og burgermenu (spiller, lyd, spillets egne punkter).
// Spillet virker også uden login og hvis portalen ikke svarer: så er mig = { loggedIn: false, player: null }.
(function (global) {
  "use strict";

  function start(top, valg) { return global.StjaerTop.start(top, valg); }

  global.StjaerUI = { start: start };
})(window);
