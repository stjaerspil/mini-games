// Trampolinspring i browseren: testen trykker på trampolinen, når den lyser grønt, ligesom et barn ville.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { open, closeBrowser, layoutProblems, SIZES, BARN } from '../tests/helpers.mjs';

after(closeBrowser);

const start = opts => open('hallen', opts);
const stars = page => page.locator('.star.on').count();
const state = page => page.evaluate(() => ({ ...window.Hallen.game.state }));
/** Vent til trampolinen lyser, og tryk så på den. */
const hopNow = page => page.evaluate(() => new Promise(res => {
  const t = document.querySelector('[data-testid="tramp"]');
  (function f() { if (document.body.classList.contains('now')) { t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); res(); } else requestAnimationFrame(f); })();
}));
/** Vent til trampolinen er holdt op med at lyse. */
const settle = page => page.waitForFunction(() => !document.body.classList.contains('now'));

for (const size of SIZES) {
  test(`hele spillet kan gennemføres: otte gode hop giver otte stjerner og en salto (${size.name})`, async () => {
    const t = await start({ size, player: BARN });
    try {
      assert.deepEqual(await layoutProblems(t.page), []);
      assert.equal(await t.page.locator('.star').count(), 8);
      await t.shot('start');
      await t.page.locator('#play').click();
      assert.equal(await t.page.locator('#play').isVisible(), false);
      for (let n = 1; n <= 8; n++) {
        await hopNow(t.page);
        await settle(t.page);
        await t.page.waitForFunction(k => Number(document.body.dataset.stars) >= k, n, { timeout: 5000 });
        assert.equal(await stars(t.page), n);
        if (n === 3 || n === 6) { assert.deepEqual(await layoutProblems(t.page), []); await t.shot('trin' + n); }
      }
      await t.page.waitForFunction(() => document.body.dataset.phase === 'win');
      assert.equal(await t.page.locator('#play').isVisible(), true, 'man kan spille igen');
      await t.page.waitForFunction(() => window.Hallen.game.u() > 0.3 && window.Hallen.game.u() < 0.6);
      assert.match(await t.page.locator('#gym .gym-in').getAttribute('transform'), /rotate/, 'salto');
      await t.shot('vundet');
      await t.page.locator('#play').click();
      assert.equal(await stars(t.page), 0);
      assert.deepEqual(t.problems, []);
    } finally { await t.close(); }
  });
}

test('uden tryk falder hun et trin ad gangen, men stjernerne bliver', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    for (let n = 1; n <= 2; n++) { await hopNow(t.page); await settle(t.page); }
    await t.page.waitForFunction(() => Number(document.body.dataset.stars) >= 2);
    await t.page.waitForFunction(() => document.body.dataset.h === '0', null, { timeout: 8000 });
    assert.equal(await stars(t.page), 2);
  } finally { await t.close(); }
});

test('for tidligt tryk giver ikke et højere hop, og trampolinen lyser ikke bagefter', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    await hopNow(t.page); await settle(t.page);
    await t.page.waitForFunction(() => { const s = window.Hallen.game.state; return !s.pending && s.t - s.S > s.D * 0.2 && s.t - s.S < s.D * 0.4; });
    const before = await state(t.page);
    await t.page.getByTestId('tramp').dispatchEvent('pointerdown');
    assert.equal((await state(t.page)).cur, 'early');
    await t.page.waitForFunction(S => window.Hallen.game.state.S !== S && !window.Hallen.game.state.pending, before.S);
    assert.equal((await state(t.page)).h, before.h);
  } finally { await t.close(); }
});

test('trampolinen kan bruges med tastatur', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    await t.page.getByTestId('tramp').focus();
    await t.page.waitForFunction(() => document.body.classList.contains('now'));
    await t.page.keyboard.press(' ');
    await t.page.waitForFunction(() => Number(document.body.dataset.stars) >= 1);
  } finally { await t.close(); }
});

test('intet sker før start, og trykket tæller hvor som helst på scenen', async () => {
  const t = await start();
  try {
    await t.page.getByTestId('tramp').dispatchEvent('pointerdown');
    assert.equal((await state(t.page)).phase, 'idle');
    await t.page.locator('#play').click();
    await t.page.evaluate(() => new Promise(res => { (function f() { if (document.body.classList.contains('now')) { document.getElementById('scene').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); res(); } else requestAnimationFrame(f); })(); }));
    await t.page.waitForFunction(() => Number(document.body.dataset.stars) >= 1);
  } finally { await t.close(); }
});

test('spillet virker uden login og når portalen er nede', async () => {
  const t = await start({ sdk: 'nede' });
  try {
    await t.page.getByTestId('login').waitFor({ state: 'attached' });
    await t.page.locator('#play').click();
    await hopNow(t.page);
    await t.page.waitForFunction(() => Number(document.body.dataset.stars) >= 1);
  } finally { await t.close(); }
});
