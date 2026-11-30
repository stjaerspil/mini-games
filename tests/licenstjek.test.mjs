import test from 'node:test';
import assert from 'node:assert/strict';
import { licenseOk, checkHtml, checkDockerfile, checkVendor } from '../tools/licenstjek.mjs';

test('frie licenser godkendes, andre afvises', () => {
  for (const ok of ['MIT', 'Apache-2.0', '(MIT OR GPL-3.0)', 'MIT AND ISC']) assert.equal(licenseOk(ok), true, ok);
  for (const bad of ['GPL-3.0', 'MIT AND GPL-3.0', 'UNLICENSED', 'SEE LICENSE IN x', '', undefined]) assert.equal(licenseOk(bad), false, String(bad));
});

test('HTML må kun hente fra spillet selv og portalen', () => {
  assert.equal(checkHtml('x.html', '<script src="game.js"></script><link href="shared/a.css" rel="stylesheet"><script src="https://stjaerspillet.dk/sdk/stjaer.js"></script>').length, 0);
  assert.equal(checkHtml('x.html', '<script src="https://cdn.jsdelivr.net/npm/phaser"></script>').length, 1);
  assert.equal(checkHtml('x.html', '<img src="//example.com/a.png">').length, 1);
  assert.equal(checkHtml('x.html', '<script src=https://stjaerspillet.dk.example.com/x.js></script>').length, 1);
  assert.equal(checkHtml('x.html', '<a href="https://stjaerspillet.dk/">hjem</a><a href="https://example.com">ud</a>').length, 0, 'almindelige links er ok');
});

test('Dockerfile må kun bygge på kendte frie images', () => {
  assert.equal(checkDockerfile('Dockerfile', 'FROM nginxinc/nginx-unprivileged:1.29-alpine\n').length, 0);
  assert.equal(checkDockerfile('Dockerfile', 'FROM node:22 AS build\nFROM nginxinc/nginx-unprivileged:1\n').length, 1);
});

test('filer i vendor/ skal stå i TREDJEPART.json', () => {
  const root = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
  assert.equal(checkVendor(root, [root + '/soeen/vendor/phaser.min.js']).length, 1);
  assert.equal(checkVendor(root, [root + '/soeen/game.js']).length, 0);
});
