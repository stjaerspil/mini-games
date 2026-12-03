// Hulebyggeren i browseren: testen trækker brikkerne med musen op på pladserne, ligesom et barn ville med fingeren.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { open, closeBrowser, layoutProblems, SIZES, BARN } from '../tests/helpers.mjs';

after(closeBrowser);

const start = opts => open('boernehaven', opts);
/** Pladser og brikker med deres midte på skærmen. */
const where = page => page.evaluate(() => {
  const B = window.Boernehaven, svg = document.getElementById('scene'), m = svg.getScreenCTM(), s = B.game.state;
  const P = (x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; const r = p.matrixTransform(m); return [r.x, r.y]; };
  return {
    slots: s.slots.map(sl => ({ id: sl.id, type: sl.type, filled: sl.filled, at: P(B.DX + sl.x, B.DY + sl.y) })),
    tray: s.tray.map(p => { const r = document.querySelector(`[data-piece="${p.id}"]`).getBoundingClientRect(); return { id: p.id, type: p.type, used: p.used, at: [r.x + r.width / 2, r.y + r.height / 2] }; }),
  };
});
async function dragTo(page, from, to) {
  await page.mouse.move(from[0], from[1]);
  await page.mouse.down();
  await page.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, { steps: 4 });
  await page.mouse.move(to[0], to[1], { steps: 4 });
  await page.mouse.up();
}
/** Byg den aktuelle hule færdig. Hver anden brik trækkes, de andre trykkes på og så på pladsen. */
async function buildDen(page) {
  const w = await where(page);
  let k = 0;
  for (const sl of w.slots) {
    const p = w.tray.find(x => !x.used && x.type === sl.type);
    p.used = true;
    if (k++ % 2 === 0) await dragTo(page, p.at, sl.at);
    else { await page.mouse.click(...p.at); await page.mouse.click(...sl.at); }
  }
}
const stars = page => page.locator('.star.on').count();

for (const size of SIZES) {
  test(`hele spillet kan gennemføres: seks huler giver seks stjerner (${size.name})`, async () => {
    const t = await start({ size, player: BARN });
    try {
      assert.deepEqual(await layoutProblems(t.page), []);
      assert.deepEqual(t.problems, []);
      assert.equal(await t.page.locator('.star').count(), 6);
      await t.shot('start');
      await t.page.locator('#play').click();
      assert.equal(await t.page.locator('#play').isVisible(), false);
      for (let n = 1; n <= 6; n++) {
        assert.equal(await t.page.locator('.slot').count(), n + 2, `hule ${n} har ${n + 2} pladser`);
        if (n >= 4) { assert.deepEqual(await layoutProblems(t.page), []); await t.shot('hule' + n); }
        await buildDen(t.page);
        await t.page.waitForFunction(k => Number(document.body.dataset.stars) >= k, n);
        assert.equal(await stars(t.page), n);
        if (n < 6) await t.page.waitForFunction(k => document.body.dataset.phase === 'build' && Number(document.body.dataset.index) === k, n, { timeout: 5000 });
      }
      await t.page.waitForFunction(() => document.body.dataset.phase === 'win');
      assert.equal(await t.page.locator('.slot.filled').count(), 8, 'den sidste hule bliver stående');
      assert.equal(await t.page.locator('#play').isVisible(), true, 'man kan spille igen');
      await t.shot('vundet');
      await t.page.locator('#play').click();
      assert.equal(await stars(t.page), 0);
      assert.equal(await t.page.locator('.slot').count(), 3);
      assert.deepEqual(t.problems, []);
    } finally { await t.close(); }
  });
}

test('en forkert brik hopper tilbage, og efter to forkerte lyser den rigtige plads', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    const w = await where(t.page);
    const stick = w.tray.find(x => x.type === 'pind-v'), flag = w.slots.find(x => x.type === 'flag'), right = w.slots.find(x => x.type === 'pind-v');
    await dragTo(t.page, stick.at, flag.at);
    assert.equal(await t.page.locator('.slot.filled').count(), 0);
    assert.equal(await t.page.locator(`[data-piece="${stick.id}"]`).isVisible(), true, 'tilbage i kassen');
    await t.page.mouse.click(...stick.at);
    await t.page.mouse.click(...flag.at);
    assert.equal(await t.page.locator(`[data-piece="${stick.id}"]`).getAttribute('aria-pressed'), 'true', 'stadig valgt');
    assert.equal(await t.page.locator(`.slot.glow[data-slot="${right.id}"]`).count(), 1, 'den rigtige plads lyser');
    assert.equal(await t.page.locator('.slot.glow').count(), 1);
    await t.page.mouse.click(...right.at);
    assert.equal(await t.page.locator('.slot.filled').count(), 1);
    assert.equal(await t.page.locator('.slot.glow').count(), 0);
  } finally { await t.close(); }
});

test('en brik sluppet ved siden af hulen kommer tilbage uden at tælle som forkert', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    const w = await where(t.page);
    await dragTo(t.page, w.tray[0].at, [5, 5]);
    assert.equal(await t.page.locator(`[data-piece="${w.tray[0].id}"]`).isVisible(), true);
    assert.equal(await t.page.evaluate(() => window.Boernehaven.game.state.misses), 0);
  } finally { await t.close(); }
});

test('hulen kan bygges med tastatur', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    const w = await where(t.page);
    for (const sl of w.slots) {
      const p = w.tray.find(x => !x.used && x.type === sl.type); p.used = true;
      await t.page.locator(`[data-piece="${p.id}"]`).focus(); await t.page.keyboard.press('Enter');
      await t.page.locator(`[data-slot="${sl.id}"]`).focus(); await t.page.keyboard.press('Enter');
    }
    await t.page.waitForFunction(() => Number(document.body.dataset.stars) === 1);
  } finally { await t.close(); }
});

test('intet kan flyttes før start, og spillet virker når portalen er nede', async () => {
  const t = await start({ sdk: 'nede' });
  try {
    await t.page.getByTestId('login').waitFor({ state: 'attached' });
    assert.equal(await t.page.locator('.slot').count(), 3, 'den første hule ses før start');
    assert.equal(await t.page.locator('.piece').count(), 0, 'kassen er tom før start');
    await t.page.locator('.slot').first().dispatchEvent('pointerdown');
    assert.equal(await t.page.evaluate(() => window.Boernehaven.game.state.phase), 'idle');
    await t.page.locator('#play').click();
    await buildDen(t.page);
    await t.page.waitForFunction(() => Number(document.body.dataset.stars) >= 1);
  } finally { await t.close(); }
});
