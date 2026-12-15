import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ajusta, caracteres, deAlineacion, deCpp, generar, voz } from '../voz.mjs';

test('junta las letras de ElevenLabs en palabras con su tiempo', () => { const c = [...'Hola, [risa] tú'], a = { characters: c, character_start_times_seconds: c.map((_, i) => i / 10), character_end_times_seconds: c.map((_, i) => (i + 1) / 10) }; assert.deepEqual(deAlineacion(a).map(w => w.p), ['Hola,', 'tú']); assert.equal(deAlineacion(a)[1].ini, 1.3); });
test('junta los pedazos de whisper.cpp', () => assert.deepEqual(deCpp({ transcription: [{ text: '', offsets: { from: 0, to: 0 } }, { text: ' Cómo', offsets: { from: 0, to: 300 } }, { text: ' es', offsets: { from: 300, to: 500 } }, { text: 'tás?', offsets: { from: 500, to: 800 } }] }), [{ p: 'Cómo', ini: 0, fin: 0.3 }, { p: 'estás?', ini: 0.3, fin: 0.8 }]));
test('ninguna palabra empieza en silencio', () => { const sr = 1000, a = new Float32Array(3000); for (let i = 1000; i < 2000; i++) a[i] = 0.5 * Math.sin(i); const [w] = ajusta([{ p: 'hola', ini: 0.6, fin: 1.9 }], a, sr); assert.ok(Math.abs(w.ini - 1) < 0.02, `${w.ini}`); });
test('no gasta sin decir el número exacto de caracteres', async t => {
  const d = mkdtempSync(join(tmpdir(), 'animador-v-')); t.after(() => rmSync(d, { recursive: true, force: true })); writeFileSync(join(d, 'voz.txt'), 'Hola, ¿qué tal?\n'); assert.equal(caracteres('Hola, ¿qué tal?'), 15); const o = []; await voz(['estimar', d], {}, s => o.push(s)); assert.match(o[0], /15 caracteres/);
  await assert.rejects(voz(['generar', d], { voz: 'x' }, () => {}), /15 caracteres.*esperar su sí/s); await assert.rejects(voz(['generar', d], { voz: 'x', confirmo: '14' }, () => {}), /esperar su sí/);
  const antes = process.env.ELEVENLABS_API_KEY; delete process.env.ELEVENLABS_API_KEY; await assert.rejects(voz(['generar', d], { voz: 'x', confirmo: '15' }, () => {}), /ELEVENLABS_API_KEY/); if (antes) process.env.ELEVENLABS_API_KEY = antes;
});
test('pide el audio con tiempos y explica los errores (contra un servidor de mentira)', async () => {
  let vio; const pide = async (u, o) => { vio = { u, o }; return { ok: true, json: async () => ({ audio_base64: Buffer.from('mp3').toString('base64'), alignment: { characters: ['s', 'í'], character_start_times_seconds: [0, 0.1], character_end_times_seconds: [0.1, 0.2] } }) }; };
  const r = await generar({ texto: 'sí', voz: 'abc', llave: 'prueba', pide }); assert.match(vio.u, /text-to-speech\/abc\/with-timestamps/); assert.equal(r.audio.toString(), 'mp3'); assert.equal(r.palabras[0].p, 'sí');
  await assert.rejects(generar({ texto: 'sí', voz: 'abc', llave: 'mala', pide: async () => ({ ok: false, status: 401 }) }), /no aceptó la llave/);
});
