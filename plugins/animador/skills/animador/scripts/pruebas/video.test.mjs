import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { abrir, argumentos, buscarNavegador, candidatos, entornoDelNavegador, rutaServida } from '../navegador.mjs';
import { problemas } from '../video.mjs';
import { editora } from '../entorno.mjs';
import { ESTILOS } from '../proyecto.mjs';

const puede = buscarNavegador() && typeof WebSocket !== 'undefined' ? false : 'no hay navegador';
test('busca el navegador en Mac y en Windows', () => { assert.ok(candidatos('darwin', {}, '/Users/x').some(p => p.includes('Google Chrome.app'))); assert.ok(candidatos('win32', { PROGRAMFILES: 'C:\\Program Files', LOCALAPPDATA: 'C:\\L' }, 'C:\\U').some(p => p.includes('msedge.exe'))); assert.equal(candidatos('darwin', { NAVEGADOR: '/mio' }, '/')[0], '/mio'); });
test('el navegador nunca toca el llavero de la persona', () => { const a = argumentos('/tmp/perfil'); for (const f of ['--use-mock-keychain', '--password-store=basic', '--headless=new', '--user-data-dir=/tmp/perfil']) assert.ok(a.includes(f), `falta ${f}`); assert.equal(entornoDelNavegador({ HOME: '/tmp/otra', X: '1' }, '/Users/real').HOME, '/Users/real'); assert.equal(entornoDelNavegador({ X: '1' }, '/r').X, '1'); });
test('el servidor local no deja salir de la carpeta', () => { const d = join(tmpdir(), 'x'); assert.equal(rutaServida('/proyecto/%2e%2e/%2e%2e/etc/passwd', d), null); assert.equal(rutaServida('/otra/cosa', d), null); assert.ok(rutaServida('/proyecto/a/b.png', d).endsWith(`a${sep}b.png`)); assert.equal(rutaServida('/marca/logo.png', d), null); assert.equal(rutaServida('/marca/logo.png', d, { logo: '/l.png' }), '/l.png'); });
test('detecta texto fuera de lugar, letrero sobre la cara y cabeza cortada', () => {
  const cara = { tipo: 'cara', id: 'cara', x: 400, y: 600, w: 280, h: 280 }, let1 = { tipo: 'texto', id: 'letrero', x: 200, y: 350, w: 600, h: 120 }; assert.deepEqual(problemas([cara, let1]), []);
  assert.match(problemas([cara, { ...let1, y: 560 }])[0], /tapa la cara/); assert.match(problemas([{ ...let1, x: -20 }])[0], /zona segura/); assert.match(problemas([{ ...cara, x: -60 }])[0], /se sale/);
});
test('encuentra la editora instalada por Claude Code, en la versión más nueva', t => { const d = mkdtempSync(join(tmpdir(), 'animador-e-')); t.after(() => rmSync(d, { recursive: true, force: true })); assert.equal(editora(d, join(d, 'nada')), null); const p = join(d, '.claude', 'plugins', 'cache', 'nbl', 'editor-dopaminico', '0.3.0', 'skills', 'editor-dopaminico'); mkdirSync(join(p, 'scripts'), { recursive: true }); writeFileSync(join(p, 'SKILL.md'), ''); writeFileSync(join(p, 'scripts', 'qa_master.py'), ''); assert.equal(editora(d, join(d, 'nada')), p); });
test('los diez estilos pintan, y el mismo segundo da el mismo cuadro', { skip: puede, timeout: 240000 }, async () => {
  for (const estilo of ESTILOS) { const nav = await abrir({ guion: { estilo, escenas: [{ dur: 2, lugar: 'cafe', accion: 'habla', texto: 'Hola', clave: 'hola', ...(estilo === 'dialogo' ? { con: 'amigo' } : {}) }, { dur: 2, lugar: 'calle', accion: 'celebra', reacciones: true }] }, personaje: { nombre: 'Prueba', tipo: 'animal', especie: 'buho' }, marca: { arroba: '@prueba' } }, { avisa() {} });
    try { const a = await nav.evalua('window.cuadro(1.2,"image/jpeg",0.5)'), b = await nav.evalua('window.cuadro(3,"image/jpeg",0.5)'), c = await nav.evalua('window.cuadro(1.2,"image/jpeg",0.5)'); assert.equal(a, c, `${estilo}: no es repetible`); assert.notEqual(a, b); assert.deepEqual(nav.errores, []); } finally { await nav.cerrar(); } }
});
test('video de punta a punta', { skip: puede || (spawnSync('ffmpeg', ['-version']).error ? 'no hay ffmpeg' : false), timeout: 240000 }, t => {
  const d = mkdtempSync(join(tmpdir(), 'animador-f ñ-')); t.after(() => rmSync(d, { recursive: true, force: true })); writeFileSync(join(d, 'guion.json'), JSON.stringify({ estilo: 'caricatura', escenas: [{ dur: 2, lugar: 'cuarto', accion: 'habla', texto: 'Hola' }, { dur: 2, lugar: 'rayos', accion: 'celebra', texto: 'Adiós' }] })); writeFileSync(join(d, 'personaje.json'), JSON.stringify({ nombre: 'Prueba' }));
  const r = spawnSync(process.execPath, [join(import.meta.dirname, '..', 'animador.mjs'), 'video', d, '--nombre', 'final'], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stdout + r.stderr); assert.ok(existsSync(join(d, 'salida', 'final.mp4'))); assert.ok(existsSync(join(d, 'salida', 'final-hoja.jpg'))); assert.doesNotMatch(r.stdout, /FALLA/);
});
test('guarda marca y personaje en la carpeta de la persona, y el video los usa sin copiarlos', { skip: puede, timeout: 240000 }, t => {
  const d = mkdtempSync(join(tmpdir(), 'animador-h-')); t.after(() => rmSync(d, { recursive: true, force: true })); const env = { ...process.env, HOME: d, USERPROFILE: d }, corre = (...a) => spawnSync(process.execPath, [join(import.meta.dirname, '..', 'animador.mjs'), ...a], { encoding: 'utf8', env });
  writeFileSync(join(d, 'l.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')); writeFileSync(join(d, 'm.json'), JSON.stringify({ acento: '#2f6bff', arroba: '@eva', logo: 'l.png' })); writeFileSync(join(d, 'p.json'), JSON.stringify({ nombre: 'Eva', peinado: 'trenzas' }));
  let r = corre('marca', join(d, 'm.json'), '--guardar'); assert.equal(r.status, 0, r.stderr); r = corre('personaje', join(d, 'p.json'), '--guardar'); assert.equal(r.status, 0, r.stderr); assert.ok(existsSync(join(d, '.nbl-skills', 'animador', 'logo.png')));
  mkdirSync(join(d, 'v')); writeFileSync(join(d, 'v', 'guion.json'), JSON.stringify({ estilo: 'luz', escenas: [{ dur: 3, accion: 'saluda', texto: 'Hola' }] })); r = corre('cuadros', join(d, 'v')); assert.equal(r.status, 0, r.stderr + r.stdout);
});
