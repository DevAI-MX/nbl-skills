// Los estilos con mundo pintado: 2D detallado, caricatura y pixel. El mismo lugar y las mismas acciones; cambia el oficio.
import { W, H, TAU, lienzo, proyecta, escalaEn, limita, mezcla, suave, tramo, azar, claro, oscuro, alfa, tinte, rgb, hex, pop, sale, LETRAS, acomoda, limpia, FOCAL } from '../nucleo.js';
import { Volumen, Tinta, Pixel } from '../pintores.js';
import { lugar, CIELOS, FONDO } from '../lugares.js';
import { dibujaPersonaje, gente, completa } from '../personaje.js';
import { pose } from '../poses.js';
import { muestra, TAM, icono } from '../objetos.js';
import { escenaEn, encuadre, lugaresActores, actorX, accionEn, letrero, subtitulo, INSERTO, ACTOR_Z, anota } from '../guion.js';

const RAYOS = ['#2f9e6e', '#3f7cc4', '#f0b232', '#7b5ea7', '#e8674a'], lejos = (a, b) => { const A = rgb(a), B = rgb(b); return Math.hypot(...A.map((v, i) => v - B[i])) > 120; };
const REACC = ['corazon', 'mensaje', 'seguidor', 'corazon', 'estrella', 'corazon'];

export function pintaReacciones(p, d, x0, y0, A, tam = 118) {
  REACC.forEach((n, i) => { const q = d - 0.45 - i * 0.24; if (q < 0) return; const u = limita(q / 1.7), lado = i % 2 ? 1 : -1, X = limita(x0 + lado * (250 + (i % 3) * 66 + 40 * suave(u)), 90, W - 90), Y = y0 + 330 - suave(u) * (190 + (i % 3) * 150) + Math.sin(q * 3 + i) * 14; const k = p.x; k.save(); k.translate(X, Y); k.scale(pop(q), pop(q)); p.rr(-tam * 0.6, -tam * 0.54, tam * 1.2, tam * 1.08, 30, '#ffffff', { sinRaya: true, fino: true }); icono(p, n, 0, 0, tam * 0.72, A, Math.sin(q * 3) * 0.1); k.restore(); });
}
export function confeti(x, d, A, n = 46) { if (d < 0 || d > 3) return; for (let i = 0; i < n; i++) { const a = azar(i) * TAU, v = 500 + azar(i + 5) * 700, X = W / 2 + Math.cos(a) * v * d * 0.8, Y = 900 + Math.sin(a) * 200 - 1050 * d + 900 * d * d; x.save(); x.translate(X, Y); x.rotate(d * (4 + azar(i + 2) * 8)); x.scale(1, Math.cos(d * 9 + i)); x.globalAlpha = limita((2.6 - d) * 2); x.fillStyle = [A, '#f4efe4', '#3f7cc4', '#5aa06a', claro(A, 0.4)][i % 5]; x.fillRect(-13, -8, 26, 16); x.restore(); } }

// piso con fuga hacia el horizonte de la cámara
function piso(p, L, cam, t) {
  const x = p.x, yF = L.interior ? proyecta(cam, 0, 0, FONDO)[1] : proyecta(cam, 0, 0, -3.2)[1], c = L.piso; const g = x.createLinearGradient(0, yF, 0, H); g.addColorStop(0, oscuro(c, p.plano ? 0 : 0.24)); g.addColorStop(0.35, c); g.addColorStop(1, p.plano ? c : oscuro(c, 0.3)); x.fillStyle = g; x.fillRect(0, yF - 1, W, H - yF + 2);
  x.save(); x.beginPath(); x.rect(0, yF, W, H - yF); x.clip(); const zc = cam.z - 0.4, L2 = (a, b) => { const [X, Y] = proyecta(cam, a, 0, b); return [X, Y]; };
  if (L.ajedrez) { const s = 0.34; for (let i = -9; i < 9; i++) for (let j = 0; j < 16; j++) if ((i + j) % 2 === 0) { const z1 = FONDO + j * s, z2 = z1 + s; if (z1 > zc) break; const q = [L2(i * s, z1), L2((i + 1) * s, z1), L2((i + 1) * s, Math.min(z2, zc)), L2(i * s, Math.min(z2, zc))]; x.fillStyle = oscuro(c, 0.56); x.beginPath(); q.forEach((v, k) => k ? x.lineTo(...v) : x.moveTo(...v)); x.fill(); } }
  else if (L.banqueta) { x.strokeStyle = oscuro(c, 0.2); for (let j = 0; j < 5; j++) { const z = -2.0 + j * 0.62, y = L2(0, z)[1]; x.lineWidth = 2 + j * 1.4; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } for (let i = -6; i <= 6; i++) { const a = L2(i * 0.62, -2), b = L2(i * 0.62, zc); x.lineWidth = 4; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); } const a = L2(0, -2.75)[1], b = L2(0, -2.0)[1]; x.fillStyle = p.plano ? '#5d5c6b' : '#55546a'; x.fillRect(0, a, W, b - a); x.fillStyle = '#e8dfc2'; for (let i = -6; i < 7; i++) { const q = proyecta(cam, i * 0.9, 0, -2.38); x.fillRect(q[0], q[1] - 3, q[2] * 0.42, 6); } x.fillStyle = claro(c, 0.2); x.fillRect(0, b - 2, W, 12); }
  else { x.strokeStyle = alfa(oscuro(c, 0.5), 0.5); for (let i = -14; i <= 14; i++) { const a = L2(i * 0.2, L.interior ? FONDO : -3.2), b = L2(i * 0.2, zc); x.lineWidth = p.plano ? 5 : 3; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); } for (let i = -14; i < 14; i++) for (let j = 0; j < 4; j++) { const z = FONDO + 0.2 + j * 0.8 + azar(i + 30) * 0.7, a = L2(i * 0.2, z), b = L2((i + 1) * 0.2, z); if (z < zc) { x.lineWidth = 3; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); } } }
  if (L.tapete) { const [X, Y, s] = proyecta(cam, 0, 0, -0.42), w = 0.74 * s; x.translate(X, Y); p.eli(0, 6, w, w * 0.2, oscuro(L.tapete, 0.12), { acento: true }); p.eli(0, 4, w * 0.8, w * 0.145, claro(L.tapete, 0.16), { sin: true, liso: true, acento: true }); p.eli(0, 4, w * 0.6, w * 0.10, L.tapete, { sin: true, liso: true, acento: true }); }
  x.restore(); return yF;
}
function fondo(p, L, cam, t, yF) {
  const x = p.x;
  if (L.interior) {
    const c = L.pared, g = x.createLinearGradient(0, 0, 0, yF); g.addColorStop(0, oscuro(c, p.plano ? 0 : 0.34)); g.addColorStop(0.55, c); g.addColorStop(1, p.plano ? c : claro(c, 0.06)); x.fillStyle = g; x.fillRect(0, 0, W, yF + 2); const s = escalaEn(cam, FONDO), X0 = proyecta(cam, 0, 0, FONDO)[0];
    if (L.ladrillo) { for (let f = 0; f < 34; f++) for (let k = -12; k < 13; k++) if (azar(f * 31 + k) > 0.42) { const w = 0.24 * s, h = 0.085 * s; x.fillStyle = tinte(c, ['#c98a62', '#d9a27a', '#b8775a'][Math.floor(azar(f + k * 9) * 3)], 0.36); x.beginPath(); x.roundRect(X0 + (k + (f % 2) * 0.5) * w * 1.08, yF - 0.26 * s - (f + 1) * h * 1.14, w, h, 4); x.fill(); } }
    else { x.fillStyle = alfa(oscuro(c, 0.3), 0.16); for (let k = -16; k < 17; k++) x.fillRect(X0 + k * 0.17 * s, 0, 0.07 * s, yF); }
    x.fillStyle = L.zoclo; x.fillRect(0, yF - 0.2 * s, W, 0.2 * s); x.fillStyle = claro(L.zoclo, 0.22); x.fillRect(0, yF - 0.215 * s, W, 0.03 * s);
  } else {
    const c = CIELOS[L.hora], g = x.createLinearGradient(0, 0, 0, yF); c.forEach((v, i) => g.addColorStop(i / (c.length - 1), v)); x.fillStyle = g; x.fillRect(0, 0, W, yF + 2);
    const sx = 800, sy = L.hora === 'tarde' ? 760 : 430; if (L.hora !== 'dia' || true) { const r = L.hora === 'noche' ? 74 : 92, col = L.hora === 'noche' ? '#fdf2cf' : '#fff1b8', h2 = x.createRadialGradient(sx, sy, r * 0.6, sx, sy, r * 4.4); h2.addColorStop(0, alfa(col, 0.55)); h2.addColorStop(1, alfa(col, 0)); if (!p.plano) { x.fillStyle = h2; x.fillRect(0, 0, W, yF); } x.fillStyle = col; x.beginPath(); x.arc(sx, sy, r, 0, TAU); x.fill(); }
    if (L.hora === 'noche') for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,248,220,${0.35 + 0.6 * Math.abs(Math.sin(t * 2 + i))})`; x.fillRect(azar(i) * W, azar(i + 70) * yF * 0.6, 5, 5); }
    const n = L.hora === 'tarde' ? '#ffc9a8' : L.hora === 'noche' ? '#4a4f8c' : '#ffffff'; for (let i = 0; i < 4; i++) { const X = ((azar(i + 4) * 1500 + t * (26 + i * 9)) % 1600) - 260, Y = 190 + i * 150, s = 1.2 + azar(i) * 0.9; x.fillStyle = alfa(n, p.plano ? 1 : 0.85); x.beginPath(); for (const [a, b, r] of [[-80, 6, 46], [0, -24, 66], [78, 4, 50], [24, 14, 50], [-34, 14, 44]]) { x.moveTo(X + (a + r) * s, Y + b * s); x.arc(X + a * s, Y + b * s, r * s, 0, TAU); } x.fill(); }
  }
}

export function crearMundo(D, oficio) {
  const { marca, L, personaje } = D, A = marca.acento, cache = new Map();
  const hace = { detallado: x => new Volumen(x, marca), caricatura: x => new Tinta(x, marca, { grosor: 11, sombreado: 0.17, reflejo: 0.16 }), pixel: x => new Pixel(x, marca, { grosor: 8.5, plano: true }) }[oficio];
  const lugares = new Map(); const set = e => { const k = `${e.lugar}|${e.hora}`; if (!lugares.has(k)) lugares.set(k, lugar(e.lugar, e.hora, A)); return lugares.get(k); };
  // cada pieza se guarda dibujada y solo se rehace cuando le toca moverse
  function pieza(z, S, t, cam, p, G) {
    const m = z.mueve ? z.mueve(t) : {}, [X, Y, s] = proyecta(cam, m.x ?? z.x, m.y ?? z.y, z.z), e = s / 1000; if (X + z.w * e < 0 || X - z.w * e > W) return;
    const q = Math.round(FOCAL / Math.max(0.4, cam.z - z.z) / 40) * 40 / 1000 * G, f = z.vivo ? Math.floor(t * z.vivo) : 0, k = S.hora + z.id + (L.llave || '') + S.nombre; let c = cache.get(k);
    if (!c || c.f !== f || Math.abs(c.q - q) > q * 0.12) { const w = Math.ceil(z.w * q) + 8, h = Math.ceil(z.h * q) + 8; if (!c || c.cv.width !== w || c.cv.height !== h) c = { cv: lienzo(w, h) }; const x = c.cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(q, 0, 0, q, w / 2, z.techo ? 4 : h - 4); const pp = hace(x); pp.t = z.vivo ? f / z.vivo : t; if (z.ligera) pp.grosor = 0.1; z.pinta(pp, pp.t, S); c.f = f; c.q = q; cache.set(k, c); }
    const x = p.x; x.save(); x.translate(X, Y); if (m.giro) x.rotate(m.giro); if (m.voltea < 0) x.scale(-1, 1); const r = e / c.q; x.scale(r, r); if (oficio === 'detallado' && z.z < -2.2) x.filter = `blur(${z.z < -6 ? 3 : 1.4}px)`; x.drawImage(c.cv, -c.cv.width / 2, z.techo ? -4 : -c.cv.height + 4); x.restore();
  }
  function actor(p, quien, e, t, x, z, cam, acc, semilla, dir) {
    const [X, Y, s] = proyecta(cam, x, 0, z), ps = pose(acc, t, { semilla, dir }), m = p.x; m.save(); m.translate(X, Y); m.scale(s / 1000, s / 1000); p.t = t; if (dir) ps.mira = ps.mira * 0.5 + dir * 0.5; const md = dibujaPersonaje(p, quien, ps); m.restore(); const k = s / 1000;
    anota('cara', X - md.rx * k, Y + (md.cy - md.ry) * k - ps.dy * k, md.rx * 2 * k, md.ry * 2 * k, 'cara ' + semilla); anota('cuerpo', X - 190 * k, Y - md.alto * k, 380 * k, md.alto * k, 'cuerpo ' + semilla); return [X, Y, s, md];
  }
  const rayos = (p, t, c) => { const x = p.x; x.fillStyle = c; x.fillRect(0, 0, W, H); x.save(); x.translate(W / 2, 900); x.rotate(t * 0.16); x.fillStyle = claro(c, 0.17); for (let i = 0; i < 16; i++) { x.rotate(TAU / 16); x.beginPath(); x.moveTo(0, 0); x.lineTo(-200, -2200); x.lineTo(200, -2200); x.fill(); } x.restore(); x.fillStyle = oscuro(c, 0.16); x.beginPath(); x.ellipse(W / 2, 1500, 900, 210, 0, 0, TAU); x.fill(); x.fillRect(0, 1500, W, 420); };

  function escena(x, e, t, G = 1, sinFondo = false) {
    const S = { ...set(e), nombre: e.lugar || 'cuarto' }, cam = encuadre(e, t, L.conVoz), p = hace(x), d = t - e.ini; p.t = t; const abierto = oficio === 'caricatura' && (e.lugar === 'rayos' || e.lugar === 'liso');
    if (!sinFondo) { if (abierto) rayos(p, t, e.color || RAYOS.filter(c => lejos(c, A))[e.i % 3]); else { const yF = S.interior ? proyecta(cam, 0, 0, FONDO)[1] : proyecta(cam, 0, 0, -3.2)[1]; fondo(p, S, cam, t, yF); piso(p, S, cam, t); for (const z of S.piezas) pieza(z, S, t, cam, p, G); } }
    if (oficio === 'detallado' && !sinFondo) ambiente(x, S, t, cam);
    const xs = lugaresActores(e), acc = accionEn(e, t), X0 = actorX(e, t, xs[0]);
    if (e.con) actor(p, e.con === 'amigo' ? (D.amigo || gente(40)) : completa(e.con), e, t, xs[1], ACTOR_Z - 0.02, cam, e.con_accion || 'habla', 2, -1);
    const r = actor(p, personaje, e, t, X0, ACTOR_Z, cam, acc, 1, e.con ? 1 : 0);
    if (e.muestra && !(oficio === 'pixel' && G < 1 && !x.esInserto)) inserto(x, p, e, t, d);
    if (e.reacciones) pintaReacciones(p, d, r[0], r[1] - r[3].alto * r[2] / 1000 + 60, A);
    if (['celebra'].includes(acc)) confeti(x, (t - e.ini - (e.accion === 'celebra' ? 0.1 : (e.cambia ?? (e.fin - e.ini) * 0.55))) % 2.8, A);
  }
  function inserto(x, p, e, t, d) {
    { const [w, h] = TAM[e.muestra.tipo] || TAM.icono, k = Math.min(INSERTO.w / w, INSERTO.h / h) * pop(d - 0.2) * (e.muestra.escala || 1), Y = INSERTO.y + Math.sin(t * 1.8) * 8; if (k > 0) { x.save(); x.translate(INSERTO.x, Y); if (oficio === 'detallado') { x.shadowColor = 'rgba(10,6,28,0.5)'; x.shadowBlur = 0; } x.scale(k, k); x.rotate(Math.sin(t * 1.1) * 0.012); if (oficio !== 'pixel') { x.fillStyle = 'rgba(10,6,28,0.22)'; x.beginPath(); x.roundRect(-w / 2 + 16, -h / 2 + 26, w, h, 60); if (!['icono', 'nota'].includes(e.muestra.tipo)) x.fill(); } muestra(p, e.muestra, d - 0.2, marca); x.restore(); anota('inserto', INSERTO.x - w * k / 2, Y - h * k / 2, w * k, h * k, e.muestra.tipo); } }
  }
  return {
    inserto,
    pinta(x, t, { sinFondo, sinTexto } = {}) { const e = escenaEn(L, t); escena(x, e, t, 1, sinFondo); transicion(x, e, t, escena, sinFondo); if (!sinTexto) { letrero(x, e, t, oficio, marca); subtitulo(x, L, t, oficio, marca); } },
    escena,
  };
  function transicion(x, e, t, esc, sinFondo) {
    if (sinFondo || e.i === 0) return; const d = t - e.ini; if (d > 0.34) return;
    if (oficio === 'caricatura') { const k = suave(d / 0.34); x.fillStyle = A; x.beginPath(); x.rect(0, 0, W, H); x.arc(W / 2, 900, 1300 * k, 0, TAU, true); x.fill('evenodd'); x.strokeStyle = '#1b1720'; x.lineWidth = 26; x.beginPath(); x.arc(W / 2, 900, 1300 * k, 0, TAU); x.stroke(); }
    else { const k = 1 - sale(d / 0.34), a = L.escenas[e.i - 1], cv = (D.tmp ||= lienzo(W, H)), y = cv.getContext('2d'); y.setTransform(1, 0, 0, 1, 0, 0); y.clearRect(0, 0, W, H); esc(y, a, a.fin - 0.02); x.save(); x.globalAlpha = k; x.translate(-W * 0.10 * (1 - k), 0); x.drawImage(cv, 0, 0); x.restore(); }
  }
}
function ambiente(x, S, t, cam) {
  x.save(); const noche = S.hora === 'noche', tarde = S.hora === 'tarde'; x.globalCompositeOperation = 'multiply'; const g = x.createLinearGradient(0, 0, 0, H); const [a, b] = noche ? (S.interior ? ['#9a93c8', '#8a7fae'] : ['#8d8fd0', '#8a86bd']) : tarde ? ['#ffe6d6', '#f2c4b4'] : ['#ffffff', '#f3ebe2']; g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'screen';
  for (const z of S.piezas) if (z.techo && z.w === 420) { const [X, Y, s] = proyecta(cam, z.x, z.y - z.h / 1000 + 0.06, z.z), r = s * (noche ? 1.5 : 0.9), q = x.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, `rgba(255,214,140,${noche ? 0.55 : 0.26})`); q.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = q; x.fillRect(X - r, Y - r, r * 2, r * 2); }
  for (let i = 0; i < 22; i++) { const X = (azar(i) * W + Math.sin(t * 0.5 + i) * 60 + W) % W, Y = (azar(i + 40) * 1500 - t * (14 + azar(i) * 22) + 3000) % 1500; x.fillStyle = `rgba(255,240,205,${0.16 + 0.16 * Math.sin(t * 1.6 + i)})`; x.beginPath(); x.arc(X, Y + 120, 3 + azar(i + 3) * 5, 0, TAU); x.fill(); }
  x.globalCompositeOperation = 'source-over'; const v = x.createRadialGradient(W / 2, 960, 620, W / 2, 980, 1320); v.addColorStop(0, 'rgba(14,8,34,0)'); v.addColorStop(1, 'rgba(14,8,34,0.46)'); x.fillStyle = v; x.fillRect(0, 0, W, H); x.restore();
}

// ---------- pixel: se dibuja en 180 x 320, se ajusta a una paleta corta y se agranda 6 veces ----------
const PALETA = ['#0d0b16', '#1d1a2b', '#2b2833', '#3a3642', '#4a4652', '#5d5966', '#6d6a74', '#8d95a0', '#b9c0c9', '#dfe6ea', '#ffffff', '#fbf8f0', '#f4efe4', '#e6dccb', '#cbb391', '#a8795f', '#8a5c3a', '#7a4f36', '#5a3d2c', '#3b2620', '#b98a5e', '#d9a27a', '#f1c7a1', '#d99a6c', '#c98a5e', '#8d5a3b', '#6b4430', '#e0483e', '#a32f2f', '#e8674a', '#e8a33a', '#e8b54a', '#ffd34d', '#ffe89a', '#3fae62', '#2c8a4a', '#1f5c3a', '#5aab6c', '#8fd19a', '#2f8f8f', '#1f5f66', '#3f7cc4', '#2a5690', '#7fb4e8', '#8fd0f0', '#cdebf6', '#1b1e4a', '#2c2f6b', '#3c3f7c', '#5a5f9c', '#7b5ea7', '#553a78', '#8d5a7c', '#b79acb', '#d9739b', '#f2a6c0', '#f08a5d', '#ffd0a0', '#9fb9cf', '#6a6a9c', '#4f5f86', '#e9d3a2', '#c4beb2', '#8fb7a4', '#e0a37c'];
export function crearPixel(D) {
  const G = 1 / 6, w = W * G, h = H * G, mundo = crearMundo(D, 'pixel'), cv = lienzo(w, h), x = cv.getContext('2d', { willReadFrequently: true }), ci = lienzo(360, 640), xi = ci.getContext('2d', { willReadFrequently: true }), { L, marca } = D, j = D.personaje;
  const propios = [marca.acento, j.piel, j.pelo, j.ropa.color, j.ropa.color2, j.pantalon, j.zapatos, j.color_accesorio].flatMap(c => [c, oscuro(c, 0.26), oscuro(c, 0.66), claro(c, 0.24)]), pal = [...new Set([...PALETA, ...propios])].map(rgb), lut = new Int16Array(32768).fill(-1);
  const cerca = (r, g, b) => { const k = (r >> 3) << 10 | (g >> 3) << 5 | b >> 3; if (lut[k] < 0) { r = (r >> 3) * 8 + 4; g = (g >> 3) * 8 + 4; b = (b >> 3) * 8 + 4; let m = 1e9, q = 0; pal.forEach(([R, G2, B], i) => { const e = (R - r) ** 2 * 0.3 + (G2 - g) ** 2 * 0.59 + (B - b) ** 2 * 0.2; if (e < m) { m = e; q = i; } }); lut[k] = q; } return pal[lut[k]]; };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function texto(s, K, y, d, tam, sub) {
    const pals = s.toUpperCase().split(/\s+/), max = w * 0.92; let a; for (let T = tam; T >= 8; T -= 8) { x.font = `400 ${T}px ${LETRAS.pixel}`; const esp = Math.round(T * 0.5), lin = [[]]; let q = 0, cabe = true; for (const p of pals) { const m = x.measureText(p).width; if (m > max) cabe = false; if (q && q + esp + m > max) { lin.push([]); q = 0; } lin.at(-1).push({ p, w: m, x: q ? q + esp : 0 }); q = q ? q + esp + m : m; } a = { s: T, lin: lin.map(l => ({ pal: l, w: l.at(-1).x + l.at(-1).w })) }; if (cabe && lin.length <= (sub ? 1 : T > 16 ? 2 : 3)) break; } x.textBaseline = 'alphabetic'; x.textAlign = 'left'; const lh = Math.round(a.s * 1.06); let n = 0; const hT = a.lin.length * lh; anota(sub ? 'sub' : 'texto', (w / 2 - Math.max(...a.lin.map(l => l.w)) / 2) / G, (y - hT / 2) / G, Math.max(...a.lin.map(l => l.w)) / G, hT / G, sub ? 'subtítulo' : 'letrero');
    a.lin.forEach((l, r) => l.pal.forEach(q => { if (d < n++ * 0.09) return; const X = Math.round(w / 2 - l.w / 2 + q.x), Y = Math.round(y - hT / 2 + lh * r + a.s * 0.8); x.fillStyle = '#0d0b16'; for (const [p, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [2, 1], [1, 2], [2, 2], [-1, -1], [1, -1], [-1, 1], [2, 0], [0, 2], [-2, 0], [0, -2], [3, 2], [2, 3], [3, 3]]) x.fillText(q.p, X + p, Y + b); x.fillStyle = K.has(limpia(q.p)) ? marca.acento : '#ffffff'; x.fillText(q.p, X, Y); }));
  }
  return { pinta(sal, t, op = {}) {
    const e = escenaEn(L, t), d = t - e.ini; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(G, 0, 0, G, 0, 0); x.imageSmoothingEnabled = true; mundo.escena(x, e, t, G, op.sinFondo); x.setTransform(1, 0, 0, 1, 0, 0);
    const im = x.getImageData(0, 0, w, h), a = im.data; for (let i = 0, n = w * h; i < n; i++) { const k = i * 4; if (a[k + 3] < 128) { a[k + 3] = 0; continue; } const X = i % w, Y = (i / w) | 0, b = (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.5) * 6, c = cerca(limita(a[k] + b, 0, 255), limita(a[k + 1] + b, 0, 255), limita(a[k + 2] + b, 0, 255)); a[k] = c[0]; a[k + 1] = c[1]; a[k + 2] = c[2]; a[k + 3] = 255; } x.putImageData(im, 0, 0);
    if (e.i && d < 0.36 && !op.sinFondo) { const k = d / 0.36; x.fillStyle = '#0d0b16'; for (let Y = 0; Y < 27; Y++) for (let X = 0; X < 15; X++) if (BAYER[(Y & 3) * 4 + (X & 3)] / 16 + 0.02 > k * 1.05) x.fillRect(X * 12, Y * 12, 12, 12); }
    if (!op.sinTexto) { const K = new Set([].concat(e.clave || []).flatMap(s => String(s).split(/\s+/)).map(limpia)); if (e.texto && d > 0.12) texto(e.texto, K, 436 * G, d - 0.12, 24); const g = L.subs.find(q => t >= q.ini && t < q.fin); if (g) texto(g.pal.filter(q => t >= q.ini - 0.03).map(q => q.p.replace(/[.,;:]$/, '')).join(' '), K, 1456 * G, 9, 16, true); }
    const im2 = x.getImageData(0, 0, w, h), q = im2.data; for (let i = 3; i < q.length; i += 4) q[i] = q[i] > 110 ? 255 : 0; x.putImageData(im2, 0, 0); sal.save(); sal.imageSmoothingEnabled = false; sal.drawImage(cv, 0, 0, W, H);
    if (e.muestra) { const g = 1 / 3; xi.setTransform(1, 0, 0, 1, 0, 0); xi.clearRect(0, 0, 360, 640); xi.setTransform(g, 0, 0, g, 0, 0); const p = new Pixel(xi, marca, { grosor: 7, plano: true }); p.t = t; mundo.inserto(xi, p, e, t, d); xi.setTransform(1, 0, 0, 1, 0, 0); const i3 = xi.getImageData(0, 0, 360, 640), b = i3.data; for (let i = 0; i < b.length; i += 4) { if (b[i + 3] < 120) { b[i + 3] = 0; continue; } const c = cerca(b[i], b[i + 1], b[i + 2]); b[i] = c[0]; b[i + 1] = c[1]; b[i + 2] = c[2]; b[i + 3] = 255; } xi.putImageData(i3, 0, 0); sal.drawImage(ci, 0, 0, W, H); }
    sal.restore();
  } };
}
