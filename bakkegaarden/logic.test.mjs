import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
// logic.js er et almindeligt browser-script: kør det med et tomt "self" og hent Bakkegaarden.logic.
const self = {};
vm.runInNewContext(readFileSync(new URL('./logic.js', import.meta.url), 'utf8'), { self });
const logic = self.Bakkegaarden.logic;

/** Mal billedet af, som et barn der ser godt efter. */
function paint(g) {
  let r;
  for (const c of g.used()) { g.pick(c); g.state.target.forEach((t, k) => { if (t === c) r = g.tap(k); }); }
  return r;
}

test('seks billeder fra 3x3 til 5x5 og fra én til tre farver', () => {
  const g = logic.create();
  g.start();
  const sizes = [], colors = [];
  for (let k = 0; k < logic.GOAL; k++) {
    sizes.push(g.state.n); colors.push(g.used().length);
    assert.equal(g.state.target.length, g.state.n * g.state.n);
    assert.ok(g.state.grid.every(c => c === '.'), 'skærmen starter hvid');
    assert.equal(paint(g), k < logic.GOAL - 1 ? 'done' : 'win');
    if (k < logic.GOAL - 1) assert.equal(g.next(), true);
  }
  assert.deepEqual(sizes, [3, 4, 4, 5, 5, 5]);
  assert.deepEqual(colors, [1, 1, 2, 2, 3, 3]);
  assert.equal(g.state.stars, 6);
  assert.equal(g.state.phase, 'win');
});

test('alle billeder er kvadratiske og bruger kun kendte farver', () => {
  for (const p of logic.PICS) {
    assert.ok(p.every(row => row.length === p.length));
    assert.ok(p.join('').split('').every(c => c === '.' || logic.COLORS.includes(c)));
  }
});

test('samme farve igen gør feltet hvidt, og en ny farve maler ovenpå', () => {
  const g = logic.create();
  g.start(); // .y. / yyy / .y.
  g.pick('r');
  assert.equal(g.tap(1), 'paint');
  assert.equal(g.state.grid[1], 'r');
  g.pick('y');
  assert.equal(g.tap(1), 'paint', 'gul ovenpå rød');
  assert.equal(g.state.grid[1], 'y');
  assert.equal(g.tap(1), 'erase');
  assert.equal(g.state.grid[1], '.');
  assert.equal(g.pick('lilla'), false);
  assert.equal(g.tap(99), 'ignore');
});

test('hjælp efter tre forkerte tryk, og hjælpen viser de felter, der ikke passer', () => {
  const g = logic.create();
  g.start();
  g.pick('y');
  g.tap(0); g.tap(1);       // 0 er forkert, 1 er rigtigt
  assert.equal(g.hint(), false);
  g.tap(2); g.tap(1);       // 2 forkert, 1 slettet igen = forkert
  assert.equal(g.hint(), true);
  assert.deepEqual([...g.diff()].sort(), [0, 1, 2, 3, 4, 5, 7].sort());
  g.tap(0); g.tap(2);       // ret de forkerte
  assert.deepEqual([...g.diff()], [1, 3, 4, 5, 7]);
});

test('næste billede først når billedet er færdigt, og intet sker før start', () => {
  const g = logic.create();
  assert.equal(g.tap(0), 'ignore');
  g.start();
  assert.equal(g.next(), false);
  paint(g);
  assert.equal(g.tap(0), 'ignore', 'ikke flere tryk, mens billedet fejres');
  assert.equal(g.next(), true);
  assert.equal(g.state.n, 4);
  assert.equal(g.hint(), false);
  g.start();
  assert.equal(g.state.stars, 0);
  assert.equal(g.state.n, 3);
});
