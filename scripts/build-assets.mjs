// Generates the icon set and the share image in public/.
// Usage: node scripts/build-assets.mjs [--shot path/to/overview.png]
// Requires Chrome (set CHROME_PATH if it is not at /usr/bin/google-chrome).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(root, 'public');

const ACCENT = '#5eead4';
const ACCENT_INK = '#04211d';
const INK = '#08090b';

const shotIndex = process.argv.indexOf('--shot');
const shotPath = shotIndex > -1 ? process.argv[shotIndex + 1] : null;

const glyph = (stroke, scale = 1) =>
  `<g transform="translate(16 16) scale(${scale}) translate(-16 -16)"><path d="M9 22.6V10.2L16 17.4L23 10.2V22.6" fill="none" stroke="${stroke}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/></g>`;

const svgDoc = (size, inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="${size}" height="${size}">${inner}</svg>`;

// Rounded accent tile with the dark M, transparent outside the tile.
const tileIcon = (size) => svgDoc(size, `<rect width="32" height="32" rx="7.5" fill="${ACCENT}"/>${glyph(ACCENT_INK)}`);
// Full bleed dark square for Apple touch icons, which are masked by the system.
const touchIcon = (size) => svgDoc(size, `<rect width="32" height="32" fill="${INK}"/>${glyph(ACCENT, 1.14)}`);
// Maskable icon keeps the mark inside the 80% safe area.
const maskableIcon = (size) => svgDoc(size, `<rect width="32" height="32" fill="${INK}"/>${glyph(ACCENT, 0.78)}`);

const ico = (images) => {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  let offset = 6 + images.length * 16;
  for (const image of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(image.size >= 256 ? 0 : image.size, 0);
    entry.writeUInt8(image.size >= 256 ? 0 : image.size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(image.data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += image.data.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...images.map((image) => image.data)]);
};

const main = async () => {
  await mkdir(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
  });
  const page = await browser.newPage();

  const render = async (svg, size, { transparent = true } = {}) => {
    await page.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
    await page.setContent(
      `<!doctype html><html><body style="margin:0;background:transparent">${svg}</body></html>`,
      { waitUntil: 'load' },
    );
    return page.screenshot({ type: 'png', omitBackground: transparent });
  };

  const pngs = {};
  for (const size of [16, 32, 48]) {
    pngs[size] = await render(tileIcon(size), size);
    await writeFile(path.join(OUT, `favicon-${size}.png`), pngs[size]);
  }
  await writeFile(path.join(OUT, 'favicon.ico'), ico([16, 32, 48].map((size) => ({ size, data: pngs[size] }))));

  await writeFile(path.join(OUT, 'apple-touch-icon.png'), await render(touchIcon(180), 180, { transparent: false }));
  await writeFile(path.join(OUT, 'icon-192.png'), await render(tileIcon(192), 192));
  await writeFile(path.join(OUT, 'icon-512.png'), await render(tileIcon(512), 512));
  await writeFile(path.join(OUT, 'icon-maskable-512.png'), await render(maskableIcon(512), 512, { transparent: false }));

  // Share image
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.goto(`file://${path.join(root, 'scripts/og.html')}`, { waitUntil: 'networkidle0' });
  if (shotPath) {
    const shot = await readFile(shotPath);
    await page.evaluate((dataUri) => {
      document.getElementById('shot').src = dataUri;
    }, `data:image/png;base64,${shot.toString('base64')}`);
    await page.waitForFunction(() => {
      const image = document.getElementById('shot');
      return image && image.complete && image.naturalWidth > 0;
    });
  } else {
    console.warn('no --shot passed, the share image will have an empty frame');
  }
  await new Promise((resolve) => setTimeout(resolve, 700));
  await page.screenshot({ path: path.join(OUT, 'og.png'), type: 'png' });

  await browser.close();
  console.log('assets written to public/');
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
