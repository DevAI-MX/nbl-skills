import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { cargar, revisaGuion, revisaPersonaje, revisaMarca, ESTILOS } from '../proyecto.mjs';

const ana = { nombre: 'Ana', peinado: 'bob' }, escena = { dur: 3, lugar: 'cafe', accion: 'habla', texto: 'Hola a todos' };
const carpeta = (t, archivos) => { const d = mkdtempSync(join(tmpdir(), 'animador-p ñ-')); t.after(() => rmSync(d, { recursive: true, force: true })); for (const [n, v] of Object.entries(archivos)) writeFileSync(join(d, n), typeof v === 'string' || Buffer.isBuffer(v) ? v : JSON.stringify(v)); return d; };

test('un guion bueno no tiene quejas en ningún estilo', () => { for (const estilo of ESTILOS) assert.deepEqual(revisaGuion({ estilo, amigo: 'x', escenas: [escena] }), []); });
test('dice en español qué está mal y qué opciones hay', () => {
  const f = revisaGuion({ estilo: 'acuarela', escenas: [{ ...escena, accion: 'vuela', lugar: 'luna' }] }).join('\n');
  assert.match(f, /acuarela.*papel/); assert.match(f, /vuela.*celebra/); assert.match(f, /luna.*azotea/);
});
test('letrero que no se alcanza a leer o que es muy largo', () => {
  assert.match(revisaGuion({ estilo: 'papel', escenas: [{ dur: 0.8, texto: 'uno dos tres cuatro' }] })[0], /no se alcanza a leer/);
  assert.match(revisaGuion({ estilo: 'papel', escenas: [{ dur: 5, texto: 'a b c d e f g h i j' }] })[0], /máximo 9/);
});
test('el diálogo pide dos personajes', () => assert.match(revisaGuion({ estilo: 'dialogo', escenas: [escena] })[0], /segundo personaje/));
test('música propia sin decir la licencia no pasa', () => { assert.match(revisaGuion({ estilo: 'papel', musica: 'cancion.mp3', escenas: [escena] })[0], /musica_licencia/); assert.deepEqual(revisaGuion({ estilo: 'papel', musica: 'c.mp3', musica_licencia: 'CC0, freesound', escenas: [escena] }), []); });
test('muestras incompletas', () => { assert.match(revisaGuion({ estilo: 'papel', escenas: [{ ...escena, muestra: { tipo: 'lista' } }] })[0], /puntos/); assert.match(revisaGuion({ estilo: 'papel', escenas: [{ ...escena, muestra: { tipo: 'barras', datos: [['a']] } }] })[0], /nombre y número/); });
test('personaje y marca', () => {
  assert.deepEqual(revisaPersonaje(ana), []); assert.match(revisaPersonaje({ nombre: 'A', peinado: 'cresta' })[0], /rizado/); assert.match(revisaPersonaje({ nombre: 'A', piel: 'café' })[0], /#3f7cc4/); assert.match(revisaPersonaje({ nombre: 'A', proporciones: { cabeza: 3 } })[0], /0.7 a 1.4/);
  assert.deepEqual(revisaMarca({ acento: '#ff0000', arroba: '@ana.p' }), []); assert.equal(revisaMarca({ acento: 'rojo', arroba: 'ana' }).length, 2);
});
test('carga una carpeta con acentos y espacios en la ruta, y archivos con BOM o UTF-16', t => {
  const d = carpeta(t, { 'guion.json': '\uFEFF' + JSON.stringify({ estilo: 'papel', escenas: [escena] }), 'personaje.json': Buffer.from('\uFEFF' + JSON.stringify(ana), 'utf16le') }), P = cargar(d);
  assert.equal(P.dur, 3); assert.equal(P.datos.personaje.nombre, 'Ana');
});
test('voz sin audio, audio sin tiempos, logo perdido', t => {
  const g = { 'guion.json': { estilo: 'papel', escenas: [escena] }, 'personaje.json': ana };
  assert.throws(() => cargar(carpeta(t, { ...g, 'voz.json': [['hola', 0, 1]] })), /no está el audio/); assert.throws(() => cargar(carpeta(t, { ...g, 'voz.mp3': 'x' })), /voz escuchar/); assert.throws(() => cargar(carpeta(t, { ...g, 'marca.json': { logo: 'no.png' } })), /logo/);
});
test('el código extra no puede salirse de la carpeta', t => { const d = carpeta(t, { 'guion.json': { estilo: 'papel', escenas: [escena], extra: '../afuera.js' }, 'personaje.json': ana }); assert.throws(() => cargar(d), /dentro de la carpeta/); });
test('los ejemplos que trae la skill están bien escritos, uno por estilo', async () => { const { readFileSync } = await import('node:fs'); for (const e of ESTILOS) { const lee = n => JSON.parse(readFileSync(join(import.meta.dirname, '..', '..', 'assets', 'ejemplos', e, n), 'utf8')), g = lee('guion.json'); assert.equal(g.estilo, e); assert.deepEqual(revisaGuion(g), []); assert.deepEqual(revisaPersonaje(lee('personaje.json')), []); assert.deepEqual(revisaMarca(lee('marca.json')), []); } });
