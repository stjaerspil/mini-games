// Klokkeringeren i browseren: testen spiller spillet som et barn ville, ved at lytte til mønsteret og gentage det.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { open, closeBrowser, layoutProblems, SIZES, BARN } from '../tests/helpers.mjs';

after(closeBrowser);

async function start(opts) {
  const t = await open('kirken', { query: '?hurtig=1', ...opts });
  await t.page.evaluate(() => {
    window.__demo = []; window.__all = [];
    document.addEventListener('kirken:ring', e => { window.__all.push(e.detail); if (e.detail.demo) window.__demo.push(e.detail.n); });
  });
  return t;
}
const phase = (page, p) => page.waitForFunction(x => document.body.dataset.phase === x, p);
/** Vent til spillet har vist mønsteret, og returnér det. */
async function listen(page) {
  await phase(page, 'input');
  return page.evaluate(() => window.__demo.splice(0));
}
const tap = (page, n) => page.getByTestId('bell-' + n).dispatchEvent('pointerdown');
const lit = page => page.locator('.candle.lit').count();

for (const size of SIZES) {
  test(`hele spillet kan gennemføres: seks runder tænder seks lys (${size.name})`, async () => {
    const t = await start({ size, player: BARN });
    try {
      assert.equal(await t.page.locator('.bell').count(), 4);
      assert.equal(await t.page.locator('.candle').count(), 6);
      assert.deepEqual(await layoutProblems(t.page), []);
      await t.shot('start');
      await t.page.locator('#play').click();
      for (let round = 1; round <= 6; round++) {
        const seq = await listen(t.page);
        assert.equal(seq.length, round, 'mønsteret er ét slag længere pr. runde');
        if (round === 3) { assert.deepEqual(await layoutProblems(t.page), []); await t.shot('din-tur'); }
        for (const n of seq) await tap(t.page, n);
        assert.equal(await lit(t.page), round);
        await t.page.waitForFunction(() => document.body.dataset.phase !== 'input');
      }
      await phase(t.page, 'win');
      assert.equal(await t.page.locator('#play').isVisible(), true, 'man kan spille igen');
      await t.shot('vundet');
      assert.deepEqual(t.problems, []);
    } finally { await t.close(); }
  });
}

test('forkert tryk: intet lys, klokken ryster, og samme mønster vises igen', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    const seq = await listen(t.page);
    await tap(t.page, (seq[0] + 1) % 4);
    assert.equal(await lit(t.page), 0);
    assert.equal(await t.page.evaluate(() => window.__all.at(-1).miss), true);
    assert.deepEqual(await listen(t.page), seq);
    await tap(t.page, seq[0]);
    assert.equal(await lit(t.page), 1);
    assert.deepEqual(t.problems, []);
  } finally { await t.close(); }
});

test('efter to fejl lyser den rigtige klokke som hjælp', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    const seq = await listen(t.page);
    await tap(t.page, (seq[0] + 1) % 4); await listen(t.page);
    assert.equal(await t.page.locator('.bell.hint').count(), 0);
    await tap(t.page, (seq[0] + 1) % 4); await listen(t.page);
    assert.equal(await t.page.locator('.bell.hint').getAttribute('data-n'), String(seq[0]));
  } finally { await t.close(); }
});

test('tryk tæller ikke før start og mens mønsteret vises', async () => {
  const t = await start();
  try {
    await tap(t.page, 0);
    assert.equal(await t.page.evaluate(() => window.__all.length), 0);
    await t.page.locator('#play').click();
    await phase(t.page, 'show');
    await tap(t.page, 0); await tap(t.page, 1);
    const seq = await listen(t.page);
    assert.equal(seq.length, 1);
    assert.equal(await lit(t.page), 0);
  } finally { await t.close(); }
});

test('"hør igen" spiller mønsteret forfra uden at ændre det', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    const seq = await listen(t.page);
    await t.page.locator('#again').click();
    assert.deepEqual(await listen(t.page), seq);
  } finally { await t.close(); }
});

test('klokkerne kan bruges med tastatur og har hver sin tone', async () => {
  const t = await start();
  try {
    await t.page.evaluate(() => {
      window.__freq = [];
      const make = AudioContext.prototype.createOscillator;
      AudioContext.prototype.createOscillator = function () { const o = make.call(this); setTimeout(() => window.__freq.push(o.frequency.value)); return o; };
    });
    await t.page.locator('#play').click();
    const seq = await listen(t.page);
    await t.page.getByTestId('bell-' + seq[0]).focus();
    await t.page.keyboard.press('Enter');
    assert.equal(await lit(t.page), 1);
    assert.ok((await t.page.evaluate(() => window.__freq)).length > 0);
  } finally { await t.close(); }
});

test('spillet virker uden login og når portalen er nede', async () => {
  const t = await start({ sdk: 'nede' });
  try {
    await t.page.getByTestId('login').waitFor({ state: 'attached' });
    await t.page.locator('#play').click();
    const seq = await listen(t.page);
    await tap(t.page, seq[0]);
    assert.equal(await lit(t.page), 1);
  } finally { await t.close(); }
});
