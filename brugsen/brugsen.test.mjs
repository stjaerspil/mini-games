// Indkøbsturen i browseren: testen læser sedlen, som et barn ville, og trykker varer ned i vognen.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { open, closeBrowser, layoutProblems, SIZES, BARN } from '../tests/helpers.mjs';

after(closeBrowser);

const start = opts => open('brugsen', { query: '?hurtig=1', ...opts });
const phase = (page, p) => page.waitForFunction(x => document.body.dataset.phase === x, p);
/** Sedlen: [{ id, n }] læst fra linjerne. */
const readNote = page => page.locator('#note .row').evaluateAll(rows => rows.map(r => ({ id: r.dataset.id, n: Number(r.dataset.n) })));
const take = (page, id) => page.getByTestId('item-' + id).dispatchEvent('pointerdown');
const putBack = (page, id) => page.getByTestId('pile-' + id).dispatchEvent('pointerdown');
const inCart = page => page.locator('.pile').evaluateAll(p => Object.fromEntries(p.map(x => [x.dataset.remove, Number(x.querySelector('.count').textContent)])));
async function fill(page) {
  const list = await readNote(page);
  for (const { id, n } of list) for (let k = 0; k < n; k++) await take(page, id);
  return list;
}
const stars = page => page.locator('.star.on').count();
const pay = page => page.locator('#check').click();

for (const size of SIZES) {
  test(`hele spillet kan gennemføres: seks sedler giver seks stjerner (${size.name})`, async () => {
    const t = await start({ size, player: BARN });
    try {
      assert.deepEqual(await layoutProblems(t.page), []);
      assert.equal(await t.page.locator('.item').count(), 6);
      await t.shot('start');
      await t.page.locator('#play').click();
      const sets = [], totals = [];
      for (let n = 1; n <= 6; n++) {
        await phase(t.page, 'task');
        sets.push(await t.page.locator('#box-art').getAttribute('data-set'));
        const list = await fill(t.page);
        totals.push(list.reduce((a, r) => a + r.n, 0));
        assert.deepEqual(await inCart(t.page), Object.fromEntries(list.map(r => [r.id, r.n])), 'tallene på bunkerne tæller med');
        assert.deepEqual(await layoutProblems(t.page), []);
        await t.shot(['varer', 'varer2', 'pant', 'varer3', 'slik', 'slik2'][n - 1]);
        await pay(t.page);
        assert.equal(await stars(t.page), n);
        if (n < 6) assert.equal(await t.page.locator('#note .tick').count(), list.length, 'alle linjer får et flueben');
      }
      assert.deepEqual(sets, ['varer', 'varer', 'pant', 'varer', 'slik', 'slik']);
      assert.deepEqual(totals, [5, 7, 9, 11, 13, 16]);
      await phase(t.page, 'win');
      assert.equal(await t.page.locator('#play').isVisible(), true, 'man kan spille igen');
      await t.shot('vundet');
      await t.page.locator('#play').click();
      assert.equal(await stars(t.page), 0);
      assert.equal(await t.page.locator('.pile').count(), 0);
      assert.deepEqual(t.problems, []);
    } finally { await t.close(); }
  });
}

test('forkert vogn: ingen stjerne, den forkerte linje markeres, og varerne bliver liggende, så man kan rette', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    const list = await fill(t.page), first = list[0].id;
    await take(t.page, first);
    await pay(t.page);
    assert.equal(await stars(t.page), 0);
    assert.deepEqual(await t.page.locator('#note .row.bad').evaluateAll(r => r.map(x => x.dataset.id)), [first]);
    assert.equal((await inCart(t.page))[first], list[0].n + 1);
    assert.deepEqual(await readNote(t.page), list, 'samme seddel');
    await putBack(t.page, first);
    assert.equal(await t.page.locator('#note .row.bad').count(), 0, 'markeringen forsvinder, når man retter');
    await pay(t.page);
    assert.equal(await stars(t.page), 1);
  } finally { await t.close(); }
});

test('en vare, der ikke står på sedlen, er forkert og kan lægges tilbage', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    const list = await fill(t.page);
    const extra = await t.page.locator('.item').evaluateAll((items, ids) => items.map(i => i.dataset.add).find(id => !ids.includes(id)), list.map(r => r.id));
    await take(t.page, extra);
    await pay(t.page);
    assert.equal(await stars(t.page), 0);
    assert.equal(await t.page.getByTestId('pile-' + extra).evaluate(p => p.classList.contains('bad')), true);
    await putBack(t.page, extra);
    assert.equal(await t.page.getByTestId('pile-' + extra).count(), 0, 'bunken forsvinder, når den er tom');
    await pay(t.page);
    assert.equal(await stars(t.page), 1);
  } finally { await t.close(); }
});

test('efter to forkerte forsøg viser sedlen løbende et flueben ud for de linjer, der passer', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    const list = await readNote(t.page);
    await pay(t.page);
    for (let k = 0; k < list[0].n; k++) await take(t.page, list[0].id);
    assert.equal(await t.page.locator('#note .tick').count(), 0, 'ingen hjælp endnu');
    await pay(t.page);
    assert.equal(await t.page.locator('#note .row[data-id="' + list[0].id + '"] .tick').count(), 1);
    assert.equal(await t.page.locator('#note .tick').count(), 1);
  } finally { await t.close(); }
});

test('varer kan ikke tages før start, og fluebenet vises kun under en seddel', async () => {
  const t = await start();
  try {
    assert.equal(await t.page.locator('#check').isVisible(), false);
    await take(t.page, 'maelk');
    assert.equal(await t.page.locator('.pile').count(), 0);
    await t.page.locator('#play').click();
    assert.equal(await t.page.locator('#check').isVisible(), true);
    assert.equal(await t.page.locator('#play').isVisible(), false);
  } finally { await t.close(); }
});

test('hylde og vogn kan bruges med tastatur', async () => {
  const t = await start();
  try {
    await t.page.locator('#play').click();
    await t.page.getByTestId('item-ost').focus();
    await t.page.keyboard.press('Enter');
    await t.page.keyboard.press(' ');
    assert.deepEqual(await inCart(t.page), { ost: 2 });
    await t.page.getByTestId('pile-ost').focus();
    await t.page.keyboard.press('Enter');
    assert.deepEqual(await inCart(t.page), { ost: 1 });
    assert.equal(await t.page.evaluate(() => document.activeElement.dataset.remove), 'ost', 'fokus bliver på bunken');
  } finally { await t.close(); }
});

test('spillet virker uden login og når portalen er nede', async () => {
  const t = await start({ sdk: 'nede' });
  try {
    await t.page.getByTestId('login').waitFor({ state: 'attached' });
    await t.page.locator('#play').click();
    await fill(t.page);
    await pay(t.page);
    assert.equal(await stars(t.page), 1);
  } finally { await t.close(); }
});
