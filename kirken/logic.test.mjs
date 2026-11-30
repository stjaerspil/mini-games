import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
// logic.js er et almindeligt browser-script: kør det med et tomt "self" og hent Kirken.logic.
const self = {};
vm.runInNewContext(readFileSync(new URL('./logic.js', import.meta.url), 'utf8'), { self });
const logic = self.Kirken.logic;

const rngFrom = list => { let k = 0; return () => list[k++ % list.length]; };
const playRound = g => { let r; for (const n of g.state.seq.slice()) r = g.press(n); return r; };

test('første runde er ét slag, og mønsteret vokser med ét pr. klaret runde', () => {
  const g = logic.create(4);
  assert.equal(g.start().length, 1);
  for (let round = 1; round < logic.GOAL; round++) {
    const before = g.state.seq.slice();
    assert.equal(playRound(g), 'round');
    assert.equal(g.state.lit, round);
    assert.deepEqual(g.state.seq.slice(0, round), before, 'det gamle mønster bevares');
    assert.equal(g.state.seq.length, round + 1);
  }
});

test('seks klarede runder vinder, og derefter sker der ikke mere', () => {
  const g = logic.create(4);
  g.start();
  let r;
  for (let round = 0; round < logic.GOAL; round++) r = playRound(g);
  assert.equal(r, 'win');
  assert.equal(g.state.lit, logic.GOAL);
  assert.equal(g.press(0), 'ignore');
});

test('et forkert tryk koster ikke noget: samme mønster forfra', () => {
  const g = logic.create(4, rngFrom([0.1, 0.6, 0.9]));
  g.start(); playRound(g);
  const seq = g.state.seq.slice();
  assert.equal(g.press(seq[0]), 'ok');
  assert.equal(g.press((seq[1] + 1) % 4), 'miss');
  assert.deepEqual(g.state.seq, seq);
  assert.equal(g.state.pos, 0);
  assert.equal(g.state.lit, 1);
  assert.equal(playRound(g), 'round');
});

test('hjælp: efter to fejl i samme runde peges den rigtige klokke ud, og næste runde er uden hjælp', () => {
  const g = logic.create(4, rngFrom([0.1, 0.6]));
  g.start(); playRound(g);
  const seq = g.state.seq.slice(), wrong = n => (n + 1) % 4;
  assert.equal(g.hint(), -1);
  g.press(wrong(seq[0])); assert.equal(g.hint(), -1);
  g.press(wrong(seq[0])); assert.equal(g.hint(), seq[0]);
  g.press(seq[0]); assert.equal(g.hint(), seq[1]);
  assert.equal(g.press(seq[1]), 'round');
  assert.equal(g.hint(), -1);
});

test('aldrig tre ens klokker i træk, og kun gyldige klokker', () => {
  for (let run = 0; run < 200; run++) {
    const g = logic.create(4);
    g.start();
    for (let round = 0; round < logic.GOAL - 1; round++) playRound(g);
    const s = g.state.seq;
    assert.ok(s.every(n => Number.isInteger(n) && n >= 0 && n < 4));
    for (let k = 2; k < s.length; k++) assert.ok(!(s[k] === s[k - 1] && s[k] === s[k - 2]), s.join(''));
  }
});

test('tryk før start ignoreres, og start nulstiller en vundet omgang', () => {
  const g = logic.create(4);
  assert.equal(g.press(0), 'ignore');
  g.start();
  for (let round = 0; round < logic.GOAL; round++) playRound(g);
  g.start();
  assert.equal(g.state.lit, 0);
  assert.equal(g.state.won, false);
  assert.equal(g.state.seq.length, 1);
});
