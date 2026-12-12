const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox','--disable-setuid-sandbox','--enable-unsafe-swiftshader','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--window-size=1440,900'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://localhost:4000/', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await new Promise((r) => setTimeout(r, 6000));
  const height = await page.evaluate(() => document.body.scrollHeight);
  console.log('bodyHeight', height);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await new Promise((r) => setTimeout(r, 4000));
  const info = await page.evaluate(() => {
    const sticky = document.querySelector('.sticky');
    const rect = sticky?.getBoundingClientRect();
    const panels = Array.from(document.querySelectorAll('h2')).map((h) => {
      const r = h.getBoundingClientRect();
      const cs = getComputedStyle(h.parentElement);
      return { text: h.textContent.slice(0, 30), top: Math.round(r.top), left: Math.round(r.left), opacity: cs.opacity };
    });
    return {
      scrollY: window.scrollY,
      innerH: window.innerHeight,
      sticky: rect && { top: Math.round(rect.top), h: Math.round(rect.height) },
      panels,
      state: window.__scrollState && { raw: window.__scrollState.raw, p: window.__scrollState.p },
    };
  });
  console.log(JSON.stringify(info, null, 1));
  await browser.close();
})();
