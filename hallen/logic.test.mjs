import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
// logic.js er et almindeligt browser-script: kør det med et tomt "self" og hent Hallen.logic.
const self = {};
vm.runInNewContext(readFileSync(new URL('./logic.js', import.meta.url), 'utf8'), { self });
const logic = self.Hallen.logic;
const DT = 1 / 60;

/** Kør tiden frem, og tryk første gang trampolinen lyser (eller aldrig). Giver alle hændelser. */
function run(g, secs, { press = true, offset = 0 } = {}) {
  const ev = []; let waitUntil = -1;
  for (let k = 0; k < secs / DT; k++) {
    if (press && g.now() && waitUntil < 0) waitUntil = g.state.t + offset;
    if (waitUntil >= 0 && g.state.t >= waitUntil) { g.tap(); waitUntil = -1; }
    ev.push(...g.step(DT));
  }
  return ev;
}

test('rigtige tryk får gymnasten op ét trin pr. hop, og otte stjerner vinder', () => {
  const g = logic.create();
  g.start();
  const ev = run(g, 30);
  const stars = ev.filter(e => e.type === 'star').map(e => e.n);
  assert.deepEqual(stars, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(ev.filter(e => e.type === 'win').length, 1);
  assert.equal(g.state.phase, 'win');
  assert.equal(g.tap(), 'ignore', 'færdig');
});

test('uden tryk falder hun et trin pr. hop ned til bunden, men stjernerne bliver', () => {
  const g = logic.create();
  g.start();
  run(g, 0); // ingen tid
  let ev = [];
  while (g.state.best < 3) ev.push(...run(g, DT * 2));
  ev = run(g, 12, { press: false });
  const lands = ev.filter(e => e.type === 'land');
  assert.ok(lands.length >= 3);
  assert.ok(lands.every(e => e.result === 'none'));
  assert.equal(g.state.h, 0);
  assert.equal(g.state.best, 3, 'stjerner mistes ikke');
});

test('for tidligt tryk giver samme højde, og der tæller kun ét tryk pr. landing', () => {
  const g = logic.create();
  g.start();
  while (g.state.h < 2) run(g, DT);
  const h = g.state.h;
  while (g.now()) g.step(DT); // vent til vinduet er lukket og et nyt hop er i gang
  while (g.state.pending) g.step(DT);
  while (g.state.t - g.state.S < g.state.D * 0.4) g.step(DT);
  assert.equal(g.tap(), 'early');
  for (let k = 0; k < 20; k++) g.step(DT); // efter pausen for dobbelttryk, men stadig i samme hop
  assert.ok(g.state.t < g.state.S + g.state.D);
  assert.equal(g.tap(), 'ignore', 'man kan ikke prøve igen i samme hop');
  assert.equal(g.now(), false, 'trampolinen lyser ikke efter et forsøg');
  const ev = [];
  while (!ev.some(e => e.type === 'land')) ev.push(...g.step(DT));
  assert.equal(ev.find(e => e.type === 'land').result, 'early');
  assert.equal(g.state.h, h);
});

test('et tryk lige efter landingen tæller også, og vinduet bliver smallere højt oppe', () => {
  assert.ok(logic.win(0) > logic.win(8));
  assert.ok(logic.win(8) >= 0.14, 'stadig til at ramme for et barn');
  assert.ok(logic.dur(8) > logic.dur(1), 'høje hop varer længere');
  const g = logic.create();
  g.start();
  const ev = run(g, 8, { offset: 0.3 }); // venter lidt, så trykket kommer efter landingen
  const lands = ev.filter(e => e.type === 'land');
  assert.ok(lands.some(e => e.result === 'good'), JSON.stringify(lands.slice(0, 4)));
});

test('dobbelttryk tæller kun én gang, og start nulstiller', () => {
  const g = logic.create();
  assert.equal(g.tap(), 'ignore', 'ikke startet');
  g.start();
  while (!g.now()) g.step(DT);
  assert.equal(g.tap(), 'good');
  g.step(0.1);
  assert.equal(g.tap(), 'ignore', 'for tæt på forrige tryk');
  run(g, 30);
  assert.equal(g.state.phase, 'win');
  g.start();
  assert.equal(g.state.best, 0);
  assert.equal(g.state.h, 0);
  assert.equal(g.state.phase, 'play');
});

test('højden følger en bue: 0 i bunden og toppen midt i hoppet', () => {
  const g = logic.create();
  g.start();
  while (g.state.h < 3) run(g, DT);
  while (g.state.pending) g.step(DT);
  const S = g.state.S, D = g.state.D;
  while (g.state.t < S + D / 2 - DT / 2) g.step(DT);
  assert.ok(Math.abs(g.y() - g.state.A) < 0.05, `${g.y()} ${g.state.A}`);
});
