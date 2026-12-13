// Música y efectos hechos por código: nada se descarga, así que no hay licencia que pagar ni que pedir.
// Todo sale del mismo guion, por eso cada sonido cae en el mismo instante que lo que se ve.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

export const SR = 48000;
const TAU = Math.PI * 2, nota = m => 440 * 2 ** ((m - 69) / 12);
const semilla = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2147483648 - 1; };
export const pista = seg => new Float32Array(Math.ceil(seg * SR));

// suma un sonido que empieza en el segundo t; f(x, i) recibe el tiempo dentro del sonido
function suma(p, t, dur, f) { const a = Math.round(t * SR), n = Math.round(dur * SR); for (let i = Math.max(0, -a); i < n && a + i < p.length; i++) p[a + i] += f(i / SR, i); }
const golpe = (x, d, a = 0.004) => Math.min(1, x / a) * Math.exp(-x / d);
const senoide = (p, t, f, d, v, f2 = f) => { let fase = 0; suma(p, t, d * 5, x => { fase += TAU * (f2 + (f - f2) * Math.exp(-x / (d * 0.5))) / SR; return Math.sin(fase) * golpe(x, d) * v; }); };
const marimba = (p, t, f, v, d = 0.22) => suma(p, t, d * 5, x => (Math.sin(TAU * f * x) + 0.32 * Math.sin(TAU * f * 3.93 * x) * Math.exp(-x * 22) + 0.12 * Math.sin(TAU * f * 9.2 * x) * Math.exp(-x * 50)) * golpe(x, d, 0.002) * v);
const campana = (p, t, f, v, d = 0.5) => suma(p, t, d * 5, x => (Math.sin(TAU * f * x) + 0.45 * Math.sin(TAU * f * 2.76 * x) * Math.exp(-x * 6) + 0.2 * Math.sin(TAU * f * 5.4 * x) * Math.exp(-x * 12)) * golpe(x, d, 0.002) * v);
const teclado = (p, t, f, largo, v) => suma(p, t, largo + 0.3, x => { const e = Math.min(1, x / 0.012) * Math.exp(-x * 0.9) * (x > largo ? Math.exp(-(x - largo) * 16) : 1); return (Math.sin(TAU * f * x + 0.9 * Math.exp(-x * 5) * Math.sin(TAU * f * 2 * x)) + 0.25 * Math.sin(TAU * f * 2 * x) * Math.exp(-x * 3)) * e * v; });
const colchon = (p, t, f, largo, v) => suma(p, t, largo + 0.5, x => { const e = Math.min(1, x / 0.35) * (x > largo ? Math.max(0, 1 - (x - largo) / 0.5) : 1); let s = 0; for (let k = 1; k < 6; k++) s += (Math.sin(TAU * f * k * 1.002 * x) + Math.sin(TAU * f * k * 0.998 * x + k)) / (k * k); return s * 0.5 * e * v * (0.85 + 0.15 * Math.sin(TAU * 0.3 * x)); });
const bajo = (p, t, f, largo, v) => suma(p, t, largo + 0.08, x => { const e = Math.min(1, x / 0.006) * Math.exp(-x * 1.6) * (x > largo ? Math.max(0, 1 - (x - largo) / 0.08) : 1); return Math.tanh((Math.sin(TAU * f * x) + 0.3 * Math.sin(TAU * f * 2 * x)) * 1.5) * e * v; });
const cuadrada = (p, t, f, largo, v, ciclo = 0.5) => suma(p, t, largo, x => { const q = (f * x) % 1; let s = 0; for (let k = 1; k < 14 && f * k < 14000; k++) s += Math.sin(Math.PI * k * ciclo) / k * Math.cos(TAU * k * q); return s * Math.min(1, x / 0.003, (largo - x) / 0.01) * Math.exp(-x * 2.2) * v; });
const bombo = (p, t, v) => { let f = 0; suma(p, t, 0.34, x => { f += TAU * (46 + 110 * Math.exp(-x * 38)) / SR; return Math.sin(f) * golpe(x, 0.1, 0.002) * v; }); };
// ruido filtrado: abre de f0 a f1
function ruido(p, t, dur, v, f0, f1, forma, s = 1, q = 0.9) { const r = semilla(s * 7919 + Math.round(t * 1000)); let a = 0, b = 0; suma(p, t, dur, x => { const k = x / dur, g = 2 * Math.sin(Math.PI * Math.min(0.24, f0 * (f1 / f0) ** k / SR)), n = r(); a += g * b; const alto = n - a - q * b; b += g * alto; return b * forma(k, x) * v; }); }
const caja = (p, t, v, s) => { ruido(p, t, 0.2, v, 1900, 1500, (k, x) => Math.exp(-x * 22), s, 1.2); senoide(p, t, 190, 0.035, v * 0.6, 150); };
const platillo = (p, t, v, s) => ruido(p, t, 0.06, v, 9000, 10500, (k, x) => Math.exp(-x * 75), s, 0.7);
const palma = (p, t, v, s) => { for (const d of [0, 0.011, 0.023]) ruido(p, t + d, d > 0.02 ? 0.16 : 0.02, v, 1300, 1150, (k, x) => Math.exp(-x * (d > 0.02 ? 24 : 120)), s, 0.8); };

// ---------- efectos ----------
export const EFECTOS = {
  cambio(p, t, o) { const v = 0.5; if (o.estilo === 'papel') { for (let k = 0; k < 9; k++) ruido(p, t - 0.1 + k * 0.034, 0.05, v * (0.4 + 0.5 * Math.abs(Math.sin(k * 2.3))), 3200 + k * 200, 5200, q => Math.sin(Math.PI * q), o.n + k, 0.6); } else if (o.estilo === 'pixel') [0, 1, 2, 3].forEach(k => cuadrada(p, t - 0.06 + k * 0.045, nota(60 + k * 5), 0.045, 0.14, 0.25)); else ruido(p, t - 0.17, 0.42, v, 380, 2600, k => Math.sin(Math.PI * Math.min(1, k * 1.15)) ** 2, o.n, 0.75); },
  texto(p, t, o) { if (o.estilo === 'pizarron') for (let k = 0; k < 5; k++) ruido(p, t + k * 0.075, 0.07, 0.3, 2300 + (k % 2) * 700, 3300 - (k % 2) * 500, q => Math.sin(Math.PI * q), o.n + k, 0.35); else senoide(p, t, 340, 0.035, 0.22, 620); },
  aparece(p, t) { senoide(p, t, 260, 0.07, 0.42, 780); ruido(p, t, 0.05, 0.12, 2600, 3600, k => 1 - k, 3); },
  bien(p, t) { campana(p, t, nota(84), 0.2, 0.16); campana(p, t + 0.075, nota(91), 0.22, 0.3); },
  mal(p, t) { cuadrada(p, t, 196, 0.11, 0.2); cuadrada(p, t + 0.12, 155, 0.2, 0.22); },
  cuenta(p, t) { for (let k = 0, x = 0; k < 22; k++) { suma(p, t + x, 0.025, q => Math.sin(TAU * (1500 + k * 34) * q) * Math.exp(-q * 190) * 0.2); x += 0.03 + k * 0.0032; } campana(p, t + 1.36, nota(88), 0.2, 0.4); },
  sube(p, t, o) { marimba(p, t, nota(67 + (o.k % 8) * 2), 0.34, 0.16); },
  manda(p, t) { senoide(p, t, 420, 0.05, 0.28, 940); },
  recibe(p, t) { marimba(p, t, nota(81), 0.27, 0.11); marimba(p, t + 0.09, nota(76), 0.25, 0.16); },
  clic(p, t) { ruido(p, t, 0.014, 0.6, 3600, 2600, k => 1 - k, 5); ruido(p, t + 0.07, 0.012, 0.35, 4200, 3200, k => 1 - k, 6); },
  logro(p, t, o) { [72, 76, 79, 84].forEach((m, k) => (o.estilo === 'pixel' ? cuadrada(p, t + k * 0.075, nota(m), 0.12, 0.17, 0.25) : campana(p, t + k * 0.07, nota(m), 0.2, 0.42))); for (let k = 0; k < 10; k++) campana(p, t + 0.3 + k * 0.045, nota(96 + [0, 4, 7, 12][k % 4]), 0.035, 0.15); },
  moneda(p, t) { cuadrada(p, t, nota(83), 0.07, 0.15); cuadrada(p, t + 0.07, nota(88), 0.34, 0.17); },
  teclea(p, t, o) { for (let k = 0; k < 16; k++) ruido(p, t + k * 0.085 + 0.02 * Math.sin(k * 5), 0.016, 0.2 + 0.1 * Math.abs(Math.sin(k * 1.9)), 2500, 1700, q => 1 - q, o.n + k); },
  idea(p, t) { [79, 86, 91].forEach((m, k) => campana(p, t + k * 0.055, nota(m), 0.2, 0.5)); },
  susto(p, t) { bajo(p, t, 62, 0.5, 0.34); suma(p, t, 0.8, x => Math.sin(TAU * (196 + 5 * Math.sin(TAU * 7 * x)) * x) * Math.min(1, x / 0.04) * Math.exp(-x * 4) * 0.2); },
  burbuja(p, t, o) { senoide(p, t, 380 + (o.k % 5) * 70, 0.028, 0.26, 880 + (o.k % 5) * 120); },
  rebote(p, t, o) { senoide(p, t, 190 + (o.k * 37) % 70, 0.045, 0.26, 92); },
  encesta(p, t) { ruido(p, t, 0.16, 0.5, 5200, 3000, k => Math.sin(Math.PI * k), 9, 0.8); campana(p, t + 0.1, nota(86), 0.2, 0.3); },
  apila(p, t, o) { marimba(p, t, nota(60 + o.k % 24), 0.34, 0.1); ruido(p, t, 0.03, 0.16, 1500, 900, k => 1 - k, o.n); },
  golpe(p, t) { bombo(p, t, 0.7); ruido(p, t, 0.1, 0.22, 900, 300, k => 1 - k, 4); },
};
export function efectos(momentos, dur, estilo) {
  const p = pista(dur), cuenta = {}; let antes = {};
  momentos.forEach((m, n) => { const f = EFECTOS[m.tipo]; if (!f) throw new Error(`No existe el efecto «${m.tipo}». Opciones: ${Object.keys(EFECTOS).join(', ')}.`); if (m.t - (antes[m.tipo] ?? -9) < 0.05) return; antes[m.tipo] = m.t; const k = cuenta[m.tipo] = (cuenta[m.tipo] ?? -1) + 1; f(p, m.t, { estilo, n: n + 1, k }); });
  return p;
}

// ---------- música ----------
// acordes en semitonos desde la tónica; `i` son los 16avos del compás
const TEMAS = {
  alegre: { bpm: 112, base: 60, ac: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], patron: [0, 2, 1, 2, 0, 2, 1, 3], bat: 'pop', voz: 'marimba' },
  tranquila: { bpm: 84, base: 62, ac: [[0, 4, 7, 11], [9, 12, 16, 19], [2, 5, 9, 12], [7, 11, 14, 17]], patron: [0, -1, 2, -1, 1, -1, 3, 2], bat: 'lofi', voz: 'teclado' },
  tension: { bpm: 100, base: 57, ac: [[0, 3, 7], [0, 3, 8], [-2, 3, 5], [-4, 0, 3]], patron: [0, 0, 2, 0, 1, 0, 2, 1], bat: 'pulso', voz: 'teclado' },
  inspira: { bpm: 104, base: 60, ac: [[0, 4, 7], [5, 9, 12], [9, 12, 16], [7, 11, 14]], patron: [0, 1, 2, 3, 2, 1, 2, 1], bat: 'crece', voz: 'teclado', colchon: true },
  juego: { bpm: 132, base: 60, ac: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], patron: [0, 1, 2, 3, 2, 3, 1, 2], bat: 'chip', voz: 'cuadrada' },
  misterio: { bpm: 92, base: 57, ac: [[0, 3, 7, 10], [5, 8, 12, 15], [-4, 0, 3, 7], [-2, 2, 5, 8]], patron: [0, -1, 2, 3, -1, 1, 2, -1], bat: 'lofi', voz: 'marimba', colchon: true },
};
export const DE_ESTILO = { papel: 'tranquila', pixel: 'juego', detallado: 'alegre', bloques: 'alegre', interfaz: 'inspira', dialogo: 'tranquila', pizarron: 'alegre', luz: 'misterio', caricatura: 'alegre', objetos: 'inspira' };
// tono y arranque cambian con la semilla (el nombre del video) para que dos videos no suenen idénticos
export function musica(nombre, dur, { semilla: s = 0 } = {}) {
  const T = TEMAS[nombre], p = pista(dur + 0.01), eco = pista(dur + 0.01), b = 60 / (T.bpm + (s % 5) - 2), base = T.base + [0, 2, -2, 3, -3][s % 5], vuelta = s % 3, compas = b * 4, n = Math.ceil(dur / compas), fin = dur - 1.5;
  const toca = { marimba: (t, m, v) => { marimba(p, t, nota(m), v * 0.5, 0.3); marimba(eco, t, nota(m), v * 0.3, 0.3); }, teclado: (t, m, v, l) => { teclado(p, t, nota(m), l, v * 0.34); teclado(eco, t, nota(m), l, v * 0.18); }, cuadrada: (t, m, v, l) => { cuadrada(p, t, nota(m), l, v * 0.2, 0.25); } }[T.voz];
  for (let c = 0; c < n; c++) {
    const a = T.ac[c % T.ac.length], t0 = c * compas, lleno = c > 0 || dur < 9, i8 = b / 2;
    if (T.colchon) a.forEach(x => colchon(p, t0, nota(base + x - 12), compas, 0.045));
    if (T.bat === 'lofi' && T.voz === 'teclado') a.forEach((x, k) => toca(t0 + k * 0.012, base + x - 12, 0.6, compas * 0.9));
    for (let k = 0; k < 8; k++) { const t = t0 + k * i8 + (T.bat === 'lofi' && k % 2 ? i8 * 0.12 : 0); if (t > fin) continue; const q = T.patron[(k + vuelta) % 8]; if (q >= 0) toca(t, base + 12 + a[q % a.length] + (q >= a.length ? 12 : 0), 0.75 + 0.25 * ((k + 1) % 2), i8 * 1.4);
      const raiz = base - 24 + a[0]; if (T.bat === 'pulso') bajo(p, t, nota(raiz), i8 * 0.7, 0.26); else if (T.bat === 'chip') cuadrada(p, t, nota(raiz + 12 + (k % 2 ? 12 : 0)), i8 * 0.8, 0.2); else if ([0, 3, 6].includes(k)) bajo(p, t, nota(raiz), i8 * (k === 6 ? 1.6 : 2.4), 0.34);
      if (!lleno) continue; const g = c * 8 + k;
      if (T.bat === 'pop') { if (k % 4 === 0) bombo(p, t, 0.5); if (k % 4 === 2) palma(p, t, 0.42, g); platillo(p, t + i8 / 2, 0.1, g); platillo(p, t, 0.14, g + 99); }
      if (T.bat === 'lofi') { if (k === 0 || k === 5) bombo(p, t, 0.46); if (k === 2 || k === 6) caja(p, t, 0.26, g); platillo(p, t, 0.09, g); }
      if (T.bat === 'pulso') { if (k % 4 === 0) bombo(p, t, 0.44); if (k % 2) platillo(p, t, 0.1, g); }
      if (T.bat === 'crece') { if (k % 2 === 0) bombo(p, t, c > 1 || dur < 14 ? 0.42 : 0.25); if (k % 4 === 2 && c > 1) palma(p, t, 0.3, g); platillo(p, t, 0.07 + 0.02 * Math.min(4, c), g); }
      if (T.bat === 'chip') { if (k % 4 === 0) bombo(p, t, 0.44); if (k % 4 === 2) caja(p, t, 0.24, g); platillo(p, t, 0.08, g); } }
  }
  // remate: el acorde de casa, para que el final se sienta final y no cortado
  T.ac[0].forEach((x, k) => { campana(p, dur - 1.42 + k * 0.03, nota(base + 12 + x), 0.13, 0.5); campana(eco, dur - 1.42 + k * 0.03, nota(base + 12 + x), 0.1, 0.5); }); bajo(p, dur - 1.42, nota(base - 24), 1.0, 0.36); if (T.bat !== 'lofi') bombo(p, dur - 1.42, 0.4);
  const d = [0.0297, 0.0371, 0.0411, 0.0437].map(x => Math.round(x * SR)), B = d.map(x => new Float32Array(x)), g = 0.76; for (let i = 0; i < p.length; i++) { let s2 = 0; for (let k = 0; k < 4; k++) { const j = i % d[k], v = B[k][j]; s2 += v; B[k][j] = eco[i] + v * g; } p[i] += s2 * 0.22; }
  for (let i = 0; i < p.length; i++) { const t = i / SR; p[i] *= Math.min(1, t / 0.02, Math.max(0, (dur - t) / 0.35)); }
  return p;
}

// ---------- mezcla ----------
export const aDb = x => 20 * Math.log10(Math.max(1e-9, x)), deDb = d => 10 ** (d / 20);
export function nivel(p) { const n = Math.round(SR * 0.05), l = []; for (let i = 0; i + n <= p.length; i += n) { let s = 0; for (let k = 0; k < n; k++) s += p[i + k] ** 2; l.push(Math.sqrt(s / n)); } const max = Math.max(...l, 1e-9), u = l.filter(x => x > max * 0.06); return Math.sqrt(u.reduce((a, x) => a + x * x, 0) / Math.max(1, u.length)); }
const ajusta = (p, db) => { const g = deDb(db) / nivel(p); for (let i = 0; i < p.length; i++) p[i] *= g; return p; };
// la música baja cuando hay voz: se mira la voz 120 ms antes y se suelta despacio
export function agacha(voz, n, db) { const paso = 480, m = Math.ceil(n / paso), e = new Float32Array(m), piso = nivel(voz) * 0.18; for (let i = 0; i < m; i++) { let s = 0; for (let k = 0; k < paso; k++) s += Math.abs(voz[i * paso + k] || 0); e[i] = s / paso > piso * 0.6 ? 1 : 0; } const o = new Float32Array(n); let g = 1; const bajoG = deDb(-db); for (let i = 0; i < n; i++) { const j = Math.floor(i / paso); let hay = 0; for (let k = 0; k <= 12; k++) if (e[Math.min(m - 1, j + k)]) { hay = 1; break; } const meta = hay ? bajoG : 1; g += (meta - g) * (meta < g ? 0.0006 : 0.00007); o[i] = g; } return o; }
export function mezcla({ mus, fx, voz, dur }) {
  const n = Math.ceil(dur * SR), s = new Float32Array(n); if (mus) ajusta(mus, voz ? -31 : -21); if (voz) ajusta(voz, -18);
  const duck = voz && mus ? agacha(voz, n, 8) : null, gF = voz ? 0.42 : 1;
  for (let i = 0; i < n; i++) s[i] = (mus ? (mus[i] || 0) * (duck ? duck[i] : 1) : 0) + (fx[i] || 0) * gF * 0.5 + (voz ? voz[i] || 0 : 0);
  return s;
}

// ---------- entrar y salir de archivos ----------
export const ffmpeg = (args, entrada) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', ...args], { input: entrada, maxBuffer: 1 << 30 }); if (r.error) throw new Error('No encontré ffmpeg. Es el programa que junta imagen y sonido; hay que instalarlo.'); if (r.status !== 0) throw new Error('ffmpeg falló: ' + r.stderr.toString().trim().split('\n').slice(-3).join(' ')); return r; };
export function leeAudio(ruta, { dur, repite } = {}) { const r = ffmpeg(['-v', 'error', ...(repite ? ['-stream_loop', '-1'] : []), '-i', ruta, ...(dur ? ['-t', String(dur)] : []), '-vn', '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-']); const b = r.stdout; return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length - b.length % 4)); }
export function wav(p) { const b = Buffer.alloc(44 + p.length * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + p.length * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(3, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(32, 34); b.write('data', 36); b.writeUInt32LE(p.length * 4, 40); Buffer.from(p.buffer, p.byteOffset, p.byteLength).copy(b, 44); return b; }
export function mide(ruta) { const s = ffmpeg(['-i', ruta, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.toString(), r = s.slice(s.lastIndexOf('Summary:')); return { lufs: +r.match(/I:\s+(-?[\d.]+) LUFS/)?.[1], pico: +(r.match(/Peak:\s+(-?[\d.]+|-inf) dBFS/)?.[1] ?? NaN) }; }

// Sube a −14 LUFS con pico real de −1 dBTP o menos, medido DESPUÉS de comprimir a AAC. Corrige hasta 5 veces.
export function masteriza(p, salida, { lufs = -14, pico = -1 } = {}) {
  const d = mkdtempSync(join(tmpdir(), 'animador-son-')), w = join(d, 'm.wav'); writeFileSync(w, wav(p));
  try {
    let g = lufs - mide(w).lufs, techo = pico - 0.8, m; for (let k = 0; k < 5; k++) {
      ffmpeg(['-v', 'error', '-y', '-i', w, '-af', `volume=${g.toFixed(2)}dB,aresample=192000,alimiter=limit=${deDb(techo).toFixed(4)}:attack=4:release=70:level=false,aresample=${SR}`, '-ac', '2', '-c:a', 'aac', '-b:a', '192k', salida]);
      m = mide(salida); if (Math.abs(m.lufs - lufs) <= 0.4 && m.pico <= pico) return { ...m, vueltas: k + 1 }; g += lufs - m.lufs; if (m.pico > pico) techo -= m.pico - pico + 0.2;
    } return { ...m, vueltas: 5 };
  } finally { rmSync(d, { recursive: true, force: true }); }
}
export function bandaSonora({ momentos, dur, estilo, guion = {}, audio, carpeta = '.', salida }) {
  const id = [...JSON.stringify(guion.escenas?.map(e => e.texto) || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), elegida = guion.musica === undefined ? DE_ESTILO[estilo] : guion.musica;
  const mus = elegida === 'no' || elegida === false ? null : TEMAS[elegida] ? musica(elegida, dur, { semilla: id }) : leeAudio(resolve(carpeta, elegida), { dur, repite: true });
  if (mus && !TEMAS[elegida]) for (let i = 0; i < mus.length; i++) mus[i] *= Math.min(1, Math.max(0, (dur - i / SR) / 0.8));
  const fx = guion.efectos === false ? pista(dur) : efectos(momentos, dur, estilo), voz = audio ? leeAudio(audio) : null;
  return { musica: elegida, ...masteriza(mezcla({ mus, fx, voz, dur }), salida) };
}
