import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
// logic.js er et almindeligt browser-script: kør det med et tomt "self" og hent Brugsen.logic.
const self = {};
vm.runInNewContext(readFileSync(new URL('./logic.js', import.meta.url), 'utf8'), { self });
const logic = self.Brugsen.logic;

function seeded(seed = 1) { let r = seed; return () => (r = r * 16807 % 2147483647) / 2147483647; }
function fill(g) { const r = g.state.round; for (const id of r.ids) while ((g.state.cart[id] || 0) < r.need[id]) g.add(id); }
const solve = g => { fill(g); return g.check(); };

test('en omgang er seks sedler: dagligvarer, pant og slik', () => {
  const g = logic.create(seeded());
  const sets = [g.start().set];
  for (let k = 1; k < logic.GOAL; k++) { assert.equal(solve(g), 'ok'); sets.push(g.next().set); }
  assert.deepEqual(sets, ['varer', 'varer', 'pant', 'varer', 'slik', 'slik']);
  assert.equal(solve(g), 'win');
  assert.equal(g.state.stars, 6);
  assert.equal(g.check(), 'ignore');
  assert.equal(g.add('bamse'), false);
});

test('sedlerne vokser fra 5 til 16 varer, højst seks af hver, og alt på sedlen står på hylden', () => {
  assert.deepEqual([...logic.PLAN].map(p => p.total), [5, 7, 9, 11, 13, 16]);
  for (let seed = 1; seed <= 300; seed++) {
    const g = logic.create(seeded(seed));
    let r = g.start();
    for (let k = 0; k < logic.GOAL; k++) {
      const p = logic.PLAN[k], counts = r.ids.map(id => r.need[id]);
      assert.equal(r.ids.length, p.types);
      assert.equal(new Set(r.ids).size, p.types, 'forskellige varer');
      assert.equal(counts.reduce((a, b) => a + b, 0), p.total);
      assert.ok(counts.every(n => n >= 1 && n <= logic.MAX_ON_LIST), JSON.stringify(r.need));
      assert.ok(r.ids.every(id => r.shelf.includes(id)));
      assert.equal(r.shelf.length, 6);
      solve(g); r = g.next() ?? r;
    }
  }
});

test('vognen: varer kan lægges i og tages op igen, og kun varer fra hylden', () => {
  const g = logic.create(seeded());
  assert.equal(g.add('maelk'), false, 'ingen seddel endnu');
  g.start();
  assert.equal(g.add('bamse'), false, 'slik står ikke på hylden med dagligvarer');
  assert.equal(g.remove('maelk'), false, 'ikke i vognen');
  for (let k = 0; k < logic.MAX_EACH; k++) assert.equal(g.add('maelk'), true);
  assert.equal(g.add('maelk'), false, 'ikke flere end ni af samme vare');
  g.add('ost');
  assert.deepEqual([...g.state.order], ['maelk', 'ost']);
  assert.equal(g.remove('ost'), true);
  assert.deepEqual([...g.state.order], ['maelk']);
  assert.equal(g.state.cart.ost, undefined);
});

test('forkert vogn koster ikke noget: for mange, for få og varer uden for sedlen er alle forkerte', () => {
  const g = logic.create(seeded(2));
  const r = g.start(), [a, b] = r.ids, extra = r.shelf.find(id => !r.ids.includes(id));
  assert.equal(g.check(), 'wrong', 'tom vogn');
  assert.deepEqual([...g.wrong()], [a, b]);
  fill(g); g.add(a);
  assert.deepEqual([...g.wrong()], [a], 'en for meget');
  g.remove(a); g.add(extra);
  assert.deepEqual([...g.wrong()], [extra], 'en vare, der ikke står på sedlen');
  assert.equal(g.hint(), false);
  assert.equal(g.check(), 'wrong');
  assert.equal(g.hint(), true, 'hjælp efter to forkerte');
  assert.equal(g.state.stars, 0);
  assert.equal(g.state.round, r, 'samme seddel');
  g.remove(extra);
  assert.equal(g.check(), 'ok');
  g.next();
  assert.equal(g.hint(), false, 'næste seddel er uden hjælp');
  assert.deepEqual({ ...g.state.cart }, {}, 'vognen er tom igen');
});

test('næste seddel kommer først efter en rigtig vogn, og start nulstiller en vundet omgang', () => {
  const g = logic.create(seeded(3));
  g.start();
  assert.equal(g.next(), null);
  for (let k = 0; k < logic.GOAL; k++) { solve(g); assert.equal(g.add(g.state.round.shelf[0]), false, 'ikke flere varer efter kassen'); g.next(); }
  assert.equal(g.state.phase, 'win');
  g.start();
  assert.equal(g.state.stars, 0);
  assert.equal(g.state.round.set, 'varer');
});
