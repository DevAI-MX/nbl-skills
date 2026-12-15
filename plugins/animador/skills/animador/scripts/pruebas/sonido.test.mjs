import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { EFECTOS, SR, agacha, aDb, efectos, masteriza, mezcla, musica, nivel, pista } from '../sonido.mjs';
import { MUSICAS } from '../proyecto.mjs';

const pico = p => p.reduce((a, v) => Math.max(a, Math.abs(v)), 0), limpio = p => p.every(Number.isFinite);
test('cada efecto suena y empieza donde debe', () => { for (const tipo of Object.keys(EFECTOS)) { const p = efectos([{ t: 0.5, tipo }], 2.5, 'detallado'); assert.ok(limpio(p), tipo); assert.ok(pico(p) > 0.05 && pico(p) < 1.2, `${tipo} ${pico(p)}`); assert.ok(pico(p.subarray(0, 0.3 * SR)) < 1e-6, `${tipo} empieza antes`); } });
test('un efecto que no existe se avisa', () => assert.throws(() => efectos([{ t: 0, tipo: 'trompeta' }], 1), /trompeta.*Opciones/));
test('cada música suena toda la pieza, es repetible y cambia con la semilla', () => { for (const m of MUSICAS) { const a = musica(m, 6, { semilla: 1 }), b = musica(m, 6, { semilla: 1 }), c = musica(m, 6, { semilla: 2 }); assert.ok(limpio(a), m); assert.deepEqual(a.subarray(0, 9000), b.subarray(0, 9000)); assert.notDeepEqual(a.subarray(0, 48000), c.subarray(0, 48000)); for (let s = 0; s < 5; s++) assert.ok(pico(a.subarray(s * SR, (s + 1) * SR)) > 0.02, `${m} calla en ${s}`); assert.ok(Math.abs(a.at(-2)) < 0.01, 'termina sin chasquido'); } });
test('la música baja cuando hay voz y vuelve a subir', () => { const v = pista(4); for (let i = SR; i < 2 * SR; i++) v[i] = 0.4 * Math.sin(i * 0.05); const g = agacha(v, v.length, 8); assert.ok(g[0.3 * SR] > 0.95); assert.ok(Math.abs(aDb(g[1.5 * SR]) + 8) < 0.3); assert.ok(g[3.9 * SR] > 0.9); });
test('con voz, la voz manda', () => { const voz = pista(3); for (let i = 0; i < voz.length; i++) voz[i] = 0.3 * Math.sin(i * 0.04); const sin = mezcla({ mus: musica('alegre', 3), fx: pista(3), voz: new Float32Array(voz), dur: 3 }); assert.ok(limpio(sin)); assert.ok(Math.abs(aDb(nivel(sin)) + 18) < 1.5); });
test('el archivo final queda a −14 LUFS y sin pasar de −1 dB', { skip: spawnSync('ffmpeg', ['-version']).error ? 'no hay ffmpeg' : false }, () => { const d = mkdtempSync(join(tmpdir(), 'animador-t-')); try { const m = masteriza(musica('juego', 6), join(d, 'a.m4a')); assert.ok(Math.abs(m.lufs + 14) <= 0.5, `${m.lufs}`); assert.ok(m.pico <= -1, `${m.pico}`); } finally { rmSync(d, { recursive: true, force: true }); } });
