const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--enable-unsafe-swiftshader',
      '--use-gl=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--window-size=1440,900',
    ],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
  await page.goto('http://localhost:4000/', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await new Promise((r) => setTimeout(r, 6000));

  const read = () =>
    page.evaluate(() => ({
      y: window.scrollY,
      raw: window.__scrollState?.raw,
      p: window.__scrollState?.p,
      panels: Array.from(document.querySelectorAll('h2')).map((h) => ({
        t: h.textContent.slice(0, 18),
        o: getComputedStyle(h.parentElement).opacity,
      })),
    }));

  const height = await page.evaluate(() => document.body.scrollHeight);
  const max = height - 900;

  for (const frac of [0.25, 0.55, 0.9, 1, 0.8, 0.55, 0.2, 0]) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(max * frac));
    await new Promise((r) => setTimeout(r, 2500));
    const s = await read();
    console.log('frac', frac, 'y', s.y, 'raw', s.raw?.toFixed(3), 'p', s.p?.toFixed(3), JSON.stringify(s.panels));
  }
  console.log('ERRORS:', JSON.stringify(errors.slice(0, 6)));
  await browser.close();
})();
