const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
    args: ['--no-sandbox','--disable-setuid-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  page.on('console', m => console.log('[' + m.type() + ']', m.text().slice(0,500)));
  page.on('pageerror', e => console.log('[PAGEERROR]', String(e.stack||e).slice(0,700)));
  await page.goto('http://localhost:4000/', { waitUntil: 'networkidle2', timeout: 120000 });
  await new Promise(r=>setTimeout(r,5000));
  const info = await page.evaluate(() => {
    const c = document.querySelector('canvas');
    const gl = document.createElement('canvas').getContext('webgl2');
    return { canvas: !!c, w: c?.width, h: c?.height, gl: !!gl, renderer: gl ? gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL || gl.RENDERER) : null,
      fallbackText: document.body.innerText.slice(0,200) };
  });
  console.log(JSON.stringify(info, null, 1));
  await browser.close();
})();
