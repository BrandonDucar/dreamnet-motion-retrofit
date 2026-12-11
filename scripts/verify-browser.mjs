import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, devices, webkit } from 'playwright';
import { createPreview } from './serve.mjs';

const [target] = process.argv.slice(2);
const server = target ? null : createPreview();
if (server) await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = target || `http://127.0.0.1:${server.address().port}/`;
const output = new URL('../artifacts/', import.meta.url);
await mkdir(output, { recursive: true });
const crops = {
  left: [40, 25, 240, 90], light: [610, 130, 240, 72],
  water: [455, 463, 100, 48], workshop: [710, 327, 100, 32],
  masonry: [532, 230, 58, 70], roof: [741, 280, 70, 18], sky: [720, 40, 150, 75]
};
const files = [];

async function inspect(page, regions = crops) {
  return page.evaluate(async regs => {
    const scene = document.querySelector('#scene');
    const ctx = scene.getContext('2d');
    const fx = scene.width / 960, fy = scene.height / 540;
    return Object.fromEntries(await Promise.all(Object.entries(regs).map(async ([name, [x, y, w, h]]) => {
      const pixels = ctx.getImageData(Math.round(x * fx), Math.round(y * fy),
        Math.max(1, Math.round(w * fx)), Math.max(1, Math.round(h * fy))).data;
      const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', pixels));
      return [name, Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')];
    })));
  }, regions);
}

async function change(page, original, regions) {
  let latest;
  for (let i = 0; i < 14; i++) {
    await page.waitForTimeout(125);
    latest = await inspect(page);
    if (regions.every(key => original[key] !== latest[key])) return latest;
  }
  assert.fail(`No animation in ${regions.filter(key => latest[key] === original[key]).join(', ')}`);
}

async function verify(browser, label, options) {
  const page = await browser.newPage(options);
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  await page.goto(base);
  await page.locator('canvas').waitFor();
  await page.waitForFunction(() => {
    return document.querySelector('canvas').dataset.ready === 'true';
  });
  assert.equal(await page.locator('canvas').getAttribute('data-artwork'), 'cinematic');
  const before = await inspect(page);
  const after = await change(page, before, ['light', 'water', 'workshop']);
  for (const key of ['left', 'masonry', 'roof', 'sky']) assert.equal(before[key], after[key], `${label} ${key} drifted`);

  await page.getByRole('button', { name: 'Pause motion' }).click();
  const paused = await inspect(page);
  await page.waitForTimeout(275);
  assert.deepEqual(await inspect(page), paused);
  await page.locator('#split').focus();
  await page.keyboard.press('End');
  assert.equal(await page.locator('#split-value').textContent(), '100% still');
  const still = await inspect(page);
  await page.keyboard.press('Home');
  await page.getByRole('button', { name: 'Play motion' }).click();
  await page.getByRole('checkbox', { name: 'Tidal shimmer' }).uncheck();
  await page.getByRole('checkbox', { name: 'Workshop glow' }).uncheck();
  const isolated = await inspect(page);
  const isolatedAfter = await change(page, isolated, ['light']);
  for (const key of ['water', 'workshop', 'masonry', 'roof', 'sky']) {
    assert.equal(isolated[key], still[key], `${label} disabled ${key} differs from still`);
    assert.equal(isolatedAfter[key], still[key], `${label} isolated ${key} drifted`);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => document.querySelector('#play').disabled);
  await page.waitForTimeout(125);
  assert.deepEqual(await inspect(page), still);
  await page.waitForTimeout(200);
  assert.deepEqual(await inspect(page), still);
  assert.equal(await page.getByRole('button', { name: 'Pause motion' }).isDisabled(), true);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth === window.innerWidth), true);
  const inquiry = page.getByRole('link', { name: '1. Confirm fit & timing by email', exact: true });
  assert.equal(await inquiry.isVisible(), true);
  const draft = new URL(await inquiry.getAttribute('href'));
  assert.equal(draft.protocol, 'mailto:');
  assert.equal(draft.pathname, 'brandonducar1234@gmail.com');
  assert.equal(draft.searchParams.get('subject'), 'Motion Blueprint — fit and availability');
  assert.deepEqual(draft.searchParams.get('body').split('\r\n').map(line => line.trimEnd()), [
    'Public page URL:',
    'What visitors should understand or do:',
    'I own this page or may authorize work on it:',
    'Preferred timing:',
    'Billing state and country:'
  ]);
  const fallback = page.locator('.offer-email');
  assert.equal(await fallback.isVisible(), true);
  assert.equal(await fallback.locator('strong').textContent(), draft.pathname);
  const gmailLink = page.getByRole('link', { name: 'Open draft in Gmail', exact: true });
  assert.equal(await gmailLink.isVisible(), true);
  const gmail = new URL(await gmailLink.getAttribute('href'));
  assert.equal(gmail.origin + gmail.pathname, 'https://mail.google.com/mail/');
  assert.equal(gmail.searchParams.get('view'), 'cm');
  assert.equal(gmail.searchParams.get('fs'), '1');
  assert.equal(gmail.searchParams.get('to'), draft.pathname);
  assert.equal(gmail.searchParams.get('su'), draft.searchParams.get('subject'));
  assert.equal(gmail.searchParams.get('body'), draft.searchParams.get('body'));
  const checkout = page.getByRole('link', { name: '2. Already confirmed? Pay $350', exact: true });
  assert.equal(await checkout.getAttribute('href'), 'https://buy.stripe.com/6oUfZh66R3BE2TS7SHbQY03');
  assert.match(await page.locator('#checkout-note').textContent(), /Florida-based buyers after scope, billing location and delivery date are agreed by email/);
  assert.equal(await page.locator('form').count(), 0);
  assert.deepEqual(errors, []);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForFunction(() => !document.querySelector('#play').disabled);
  await page.getByRole('checkbox', { name: 'Tidal shimmer' }).check();
  await page.getByRole('checkbox', { name: 'Workshop glow' }).check();
  await page.locator('#split').evaluate(el => {
    el.value = 45; el.dispatchEvent(new Event('input'));
  });
  const filename = new URL(`./${label}.png`, output);
  await page.locator('h1').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(100);
  await page.screenshot({ path: fileURLToPath(filename), fullPage: true });
  files.push(label);
  console.log(`Passed ${label}`);
  await page.close();
}

try {
  const desktop = await chromium.launch({ timeout: 15000 });
  try {
    await verify(desktop, 'desktop', { viewport: { width: 1440, height: 900 } });
    await verify(desktop, 'narrow-mobile', { ...devices['Pixel 7'], viewport: { width: 320, height: 690 } });
  } finally { await desktop.close(); }
  if (process.env.MOTION_WEBKIT === '1') {
    const mobile = await webkit.launch({ timeout: 15000 });
    try { await verify(mobile, 'mobile-webkit', { ...devices['iPhone 13'] }); }
    finally { await mobile.close(); }
  }
  console.log(`Browser proof passed (${files.join(', ')}): moving layers, stable pixels, pause, slider, reduced motion, inquiry draft, no overflow/errors.`);
} finally {
  server?.close();
}
