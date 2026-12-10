const puppeteer = require('puppeteer-core');

const shots = process.argv.slice(2).map(Number);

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
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300));
  });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + (e.stack || String(e)).slice(0, 900)));
  await page.goto('http://localhost:4000/', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await new Promise((r) => setTimeout(r, 6000));

  const height = await page.evaluate(() => document.body.scrollHeight);
  const viewport = 900;
  for (const p of shots) {
    const y = Math.round((height - viewport) * p);
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await new Promise((r) => setTimeout(r, 3500));
    await page.screenshot({ path: `shots/p${String(p).replace('.', '_')}.png` });
    console.log('shot', p, 'scrollY', y);
  }
  console.log('ERRORS:', JSON.stringify(errors.slice(0, 12), null, 1));
  await browser.close();
})();
