import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
// logic.js er et almindeligt browser-script: kør det med et tomt "self" og hent Soeen.logic.
const self = {};
vm.runInNewContext(readFileSync(new URL('./logic.js', import.meta.url), 'utf8'), { self });
const logic = self.Soeen.logic;

function seeded(seed = 1) { let r = seed; return () => (r = r * 16807 % 2147483647) / 2147483647; }
const count = (g, kind) => g.state.items.filter(i => i.kind === kind).length;
/** Styr krogen hen til en ting af den ønskede slags, og hal den op. Kommer noget andet på krogen undervejs, slippes det fri igen. */
function land(g, kind) {
  for (let tries = 0; tries < 50; tries++) {
    const it = landAny(g, kind);
    if (it.kind === kind) return it;
    assert.equal(g.sort(kind), 'wrong');
  }
  assert.fail('fik aldrig den rigtige slags på krogen');
}
function landAny(g, kind) {
  for (let k = 0; k < 4000; k++) {
    if (g.state.phase === 'sort') return g.state.caught;
    const it = g.state.items.find(i => i.kind === kind && !i.cool && i.x > 40 && i.x < g.state.w - 40) ?? g.state.items[0];
    if (g.state.phase === 'fish') g.aim(it.x, it.y);
    g.step(1 / 60);
  }
  assert.fail('fik ikke noget på krogen');
}

test('start: fire fisk og fem stykker affald i vandet, alle under overfladen', () => {
  const g = logic.create(seeded());
  g.start();
  assert.equal(count(g, 'fish'), 4);
  assert.equal(count(g, 'trash'), logic.TRASH);
  assert.equal(g.state.phase, 'fish');
  for (const i of g.state.items) assert.ok(i.y > logic.SURFACE + 100 && i.y < g.state.h, `dybde ${i.y}`);
});

test('krogen følger fingeren med begrænset fart og bliver i vandet', () => {
  const g = logic.create(seeded());
  g.start(); g.state.items.length = 0;
  const x0 = g.state.hook.x;
  g.aim(x0 + 300, logic.SURFACE + 60); g.step(0.1);
  assert.ok(g.state.hook.x > x0 && g.state.hook.x < x0 + 100, 'kun et stykke af vejen på 0,1 sekund');
  for (let k = 0; k < 100; k++) g.step(0.05);
  assert.equal(g.state.hook.x, x0 + 300);
  g.aim(-500, -500);
  assert.equal(g.state.target.x, 40);
  assert.ok(g.state.target.y > logic.SURFACE, 'ikke over vandet');
  g.aim(9999, 9999);
  assert.equal(g.state.target.x, g.state.w - 40);
  assert.ok(g.state.target.y < g.state.h);
});

test('en fisk på krogen hales op, og rigtig spand tæller og sætter en ny fisk ud', () => {
  const g = logic.create(seeded(3));
  g.start();
  const fish = land(g, 'fish');
  assert.equal(fish.kind, 'fish');
  assert.ok(Math.abs(fish.y - (logic.SURFACE + 98)) < 1, 'fangsten hænger lige under båden');
  assert.equal(g.sort('fish'), 'ok');
  assert.equal(g.state.fish, 1);
  assert.equal(g.state.phase, 'fish');
  assert.equal(count(g, 'fish'), 4, 'altid fire fisk i vandet');
  assert.ok(!g.state.items.includes(fish));
});

test('affald i skraldespanden tæller, og der kommer ikke nyt affald', () => {
  const g = logic.create(seeded(4));
  g.start();
  for (let k = 1; k <= logic.TRASH; k++) {
    assert.equal(land(g, 'trash').kind, 'trash');
    assert.equal(g.sort('trash'), 'ok');
    assert.equal(g.state.trash, k);
    assert.equal(count(g, 'trash'), logic.TRASH - k);
  }
  assert.equal(g.state.fish, 0);
  assert.equal(g.state.phase, 'fish', 'ren sø, men spillet fortsætter til seks fisk');
});

test('forkert spand: intet tælles, fangsten slipper fri og får et øjeblik i fred', () => {
  const g = logic.create(seeded(5));
  g.start();
  const fish = land(g, 'fish');
  assert.equal(g.sort('trash'), 'wrong');
  assert.equal(g.state.fish + g.state.trash, 0);
  assert.ok(g.state.items.includes(fish));
  assert.equal(g.state.caught, null);
  assert.equal(g.step(1 / 60), null, 'bliver ikke fanget igen med det samme');
  const bottle = land(g, 'trash');
  assert.equal(g.sort('fish'), 'wrong');
  assert.ok(g.state.items.includes(bottle));
});

test('seks fisk vinder, og derefter sker der ikke mere', () => {
  const g = logic.create(seeded(6));
  g.start();
  let r;
  for (let k = 0; k < logic.GOAL; k++) { land(g, 'fish'); r = g.sort('fish'); }
  assert.equal(r, 'win');
  assert.equal(g.state.phase, 'win');
  assert.equal(g.sort('fish'), 'ignore');
  g.start();
  assert.equal(g.state.fish, 0);
  assert.equal(g.state.phase, 'fish');
});

test('spand-tryk tæller kun, når noget er halet op', () => {
  const g = logic.create(seeded());
  assert.equal(g.sort('fish'), 'ignore');
  g.start();
  assert.equal(g.sort('fish'), 'ignore');
  assert.equal(g.sort('trash'), 'ignore');
});

test('fisk svømmer ud af den ene side og ind af den anden; ny skærmstørrelse holder dem i vandet', () => {
  const g = logic.create(seeded(7));
  g.start(); g.state.phase = 'idle';
  for (let k = 0; k < 3000; k++) g.step(0.05);
  for (const i of g.state.items) assert.ok(i.x >= -131 && i.x <= g.state.w + 131, `x ${i.x}`);
  g.resize(1430, 860);
  for (const i of g.state.items) assert.ok(i.y > logic.SURFACE + 100 && i.y < 860 - 80, `dybde ${i.y}`);
  g.resize(800, 1731);
  assert.ok(g.state.items.some(i => i.y > 900), 'søen er dybere i højformat');
});
