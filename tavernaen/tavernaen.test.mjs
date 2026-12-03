// Saftbaren i browseren: testen ser, hvilken farve gæsten vil have, og hælder efter en farveblandings-tabel, som et barn ville lære den.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { open, closeBrowser, layoutProblems, SIZES, BARN } from '../tests/helpers.mjs';

after(closeBrowser);

const RECIPE = { roed: ['roed', 'roed'], gul: ['gul', 'gul'], blaa: ['blaa', 'blaa'], orange: ['roed', 'gul'], groen: ['gul', 'blaa'],
  lilla: ['roed', 'blaa'], lyseroed: ['roed', 'hvid'], lyseblaa: ['blaa', 'hvid'] };
const start = opts => open('tavernaen', { query: '?hurtig=1', ...opts });
const phase = (page, p) => page.waitForFunction(x => document.body.dataset.phase === x, p);
const want = page => page.getByTestId('order').getAttribute('data-want');
const inGlass = page => page.getByTestId('glass').getAttribute('data-mix');
const pour = (page, c) => page.getByTestId('bottle-' + c).dispatchEvent('pointerdown');
const empty = page => page.getByTestId('glass').dispatchEvent('pointerdown');
const stars = page => page.locator('.star.on').count();
const serve = page => page.locator('#check').click();

for (const size of SIZES) {
  test(`hele spillet kan gennemføres: otte gæster giver otte stjerner og tænder bålet (${size.name})`, async () => {
    const t = await start({ size, player: BARN });
    try {
      assert.deepEqual(await layoutProblems(t.page), []);
      assert.equal(await t.page.locator('.bottle').count(), 4);
      await t.shot('start');
      await t.page.locator('#play').click();
      const wants = [], guests = [];
      for (let n = 1; n <= 8; n++) {
        await phase(t.page, 'task');
        const w = await want(t.page);
        wants.push(w); guests.push(await t.page.locator('#guest').getAttribute('data-guest'));
        await pour(t.page, RECIPE[w][0]);
        assert.equal(await t.page.locator('#glass .liquid').count(), 1, 'halvt glas');
        await pour(t.page, RECIPE[w][1]);
        assert.equal(await inGlass(t.page), w, 'farverne blandes i glasset');
        if (n === 1 || n === 3 || n === 6) { assert.deepEqual(await layoutProblems(t.page), []); await t.shot('gaest' + n); }
        await serve(t.page);
        assert.equal(await stars(t.page), n);
        assert.equal(await t.page.locator('.log.on').count(), n, 'et brænde mere på bålet');
      }
      assert.ok(wants.slice(0, 2).every(w => ['roed', 'gul', 'blaa'].includes(w)), wants.join());
      assert.equal(new Set(wants.slice(2)).size, 5, 'alle fem blandinger: ' + wants.join());
      guests.forEach((g, k) => k && assert.notEqual(g, guests[k - 1]));
      await phase(t.page, 'win');
      assert.equal(await t.page.getByTestId('fire').evaluate(f => f.classList.contains('lit')), true, 'bålet er tændt');
      assert.equal(await t.page.locator('#play').isVisible(), true, 'man kan spille igen');
      await t.shot('vundet');
      await t.page.locator('#play').click();
      assert.equal(await stars(t.page), 0);
      assert.equal(await t.page.getByTestId('fire').evaluate(f => f.classList.contains('lit')), false);
      assert.deepEqual(t.problems, []);
    } finally { await t.close(); }
  });
}

test('forkert glas: ingen stjerne, gæsten ryster på hovedet, og glasset kan tømmes og laves igen', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    const w = await want(t.page), wrong = w === 'gul' ? 'blaa' : 'gul';
    await pour(t.page, wrong); await pour(t.page, wrong);
    await serve(t.page);
    assert.equal(await stars(t.page), 0);
    assert.equal(await t.page.locator('#guest').evaluate(g => g.classList.contains('no')), true);
    assert.equal(await inGlass(t.page), wrong, 'glasset bliver stående');
    assert.equal(await want(t.page), w, 'samme gæst');
    await pour(t.page, 'roed');
    assert.equal(await inGlass(t.page), wrong, 'et fuldt glas kan ikke få mere');
    await empty(t.page);
    assert.equal(await inGlass(t.page), '');
    for (const c of RECIPE[w]) await pour(t.page, c);
    await serve(t.page);
    assert.equal(await stars(t.page), 1);
    assert.equal(await t.page.locator('#guest').evaluate(g => g.classList.contains('happy')), true);
  } finally { await t.close(); }
});

test('efter to forkerte forsøg lyser de flasker, der skal bruges', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    const w = await want(t.page);
    await serve(t.page);
    assert.equal(await t.page.locator('.bottle.hint').count(), 0);
    await serve(t.page);
    const lit = await t.page.locator('.bottle.hint').evaluateAll(b => b.map(x => x.dataset.pour).sort());
    assert.deepEqual(lit, [...new Set(RECIPE[w])].sort());
  } finally { await t.close(); }
});

test('der kan ikke hældes før start, og fluebenet vises kun, mens en gæst venter', async () => {
  const t = await start();
  try {
    assert.equal(await t.page.locator('#check').isVisible(), false);
    await pour(t.page, 'roed');
    assert.equal(await inGlass(t.page), '');
    await t.page.locator('#play').click();
    assert.equal(await t.page.locator('#check').isVisible(), true);
    assert.equal(await t.page.locator('#play').isVisible(), false);
  } finally { await t.close(); }
});

test('flasker og glas kan bruges med tastatur', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    await t.page.getByTestId('bottle-roed').focus();
    await t.page.keyboard.press('Enter');
    await t.page.getByTestId('bottle-hvid').focus();
    await t.page.keyboard.press(' ');
    assert.equal(await inGlass(t.page), 'lyseroed');
    await t.page.getByTestId('glass').focus();
    await t.page.keyboard.press('Enter');
    assert.equal(await inGlass(t.page), '');
  } finally { await t.close(); }
});

test('klaveret spiller Mester Jakob, en tone pr. tryk, også før start', async () => {
  const t = await start();
  try {
    await t.page.evaluate(() => { const k = StjaerLyd.klokke; window.__n = []; StjaerLyd.klokke = function (f) { window.__n.push(f); return k.apply(this, arguments); }; });
    for (let k = 0; k < 4; k++) await t.page.getByTestId('piano').dispatchEvent('pointerdown');
    assert.deepEqual(await t.page.evaluate(() => window.__n), [262, 294, 330, 262]);
  } finally { await t.close(); }
});

test('spillet virker uden login og når portalen er nede', async () => {
  const t = await start({ sdk: 'nede' });
  try {
    await t.page.getByTestId('login').waitFor({ state: 'attached' });
    await t.page.locator('#play').click();
    for (const c of RECIPE[await want(t.page)]) await pour(t.page, c);
    await serve(t.page);
    assert.equal(await stars(t.page), 1);
  } finally { await t.close(); }
});
