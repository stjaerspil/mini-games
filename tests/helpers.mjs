// Fælles hjælpere til browsertests: lokal server + Chromium i telefon- og iPad-størrelse, med portalen efterlignet.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { serve } from '../tools/serve.mjs';

export const SIZES = [
  { name: 'telefon', width: 390, height: 844 },
  { name: 'ipad', width: 1024, height: 768 },
];
export const BARN = { id: '0193f0d2-0000-7000-8000-000000000001', avatar: 'unicorn', avatarEmoji: '🦄', avatarName: 'Enhjørning', name: null, isAdult: false };

/** Portalens SDK efterlignet: samme flade som /sdk/stjaer.js på portalen, men uden netværk. */
function fakeSdk(mig) {
  return `window.__nav=[];window.Stjaer={portal:location.origin,spil:location.pathname.split('/')[2],
    mig:function(){return ${mig === 'fejl' ? "Promise.reject(new Error('nede'))" : `Promise.resolve(${JSON.stringify(mig)})`}},
    logInd:function(){window.__nav.push('logInd')},skiftSpiller:function(){window.__nav.push('skiftSpiller')}};`;
}

let browser;
export async function open(game, { size = SIZES[0], player = null, sdk = 'ok', query = '' } = {}) {
  browser ??= await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  const { server, url } = await serve(game);
  const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: true, reducedMotion: 'reduce' }); // uden animationer: den pulserende start-knap står ellers aldrig stille nok til et klik
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', e => problems.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') problems.push(m.text()); });
  const mig = { loggedIn: !!player, player, roles: [], links: {} };
  await page.route('**/sdk/stjaer.js', route => sdk === 'nede' ? route.abort()
    : route.fulfill({ contentType: 'text/javascript', body: fakeSdk(sdk === 'fejl' ? 'fejl' : mig) }));
  await page.goto(url + query);
  return {
    page, problems,
    async shot(name) {
      if (!process.env.SCREENSHOT_DIR) return;
      mkdirSync(process.env.SCREENSHOT_DIR, { recursive: true });
      await page.screenshot({ path: `${process.env.SCREENSHOT_DIR}/${game}-${name}-${size.name}.png` });
    },
    async close() { await context.close(); server.close(); },
  };
}
export async function closeBrowser() { await browser?.close(); browser = undefined; }

/** Reglerne fra portalens spil-guide: ingen vandret scroll, og alle knapper mindst 48 px. */
export async function layoutProblems(page) {
  return page.evaluate(() => {
    const out = [], doc = document.documentElement;
    if (doc.scrollWidth > doc.clientWidth) out.push(`vandret scroll: ${doc.scrollWidth} > ${doc.clientWidth}`);
    for (const el of document.querySelectorAll('button, a, [role="button"]')) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const name = el.getAttribute('aria-label') || el.id;
      if (r.width < 48 || r.height < 48) out.push(`${name}: ${Math.round(r.width)}x${Math.round(r.height)} er under 48 px`);
      if (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) out.push(`${name}: ligger uden for skærmen`);
      if (!el.getAttribute('aria-label')) out.push(`${el.outerHTML.slice(0, 60)}: mangler aria-label`);
    }
    return out;
  });
}
