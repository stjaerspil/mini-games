// Licenstjek: alt i repoet skal være gratis og open source.
//   node tools/licenstjek.mjs            tjekker repoet
//   node tools/licenstjek.mjs --self-test tjekker at tjekket selv fanger fejl
// Der tjekkes fire ting:
//   1. npm-pakker (kun til tests) har en tilladt licens.
//   2. Filer i en vendor/-mappe (fx Phaser) står i TREDJEPART.json med en tilladt licens.
//   3. HTML henter kun scripts, stylesheets og billeder fra spillet selv eller fra portalen.
//   4. Dockerfiles bygger kun på kendte, frie images.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ALLOWED = new Set(['MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'Apache-2.0', '0BSD', 'CC0-1.0', 'Unlicense', 'MPL-2.0', 'OFL-1.1', 'CC-BY-4.0', 'Zlib', 'BlueOak-1.0.0', 'Python-2.0']);
export const IMAGES = { 'nginxinc/nginx-unprivileged': 'BSD-2-Clause', 'caddy': 'Apache-2.0' };
export const PORTAL = 'https://stjaerspillet.dk';
const SKIP = new Set(['node_modules', '.git', 'screenshots']);

/** "MIT", "(MIT OR Apache-2.0)", "MIT AND ISC": OR kræver én tilladt, AND kræver alle. */
export function licenseOk(expr) {
  if (typeof expr !== 'string' || !expr.trim()) return false;
  const clean = expr.replace(/[()]/g, ' ').trim();
  return clean.split(/\s+OR\s+/i).some(alt => alt.split(/\s+AND\s+/i).every(id => ALLOWED.has(id.trim())));
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

export function checkPackages(root) {
  const errors = [], lock = join(root, 'package-lock.json');
  if (!existsSync(lock)) return existsSync(join(root, 'package.json')) ? ['package-lock.json mangler: kør npm install'] : [];
  const packages = JSON.parse(readFileSync(lock, 'utf8')).packages ?? {};
  for (const [path, info] of Object.entries(packages)) {
    if (!path) continue;
    let license = info.license;
    const pj = join(root, path, 'package.json');
    if (!license && existsSync(pj)) license = JSON.parse(readFileSync(pj, 'utf8')).license;
    if (!licenseOk(license)) errors.push(`npm-pakke ${path.replace(/^node_modules\//, '')}: licens "${license ?? 'ukendt'}" er ikke på listen`);
  }
  return errors;
}

export function checkVendor(root, files) {
  const errors = [], manifest = join(root, 'TREDJEPART.json');
  const listed = existsSync(manifest) ? JSON.parse(readFileSync(manifest, 'utf8')) : [];
  const byPath = new Map(listed.map(e => [e.path, e]));
  for (const e of listed) {
    if (!licenseOk(e.license)) errors.push(`TREDJEPART.json: ${e.path} har licensen "${e.license}", som ikke er på listen`);
    if (!e.name || !e.source) errors.push(`TREDJEPART.json: ${e.path} mangler name eller source`);
    if (!existsSync(join(root, e.path))) errors.push(`TREDJEPART.json: ${e.path} findes ikke`);
  }
  for (const file of files) {
    const rel = relative(root, file).split(sep).join('/');
    if (rel.split('/').includes('vendor') && !byPath.has(rel)) errors.push(`${rel}: ligger i vendor/ men står ikke i TREDJEPART.json`);
  }
  return errors;
}

export function checkHtml(rel, html) {
  const errors = [];
  for (const m of html.matchAll(/<(script|link|img|audio|video|source|iframe|object|embed)\b[^>]*?\b(?:src|href|data)\s*=\s*["']?([^"'\s>]+)/gi)) {
    const url = m[2];
    if (/^(https?:)?\/\//i.test(url) && !(url === PORTAL || url.startsWith(PORTAL + '/'))) errors.push(`${rel}: henter ${url} udefra (kun ${PORTAL} er tilladt)`);
  }
  return errors;
}

export function checkDockerfile(rel, text) {
  const errors = [];
  for (const m of text.matchAll(/^\s*FROM\s+(?:--\S+\s+)*(\S+)/gim)) {
    const image = m[1].split('@')[0].split(':')[0].replace(/^docker\.io\//, '');
    if (!IMAGES[image] || !licenseOk(IMAGES[image])) errors.push(`${rel}: image ${image} er ikke på listen over frie images`);
  }
  return errors;
}

export function checkRepo(root) {
  const files = walk(root), errors = [...checkPackages(root), ...checkVendor(root, files)];
  for (const file of files) {
    const rel = relative(root, file).split(sep).join('/');
    if (/\.html?$/i.test(file)) errors.push(...checkHtml(rel, readFileSync(file, 'utf8')));
    if (/(^|\/)Dockerfile$|\.Dockerfile$/.test(rel)) errors.push(...checkDockerfile(rel, readFileSync(file, 'utf8')));
  }
  return errors;
}

function selfTest() {
  const must = (ok, what) => { if (!ok) { console.error('Selvtest fejlede: ' + what); process.exit(1); } };
  must(licenseOk('MIT') && licenseOk('(MIT OR GPL-3.0)') && licenseOk('MIT AND ISC'), 'tilladte licenser');
  must(!licenseOk('GPL-3.0') && !licenseOk('MIT AND GPL-3.0') && !licenseOk(undefined) && !licenseOk('UNLICENSED'), 'forbudte licenser');
  must(checkHtml('a.html', '<script src="https://cdn.example.com/x.js"></script>').length === 1, 'fremmed script');
  must(checkHtml('a.html', '<script src="//cdn.example.com/x.js"></script>').length === 1, 'fremmed script uden protokol');
  must(checkHtml('a.html', '<script src="https://stjaerspillet.dk.evil.example/x.js"></script>').length === 1, 'domæne der ligner portalen');
  must(checkHtml('a.html', '<script src="https://stjaerspillet.dk/sdk/stjaer.js"></script><script src="game.js"></script><a href="https://example.com">x</a>').length === 0, 'portalens script og egne filer');
  must(checkDockerfile('Dockerfile', 'FROM ubuntu:24.04').length === 1, 'ukendt image');
  must(checkDockerfile('Dockerfile', 'FROM nginxinc/nginx-unprivileged:1.29-alpine').length === 0, 'kendt image');
  console.log('Selvtest ok');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--self-test')) selfTest();
  else {
    const errors = checkRepo(resolve(fileURLToPath(new URL('..', import.meta.url))));
    errors.forEach(e => console.error('✗ ' + e));
    if (errors.length) process.exit(1);
    console.log('Licenstjek ok');
  }
}
