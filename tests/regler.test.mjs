// Håndhæver de regler i docs/spil-regler.md, der kan tjekkes i kildekoden, for alle spil i repoet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const NOT_GAMES = new Set(['node_modules', 'tests', 'tools', 'docs', 'docker', 'shared', 'screenshots']);
export const games = readdirSync(ROOT).filter(d => !d.startsWith('.') && !NOT_GAMES.has(d) && existsSync(join(ROOT, d, 'index.html')));
const CSP = "default-src 'self'; script-src 'self'; connect-src 'self'; style-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'";

function files(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (name !== 'vendor') files(p, out); }
    else if (/\.(html|css|js)$/.test(name)) out.push(p);
  }
  return out;
}

/** Fejl i én fil. spil = mappens navn (eller "shared"). */
export function check(spil, name, text) {
  const out = [], bad = (what) => out.push(`${spil}/${name}: ${what}`);
  if (/stjaerspillet\.dk|stjaerspil\.dk/.test(text)) bad('fuld adresse til domænet (brug relative stier, og /sdk/stjaer.js til portalen)');
  for (const m of text.matchAll(/\b(?:src|href)\s*=\s*["']?(\/[^"'\s>]*)/gi))
    if (m[1] !== '/sdk/stjaer.js' && m[1] !== '/') bad(`absolut sti ${m[1]} (egne filer skal være relative)`);
  if (/url\(\s*["']?\//.test(text)) bad('url(/...) i CSS (skal være relativ)');
  if (/fetch\(\s*["'`]\//.test(text)) bad('fetch("/...") (brug Stjaer til portalen og relative stier til egne filer)');
  if (/<base\b/i.test(text)) bad('<base> er ikke tilladt');
  if (/serviceWorker/.test(text)) bad('service worker er ikke tilladt i et spil');
  if (/rel\s*=\s*["']?manifest|apple-mobile-web-app/i.test(text)) bad('eget manifest eller apple-mobile-web-app-tags er ikke tilladt');
  if (/target\s*=\s*["']?_blank|window\.open\(/.test(text)) bad('nye vinduer bryder ud af appen på iPad');
  if (/(?:local|session)Storage\.clear\(/.test(text)) bad('clear() sletter også andre spils data');
  // Lager: nøgler og navne givet som tekst skal have spillets præfiks.
  for (const m of text.matchAll(/(?:local|session)Storage\.(?:getItem|setItem|removeItem)\(\s*(["'`])([^"'`]*)\1/g))
    if (!m[2].startsWith(`stjaer:${spil}:`)) bad(`lagernøglen "${m[2]}" skal begynde med stjaer:${spil}:`);
  for (const m of text.matchAll(/(?:indexedDB\.open|caches\.open|new BroadcastChannel)\(\s*(["'`])([^"'`]*)\1/g))
    if (!m[2].startsWith(`stjaer-${spil}-`)) bad(`navnet "${m[2]}" skal begynde med stjaer-${spil}-`);
  return out;
}

test('reglerne fanger de kendte fejl', () => {
  const one = (text) => check('soeen', 'x', text).length;
  assert.equal(one('<script src="/sdk/stjaer.js"></script><a href="/">hjem</a><script src="../shared/a.js"></script><img src="img/a.svg">'), 0);
  assert.equal(one('<script src="https://stjaerspillet.dk/sdk/stjaer.js"></script>'), 1);
  assert.equal(one('<link href="/shared/a.css" rel="stylesheet">'), 1);
  assert.equal(one('a{background:url(/img/a.png)}'), 1);
  assert.equal(one('fetch("/data.json")'), 1);
  assert.equal(one('navigator.serviceWorker.register("sw.js")'), 1);
  assert.equal(one('<link rel="manifest" href="app.webmanifest">'), 1);
  assert.equal(one('localStorage.setItem("rekord", 1)'), 1);
  assert.equal(one('localStorage.setItem("stjaer:soeen:rekord", 1); indexedDB.open("stjaer-soeen-baner")'), 0);
  assert.equal(one('localStorage.clear()'), 1);
});

test('der er spil at tjekke', () => assert.ok(games.includes('kirken') && games.includes('skabelon')));

for (const spil of games) {
  test(`${spil} følger docs/spil-regler.md`, () => {
    assert.match(spil, /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/, 'spillets navn');
    const problems = files(join(ROOT, spil)).flatMap(f => check(spil, f.slice(join(ROOT, spil).length + 1), readFileSync(f, 'utf8')));
    assert.deepEqual(problems, []);
    const html = readFileSync(join(ROOT, spil, 'index.html'), 'utf8');
    assert.ok(html.includes(`content="${CSP}"`), 'Content-Security-Policy som i docs/spil-regler.md');
    assert.ok(html.includes('<script src="/sdk/stjaer.js"></script>'), 'henter portalens hjælper same-origin');
    assert.ok(html.includes('<script src="../shared/stjaer-top.js"></script>') && html.includes('href="../shared/stjaer-top.css"'), 'bruger den fælles top (punkt 8)');
    assert.equal((html.match(/<header\b/g) || []).length, 1, 'kun én top');
    assert.match(html, /<header class="sj-top" id="top"><\/header>/, 'toppen er tom i HTML: pil og menu tegnes af stjaer-top.js');
  });
}

test('shared/ bruger kun den fælles lydnøgle', () => {
  const problems = files(join(ROOT, 'shared')).flatMap(f => check('shared', f.slice(join(ROOT, 'shared').length + 1), readFileSync(f, 'utf8')));
  assert.deepEqual(problems, []);
  assert.match(readFileSync(join(ROOT, 'shared', 'stjaer-lyd.js'), 'utf8'), /KEY = "stjaer:lyd-slukket"/);
});
