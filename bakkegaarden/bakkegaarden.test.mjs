// Pixelmaleren i browseren: testen vælger farver og trykker på felterne, ligesom et barn ville.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { open, closeBrowser, layoutProblems, SIZES, BARN } from '../tests/helpers.mjs';

after(closeBrowser);

const start = opts => open('bakkegaarden', opts);
const state = page => page.evaluate(() => { const s = window.Bakkegaarden.game.state; return { ...s, target: [...s.target], grid: [...s.grid] }; });
/** Mal billedet af: én farve ad gangen, og tryk på de felter, der har den farve på den store skærm. */
async function paint(page) {
  const s = await state(page);
  for (const c of [...new Set(s.target)].filter(c => c !== '.')) {
    await page.locator(`.swatch[data-color="${c}"]`).click();
    for (let k = 0; k < s.target.length; k++) if (s.target[k] === c) await page.locator(`.cell[data-k="${k}"]`).click();
  }
}
const stars = page => page.locator('.star.on').count();

for (const size of SIZES) {
  test(`hele spillet kan gennemføres: seks billeder giver seks stjerner (${size.name})`, async () => {
    const t = await start({ size, player: BARN });
    try {
      assert.deepEqual(await layoutProblems(t.page), []);
      assert.deepEqual(t.problems, []);
      assert.equal(await t.page.locator('.star').count(), 6);
      assert.equal(await t.page.locator('#target rect').count(), 9, 'det første billede ses før start');
      await t.shot('start');
      await t.page.locator('#play').click();
      assert.equal(await t.page.locator('#play').isVisible(), false);
      const sizes = [3, 4, 4, 5, 5, 5];
      for (let n = 1; n <= 6; n++) {
        assert.equal(await t.page.locator('.cell').count(), sizes[n - 1] ** 2);
        if (n >= 4) { assert.deepEqual(await layoutProblems(t.page), []); }
        await paint(t.page);
        await t.page.waitForFunction(k => Number(document.body.dataset.stars) >= k, n);
        assert.equal(await stars(t.page), n);
        if (n === 5) await t.shot('billede5');
        if (n < 6) await t.page.waitForFunction(k => document.body.dataset.phase === 'paint' && Number(document.body.dataset.index) === k, n, { timeout: 5000 });
      }
      await t.page.waitForFunction(() => document.body.dataset.phase === 'win');
      assert.equal(await t.page.locator('#play').isVisible(), true, 'man kan spille igen');
      await t.shot('vundet');
      await t.page.locator('#play').click();
      assert.equal(await stars(t.page), 0);
      assert.equal(await t.page.locator('.cell').count(), 9);
      assert.deepEqual(t.problems, []);
    } finally { await t.close(); }
  });
}

test('samme farve igen gør feltet hvidt, og efter tre forkerte får de forkerte felter en rød ramme', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    await t.page.locator('.swatch[data-color="b"]').click();
    assert.equal(await t.page.locator('.swatch[data-color="b"]').getAttribute('aria-pressed'), 'true');
    await t.page.locator('.cell[data-k="4"]').click();
    assert.equal(await t.page.locator('.cell[data-k="4"] .px').getAttribute('fill'), '#2f66d0');
    await t.page.locator('.cell[data-k="4"]').click();
    assert.equal(await t.page.locator('.cell[data-k="4"] .px').getAttribute('fill'), '#ffffff', 'hvid igen');
    assert.equal(await t.page.locator('.cell.off').count(), 0, 'ingen hjælp endnu');
    await t.page.locator('.cell[data-k="0"]').click();
    assert.ok(await t.page.locator('.cell.off').count() > 0, 'hjælp efter tre forkerte');
    assert.equal(await t.page.locator('.cell[data-k="0"].off .miss').isVisible(), true);
    assert.equal(await t.page.locator('.cell[data-k="8"].off').count(), 0, 'et hvidt felt, der skal være hvidt, passer');
  } finally { await t.close(); }
});

test('billedet kan males med tastatur', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    await t.page.locator('.swatch[data-color="y"]').focus(); await t.page.keyboard.press('Enter');
    for (const k of [1, 3, 4, 5, 7]) { await t.page.locator(`.cell[data-k="${k}"]`).focus(); await t.page.keyboard.press(' '); }
    await t.page.waitForFunction(() => Number(document.body.dataset.stars) === 1);
  } finally { await t.close(); }
});

test('intet kan males før start, og spillet virker når portalen er nede', async () => {
  const t = await start({ sdk: 'nede' });
  try {
    await t.page.getByTestId('login').waitFor({ state: 'attached' });
    await t.page.locator('.cell[data-k="4"]').click();
    assert.equal(await t.page.locator('.cell[data-k="4"] .px').getAttribute('fill'), '#ffffff');
    await t.page.locator('#play').click();
    await paint(t.page);
    await t.page.waitForFunction(() => Number(document.body.dataset.stars) >= 1);
  } finally { await t.close(); }
});
