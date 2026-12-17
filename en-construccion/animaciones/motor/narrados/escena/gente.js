// Gente de papel para las fábulas (18-24 dic 2026). Personas recortadas en 2D, de frente o de espaldas, con brazos de
// dos huesos (la mano va a un punto y el codo se acomoda hacia afuera) y un solo contorno por grupo, como personaje.js.
// Uso: dibujaPersona(ctx, opciones) en un lienzo de GW x GH; luego conBorde() lo vuelve recorte de papel.
import { C, clamp, lienzo, conBorde } from './papel-kit.js';

export const GW = 320, GH = 520, GX = 160, PIE = 500;
const T = C.tinta, LINEA = 7;
const HOMBRO = [50, 168], L1 = 70, L2 = 66, MANGA = 30, MANO = 15;

export const PIELES = ['#f1c7a1', '#e0a47c', '#c98a5e', '#a8714a', '#f5d2b5'];
export const ROPAS = ['#3f7cc4', '#e8a33a', '#5aa06a', '#c4564f', '#7b5ea7', '#2f8f8f', '#d9739b', '#6d6a64', '#e0c048'];

const camino = f => { const p = new Path2D(); f(p); return p; };
function silueta(x, figuras, ancho = LINEA) {
  x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = T; x.lineWidth = ancho * 2;
  for (const f of figuras) x.stroke(f.p);
  for (const f of figuras) { x.fillStyle = f.c; x.fill(f.p); }
}
function ik(lado, mano, oy) {
  const s = lado === 'der' ? 1 : -1;
  const S = [GX + s * HOMBRO[0], HOMBRO[1] + oy], Tm = [GX + s * mano[0], mano[1] + oy];
  const dx = Tm[0] - S[0], dy = Tm[1] - S[1], d0 = Math.hypot(dx, dy);
  const d = clamp(d0, Math.abs(L1 - L2) + 2, L1 + L2 - 1), base = Math.atan2(dy, dx);
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const codos = [base + a, base - a].map(g => [S[0] + Math.cos(g) * L1, S[1] + Math.sin(g) * L1]);
  const E = s * codos[0][0] >= s * codos[1][0] ? codos[0] : codos[1];
  return { S, E, H: [S[0] + Math.cos(base) * d, S[1] + Math.sin(base) * d] };
}
// manos (lado derecho de la pantalla; el izquierdo es espejo)
export const MANOS = {
  abajo: [62, 300], cadera: [70, 262], frente: [34, 250], arriba: [86, 60], arribaAlto: [60, 40],
  saluda: [104, 92], ofrece: [120, 200], celular: [30, 196], pecho: [20, 218], amasa: [40, 270], pinta: [92, 120],
};
const mano = m => typeof m === 'string' ? MANOS[m] : m;

function brazo(x, o, b) {
  const { S, E, H } = b, p = camino(q => { q.moveTo(...S); q.lineTo(...E); q.lineTo(...H); });
  x.lineJoin = 'round'; x.lineCap = 'round';
  x.strokeStyle = T; x.lineWidth = MANGA + LINEA * 2; x.stroke(p);
  const m = camino(q => q.arc(H[0], H[1], MANO, 0, Math.PI * 2)); x.lineWidth = LINEA * 2; x.stroke(m);
  x.strokeStyle = o.manga || o.ropa; x.lineWidth = MANGA; x.stroke(p);
  if (o.mangaCorta) { x.strokeStyle = o.piel; x.lineWidth = MANGA - 4; x.beginPath(); x.moveTo(...E); x.lineTo(...H); x.stroke(); }
  x.fillStyle = o.piel; x.fill(m);
}

function objeto(x, tipo, H, o) {
  if (!tipo) return;
  const [hx, hy] = H; x.save(); x.lineJoin = 'round'; x.strokeStyle = T; x.lineWidth = 6;
  if (tipo === 'celular') {
    // de frente: se ve la pantalla con el video de la panadería (logo)
    x.fillStyle = '#1d1d22'; x.beginPath(); x.roundRect(hx - 30, hy - 74, 60, 100, 10); x.fill(); x.stroke();
    x.fillStyle = '#f7e3c4'; x.beginPath(); x.roundRect(hx - 23, hy - 66, 46, 82, 5); x.fill();
    dibujaConcha(x, hx, hy - 30, 16);
    x.fillStyle = C.rojo; x.beginPath(); x.moveTo(hx - 6, hy + 2); x.lineTo(hx + 8, hy + 9); x.lineTo(hx - 6, hy + 16); x.fill();
  } else if (tipo === 'celularEspalda') {
    x.fillStyle = '#1d1d22'; x.beginPath(); x.roundRect(hx - 26, hy - 66, 52, 88, 10); x.fill(); x.stroke();
  } else if (tipo === 'pan') {
    x.fillStyle = '#d9954a'; x.beginPath(); x.ellipse(hx, hy - 12, 34, 20, -0.2, 0, Math.PI * 2); x.fill(); x.stroke();
    x.strokeStyle = '#8a5524'; x.lineWidth = 4; for (const d of [-12, 0, 12]) { x.beginPath(); x.moveTo(hx + d - 6, hy - 24); x.lineTo(hx + d + 6, hy - 2); x.stroke(); }
  } else if (tipo === 'bolsa') {
    x.fillStyle = '#cfa877'; x.beginPath(); x.roundRect(hx - 24, hy, 48, 56, 4); x.fill(); x.stroke();
    x.fillStyle = '#d9954a'; x.beginPath(); x.ellipse(hx, hy + 2, 18, 10, 0, 0, Math.PI * 2); x.fill(); x.stroke();
  } else if (tipo === 'brocha') {
    x.fillStyle = '#9b6a3c'; x.beginPath(); x.roundRect(hx - 6, hy - 4, 12, 50, 5); x.fill(); x.stroke();
    x.fillStyle = '#c9c9c9'; x.fillRect(hx - 12, hy - 22, 24, 18); x.strokeRect(hx - 12, hy - 22, 24, 18);
    x.fillStyle = o.pintura || C.rojo; x.beginPath(); x.roundRect(hx - 13, hy - 46, 26, 26, 4); x.fill(); x.stroke();
  } else if (tipo === 'ladrillo') {
    x.fillStyle = '#c4613f'; x.beginPath(); x.roundRect(hx - 30, hy - 30, 60, 30, 3); x.fill(); x.stroke();
  } else if (tipo === 'masa') {
    x.fillStyle = '#f3e3c3'; x.beginPath(); x.ellipse(hx, hy + 6, 44, 22, 0, 0, Math.PI * 2); x.fill(); x.stroke();
  }
  x.restore();
}

// Logo de la panadería que construye marca: una concha (pan dulce) roja con sus surcos, sobre círculo hueso.
export function dibujaConcha(x, cx, cy, r, color = C.rojo) {
  x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
  x.fillStyle = color; x.strokeStyle = T; x.lineWidth = Math.max(2, r * 0.12);
  x.beginPath(); x.moveTo(cx - r, cy + r * 0.35); x.bezierCurveTo(cx - r, cy - r * 0.95, cx + r, cy - r * 0.95, cx + r, cy + r * 0.35);
  x.quadraticCurveTo(cx, cy + r * 0.6, cx - r, cy + r * 0.35); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = '#fbf3e4'; x.lineWidth = Math.max(1.5, r * 0.1);
  for (const k of [-0.5, 0, 0.5]) { x.beginPath(); x.moveTo(cx + k * r * 1.2, cy + r * 0.32); x.quadraticCurveTo(cx + k * r * 0.5, cy - r * 0.3, cx + k * r * 0.25, cy - r * 0.62); x.stroke(); }
  x.beginPath(); x.moveTo(cx - r * 0.85, cy - r * 0.05); x.quadraticCurveTo(cx, cy - r * 0.35, cx + r * 0.85, cy - r * 0.05); x.stroke();
  x.restore();
}

function piernas(x, o) {
  const fig = [];
  if (o.sentado) return;
  if (o.vestido) {
    fig.push({ p: camino(q => { q.moveTo(GX - 52, 300); q.lineTo(GX + 52, 300); q.lineTo(GX + 74, 420); q.quadraticCurveTo(GX, 432, GX - 74, 420); q.closePath(); }), c: o.vestido });
    for (const s of [-1, 1]) fig.push({ p: camino(q => q.roundRect(GX + (s < 0 ? -40 : 12), 414, 28, 74, 10)), c: o.piel });
  } else {
    for (const s of [-1, 1]) fig.push({ p: camino(q => q.roundRect(GX + (s < 0 ? -44 : 6), 300, 38, 186, 14)), c: o.pantalon || '#34343b' });
  }
  for (const s of [-1, 1]) fig.push({ p: camino(q => q.roundRect(GX + (s < 0 ? -62 : 4), 478, 58, 26, [14, 14, 8, 8])), c: o.zapato || T });
  silueta(x, fig);
}

function torso(x, o, oy) {
  const t = camino(q => {
    q.moveTo(GX - 66, 196 + oy); q.bezierCurveTo(GX - 66, 160 + oy, GX - 50, 148 + oy, GX - 30, 148 + oy);
    q.lineTo(GX + 30, 148 + oy); q.bezierCurveTo(GX + 50, 148 + oy, GX + 66, 160 + oy, GX + 66, 196 + oy);
    q.lineTo(GX + 60, 318); q.quadraticCurveTo(GX, 326, GX - 60, 318); q.closePath();
  });
  silueta(x, [{ p: t, c: o.ropa }]);
  x.save(); x.clip(t);
  x.fillStyle = 'rgba(0,0,0,0.12)'; x.beginPath(); x.ellipse(GX + 76, 240, 40, 120, 0, 0, Math.PI * 2); x.fill();
  if (o.mandil && !o.espalda) {
    x.fillStyle = o.mandil; x.beginPath(); x.roundRect(GX - 40, 196 + oy, 80, 140, 10); x.fill();
    x.strokeStyle = T; x.lineWidth = 5; x.stroke();
    x.strokeStyle = o.mandil; x.lineWidth = 8; x.beginPath(); x.moveTo(GX - 34, 198 + oy); x.lineTo(GX - 22, 152 + oy); x.moveTo(GX + 34, 198 + oy); x.lineTo(GX + 22, 152 + oy); x.stroke();
    x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.roundRect(GX - 24, 250 + oy, 48, 26, 6); x.fill();
  }
  if (o.chaleco) { x.fillStyle = o.chaleco; x.fillRect(GX - 70, 140 + oy, 140, 200); x.fillStyle = '#e8e8e0'; x.fillRect(GX - 70, 230 + oy, 140, 12); }
  x.restore();
  if (o.cuello && !o.espalda) { x.fillStyle = o.cuello; x.strokeStyle = T; x.lineWidth = 5; x.beginPath(); x.moveTo(GX - 24, 150 + oy); x.lineTo(GX, 178 + oy); x.lineTo(GX + 24, 150 + oy); x.closePath(); x.fill(); x.stroke(); }
}

function cabeza(x, o, oy) {
  const hy = 92 + oy, r = 54, pelo = o.pelo || '#2a1d17';
  const orejas = [-1, 1].map(s => ({ p: camino(q => q.arc(GX + s * 52, hy + 8, 12, 0, Math.PI * 2)), c: o.piel }));
  const cara = { p: camino(q => q.ellipse(GX, hy, r, r * 0.98, 0, 0, Math.PI * 2)), c: o.piel };
  const tipo = o.peinado || 'corto';
  const trasero = [];
  if (tipo === 'largo' || tipo === 'trenza') trasero.push({ p: camino(q => q.roundRect(GX - 60, hy - 30, 120, tipo === 'largo' ? 120 : 60, 30)), c: pelo });
  if (tipo === 'chongo') trasero.push({ p: camino(q => q.arc(GX, hy - r - 14, 24, 0, Math.PI * 2)), c: pelo });
  if (trasero.length) silueta(x, trasero);
  silueta(x, [...orejas, cara]);
  x.save(); x.clip(cara.p); x.fillStyle = 'rgba(0,0,0,0.10)'; x.beginPath(); x.ellipse(GX + 46, hy + 10, 24, 60, 0, 0, Math.PI * 2); x.fill(); x.restore();
  // pelo encima
  let tapa = null;
  if (o.espalda) tapa = camino(q => q.ellipse(GX, hy - 4, r + 3, r + 2, 0, 0, Math.PI * 2));
  else if (tipo === 'calvo') tapa = camino(q => { q.moveTo(GX - r - 2, hy + 6); q.quadraticCurveTo(GX - r, hy - 30, GX - 38, hy - 36); q.lineTo(GX - 40, hy - 6); q.closePath(); q.moveTo(GX + r + 2, hy + 6); q.quadraticCurveTo(GX + r, hy - 30, GX + 38, hy - 36); q.lineTo(GX + 40, hy - 6); q.closePath(); });
  else if (tipo !== 'casco' && tipo !== 'gorra') tapa = camino(q => {
    q.moveTo(GX - r - 3, hy + 6); q.bezierCurveTo(GX - r - 6, hy - r - 26, GX + r + 6, hy - r - 26, GX + r + 3, hy + 6);
    q.quadraticCurveTo(GX + r - 6, hy - 24, GX + 20, hy - 30); q.quadraticCurveTo(GX, hy - 20, GX - 14, hy - 32);
    q.quadraticCurveTo(GX - r + 4, hy - 26, GX - r - 3, hy + 6); q.closePath();
  });
  if (tapa) silueta(x, [{ p: tapa, c: pelo }]);
  if (tipo === 'trenza' && o.espalda) silueta(x, [{ p: camino(q => { q.ellipse(GX, hy + 70, 14, 22, 0, 0, Math.PI * 2); q.ellipse(GX, hy + 104, 12, 20, 0, 0, Math.PI * 2); }), c: pelo }]);
  if (tipo === 'trenza' && !o.espalda) silueta(x, [{ p: camino(q => { q.ellipse(GX + r - 4, hy + 50, 13, 20, 0.3, 0, Math.PI * 2); q.ellipse(GX + r + 2, hy + 84, 11, 18, 0.2, 0, Math.PI * 2); }), c: pelo }]);
  if (tipo === 'casco') silueta(x, [{ p: camino(q => { q.moveTo(GX - r - 12, hy - 14); q.bezierCurveTo(GX - r, hy - r - 26, GX + r, hy - r - 26, GX + r + 12, hy - 14); q.closePath(); }), c: '#f2c230' }]);
  if (tipo === 'gorra') silueta(x, [{ p: camino(q => { q.moveTo(GX - r - 2, hy - 10); q.bezierCurveTo(GX - r, hy - r - 20, GX + r, hy - r - 20, GX + r + 2, hy - 10); q.lineTo(GX + r + 30, hy - 8); q.lineTo(GX + r + 2, hy - 2); q.closePath(); }), c: o.gorra || C.rojo }]);
  if (o.espalda) return;
  // cara
  const ey = hy + 6, feliz = o.boca === 'sonrisa';
  x.fillStyle = 'rgba(232,90,90,0.28)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(GX + s * 32, hy + 26, 10, 6, 0, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = T; x.strokeStyle = T; x.lineCap = 'round';
  for (const s of [-1, 1]) {
    const ex = GX + s * 20 + (o.mira || 0);
    if (o.ojos === 'cerrados' || (feliz && o.ojosFelices)) { x.lineWidth = 4; x.beginPath(); x.arc(ex, ey + 2, 7, 1.15 * Math.PI, 1.85 * Math.PI); x.stroke(); continue; }
    x.beginPath(); x.ellipse(ex, ey, 6, 10, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(ex - 2, ey - 4, 2.2, 0, Math.PI * 2); x.fill(); x.fillStyle = T;
  }
  x.lineWidth = 4;
  for (const s of [-1, 1]) {
    x.beginPath();
    if (o.cejas === 'tristes') { x.moveTo(GX + s * 30, ey - 14); x.lineTo(GX + s * 12, ey - 20); }
    else { x.moveTo(GX + s * 30, ey - 18); x.lineTo(GX + s * 12, ey - 19); }
    x.stroke();
  }
  if (o.lentes) { x.lineWidth = 4; for (const s of [-1, 1]) { x.beginPath(); x.arc(GX + s * 20, ey, 13, 0, Math.PI * 2); x.stroke(); } x.beginPath(); x.moveTo(GX - 7, ey); x.lineTo(GX + 7, ey); x.stroke(); }
  const bx = GX, by = hy + 32;
  if (o.bigote) { x.fillStyle = o.pelo || T; x.beginPath(); x.moveTo(bx - 22, by - 2); x.quadraticCurveTo(bx, by - 16, bx + 22, by - 2); x.quadraticCurveTo(bx, by - 6, bx - 22, by - 2); x.fill(); x.lineWidth = 3; x.stroke(); }
  x.lineWidth = 4;
  if (o.boca === 'sonrisa' || o.boca === 'abierta') {
    const a = o.boca === 'sonrisa' ? 14 : 9, h = o.boca === 'sonrisa' ? 14 : 12;
    x.fillStyle = '#6b1d1f'; x.beginPath(); x.moveTo(bx - a, by); x.quadraticCurveTo(bx, by - 2, bx + a, by); x.bezierCurveTo(bx + a, by + h, bx - a, by + h, bx - a, by); x.closePath(); x.fill(); x.stroke();
  } else if (o.boca === 'triste') { x.beginPath(); x.moveTo(bx - 10, by + 6); x.quadraticCurveTo(bx, by - 2, bx + 10, by + 6); x.stroke(); }
  else { x.beginPath(); x.moveTo(bx - 7, by + 2); x.quadraticCurveTo(bx, by + 5, bx + 7, by + 2); x.stroke(); }
}

// o: { piel, ropa, pantalon, pelo, peinado, espalda, mandil, bigote, lentes, vestido, boca, cejas, mira,
//      der, izq (mano: nombre de MANOS o [x,y]), objDer, objIzq, sentado, respira }
export function dibujaPersona(x, o) {
  x.clearRect(0, 0, GW, GH);
  const oy = o.respira || 0;
  const der = ik('der', mano(o.der || 'abajo'), oy), izq = ik('izq', mano(o.izq || 'abajo'), oy);
  const atras = o.espalda;   // de espaldas, los brazos que suben quedan delante igual (se ven por los lados)
  piernas(x, o);
  torso(x, o, oy);
  cabeza(x, o, oy);
  for (const [b, obj] of [[der, o.objDer], [izq, o.objIzq]]) { brazo(x, o, b); objeto(x, atras && obj === 'celular' ? 'celularEspalda' : obj, b.H, o); }
}

// recorte de papel con caché por clave (la gente quieta no se redibuja cada cuadro)
const cache = new Map();
export function recortePersona(o, clave) {
  if (clave && cache.has(clave)) return cache.get(clave);
  const cv = lienzo(GW, GH); dibujaPersona(cv.getContext('2d'), o);
  const r = conBorde(cv, 9);
  if (clave) cache.set(clave, r);
  return r;
}
