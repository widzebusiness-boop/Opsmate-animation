const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluateOnNewDocument(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      if (String(type).includes('webgl')) return null;
      return orig.call(this, type, ...rest);
    };
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + String(e).slice(0, 400)));
  await page.goto('http://localhost:4000/', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await new Promise((r) => setTimeout(r, 4000));
  const info = await page.evaluate(() => {
    const h2 = Array.from(document.querySelectorAll('h2')).map((h) => h.textContent.slice(0, 40));
    const canvas = document.querySelector('canvas');
    return { h2, hasCanvas: !!canvas, bodyHeight: document.body.scrollHeight };
  });
  console.log(JSON.stringify(info, null, 1));
  await page.screenshot({ path: 'shots/fallback.png' });
  console.log('ERRORS:', JSON.stringify(errors.slice(0, 6)));
  await browser.close();
})();
