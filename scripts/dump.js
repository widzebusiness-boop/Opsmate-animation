const puppeteer = require('puppeteer-core');

const target = Number(process.argv[2] ?? 1);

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
  await page.goto('http://localhost:4000/', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await new Promise((r) => setTimeout(r, 6000));
  const height = await page.evaluate(() => document.body.scrollHeight);
  await page.evaluate((yy) => window.scrollTo(0, yy), Math.round((height - 900) * target));
  await new Promise((r) => setTimeout(r, 4000));

  const out = await page.evaluate(() => {
    const scene = window.__scene;
    if (!scene) return 'no scene';
    const cam = scene.children.find((c) => c.isCamera) || window.__cam;
    const lines = [];
    scene.traverse((o) => {
      if (!o.visible) return;
      const g = o.geometry;
      if (!g) return;
      o.updateWorldMatrix(true, false);
      const e = o.matrixWorld.elements;
      const p = { x: e[12], y: e[13], z: e[14] };
      lines.push(
        [
          o.type,
          o.name || '-',
          g.type,
          JSON.stringify(g.parameters || {}).slice(0, 90),
          `pos ${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`,
          `scale ${o.scale.x.toFixed(2)},${o.scale.y.toFixed(2)},${o.scale.z.toFixed(2)}`,
          `op ${o.material && o.material.opacity !== undefined ? o.material.opacity.toFixed(2) : '-'}`,
        ].join(' | '),
      );
    });
    return lines.join('\n');
  });
  console.log(out);
  await browser.close();
})();
