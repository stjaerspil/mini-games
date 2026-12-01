import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
// logic.js er et almindeligt browser-script: kør det med et tomt "self" og hent Tavernaen.logic.
const self = {};
vm.runInNewContext(readFileSync(new URL('./logic.js', import.meta.url), 'utf8'), { self });
const logic = self.Tavernaen.logic;

function seeded(seed = 1) { let r = seed; return () => (r = r * 16807 % 2147483647) / 2147483647; }
function solve(g) { g.empty(); for (const c of logic.RECIPE[g.state.target]) g.pour(c); return g.check(); }

test('en omgang er otte gæster: to rene farver og så seks blandinger med alle fem', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const g = logic.create(seeded(seed));
    const want = [g.start()], guests = [g.state.guest];
    for (let k = 1; k < logic.GOAL; k++) { assert.equal(solve(g), 'ok'); want.push(g.next()); guests.push(g.state.guest); }
    assert.equal(solve(g), 'win');
    assert.ok(want.slice(0, 2).every(c => logic.BASIC.includes(c)), want.join());
    assert.ok(want.slice(2).every(c => logic.MIXES.includes(c)), want.join());
    assert.equal(new Set(want.slice(2)).size, 5, 'alle fem blandinger');
    want.forEach((c, k) => k && assert.notEqual(c, want[k - 1], 'ikke samme farve to gange i træk'));
    guests.forEach((c, k) => k && assert.notEqual(c, guests[k - 1], 'ny gæst hver gang'));
  }
});

test('farverne blandes som i virkeligheden, og opskrifterne giver den farve, gæsten vil have', () => {
  assert.equal(logic.mixOf('roed', 'gul'), 'orange');
  assert.equal(logic.mixOf('gul', 'roed'), 'orange');
  assert.equal(logic.mixOf('gul', 'blaa'), 'groen');
  assert.equal(logic.mixOf('blaa', 'roed'), 'lilla');
  assert.equal(logic.mixOf('hvid', 'roed'), 'lyseroed');
  assert.equal(logic.mixOf('blaa', 'hvid'), 'lyseblaa');
  assert.equal(logic.mixOf('gul', 'hvid'), 'lysegul');
  for (const a of logic.BOTTLES) for (const b of logic.BOTTLES) assert.ok(logic.mixOf(a, b), `${a}+${b}`);
  for (const [c, r] of Object.entries(logic.RECIPE)) assert.equal(logic.mixOf(r[0], r[1]), c);
});

test('glasset: to hæld, så er det fuldt, og det kan tømmes', () => {
  const g = logic.create(seeded());
  assert.equal(g.pour('roed'), false, 'ingen gæst endnu');
  g.start();
  assert.equal(g.empty(), false, 'tomt glas');
  assert.equal(g.pour('lilla'), false, 'ingen lilla flaske');
  assert.equal(g.pour('roed'), true);
  assert.equal(g.mix(), 'roed');
  assert.equal(g.pour('gul'), true);
  assert.equal(g.mix(), 'orange');
  assert.equal(g.pour('blaa'), false, 'fuldt');
  assert.equal(g.empty(), true);
  assert.equal(g.mix(), null);
});

test('forkert glas koster ikke noget, og efter to forkerte vises de to flasker', () => {
  const g = logic.create(seeded(2));
  const want = g.start();
  g.pour(logic.RECIPE[want][0]);
  assert.equal(g.check(), 'wrong', 'halvt glas');
  assert.equal(g.hint(), null);
  g.pour(want === 'gul' ? 'blaa' : 'gul');
  assert.equal(g.check(), 'wrong');
  assert.deepEqual([...g.hint()], [...logic.RECIPE[want]]);
  assert.equal(g.state.stars, 0);
  assert.equal(g.state.target, want, 'samme gæst');
  assert.equal(g.state.glass.length, 2, 'glasset bliver stående');
  assert.equal(solve(g), 'ok');
  assert.equal(g.hint(), null);
  g.next();
  assert.equal(g.hint(), null, 'næste gæst er uden hjælp');
  assert.equal(g.mix(), null, 'glasset er tomt igen');
});

test('næste gæst kommer først efter et rigtigt glas, og start nulstiller en vundet omgang', () => {
  const g = logic.create(seeded(3));
  g.start();
  assert.equal(g.next(), null);
  for (let k = 0; k < logic.GOAL; k++) { solve(g); assert.equal(g.pour('roed'), false, 'ikke flere hæld efter servering'); g.next(); }
  assert.equal(g.state.phase, 'win');
  assert.equal(g.check(), 'ignore');
  g.start();
  assert.equal(g.state.stars, 0);
  assert.ok(logic.BASIC.includes(g.state.target));
});
