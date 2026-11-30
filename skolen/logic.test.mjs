import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
// logic.js er et almindeligt browser-script: kør det med et tomt "self" og hent Skolen.logic.
const self = {};
vm.runInNewContext(readFileSync(new URL('./logic.js', import.meta.url), 'utf8'), { self });
const logic = self.Skolen.logic;

function seeded(seed = 1) { let r = seed; return () => (r = r * 16807 % 2147483647) / 2147483647; }
function solve(g) { while (g.state.basket < g.state.task.answer) g.add(); while (g.state.basket > g.state.task.answer) g.remove(); return g.check(); }

test('en omgang er otte opgaver: to tælle, tre plus, tre minus', () => {
  const g = logic.create(seeded());
  const kinds = [g.start().kind];
  for (let k = 1; k < logic.GOAL; k++) { assert.equal(solve(g), 'ok'); kinds.push(g.next().kind); }
  assert.deepEqual(kinds, ['count', 'count', 'add', 'add', 'add', 'sub', 'sub', 'sub']);
  assert.equal(solve(g), 'win');
  assert.equal(g.state.stars, 8);
  assert.equal(g.check(), 'ignore');
  assert.equal(g.add(), false);
});

test('alle opgaver regner rigtigt og har et svar mellem 1 og 10', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const g = logic.create(seeded(seed));
    let t = g.start(), prev = null;
    for (let k = 0; k < logic.GOAL; k++) {
      const want = t.kind === 'count' ? t.a : t.kind === 'add' ? t.a + t.b : t.a - t.b;
      assert.equal(t.answer, want);
      assert.ok(t.answer >= 1 && t.answer <= logic.APPLES, `${t.kind} ${t.a} ${t.b}`);
      assert.ok(t.a >= 1 && t.a <= 10 && t.b >= 0 && t.b <= 5);
      if (t.kind !== 'count') assert.ok(t.b >= 1);
      if (prev !== null) assert.notEqual(t.answer, prev, 'ikke samme svar to gange i træk');
      prev = t.answer;
      solve(g); t = g.next() ?? t;
    }
  }
});

test('kurven: højst ti æbler, og man kan lægge tilbage', () => {
  const g = logic.create(seeded());
  assert.equal(g.add(), false, 'ingen opgave endnu');
  g.start();
  assert.equal(g.remove(), false, 'tom kurv');
  for (let k = 0; k < 10; k++) assert.equal(g.add(), true);
  assert.equal(g.add(), false);
  assert.equal(g.state.basket, 10);
  assert.equal(g.remove(), true);
  assert.equal(g.state.basket, 9);
});

test('forkert svar koster ikke noget, og efter to forkerte vises det rigtige antal som hjælp', () => {
  const g = logic.create(seeded(2));
  const t = g.start();
  for (let k = 0; k < (t.answer === 10 ? 9 : t.answer + 1); k++) g.add();
  assert.equal(g.check(), 'wrong');
  assert.equal(g.state.stars, 0);
  assert.equal(g.hint(), 0);
  assert.equal(g.state.task, t, 'samme opgave');
  assert.equal(g.check(), 'wrong');
  assert.equal(g.hint(), t.answer);
  assert.equal(solve(g), 'ok');
  assert.equal(g.hint(), 0);
  g.next();
  assert.equal(g.hint(), 0, 'næste opgave er uden hjælp');
  assert.equal(g.state.basket, 0, 'kurven er tom igen');
});

test('tom kurv er et forkert svar, og næste opgave kommer først efter et rigtigt svar', () => {
  const g = logic.create(seeded(3));
  g.start();
  assert.equal(g.check(), 'wrong');
  assert.equal(g.next(), null);
  solve(g);
  assert.equal(g.state.phase, 'solved');
  assert.equal(g.add(), false, 'ikke flere æbler, mens svaret vises');
  assert.ok(g.next());
});

test('start nulstiller en vundet omgang', () => {
  const g = logic.create(seeded(4));
  g.start();
  for (let k = 0; k < logic.GOAL; k++) { solve(g); g.next(); }
  assert.equal(g.state.phase, 'win');
  g.start();
  assert.equal(g.state.stars, 0);
  assert.equal(g.state.task.kind, 'count');
});
