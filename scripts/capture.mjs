// Capture screenshots of the built app for review. Requires a running preview server.
// Usage: BASE_URL=http://localhost:4173/dashboard-react OUT_DIR=/tmp/shots node scripts/capture.mjs
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const BASE = process.env.BASE_URL || 'http://localhost:4173/dashboard-react';
const OUT = process.env.OUT_DIR || '/tmp/shots';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const main = async () => {
  await mkdir(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
  });

  const page = await browser.newPage();
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(String(error)));

  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle0' });
  await wait(600);
  await page.screenshot({ path: path.join(OUT, 'login.png') });

  await page.type('input[type="password"]', 'admin');
  await Promise.all([
    page.waitForSelector('.kpi-grid', { timeout: 15000 }),
    page.click('button[type="submit"]'),
  ]);
  await wait(1400);
  await page.screenshot({ path: path.join(OUT, 'overview-dark.png') });
  await page.screenshot({ path: path.join(OUT, 'overview-og.png'), clip: { x: 0, y: 0, width: 1440, height: 760 } });

  await page.click('a[href$="/products"]');
  await wait(1200);
  await page.screenshot({ path: path.join(OUT, 'products-dark.png') });

  await page.click('a[href$="/orders"]');
  await wait(1200);
  await page.screenshot({ path: path.join(OUT, 'orders-dark.png') });

  await page.click('button[aria-label="Switch to light theme"]');
  await wait(900);
  await page.screenshot({ path: path.join(OUT, 'orders-light.png') });
  await page.evaluate(() => {
    const link = Array.from(document.querySelectorAll('.nav-link')).find(
      (item) => item.textContent?.trim() === 'Overview',
    );
    if (link) link.click();
  });
  await wait(1400);
  await page.screenshot({ path: path.join(OUT, 'overview-light.png') });
  await page.click('button[aria-label="Switch to dark theme"]');
  await wait(600);

  const mobile = await browser.newPage();
  mobile.on('pageerror', (error) => errors.push(String(error)));
  await mobile.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await mobile.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  await wait(1600);
  await mobile.screenshot({ path: path.join(OUT, 'overview-mobile.png') });
  await mobile.screenshot({ path: path.join(OUT, 'overview-mobile-full.png'), fullPage: true });

  await browser.close();
  if (errors.length) {
    console.log('console errors:');
    for (const error of errors) console.log('-', error);
  } else {
    console.log('no console errors');
  }
  console.log('shots in', OUT);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
