// La voz del video: una grabación de la persona o su voz en ElevenLabs. De las dos salen voz.(mp3|wav) y voz.json
// (cada palabra con su segundo), que es lo que mueve las escenas y los subtítulos.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { Falla, leerJson } from './proyecto.mjs';
import { transcriptor, instala } from './entorno.mjs';
import { ffmpeg, leeAudio, SR } from './sonido.mjs';
import { palabrasDeVoz } from '../motor/guion.js';

// ---------- escuchar una grabación ----------
export function deCpp(j) { const l = []; for (const s of j.transcription || []) { const p = s.text; if (!p.trim()) continue; if (l.length && !/^\s/.test(p)) { l.at(-1).p += p.trim(); l.at(-1).fin = s.offsets.to / 1000; } else l.push({ p: p.trim(), ini: s.offsets.from / 1000, fin: s.offsets.to / 1000 }); } return l; }
// Whisper marca corrido el inicio después de una pausa. Se corrige contra el sonido real: ninguna palabra empieza en silencio.
export function ajusta(pal, audio, sr = SR) {
  const n = Math.round(sr * 0.01), e = []; for (let i = 0; i + n <= audio.length; i += n) { let s = 0; for (let k = 0; k < n; k++) s += audio[i + k] ** 2; e.push(Math.sqrt(s / n)); }
  const orden = [...e].sort((a, b) => a - b), alto = orden[Math.floor(orden.length * 0.95)] || 0, hay = i => e[i] > alto * 0.06, o = pal.map(w => ({ ...w })); let previo = 0;
  o.forEach((w, i) => { let k = Math.round(w.ini * 100); const tope = Math.min(e.length - 1, Math.round((w.fin ?? w.ini + 0.4) * 100) + 60); if (!hay(k)) { while (k < tope && !hay(k)) k++; if (k < tope) w.ini = k / 100; } w.ini = Math.max(w.ini, previo); if (o[i + 1] && w.ini >= o[i + 1].ini) w.ini = Math.max(previo, o[i + 1].ini - 0.08); w.fin = Math.max(w.ini + 0.05, w.fin ?? w.ini + 0.3); if (i) o[i - 1].fin = Math.min(o[i - 1].fin, w.ini); w.ini = +w.ini.toFixed(3); w.fin = +w.fin.toFixed(3); previo = w.ini + 0.02; });
  return o;
}
function escucha(archivo) {
  const t = transcriptor(); if (!t) throw new Falla(`Para saber en qué segundo dices cada palabra hace falta Whisper (gratis, corre en tu computadora). ${instala('whisper')}`);
  const d = mkdtempSync(join(tmpdir(), 'animador-voz-')), w = join(d, 'voz.wav'); try {
    ffmpeg(['-v', 'error', '-y', '-i', archivo, '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', w]);
    const args = t.tipo === 'cpp' ? ['-m', t.modelo, '-l', 'es', '-ml', '1', '-sow', '-oj', '-of', join(d, 'voz'), '-np', w] : t.tipo === 'mlx' ? [w, '--model', 'mlx-community/whisper-large-v3-mlx', '--language', 'es', '--word-timestamps', 'True', '--condition-on-previous-text', 'False', '--output-format', 'json', '--output-dir', d] : [...t.antes, w, '--model', 'large-v3', '--language', 'es', '--word_timestamps', 'True', '--condition_on_previous_text', 'False', '--output_format', 'json', '--output_dir', d];
    const r = spawnSync(t.cmd, args, { encoding: 'utf8', env: { ...process.env, PYTHONUTF8: '1' }, maxBuffer: 1 << 28 }), j = readdirSync(d).find(f => f.endsWith('.json')); if (r.status !== 0 || !j) throw new Error('Whisper no pudo con el audio: ' + String(r.stderr || r.error?.message).trim().split('\n').slice(-2).join(' ')); const q = leerJson(join(d, j)); return t.tipo === 'cpp' ? deCpp(q) : palabrasDeVoz(q);
  } finally { rmSync(d, { recursive: true, force: true }); }
}

// ---------- ElevenLabs (opcional; la cuenta y la llave son de cada persona) ----------
export const caracteres = t => [...t].length;
export function deAlineacion(a) { const l = []; let w = null; a.characters.forEach((c, i) => { if (/\s/.test(c)) { w = null; return; } if (!w) l.push(w = { p: '', ini: a.character_start_times_seconds[i], fin: 0 }); w.p += c; w.fin = a.character_end_times_seconds[i]; }); return l.map(q => ({ ...q, p: q.p.replace(/\[[^\]]*\]/g, '') })).filter(q => q.p); }
export async function generar({ texto, voz, modelo = 'eleven_multilingual_v2', llave, ajustes, base = 'https://api.elevenlabs.io', pide = fetch }) {
  const r = await pide(`${base}/v1/text-to-speech/${encodeURIComponent(voz)}/with-timestamps?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': llave, 'content-type': 'application/json' }, body: JSON.stringify({ text: texto, model_id: modelo, ...(ajustes ? { voice_settings: ajustes } : {}) }) });
  if (!r.ok) throw new Falla({ 401: 'ElevenLabs no aceptó la llave. Revisa que la variable ELEVENLABS_API_KEY tenga la correcta.', 402: 'Tu plan de ElevenLabs no permite esto o ya no tiene créditos.', 404: 'ElevenLabs no encontró esa voz. Revisa su id.', 429: 'ElevenLabs está ocupado. Espera un minuto y vuelve a intentar.' }[r.status] || `ElevenLabs respondió con el error ${r.status}.`);
  const j = await r.json(); if (!j.audio_base64 || !j.alignment) throw new Falla('ElevenLabs contestó sin audio o sin tiempos.'); return { audio: Buffer.from(j.audio_base64, 'base64'), palabras: deAlineacion(j.alignment) };
}
function textoDe(carpeta, op) { if (op.texto) return String(op.texto).trim(); const f = join(carpeta, 'voz.txt'); if (!existsSync(f)) throw new Falla('Escribe lo que va a decir la voz en voz.txt, dentro de la carpeta del video.'); return readFileSync(f, 'utf8').replace(/^﻿/, '').trim(); }

export async function voz([accion, dir = '.'], op, di) {
  const carpeta = resolve(dir), guarda = (palabras, de) => { writeFileSync(join(carpeta, 'voz.json'), JSON.stringify({ de, palabras }, null, 1)); di(`Dice: ${palabras.map(p => p.p).join(' ')}`); di(`${palabras.length} palabras, ${palabras.at(-1).fin.toFixed(1)} s. Tiempos en ${join(carpeta, 'voz.json')}. Léelo completo y corrige ahí la palabra que esté mal escrita, sin mover los tiempos.`); };
  if (accion === 'escuchar') {
    let a = op.audio ? resolve(op.audio) : ['voz.wav', 'voz.mp3', 'voz.m4a'].map(n => join(carpeta, n)).find(existsSync); if (!a || !existsSync(a)) throw new Falla('No encontré la grabación. Pásala con --audio, o guárdala como voz.mp3 en la carpeta del video.');
    if (op.audio) { const e = extname(a).toLowerCase(), d = join(carpeta, ['.wav', '.mp3', '.m4a'].includes(e) ? 'voz' + e : 'voz.wav'); if (resolve(d) !== a) { if (['voz.wav', 'voz.mp3', 'voz.m4a'].some(n => existsSync(join(carpeta, n)))) throw new Falla('Ya hay una voz en esa carpeta. Muévela a otro lado si quieres cambiarla.'); if (d.endsWith(e)) copyFileSync(a, d); else ffmpeg(['-v', 'error', '-i', a, '-vn', '-ac', '1', '-ar', '48000', d]); } a = d; }
    const p = escucha(a); if (!p.length) throw new Falla('No se oyó ninguna palabra en la grabación.'); guarda(ajusta(p, leeAudio(a)), 'grabacion'); return true;
  }
  if (accion === 'estimar') { const t = textoDe(carpeta, op), n = caracteres(t); di(`El texto tiene ${n} caracteres. ElevenLabs cobra por carácter cada vez que se genera, también las repeticiones; cuántos créditos son depende del modelo y de tu plan.\nSi la persona dice que sí: animador.mjs voz generar <carpeta> --voz <id de su voz> --confirmo ${n}`); return true; }
  if (accion === 'generar') {
    const t = textoDe(carpeta, op), n = caracteres(t); if (+op.confirmo !== n) throw new Falla(`Esto gasta ${n} caracteres de tu cuenta de ElevenLabs. Primero hay que decírselo a la persona y esperar su sí; después se corre con --confirmo ${n}.`);
    if (!op.voz || op.voz === true) throw new Falla('Falta el id de la voz (--voz).'); if (!process.env.ELEVENLABS_API_KEY) throw new Falla('No está la llave. La persona la pone ella misma en la variable ELEVENLABS_API_KEY; nunca se escribe en un archivo ni en el chat.');
    const f = join(carpeta, 'voz.mp3'); if (existsSync(f) && !op.otra) throw new Falla('Ya hay una voz.mp3 ahí. Para hacer otra (y volver a gastar), agrega --otra.'); if (existsSync(f)) { let k = 1; while (existsSync(join(carpeta, `voz-anterior-${k}.mp3`))) k++; copyFileSync(f, join(carpeta, `voz-anterior-${k}.mp3`)); }
    const r = await generar({ texto: t, voz: op.voz, modelo: op.modelo, llave: process.env.ELEVENLABS_API_KEY }); writeFileSync(f, r.audio); guarda(r.palabras, 'elevenlabs'); return true;
  }
  throw new Falla('Usa: voz escuchar <carpeta> [--audio archivo], voz estimar <carpeta> o voz generar <carpeta> --voz <id> --confirmo <caracteres>.');
}
