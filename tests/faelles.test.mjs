// Fælles dele (topbjælke, lyd, layout) afprøvet på skabelonen i telefon- og iPad-størrelse.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { open, closeBrowser, layoutProblems, SIZES, BARN } from './helpers.mjs';

after(closeBrowser);

for (const size of SIZES) {
  test(`skabelon uden login viser hjem, lyd og log ind (${size.name})`, async () => {
    const t = await open('skabelon', { size });
    try {
      await t.page.getByTestId('login').waitFor();
      assert.equal(await t.page.getByTestId('home').getAttribute('href'), 'https://stjaerspillet.dk/');
      assert.deepEqual(await layoutProblems(t.page), []);
      await t.page.getByTestId('login').click();
      assert.deepEqual(await t.page.evaluate(() => window.__nav), ['logInd']);
      await t.shot('uden-login');
      assert.deepEqual(t.problems, []);
    } finally { await t.close(); }
  });

  test(`skabelon med login viser spillerens figur, og tryk skifter spiller (${size.name})`, async () => {
    const t = await open('skabelon', { size, player: BARN });
    try {
      const chip = t.page.getByTestId('player');
      await chip.waitFor();
      assert.match(await chip.textContent(), /🦄/);
      assert.equal(await t.page.locator('body').getAttribute('data-player'), BARN.id);
      assert.deepEqual(await layoutProblems(t.page), []);
      await chip.click();
      assert.deepEqual(await t.page.evaluate(() => window.__nav), ['skiftSpiller']);
      await t.shot('med-login');
      assert.deepEqual(t.problems, []);
    } finally { await t.close(); }
  });
}

test('navnet vises kun, når portalen sender det', async () => {
  const t = await open('skabelon', { player: { ...BARN, name: 'Alma' } });
  try {
    await t.page.getByTestId('player').waitFor();
    assert.match(await t.page.getByTestId('player').textContent(), /Alma/);
  } finally { await t.close(); }
});

test('navn fra portalen indsættes som tekst, ikke som HTML', async () => {
  const t = await open('skabelon', { player: { ...BARN, name: '<img src=x onerror=window.__xss=1>' } });
  try {
    await t.page.getByTestId('player').waitFor();
    assert.equal(await t.page.locator('.sj-top img').count(), 0);
    assert.equal(await t.page.evaluate(() => window.__xss), undefined);
  } finally { await t.close(); }
});

for (const sdk of ['nede', 'fejl']) {
  test(`spillet virker, når portalen er ${sdk === 'nede' ? 'nede' : 'langsom eller svarer med fejl'}`, async () => {
    const t = await open('skabelon', { sdk });
    try {
      await t.page.getByTestId('login').waitFor();
      await t.page.locator('#star').click();
      assert.equal(await t.page.getByTestId('home').isVisible(), true);
      assert.deepEqual(t.problems.filter(p => !/net::ERR_FAILED|Failed to load resource/.test(p)), []);
    } finally { await t.close(); }
  });
}

test('lyd kan slås fra, og valget huskes', async () => {
  const t = await open('skabelon');
  try {
    const sound = t.page.getByTestId('sound');
    assert.equal(await sound.getAttribute('aria-pressed'), 'true');
    await sound.click();
    assert.equal(await sound.getAttribute('aria-pressed'), 'false');
    assert.equal(await t.page.evaluate(() => window.StjaerLyd.erSlukket()), true);
    await t.page.reload();
    assert.equal(await t.page.getByTestId('sound').getAttribute('aria-pressed'), 'false');
    await t.page.locator('#star').click(); // ingen fejl, selv om lyden er slukket
    assert.deepEqual(t.problems, []);
  } finally { await t.close(); }
});

test('et tryk spiller en tone, når lyden er tændt', async () => {
  const t = await open('skabelon');
  try {
    await t.page.evaluate(() => {
      window.__osc = 0;
      const AC = window.AudioContext, make = AC.prototype.createOscillator;
      AC.prototype.createOscillator = function () { window.__osc++; return make.call(this); };
    });
    await t.page.locator('#star').click();
    assert.ok(await t.page.evaluate(() => window.__osc) > 0);
    assert.deepEqual(t.problems, []);
  } finally { await t.close(); }
});
