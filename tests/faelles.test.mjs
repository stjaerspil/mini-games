// Fælles dele (top med pil og menu, lyd, layout) afprøvet på skabelonen i telefon- og iPad-størrelse.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { open, closeBrowser, layoutProblems, SIZES, BARN } from './helpers.mjs';

after(closeBrowser);

for (const size of SIZES) {
  test(`skabelon uden login viser kun pil og menu, og log ind ligger i menuen (${size.name})`, async () => {
    const t = await open('skabelon', { size });
    try {
      await t.page.locator('.st-top[data-klar]').waitFor();
      const home = t.page.getByTestId('home');
      assert.equal(await home.getAttribute('href'), '/');
      assert.equal(await t.page.locator('.sj-top > *').count(), 2, 'kun pil og menu i toppen');
      const pil = await home.boundingBox(), burger = await t.page.getByTestId('menu').boundingBox();
      assert.ok(pil.x < 20 && pil.y < 20, 'pilen står øverst til venstre');
      assert.ok(burger.x + burger.width > size.width - 20 && burger.y < 20, 'menuen står øverst til højre');
      assert.equal(await t.page.getByTestId('login').isVisible(), false);
      assert.deepEqual(await layoutProblems(t.page), []);
      await t.page.getByTestId('menu').click();
      assert.deepEqual(await layoutProblems(t.page), []);
      await t.shot('menu-uden-login');
      await t.page.getByTestId('login').click();
      assert.deepEqual(await t.page.evaluate(() => window.__nav), ['logInd']);
      assert.deepEqual(t.problems, []);
    } finally { await t.close(); }
  });

  test(`skabelon med login viser spillerens figur på menuknappen, og menuen skifter spiller (${size.name})`, async () => {
    const t = await open('skabelon', { size, player: BARN });
    try {
      await t.page.locator('.st-top[data-klar]').waitFor();
      assert.match(await t.page.getByTestId('menu').textContent(), /🦄/);
      assert.equal(await t.page.locator('body').getAttribute('data-player'), BARN.id);
      await t.page.getByTestId('menu').click();
      assert.match(await t.page.getByTestId('active-profile').textContent(), /🦄/);
      assert.deepEqual(await layoutProblems(t.page), []);
      await t.shot('menu-med-login');
      await t.page.getByTestId('player').click();
      assert.deepEqual(await t.page.evaluate(() => window.__nav), ['skiftSpiller']);
      assert.deepEqual(t.problems, []);
    } finally { await t.close(); }
  });
}

test('navnet vises kun, når portalen sender det', async () => {
  const t = await open('skabelon', { player: { ...BARN, name: 'Alma' } });
  try {
    await t.page.getByTestId('menu').click();
    assert.match(await t.page.getByTestId('active-profile').textContent(), /Alma/);
  } finally { await t.close(); }
});

test('navn fra portalen indsættes som tekst, ikke som HTML', async () => {
  const t = await open('skabelon', { player: { ...BARN, name: '<img src=x onerror=window.__xss=1>' } });
  try {
    await t.page.locator('.st-top[data-klar]').waitFor();
    assert.equal(await t.page.locator('.sj-top img').count(), 0);
    assert.equal(await t.page.evaluate(() => window.__xss), undefined);
  } finally { await t.close(); }
});

test('menuen lukker ved tryk udenfor og med Escape, og siger til når den åbner og lukker', async () => {
  const t = await open('skabelon');
  try {
    await t.page.evaluate(() => { window.__menu = []; window.addEventListener('stjaer:menu', e => window.__menu.push(e.detail.aaben)); });
    const sound = t.page.getByTestId('sound');
    const besked = (n) => t.page.waitForFunction(n => window.__menu.length === n, n); // toggle-hændelsen kommer lige efter
    await t.page.getByTestId('menu').click();
    await sound.waitFor(); await besked(1);
    await t.page.mouse.click(40, 600);
    await sound.waitFor({ state: 'hidden' }); await besked(2);
    await t.page.getByTestId('menu').click();
    await sound.waitFor(); await besked(3);
    await t.page.keyboard.press('Escape');
    await sound.waitFor({ state: 'hidden' }); await besked(4);
    assert.deepEqual(await t.page.evaluate(() => window.__menu), [true, false, true, false]);
    assert.deepEqual(t.problems, []);
  } finally { await t.close(); }
});

test('spillets egne punkter ligger i menuen: tænd/sluk bliver åben, en handling lukker', async () => {
  const t = await open('skabelon');
  try {
    await t.page.evaluate(() => {
      window.__tryk = [];
      window.StjaerTop.punkt({ id: 'fart', ikon: '🐢', tekst: 'Langsom', taendt: false, tryk: p => { p.opdater({ taendt: !p.taendt }); window.__tryk.push('fart'); } });
      window.StjaerTop.punkt({ id: 'forfra', ikon: '🔁', tekst: 'Forfra', tryk: () => window.__tryk.push('forfra') });
    });
    await t.page.getByTestId('menu').click();
    const fart = t.page.getByTestId('punkt-fart');
    assert.equal(await fart.getAttribute('aria-pressed'), 'false');
    await fart.click();
    assert.equal(await fart.getAttribute('aria-pressed'), 'true');
    assert.equal(await fart.isVisible(), true);
    assert.deepEqual(await layoutProblems(t.page), []);
    await t.shot('menu-egne-punkter');
    await t.page.getByTestId('punkt-forfra').click();
    await fart.waitFor({ state: 'hidden' });
    assert.deepEqual(await t.page.evaluate(() => window.__tryk), ['fart', 'forfra']);
    assert.deepEqual(t.problems, []);
  } finally { await t.close(); }
});

test('pilen går ét skridt tilbage: til spillets menu inde i en bane, ellers til kortet', async () => {
  const t = await open('skabelon');
  try {
    await t.page.locator('.st-top[data-klar]').waitFor();
    const home = t.page.getByTestId('home');
    assert.equal(await home.getAttribute('data-maal'), 'kort');
    assert.equal(await home.getAttribute('aria-label'), 'Tilbage til kortet');
    // Barnet går ind i en bane: spillet beder pilen om at gå til spillets menu.
    await t.page.evaluate(() => { window.__tilbage = 0; window.StjaerTop.tilbage(() => { window.__tilbage++; window.StjaerTop.tilbage(null); }); });
    assert.equal(await home.getAttribute('data-maal'), 'spil');
    const url = t.page.url();
    await home.click();
    assert.equal(await t.page.evaluate(() => window.__tilbage), 1);
    assert.equal(t.page.url(), url, 'blev i spillet');
    // Nu står barnet i spillets menu: pilen går igen til kortet.
    assert.equal(await home.getAttribute('data-maal'), 'kort');
    assert.equal(await home.getAttribute('href'), '/');
    assert.deepEqual(t.problems, []);
  } finally { await t.close(); }
});

test('burgermenuen har altid "Til bykortet", også inde i en bane', async () => {
  const t = await open('skabelon');
  try {
    await t.page.evaluate(() => window.StjaerTop.tilbage(() => {}));
    await t.page.getByTestId('menu').click();
    const kort = t.page.getByTestId('kort');
    assert.equal(await kort.isVisible(), true);
    assert.equal(await kort.getAttribute('href'), '/');
    assert.deepEqual(await layoutProblems(t.page), []);
    await t.shot('menu-til-bykortet');
    assert.deepEqual(t.problems, []);
  } finally { await t.close(); }
});

test('går spillets eget skridt tilbage galt, kommer barnet ud til kortet', async () => {
  const t = await open('skabelon');
  try {
    await t.page.locator('.st-top[data-klar]').waitFor();
    await t.page.route(u => new URL(u).pathname === '/', r => r.fulfill({ contentType: 'text/html', body: '<p id="kortet">kort</p>' }));
    await t.page.evaluate(() => window.StjaerTop.tilbage(() => { throw new Error('ups'); }));
    await t.page.getByTestId('home').click();
    await t.page.locator('#kortet').waitFor();
  } finally { await t.close(); }
});

for (const sdk of ['nede', 'fejl']) {
  test(`spillet virker, når portalen er ${sdk === 'nede' ? 'nede' : 'langsom eller svarer med fejl'}`, async () => {
    const t = await open('skabelon', { sdk });
    try {
      await t.page.getByTestId('login').waitFor({ state: 'attached' });
      await t.page.locator('#star').click();
      assert.equal(await t.page.getByTestId('home').isVisible(), true);
      assert.deepEqual(t.problems.filter(p => !/net::ERR_FAILED|Failed to load resource/.test(p)), []);
    } finally { await t.close(); }
  });
}

test('lyd slås fra i menuen, valget huskes, og spillet får besked', async () => {
  const t = await open('skabelon');
  try {
    await t.page.evaluate(() => { window.__lyd = []; window.addEventListener('stjaer:lyd', e => window.__lyd.push(e.detail.slukket)); });
    const sound = t.page.getByTestId('sound');
    await t.page.getByTestId('menu').click();
    assert.equal(await sound.getAttribute('aria-pressed'), 'true');
    await sound.click();
    assert.equal(await sound.getAttribute('aria-pressed'), 'false');
    assert.match(await sound.textContent(), /Lyd er slukket/);
    assert.equal(await t.page.evaluate(() => window.StjaerLyd.erSlukket()), true);
    assert.equal(await t.page.evaluate(() => localStorage.getItem('stjaer:lyd-slukket')), '1'); // samme nøgle som forsiden
    assert.deepEqual(await t.page.evaluate(() => window.__lyd), [true]);
    await t.page.reload();
    await t.page.getByTestId('menu').click();
    assert.equal(await t.page.getByTestId('sound').getAttribute('aria-pressed'), 'false');
    await t.page.keyboard.press('Escape');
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
