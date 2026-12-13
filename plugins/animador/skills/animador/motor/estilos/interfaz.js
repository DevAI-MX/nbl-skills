// Interfaz que se transforma: UNA tarjeta que nunca se corta. Cambia de tamaño y de contenido en cada idea, sobre un
// fondo claro vivo, con el personaje asomado en la esquina.
import { W, H, TAU, lienzo, limita, mezcla, suave, sale, tramo, pop, resorte, azar, alfa, claro, oscuro, tinte, contraste, LETRAS } from '../nucleo.js';
import { Pintor } from '../pintores.js';
import { dibujaPersonaje, medidas } from '../personaje.js';
import { pose } from '../poses.js';
import { muestra, TAM, icono } from '../objetos.js';
import { escenaEn, accionEn, letrero, subtitulo, anota } from '../guion.js';
import { Volumen } from '../pintores.js';

class Limpio extends Pintor { pinta(q, c, o = {}) { const x = this.x; x.fillStyle = c; x.fill(q); } miembro(p, c, w) { this.lin(p, c, w); } }
export function crear(D) {
  const { marca, L, personaje } = D, A = marca.acento, AT = marca.acentoTexto, papel = marca.claro || '#f4f1ea', tin = '#16151c';
  const caja = e => { const m = e.muestra; if (!m) return { w: 560, h: 560, r: 280 }; const [w, h] = m.tipo === 'lista' ? [560, 150 + m.puntos.length * 118] : m.tipo === 'tabla' ? [640, 130 + m.filas.length * 104] : TAM[m.tipo] || TAM.icono, k = Math.min(760 / w, 740 / h); return { w: w * k, h: h * k, r: m.tipo === 'celular' ? 60 * k : m.tipo === 'icono' ? 110 : 44, k }; };
  const Y0 = 985;
  function fondo(x, t) { x.fillStyle = papel; x.fillRect(0, 0, W, H); for (const [i, c, r] of [[0, A, 460], [1, '#ffffff', 560], [2, claro(A, 0.5), 400]]) { const a = t * (0.16 + i * 0.05) + i * 2.1, X = W / 2 + Math.sin(a) * 380, Y = 900 + Math.cos(a * 0.8) * 620, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, alfa(c, i === 1 ? 0.9 : 0.24)); g.addColorStop(1, alfa(c, 0)); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.fillStyle = 'rgba(22,21,28,0.2)'; const dy = (t * 12) % 44; for (let a = 22; a < W; a += 44) for (let b = -22; b < H + 44; b += 44) { x.beginPath(); x.arc(a, b + dy, 2.8, 0, TAU); x.fill(); } }
  function contenido(x, e, t, al) { if (al <= 0) return; const d = t - e.ini, p = new Limpio(x, marca); p.t = t; x.save(); x.globalAlpha = al; const c = caja(e); if (e.muestra) { x.scale(c.k, c.k); muestra(p, e.muestra, Math.max(0, d - 0.3), marca); } else { x.beginPath(); x.arc(0, 0, 268, 0, TAU); x.clip(); x.fillStyle = claro(A, 0.62); x.fillRect(-300, -300, 600, 600); const v = new Volumen(x, marca); v.t = t; x.translate(0, 590); x.scale(0.94, 0.94); dibujaPersonaje(v, personaje, pose(accionEn(e, t), t, { semilla: 1 })); } x.restore(); }
  function asoma(x, e, t, c) { // el personaje sale por detrás de la orilla de la tarjeta y mira lo que pasa
    if (!e.muestra || e.sinPersonaje) return; const d = t - e.ini; if (e.texto) { const s = 0.5, X = Math.min(W - 150, W / 2 + c.w / 2 + 60), Y = Math.min(1490, Y0 + c.h / 2 + 190), v = new Volumen(x, marca), m = medidas(personaje); v.t = t; x.save(); x.translate(X + 420 * (1 - sale(tramo(d, 0.15, 0.6))) * (e.i && L.escenas[e.i - 1].muestra ? 0 : 1), Y); x.scale(s, s); dibujaPersonaje(v, personaje, { ...pose(accionEn(e, t), t, { semilla: 1 }), mira: -0.6 }); x.restore(); anota('cara', X - m.rx * s, Y + (m.cy - m.ry) * s, m.rx * 2 * s, m.ry * 2 * s, 'asomado'); return; }
    const s = 0.46, lado = e.i % 2 ? -1 : 1, X = W / 2 + lado * (c.w / 2 - 110), Y = Y0 - c.h / 2 + 258 - 238 * sale(tramo(d, 0.3, 0.7)), v = new Volumen(x, marca); v.t = t; x.save(); x.beginPath(); x.rect(0, 0, W, Y0 - c.h / 2 + 6); x.clip(); x.translate(X, Y + 118 + Math.sin(t * 2.2) * 5); x.scale(s, s); const ps = { ...pose(accionEn(e, t), t, { semilla: 1 }), mira: -lado * 0.6 }; dibujaPersonaje(v, personaje, ps, { sinSombra: true }); x.restore(); const m = medidas(personaje); anota('cara', X - m.rx * s, Y + 118 + (m.cy - m.ry) * s, m.rx * 2 * s, m.ry * 2 * s, 'cara'); }
  return { pinta(x, t, op = {}) {
    const e = escenaEn(L, t), d = t - e.ini, a = L.escenas[e.i - 1], c1 = caja(e), c0 = a ? caja(a) : { w: 120, h: 120, r: 60 }, k = resorte(d, 10.5, 0.72), c = { w: mezcla(c0.w, c1.w, k), h: mezcla(c0.h, c1.h, k), r: Math.max(8, mezcla(c0.r, c1.r, limita(k))) }, Y = Y0 + Math.sin(t * 1.5) * 7; if (!op.sinFondo) fondo(x, t);
    if (!e.texto) asoma(x, e, t, c); x.save(); x.translate(W / 2, Y); x.shadowColor = 'rgba(22,21,28,0.22)'; x.shadowBlur = 70; x.shadowOffsetY = 34; x.fillStyle = e.muestra?.tipo === 'celular' || (a?.muestra?.tipo === 'celular' && k < 0.5) ? '#23212b' : '#ffffff'; const q = new Path2D(); q.roundRect(-c.w / 2, -c.h / 2, c.w, c.h, Math.min(c.r, c.w / 2, c.h / 2)); x.fill(q); x.shadowColor = 'transparent'; x.clip(q); if (a && d < 0.16) contenido(x, a, a.fin - 0.01, 1 - d / 0.16); contenido(x, e, t, a ? tramo(d, 0.1, 0.28) : 1); x.restore();
    if (e.texto) asoma(x, e, t, c);
    anota('inserto', W / 2 - c1.w / 2, Y - c1.h / 2, c1.w, c1.h, 'tarjeta');
    if (e.paso) { const z = pop(d - 0.1); x.save(); x.font = "600 34px 'IBM Plex Mono'"; const s = `PASO ${e.paso}`, w = x.measureText(s).width + 56; x.translate(W / 2 - (e.i % 2 ? -1 : 1) * (c.w / 2 - w / 2 - 26), Y - c.h / 2); x.scale(z, z); x.fillStyle = tin; x.beginPath(); x.roundRect(-w / 2, -32, w, 64, 32); x.fill(); x.fillStyle = claro(A, 0.12); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, 2); x.restore(); }
    if (accionEn(e, t) === 'celebra') { const z = d - 0.4; if (z > 0 && z < 2.6) for (let i = 0; i < 40; i++) { const g = azar(i) * TAU, v = 420 + azar(i + 5) * 620; x.save(); x.translate(W / 2 + Math.cos(g) * v * z, Y0 - 100 + Math.sin(g) * v * z * 0.8 + 380 * z * z); x.rotate(z * (3 + azar(i) * 8)); x.globalAlpha = limita((2.4 - z) * 2); x.fillStyle = [A, tin, claro(A, 0.45)][i % 3]; x.fillRect(-12, -7, 24, 14); x.restore(); } }
    if (!op.sinTexto) { letrero(x, e, t, 'interfaz', marca, { y: 420 }); subtitulo(x, L, t, 'interfaz', marca, { y: 1476 }); }
  } };
}
