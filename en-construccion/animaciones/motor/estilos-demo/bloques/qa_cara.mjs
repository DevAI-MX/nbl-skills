// QA: el subtitulo nunca tapa la cara. Recorre todos los cuadros con subtitulo y reporta el hueco minimo.
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
const b = await puppeteer.launch({ executablePath: '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser', headless: true, args: ['--allow-file-access-from-files', '--use-angle=metal'] });
const p = await b.newPage();
await p.goto('file://' + resolve('index.html') + '?render'); await p.waitForFunction('window.ready === true');
let peor = { hueco: 1e9 };
for (let i = 0; i < 270; i++) {
  const t = i / 30, r = await p.evaluate(t => window.caraYSub(t), t);
  if (r.subArriba === null) continue;
  const hueco = r.subArriba - r.barbilla;
  if (hueco < peor.hueco) peor = { hueco: Math.round(hueco), t: t.toFixed(2), barbilla: Math.round(r.barbilla), sub: Math.round(r.subArriba) };
}
console.log('hueco minimo cara-subtitulo (px, >0 = no se tocan):', JSON.stringify(peor));
await b.close();
