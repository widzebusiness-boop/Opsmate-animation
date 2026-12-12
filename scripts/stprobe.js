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
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await new Promise((r) => setTimeout(r, 4000));
  const info = await page.evaluate(() => {
    const st = window.__st;
    const all = st ? st.getAll().map((t) => ({ start: t.start, end: t.end, progress: t.progress })) : null;
    const sec = document.querySelector('main > div');
    const r = sec && sec.getBoundingClientRect();
    return {
      all,
      secH: sec && sec.offsetHeight,
      secTop: sec && Math.round(r.top),
      scrollY: window.scrollY,
      max: document.documentElement.scrollHeight - window.innerHeight,
      innerH: window.innerHeight,
      clientH: document.documentElement.clientHeight,
    };
  });
  console.log(JSON.stringify(info, null, 1));
  await browser.close();
})();
