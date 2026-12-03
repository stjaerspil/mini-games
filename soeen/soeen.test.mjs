// Fiskeren i browseren: testen styrer krogen med markøren, som et barn ville med fingeren.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { open, closeBrowser, layoutProblems, SIZES, BARN } from '../tests/helpers.mjs';

after(closeBrowser);

const phase = page => page.evaluate(() => document.body.dataset.phase);
/** Flyt markøren efter en ting af den ønskede slags, til den er halet op. Kommer noget andet på krogen undervejs, slippes det fri igen. */
async function land(page, kind) {
  for (let tries = 0; tries < 50; tries++) {
    const got = await landAny(page, kind);
    if (got === kind) return got;
    await page.getByTestId('bin-' + kind).dispatchEvent('pointerdown'); // forkert spand: fangsten slipper fri
  }
  assert.fail('fik aldrig den rigtige slags på krogen');
}
async function landAny(page, kind) {
  for (let k = 0; k < 600; k++) {
    if (await phase(page) === 'sort') return page.evaluate(() => window.Soeen.game.state.caught.kind);
    const at = await page.evaluate(kind => {
      const s = window.Soeen.game.state, svg = document.getElementById('scene');
      const it = s.items.find(i => i.kind === kind && !i.cool && i.x > 60 && i.x < s.w - 60);
      if (!it) return null;
      const p = new DOMPoint(it.x + it.dir * 12, it.y).matrixTransform(svg.getScreenCTM());
      return { x: p.x, y: p.y };
    }, kind);
    if (at) await page.mouse.move(at.x, at.y);
    await page.waitForTimeout(30);
  }
  assert.fail('fik ikke noget på krogen');
}
const tap = (page, bin) => page.getByTestId('bin-' + bin).dispatchEvent('pointerdown');
const pips = page => page.locator('.pip.on').count();
const lilies = page => page.locator('.lily.on').count();

for (const size of SIZES) {
  test(`hele spillet kan gennemføres: syv fisk i spanden (${size.name})`, async () => {
    const t = await open('soeen', { size, player: BARN });
    try {
      assert.deepEqual(await layoutProblems(t.page), []);
      assert.equal(await t.page.locator('.item').count(), 9, 'fisk og affald ses allerede på startskærmen');
      await t.shot('start');
      await t.page.locator('#play').click();
      for (let n = 1; n <= 7; n++) {
        assert.equal(await land(t.page, 'fish'), 'fish');
        if (n === 2) { assert.deepEqual(await layoutProblems(t.page), []); await t.shot('vaelg-spand'); }
        await tap(t.page, 'fish');
        assert.equal(await pips(t.page), n);
      }
      assert.equal(await phase(t.page), 'win');
      assert.equal(await t.page.locator('#play').isVisible(), true, 'man kan spille igen');
      await t.shot('vundet');
      await t.page.locator('#play').click();
      assert.equal(await pips(t.page), 0);
      assert.deepEqual(t.problems, []);
    } finally { await t.close(); }
  });
}

test('affald i skraldespanden får en åkande til at springe ud', async () => {
  const t = await open('soeen');
  try {
    await t.page.locator('#play').click();
    assert.equal(await land(t.page, 'trash'), 'trash');
    await tap(t.page, 'trash');
    assert.equal(await lilies(t.page), 1);
    assert.equal(await pips(t.page), 0);
    assert.equal(await t.page.evaluate(() => window.Soeen.game.state.items.filter(i => i.kind === 'trash').length), 4);
    assert.deepEqual(t.problems, []);
  } finally { await t.close(); }
});

test('forkert spand: intet tælles, spanden ryster, og fangsten er stadig i søen', async () => {
  const t = await open('soeen');
  try {
    await t.page.locator('#play').click();
    await land(t.page, 'fish');
    await t.page.getByTestId('bin-trash').evaluate(b => b.classList.remove('no'));
    await tap(t.page, 'trash');
    assert.equal(await pips(t.page), 0);
    assert.equal(await lilies(t.page), 0);
    assert.equal(await t.page.getByTestId('bin-trash').evaluate(b => b.classList.contains('no')), true);
    assert.equal(await phase(t.page), 'fish');
    assert.equal(await t.page.evaluate(() => window.Soeen.game.state.items.filter(i => i.kind === 'fish').length), 4);
  } finally { await t.close(); }
});

test('spandene gør ikke noget, før der er fangst', async () => {
  const t = await open('soeen');
  try {
    await tap(t.page, 'fish');
    await t.page.locator('#play').click();
    await tap(t.page, 'fish'); await tap(t.page, 'trash');
    assert.equal(await pips(t.page), 0);
    assert.equal(await lilies(t.page), 0);
  } finally { await t.close(); }
});

test('krogen kan styres med piletasterne, og spandene med Enter', async () => {
  const t = await open('soeen');
  try {
    await t.page.locator('#play').click();
    const before = await t.page.evaluate(() => ({ ...window.Soeen.game.state.target }));
    await t.page.keyboard.press('ArrowDown'); await t.page.keyboard.press('ArrowRight');
    const after = await t.page.evaluate(() => ({ ...window.Soeen.game.state.target }));
    assert.ok(after.y > before.y && after.x > before.x);
    await land(t.page, 'fish');
    await t.page.getByTestId('bin-fish').focus();
    await t.page.keyboard.press('Enter');
    assert.equal(await pips(t.page), 1);
  } finally { await t.close(); }
});

test('drejes skærmen, tegnes søen om, og spillet fortsætter med samme fangst', async () => {
  const t = await open('soeen');
  try {
    await t.page.locator('#play').click();
    await land(t.page, 'fish'); await tap(t.page, 'fish');
    await t.page.setViewportSize({ width: 844, height: 390 });
    await t.page.waitForFunction(() => window.Soeen.game.state.w > 1000);
    assert.equal(await pips(t.page), 1);
    assert.equal(await t.page.locator('.item').count(), 9);
    await land(t.page, 'fish'); await tap(t.page, 'fish');
    assert.equal(await pips(t.page), 2);
    assert.deepEqual(t.problems, []);
  } finally { await t.close(); }
});

test('spillet virker uden login og når portalen er nede', async () => {
  const t = await open('soeen', { sdk: 'nede' });
  try {
    await t.page.getByTestId('login').waitFor({ state: 'attached' });
    await t.page.locator('#play').click();
    await land(t.page, 'fish'); await tap(t.page, 'fish');
    assert.equal(await pips(t.page), 1);
  } finally { await t.close(); }
});
