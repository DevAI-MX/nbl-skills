// Lee los momentos de una escena (window.MOMENTOS, sacados de la voz con cue()) para colocar los efectos de sonido.
// Uso: node momentos.mjs <dia>/index.html  ->  JSON { nombre: segundo } en la salida estándar
import puppeteer from 'puppeteer-core';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const navegador = await puppeteer.launch({ executablePath: process.env.CHROME_PATH, headless: 'new', args: ['--allow-file-access-from-files', '--use-angle=metal'] });
const pagina = await navegador.newPage();
await pagina.goto(pathToFileURL(resolve(process.argv[2])).href + '?render');
await pagina.waitForFunction('window.ready === true && window.MOMENTOS', { timeout: 60000 });
const r = await pagina.evaluate(() => ({ momentos: window.MOMENTOS, dur: window.DUR, parciales: window.CUES_PARCIALES || [] }));
for (const p of r.parciales) console.error('CUE PARCIAL: ' + p);
console.log(JSON.stringify(r));
await navegador.close();
