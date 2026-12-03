// Regnehelten i browseren: testen læser tavlen ved at tælle prikkerne, som et barn ville, og plukker æbler.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { open, closeBrowser, layoutProblems, SIZES, BARN } from '../tests/helpers.mjs';

after(closeBrowser);

const start = opts => open('skolen', { query: '?hurtig=1', ...opts });
const phase = (page, p) => page.waitForFunction(x => document.body.dataset.phase === x, p);
/** Svaret er de prikker på tavlen, der ikke er streget ud. */
const readBoard = page => page.locator('#board .dot:not(.x)').count();
const inBasket = page => page.locator('.apple.in').count();
const shown = page => page.locator('#count').textContent().then(Number);
const pick = page => page.locator('.apple:not(.in)').first().dispatchEvent('pointerdown');
const putBack = page => page.getByTestId('basket').dispatchEvent('pointerdown');
async function fill(page, n) {
  while (await inBasket(page) < n) await pick(page);
  while (await inBasket(page) > n) await putBack(page);
}
const stars = page => page.locator('.star.on').count();

for (const size of SIZES) {
  test(`hele spillet kan gennemføres: otte opgaver giver otte stjerner (${size.name})`, async () => {
    const t = await start({ size, player: BARN });
    try {
      assert.deepEqual(await layoutProblems(t.page), []);
      assert.equal(await t.page.locator('.apple').count(), 16);
      // kurven hopper og ryster (10 %), så den skal have luft til kanten
      const luft = await t.page.getByTestId('basket').evaluate(b => { const r = b.getBoundingClientRect(); return Math.min(r.left, innerWidth - r.right) / r.width; });
      assert.ok(luft > 0.07, `kurven har for lidt luft til kanten: ${luft}`);
      await t.shot('start');
      await t.page.locator('#play').click();
      const kinds = [];
      for (let n = 1; n <= 8; n++) {
        await phase(t.page, 'task');
        kinds.push(await t.page.evaluate(() => window.Skolen.game.state.task.kind));
        const answer = await readBoard(t.page);
        assert.equal(answer, await t.page.evaluate(() => window.Skolen.game.state.task.answer), 'prikkerne på tavlen viser svaret');
        await fill(t.page, answer);
        assert.equal(await shown(t.page), answer, 'tallet på kurven tæller med');
        if (n === 6 || n === 7 || n === 8) { assert.deepEqual(await layoutProblems(t.page), []); await t.shot(n === 7 ? 'plus' : n === 6 ? 'minus' : 'sidste'); }
        await t.page.locator('#check').click();
        assert.equal(await stars(t.page), n);
        if (n < 8) assert.equal(await t.page.locator('#board .answer').textContent(), String(answer), 'svaret skrives på tavlen');
      }
      assert.deepEqual(kinds, ['add', 'sub', 'add', 'sub', 'add', 'sub', 'add', 'sub']);
      await phase(t.page, 'win');
      assert.equal(await t.page.locator('#play').isVisible(), true, 'man kan spille igen');
      await t.shot('vundet');
      await t.page.locator('#play').click();
      assert.equal(await stars(t.page), 0);
      assert.equal(await inBasket(t.page), 0);
      assert.deepEqual(t.problems, []);
    } finally { await t.close(); }
  });
}

test('forkert svar: ingen stjerne, kurven ryster, og æblerne bliver liggende, så man kan rette', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    const answer = await readBoard(t.page);
    await fill(t.page, answer + 1);
    await t.page.locator('#check').click();
    assert.equal(await stars(t.page), 0);
    assert.equal(await t.page.getByTestId('basket').evaluate(b => b.classList.contains('no')), true);
    assert.equal(await inBasket(t.page), answer + 1);
    assert.equal(await readBoard(t.page), answer, 'samme opgave');
    await putBack(t.page);
    await t.page.locator('#check').click();
    assert.equal(await stars(t.page), 1);
  } finally { await t.close(); }
});

test('efter to forkerte svar vises det rigtige antal som tomme pladser i kurven', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    const answer = await readBoard(t.page);
    await t.page.locator('#check').click();
    assert.equal(await t.page.locator('.slot').count(), 0);
    await t.page.locator('#check').click();
    assert.equal(await t.page.locator('.slot').count(), answer);
  } finally { await t.close(); }
});

test('æbler kan ikke plukkes før start, og fluebenet vises kun under en opgave', async () => {
  const t = await start();
  try {
    assert.equal(await t.page.locator('#check').isVisible(), false);
    await pick(t.page);
    assert.equal(await inBasket(t.page), 0);
    await t.page.locator('#play').click();
    assert.equal(await t.page.locator('#check').isVisible(), true);
    assert.equal(await t.page.locator('#play').isVisible(), false);
  } finally { await t.close(); }
});

test('æbler og kurv kan bruges med tastatur', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    await t.page.getByTestId('apple-3').focus();
    await t.page.keyboard.press('Enter');
    assert.equal(await inBasket(t.page), 1);
    await t.page.getByTestId('basket').focus();
    await t.page.keyboard.press(' ');
    assert.equal(await inBasket(t.page), 0);
  } finally { await t.close(); }
});

test('hvert æble giver en tone, der går op', async () => {
  const t = await start();
  try {
    await t.page.evaluate(() => {
      window.__first = [];
      const make = AudioContext.prototype.createOscillator; let n = 0;
      AudioContext.prototype.createOscillator = function () { const o = make.call(this); const k = n++; setTimeout(() => { if (k % 7 === 1) window.__first.push(o.frequency.value); }); return o; };
    });
    await t.page.locator('#play').click();
    await t.page.waitForTimeout(100);
    await t.page.evaluate(() => { window.__first.length = 0; });
    await pick(t.page); await pick(t.page); await pick(t.page);
    await t.page.waitForTimeout(50);
    const f = await t.page.evaluate(() => window.__first);
    assert.ok(f.length >= 2 && f.every((v, k) => k === 0 || v > f[k - 1]), JSON.stringify(f));
  } finally { await t.close(); }
});

test('spillet virker uden login og når portalen er nede', async () => {
  const t = await start({ sdk: 'nede' });
  try {
    await t.page.getByTestId('login').waitFor({ state: 'attached' });
    await t.page.locator('#play').click();
    await fill(t.page, await readBoard(t.page));
    await t.page.locator('#check').click();
    assert.equal(await stars(t.page), 1);
  } finally { await t.close(); }
});
