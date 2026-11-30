/* Fiskeren: reglerne uden skærm og lyd, så de kan testes i Node.
   Krogen følger fingeren. Rører den en fisk eller et stykke affald, hales det op, og barnet vælger
   spand: fisk i fiskespanden, affald i skraldespanden. Man kan ikke tabe: et forkert valg slipper tingen fri igen. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else (root.Soeen = root.Soeen || {}).logic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var GOAL = 7, TRASH = 5, FISH_IN_WATER = 4, SURFACE = 400, REACH = 44, HOOK_SPEED = 620, REEL_SPEED = 700, MARGIN = 130;
  var FISH_TYPES = 3, TRASH_TYPES = 4;

  function create(rng) {
    rng = rng || Math.random;
    var nextId = 1;
    var s = { phase: 'idle', w: 800, h: 860, t: 0, hook: { x: 400, y: SURFACE + 60 }, target: { x: 400, y: SURFACE + 60 },
              items: [], caught: null, fish: 0, trash: 0 };

    function top() { return SURFACE + 150; }
    function bottom() { return s.h - 90; }
    function depth(u) { return top() + u * (bottom() - top()); }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

    function add(kind, type, anywhere) {
      var dir = rng() < 0.5 ? -1 : 1, u = rng();
      var it = { id: nextId++, kind: kind, type: type, dir: dir, u: u, phase: rng() * 6.28, cool: 0,
                 speed: kind === 'fish' ? 55 + rng() * 60 : 10 + rng() * 12,
                 x: anywhere ? rng() * s.w : (dir > 0 ? -MARGIN : s.w + MARGIN), y: 0 };
      it.y = depth(u);
      s.items.push(it);
      return it;
    }
    function fishInWater() { return s.items.filter(function (i) { return i.kind === 'fish' && i !== s.caught; }).length; }
    function refill() { while (fishInWater() < FISH_IN_WATER) add('fish', Math.floor(rng() * FISH_TYPES), false); }

    return {
      state: s, GOAL: GOAL, TRASH: TRASH, SURFACE: SURFACE,
      /** Skærmen har fået ny størrelse: w og h i spillets egne enheder. */
      resize: function (w, h) { s.w = w; s.h = h; s.items.forEach(function (i) { if (i !== s.caught) i.y = depth(i.u); }); },
      start: function () {
        s.items = []; s.caught = null; s.fish = 0; s.trash = 0; s.t = 0; s.phase = 'fish';
        for (var k = 0; k < FISH_IN_WATER; k++) add('fish', k % FISH_TYPES, true);
        for (k = 0; k < TRASH; k++) add('trash', k % TRASH_TYPES, true);
        s.hook.x = s.target.x = s.w / 2; s.hook.y = s.target.y = SURFACE + 60;
      },
      /** Fingeren peger her. */
      aim: function (x, y) { s.target.x = clamp(x, 40, s.w - 40); s.target.y = clamp(y, SURFACE + 40, s.h - 50); },
      /** Frem i tiden. Returnerer 'hooked', 'surfaced' eller null. */
      step: function (dt) {
        var ev = null; s.t += dt;
        s.items.forEach(function (i) {
          if (i === s.caught) return;
          i.cool = Math.max(0, i.cool - dt);
          i.x += i.dir * i.speed * dt;
          if (i.x > s.w + MARGIN) i.x = -MARGIN; else if (i.x < -MARGIN) i.x = s.w + MARGIN;
          var home = depth(i.u) + Math.sin(s.t * 1.3 + i.phase) * 9;
          i.y += (home - i.y) * Math.min(1, dt * 3);
        });
        if (s.phase === 'fish') {
          var dx = s.target.x - s.hook.x, dy = s.target.y - s.hook.y, d = Math.sqrt(dx * dx + dy * dy), m = HOOK_SPEED * dt;
          if (d <= m) { s.hook.x = s.target.x; s.hook.y = s.target.y; } else { s.hook.x += dx / d * m; s.hook.y += dy / d * m; }
          for (var k = 0; k < s.items.length; k++) {
            var it = s.items[k], ex = it.x - s.hook.x, ey = it.y - s.hook.y;
            if (!it.cool && ex * ex + ey * ey < REACH * REACH) { s.caught = it; s.phase = 'reel'; ev = 'hooked'; break; }
          }
        } else if (s.phase === 'reel') {
          s.hook.y = Math.max(SURFACE + 64, s.hook.y - REEL_SPEED * dt);
          s.caught.x = s.hook.x; s.caught.y = s.hook.y + 34;
          if (s.hook.y <= SURFACE + 64) { s.phase = 'sort'; ev = 'surfaced'; }
        }
        return ev;
      },
      /** Barnet vælger spand: 'fish' eller 'trash'. Returnerer 'ok', 'win', 'wrong' eller 'ignore'. */
      sort: function (bin) {
        if (s.phase !== 'sort') return 'ignore';
        var it = s.caught; s.caught = null; s.phase = 'fish';
        s.target.x = s.hook.x; s.target.y = s.hook.y;
        if (it.kind !== bin) { it.cool = 2; return 'wrong'; } // fri igen, og et øjeblik i fred for krogen
        s.items.splice(s.items.indexOf(it), 1);
        if (bin === 'trash') { s.trash++; return 'ok'; }
        s.fish++;
        if (s.fish >= GOAL) { s.phase = 'win'; return 'win'; }
        refill();
        return 'ok';
      }
    };
  }
  return { create: create, GOAL: GOAL, TRASH: TRASH, SURFACE: SURFACE, REACH: REACH };
});
