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
    ],
  });
  const page = await browser.newPage();
  const desktop = process.env.VIEW === 'desktop';
  await page.setViewport(
    desktop
      ? { width: 1440, height: 900, deviceScaleFactor: 1 }
      : { width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
  );
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300));
  });
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + (e.stack || String(e)).slice(0, 600)));
  await page.goto('http://localhost:4000/', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await new Promise((r) => setTimeout(r, 6000));

  const height = await page.evaluate(() => document.body.scrollHeight);
  for (const p of shots) {
    const y = Math.round((height - (desktop ? 900 : 844)) * p);
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await new Promise((r) => setTimeout(r, 3000));
    await page.screenshot({ path: `shots/${desktop ? 'r' : 'm'}${String(p).replace('.', '_')}.png` });
    console.log('shot', p, 'scrollY', y);
  }
  console.log('ERRORS:', JSON.stringify(errors.slice(0, 12), null, 1));
  await browser.close();
})();
