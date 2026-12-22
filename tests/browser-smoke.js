import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { PROJECTS } from '../lib/portfolio-data.js';

const port = await new Promise((resolvePort, reject) => {
  const reservation = createServer();
  reservation.on('error', reject);
  reservation.listen(0, '127.0.0.1', () => {
    const selected = reservation.address().port;
    reservation.close(() => resolvePort(selected));
  });
});
const base = `http://127.0.0.1:${port}`;
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1', OPENROUTER_API_KEY: '' };
const server = spawn(process.execPath, [resolve('node_modules/next/dist/bin/next'), 'start', '--hostname', '127.0.0.1', '--port', String(port)], { env, stdio: 'inherit', windowsHide: true });
let browser;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

try {
  let ready = false;
  for (let i = 0; i < 80; i++) {
    if (server.exitCode !== null) throw new Error('Next.js server exited early.');
    try { if ((await fetch(base)).ok) { ready = true; break; } } catch {}
    await sleep(250);
  }
  assert.ok(ready, 'Production server should respond. Run npm run build first.');
  // Use an installed Chromium-based browser, or supply a custom binary.
  browser = await chromium.launch({
    ...(process.env.PORTFOLIO_BROWSER_PATH ? { executablePath: process.env.PORTFOLIO_BROWSER_PATH } : { channel: process.env.PORTFOLIO_BROWSER_CHANNEL || 'chrome' }),
    headless: true,
  });
  const errors = [];
  const screenshotDir = process.env.PORTFOLIO_SCREENSHOTS_DIR;
  if (screenshotDir) await mkdir(screenshotDir, { recursive: true });
  const screenshot = (page, name) => screenshotDir ? page.screenshot({ path: resolve(screenshotDir, name) }) : Promise.resolve();
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  const page = await desktop.newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'One builder. Two worlds.' }).waitFor();
  await page.locator('#voxel-world').waitFor();
  // Wait for the client-side canvas renderer, not merely the HTML shell.
  await page.waitForFunction(() => {
    const canvas = document.querySelector('#voxel-world');
    return canvas && canvas.width > 300 && canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some((v, i) => i % 4 === 3 && v > 0);
  });
  await screenshot(page, 'chooser.png');
  await page.getByRole('button', { name: /Hire me Experience/ }).click();
  await page.locator('.transition-grid.active').waitFor();
  await page.locator('#experience').waitFor();
  await page.locator('.transition-grid.active').waitFor({ state: 'hidden' });
  await screenshot(page, 'recruiter.png');
  assert.match(page.url(), /mode=job/);
  assert.equal(await page.locator('#projects article').count(), PROJECTS.length);
  await page.locator('[data-filter="ai"]').click();
  assert.equal(await page.locator('#projects article').count(), PROJECTS.filter(p => p.filters.includes('ai')).length);
  await page.getByRole('button', { name: 'Freelance', exact: true }).click();
  await page.locator('#services').waitFor();
  await page.locator('.transition-grid.active').waitFor({ state: 'hidden' });
  await screenshot(page, 'freelance.png');
  assert.match(page.url(), /mode=freelance/);
  assert.equal(await page.locator('#experience').count(), 0);
  assert.equal(await page.locator('#projects').count(), 0);
  assert.equal(await page.locator('.client-case').count(), 1);
  assert.equal(await page.locator('.client-case a').getAttribute('href'), 'https://mahalaxminterior.in');
  assert.equal(await page.locator('.creative-service').count(), 5);
  assert.equal(await page.locator('main').getByText('Graphic design', {exact:true}).count() > 0, true);
  const motion = page.locator('.freelance-motion canvas');
  await motion.waitFor();
  await page.waitForFunction(() => document.querySelector('.freelance-motion canvas')?.width > 1000);
  const before = await motion.evaluate(c => c.toDataURL());
  await page.locator('#work').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => scrollY > 100);
  await page.waitForFunction(previous => document.querySelector('.freelance-motion canvas').toDataURL() !== previous, before);
  await screenshot(page, 'client-work.png');
  await page.locator('#services').scrollIntoViewIfNeeded();
  await page.locator('#services .section-heading.visible').waitFor();
  await page.waitForFunction(() => getComputedStyle(document.querySelector('#services .section-heading')).opacity === '1');
  await screenshot(page, 'services.png');
  await page.getByRole('button', { name: 'Open portfolio assistant' }).click();
  await page.getByRole('dialog').waitFor();
  await page.getByRole('button', { name: 'Projects', exact: true }).click();
  await page.locator('.chat-bubble.bot').last().filter({ hasText: 'Mahalaxmi Interiors' }).waitFor();
  await page.getByRole('button', { name: 'Close chat' }).click();
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#services').waitFor();
  assert.equal(await page.locator('#inquiry-kind option').count(), 6);
  await page.getByRole('button', { name: /Change world/ }).click();
  await page.getByRole('heading', { name: 'One builder. Two worlds.' }).waitFor();
  assert.equal(new URL(page.url()).searchParams.has('mode'), false);
  await desktop.close();

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  const phone = await mobile.newPage();
  phone.on('pageerror', e => errors.push(e.message));
  await phone.goto(base + '/?mode=freelance', { waitUntil: 'domcontentloaded' });
  await phone.locator('#services').waitFor();
  await screenshot(phone, 'mobile.png');
  await phone.locator('#work').scrollIntoViewIfNeeded();
  await screenshot(phone, 'mobile-client.png');
  await phone.getByRole('button', { name: 'Open navigation' }).click();
  await phone.locator('#mobile-nav').waitFor();
  await phone.locator('#mobile-nav').getByRole('link', { name: 'Services' }).click();
  await phone.locator('#mobile-nav').waitFor({ state: 'hidden' });
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Mobile page should not scroll horizontally.');
  await mobile.close();

  const api = await fetch(base + '/api/chat', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'Hello' }] }),
  });
  assert.equal(api.status, 503, 'Unconfigured API should fail closed, allowing the local assistant to work.');
  assert.deepEqual(errors, [], 'No page runtime errors expected.');
  console.log('Production browser smoke passed: chooser, canvas, recruiter and freelance worlds, filters, local chat, persistence, mobile navigation, API fallback.');
} finally {
  await browser?.close();
  server.kill();
}
