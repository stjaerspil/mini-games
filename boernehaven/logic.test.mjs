import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
// logic.js er et almindeligt browser-script: kør det med et tomt "self" og hent Boernehaven.logic.
const self = {};
vm.runInNewContext(readFileSync(new URL('./logic.js', import.meta.url), 'utf8'), { self });
const logic = self.Boernehaven.logic;

function seeded(seed = 1) { let r = seed; return () => (r = r * 16807 % 2147483647) / 2147483647; }
/** Byg hulen færdig, som et barn der ser på formerne. */
function build(g) {
  let r;
  for (const sl of g.state.slots.filter(x => !x.filled)) {
    const p = g.state.tray.find(x => !x.used && x.type === sl.type);
    r = g.place(p.id, sl.id);
  }
  return r;
}

test('seks huler med 3, 4, 5, 6, 7 og 8 brikker, og ekstra brikker i de sidste tre', () => {
  const g = logic.create(seeded());
  g.start();
  const counts = [], extras = [];
  for (let k = 0; k < logic.GOAL; k++) {
    counts.push(g.state.slots.length); extras.push(g.state.tray.length - g.state.slots.length);
    const r = build(g);
    assert.equal(r, k < logic.GOAL - 1 ? 'done' : 'win');
    if (k < logic.GOAL - 1) assert.equal(g.next(), true);
  }
  assert.deepEqual(counts, [3, 4, 5, 6, 7, 8]);
  assert.deepEqual(extras, [0, 0, 0, 1, 1, 2]);
  assert.equal(g.state.stars, 6);
  assert.equal(g.state.phase, 'win');
});

test('kassen har netop de brikker, hulen skal bruge, plus de ekstra, og blandes', () => {
  const orders = new Set();
  for (let seed = 1; seed <= 50; seed++) {
    const g = logic.create(seeded(seed));
    g.start();
    for (let k = 0; k < logic.GOAL; k++) {
      const need = g.state.slots.map(x => x.type).sort(), have = g.state.tray.map(x => x.type);
      const extra = [...logic.DENS[k].extra];
      assert.deepEqual([...have].sort(), [...need, ...extra].sort());
      if (k === 5) orders.add(have.join());
      build(g); g.next();
    }
  }
  assert.ok(orders.size > 10, 'kassen er blandet forskelligt hver gang');
});

test('en brik passer kun på en plads med samme form, og to ens brikker kan bytte plads', () => {
  const g = logic.create(seeded(2));
  g.start();
  const [a, b, flag] = g.state.slots; // pind-v, pind-h, flag
  const pv = g.state.tray.find(x => x.type === 'pind-v'), ph = g.state.tray.find(x => x.type === 'pind-h');
  assert.equal(g.place(pv.id, b.id), 'wrong', 'skrå den forkerte vej');
  assert.equal(g.place(pv.id, flag.id), 'wrong');
  assert.equal(g.hint(), true, 'hjælp efter to forkerte');
  assert.deepEqual([...g.fits(pv.id)], [a.id]);
  assert.equal(g.place(pv.id, a.id), 'ok');
  assert.equal(g.place(pv.id, a.id), 'ignore', 'brugt');
  assert.deepEqual([...g.fits(ph.id)], [b.id]);
  for (let k = 0; k < 5; k++) { build(g); g.next(); } // frem til hule 6 med to kasser
  const crates = g.state.tray.filter(x => x.type === 'kasse'), cs = g.state.slots.filter(x => x.type === 'kasse');
  assert.equal(g.place(crates[0].id, cs[1].id), 'ok', 'ens brikker kan bruges på begge pladser');
  assert.deepEqual([...g.fits(crates[1].id)], [cs[0].id]);
  assert.equal(g.hint(), false, 'ny hule, ingen hjælp endnu');
});

test('næste hule kommer først, når hulen er færdig, og start nulstiller', () => {
  const g = logic.create(seeded(3));
  assert.equal(g.place(0, 0), 'ignore', 'ikke startet');
  g.start();
  assert.equal(g.next(), false);
  build(g);
  assert.equal(g.state.phase, 'done');
  assert.equal(g.place(g.state.tray[0].id, 0), 'ignore', 'ikke flere brikker, mens hulen fejres');
  assert.equal(g.next(), true);
  g.start();
  assert.equal(g.state.stars, 0);
  assert.equal(g.state.slots.length, 3);
});
