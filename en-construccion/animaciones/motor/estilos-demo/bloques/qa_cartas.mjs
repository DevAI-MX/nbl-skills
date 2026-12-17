// QA: ninguna tarjeta se encima con otra (rectangulos en pantalla, cuadro por cuadro) ni se sale del margen de 40 px
import puppeteer from 'puppeteer-core';
const [pagina] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser', headless: true, args: ['--allow-file-access-from-files', '--use-angle=metal'] });
const p = await b.newPage();
await p.goto('file://' + pagina + '?render'); await p.waitForFunction('window.ready === true');
let enc = [], fuera = [];
for (let i = 0; i < 270; i++) {
  const t = i / 30, cajas = await p.evaluate(t => window.cajasCartas(t), t);
  for (let a = 0; a < cajas.length; a++) {
    const [x0, y0, x1, y1] = cajas[a];
    if (x0 < 40 || x1 > 1040 || y0 < 40) fuera.push(t.toFixed(2));
    for (let c = a + 1; c < cajas.length; c++) { const [u0, v0, u1, v1] = cajas[c]; const ox = Math.min(x1, u1) - Math.max(x0, u0), oy = Math.min(y1, v1) - Math.max(y0, v0); if (ox > 2 && oy > 2) enc.push(`${t.toFixed(2)}(${Math.round(ox)}x${Math.round(oy)})`); }
  }
}
console.log('cuadros con tarjetas encimadas:', enc.length, enc.slice(0, 12).join(' '));
console.log('cuadros con tarjeta fuera del margen:', [...new Set(fuera)].length, [...new Set(fuera)].slice(0, 12).join(' '));
await b.close();
