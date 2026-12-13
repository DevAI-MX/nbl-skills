// Pinta los cuadros, los junta y revisa el resultado. Un solo video a la vez: pintar usa casi toda la computadora.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrir, aBuffer } from './navegador.mjs';
import { ffmpeg, mide } from './sonido.mjs';

export const FPS = 30;
const abre = (P, opciones) => abrir({ ...P.datos, opciones }, { proyecto: P.carpeta, archivos: P.archivos });

// ---------- revisión antes de pintar: nada encimado, nada fuera de la zona segura ----------
const choca = (a, b, m = 0) => { const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); return w > m && h > m ? w * h / Math.min(a.w * a.h, b.w * b.h) : 0; };
export const ZONA = { izq: 50, der: 1030, arriba: 250, abajo: 1545 };   // lo que las apps no tapan con sus botones
export function problemas(cajas) {
  const p = [], T = k => cajas.filter(c => c.tipo === k), cara = T('cara'), N = { letrero: 'El letrero', 'subtítulo': 'El subtítulo' };
  for (const c of cajas.filter(q => q.tipo === 'texto' || q.tipo === 'sub')) if (c.x < ZONA.izq || c.x + c.w > ZONA.der || c.y < ZONA.arriba || c.y + c.h > ZONA.abajo) p.push(`${N[c.id] || `El recuadro «${c.id}»`} se sale de la zona segura`);
  for (const c of cajas.filter(q => q.tipo === 'texto' || q.tipo === 'sub' || q.tipo === 'inserto')) for (const k of cara.filter(q => q.id !== 'asomado')) if (choca(c, k, 14) > (c.tipo === 'inserto' ? 0.12 : 0.06)) p.push(`${c.tipo === 'inserto' ? 'El objeto' : N[c.id] || 'Un texto'} tapa la cara${k.id !== 'cara' ? ` de ${k.id}` : ''}`);
  for (const c of T('inserto')) for (const q of [...T('texto'), ...T('sub')]) if (q.id !== c.id && choca(c, q, 14) > 0.06) p.push(`${N[q.id] || 'Un texto'} se encima con el objeto`);
  for (const c of cara) { const v = (Math.min(1080, c.x + c.w) - Math.max(0, c.x)) / c.w; if ((v < 0.93 && v > 0.6) || c.y < 130) p.push('La cabeza del personaje se sale de la pantalla'); }
  return p;
}
export async function revisaCajas(P, { cada = 0.25, nav } = {}) {
  const n = nav || await abre(P, {}), por = new Map();
  try { const esc = await n.evalua('window.ESCENAS'); for (let t = 0.05; t < n.dur; t += cada) for (const q of problemas(await n.evalua(`window.revisa(${t.toFixed(3)})`))) { const i = esc.findLastIndex(e => t >= e.ini), k = `escena ${i + 1}: ${q}`; if (!por.has(k)) por.set(k, []); por.get(k).push(t); } if (n.errores.length) throw new Error(n.errores[0]); }
  finally { if (!nav) await n.cerrar(); }
  return [...por].filter(([k, l]) => l.length * cada > (k.includes('cabeza') ? 1.2 : 0.6)).map(([k, l]) => `${k} (del segundo ${l[0].toFixed(1)} al ${l.at(-1).toFixed(1)})`);
}

// ---------- pintar ----------
export async function pinta(P, salida, { desde = 0, hasta = Infinity, capa = false, rapido = false, avisa = () => {} } = {}) {
  const nav = await abre(P, capa ? { sinFondo: true, sinTexto: capa === 'sin-texto' } : {});
  try {
    const fin = Math.min(hasta, nav.dur), n = Math.round((fin - desde) * FPS), info = { dur: nav.dur, momentos: await nav.evalua('window.MOMENTOS'), escenas: await nav.evalua('window.ESCENAS'), subs: await nav.evalua('window.SUBS'), cajas: [] };
    if (!capa) info.cajas = await revisaCajas(P, { nav });
    const color = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709'], chico = rapido ? 'scale=540:960:' : 'scale=';
    const args = ['-hide_banner', '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', capa ? 'png' : 'mjpeg', '-framerate', String(FPS), '-i', '-', ...(capa ? ['-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', '-vendor', 'apl0'] : ['-vf', `${chico}in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv`, '-c:v', 'libx264', '-preset', rapido ? 'veryfast' : 'medium', '-crf', rapido ? '24' : '17', ...color, '-color_range', 'tv', '-movflags', '+faststart']), salida];
    const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'pipe'] }); let err = ''; ff.stderr.on('data', b => { err += b; }); const listo = new Promise((ok, mal) => { ff.on('error', () => mal(new Error('No encontré ffmpeg. Hay que instalarlo.'))); ff.on('close', c => c ? mal(new Error('ffmpeg falló: ' + err.trim())) : ok()); }); listo.catch(() => {}); ff.stdin.on('error', () => {});
    const t0 = Date.now(); for (let i = 0; i < n; i++) { const b = aBuffer(await nav.evalua(`window.cuadro(${(desde + i / FPS).toFixed(5)},"image/${capa ? 'png"' : 'jpeg",0.94'})`)); if (nav.errores.length) throw new Error(nav.errores[0]); if (ff.exitCode !== null) break; if (!ff.stdin.write(b)) await Promise.race([new Promise(r => ff.stdin.once('drain', r)), listo]); if (i && i % 90 === 0) avisa(`${Math.round(i / n * 100)} % pintado, faltan unos ${Math.round((Date.now() - t0) / i * (n - i) / 1000)} s`); }
    ff.stdin.end(); await listo; return info;
  } finally { await nav.cerrar(); }
}
export async function cuadros(P, tiempos, salida) {
  const nav = await abre(P, {}), d = mkdtempSync(join(tmpdir(), 'animador-c-'));
  try { let i = 0; for (const t of tiempos) writeFileSync(join(d, `${String(i++).padStart(3, '0')}.jpg`), aBuffer(await nav.evalua(`window.cuadro(${t},"image/jpeg",0.92)`))); if (nav.errores.length) throw new Error(nav.errores[0]); const c = Math.min(5, tiempos.length), f = Math.ceil(tiempos.length / c); ffmpeg(['-v', 'error', '-y', '-framerate', '1', '-i', join(d, '%03d.jpg'), '-vf', `scale=${c > 2 ? 432 : 720}:-2,tile=${c}x${f}:padding=8:color=0x222222`, '-frames:v', '1', '-q:v', '3', salida]); }
  finally { await nav.cerrar(); rmSync(d, { recursive: true, force: true }); }
}
export async function hojaPersonaje(datos, salida, opciones) { const nav = await abrir({ ...datos, modo: 'hoja' }, opciones); try { writeFileSync(salida, aBuffer(await nav.evalua('window.cuadro(0.6,"image/jpeg",0.93)'))); if (nav.errores.length) throw new Error(nav.errores[0]); } finally { await nav.cerrar(); } }
// Un cuadro por segundo, todo en una hoja: así se revisa el video completo de un vistazo.
export function hojaDeCuadros(video, salida, dur) { const n = Math.max(1, Math.floor(dur)), c = Math.min(6, n), f = Math.ceil(n / c); ffmpeg(['-v', 'error', '-y', '-ss', '0.5', '-i', video, '-vf', `fps=1,scale=320:-2,tile=${c}x${f}:padding=6:color=0x222222`, '-frames:v', '1', '-q:v', '3', salida]); }
export const junta = (video, audio, salida) => ffmpeg(['-v', 'error', '-y', '-i', video, '-i', audio, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', salida]);

// ---------- revisión del archivo terminado ----------
export function revisaVideo(video, dur) {
  const s = ffmpeg(['-i', video, '-map', '0:v:0', '-vf', 'freezedetect=n=-62dB:d=1,blackdetect=d=0.2:pix_th=0.06', '-f', 'null', '-']).stderr.toString(), v = s.match(/Video: (\w+).*?, (\d+)x(\d+).*?, ([\d.]+) fps/), d = s.match(/Duration: (\d+):(\d+):([\d.]+)/), real = d ? +d[1] * 3600 + +d[2] * 60 + +d[3] : 0, quieto = [...s.matchAll(/freeze_start: ([\d.]+)/g)].map(m => +m[1]), negro = [...s.matchAll(/black_start:([\d.]+)/g)].map(m => +m[1]), m = mide(video);
  return [
    ['Tamaño vertical 1080×1920', v && `${v[2]}×${v[3]}`, !!v && v[2] === '1080' && v[3] === '1920'], ['30 cuadros por segundo, formato H.264', v && `${v[4]}, ${v[1]}`, !!v && +v[4] === FPS && v[1] === 'h264'],
    ['Duración', `${real.toFixed(1)} s`, Math.abs(real - dur) < 0.2], ['Nada quieto más de 1 segundo', quieto.length ? `quieto en ${quieto.map(q => q.toFixed(1)).join(', ')} s` : 'todo se mueve', !quieto.length],
    ['Sin pantallas negras', negro.length ? `negro en ${negro.map(q => q.toFixed(1)).join(', ')} s` : 'ninguna', !negro.length], ['Volumen −14 LUFS', `${m.lufs} LUFS`, Math.abs(m.lufs + 14) <= 0.5], ['Pico de sonido −1 dB o menos', `${m.pico} dB`, m.pico <= -1],
  ];
}
