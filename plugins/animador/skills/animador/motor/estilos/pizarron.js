// Pizarrón: todo se dibuja con plumón frente a quien mira. La mano no aparece; se ve la línea crecer.
import { W, H, lienzo, limita, mezcla, suave, sale, tramo, pop, azar, claro, TAU, alfa } from '../nucleo.js';
import { Plumon } from '../pintores.js';
import { dibujaPersonaje, gente, completa, medidas } from '../personaje.js';
import { pose } from '../poses.js';
import { muestra, TAM, icono } from '../objetos.js';
import { escenaEn, accionEn, letrero, subtitulo, anota } from '../guion.js';
import { pintaReacciones } from './mundo.js';

export function crear(D) {
  const { marca, L, personaje } = D, A = marca.acento, capa = lienzo(W, H), cx = capa.getContext('2d');
  function fondo(x, t) {
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#f7f8f8'); g.addColorStop(1, '#eceff0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.globalAlpha = 0.35; for (let i = 0; i < 7; i++) { x.fillStyle = `rgba(120,135,150,${0.05 + azar(i) * 0.05})`; x.save(); x.translate(azar(i) * W, azar(i + 5) * H); x.rotate(azar(i + 3) * 3); x.fillRect(-260, -26, 520, 34 + azar(i + 8) * 40); x.restore(); } x.restore();
    const r = ((t * 120) % 2600) - 700; x.save(); x.transform(1, 0, -0.35, 1, 0, 0); const b = x.createLinearGradient(r, 0, r + 420, 0); b.addColorStop(0, 'rgba(255,255,255,0)'); b.addColorStop(0.5, 'rgba(255,255,255,0.75)'); b.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = b; x.fillRect(r, 0, 420, H); x.restore();
    x.fillStyle = '#c3c9cf'; x.fillRect(0, 0, W, 26); x.fillRect(0, 0, 22, H); x.fillRect(W - 22, 0, 22, H); x.fillStyle = '#dfe4e8'; x.fillRect(0, 1690, W, 230); x.fillStyle = '#aab2ba'; x.fillRect(0, 1690, W, 12);
    [['#23252b', 210], [A, 480], ['#3f7cc4', 750]].forEach(([c, X], i) => { x.fillStyle = '#eef1f3'; x.strokeStyle = '#b4bcc4'; x.lineWidth = 4; x.beginPath(); x.roundRect(X, 1640, 190, 46, 12); x.fill(); x.stroke(); x.fillStyle = c; x.beginPath(); x.roundRect(X + 128, 1636, 72, 54, 12); x.fill(); });
  }
  // el dibujo aparece como si se trazara: una cortina en diagonal con borde suave
  function traza(x, k, dibuja) { if (k <= 0) return; if (k >= 1) return dibuja(x); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, W, H); dibuja(cx); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'destination-in'; const D2 = W + H * 0.8, p = k * (D2 + 200) - 100, g = cx.createLinearGradient(0, 0, D2 * 0.62, D2 * 0.78); g.addColorStop(limita((p - 60) / D2), 'rgba(0,0,0,1)'); g.addColorStop(limita((p + 60) / D2, 0.0001), 'rgba(0,0,0,0)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H); cx.globalCompositeOperation = 'source-over'; x.drawImage(capa, 0, 0); }
  const flecha = (p, a, b, k, curva = -70) => { if (k <= 0) return; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + curva], q = u => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * m[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * m[1] + u * u * b[1]], n = Math.max(2, Math.round(24 * k)); p.lin(Array.from({ length: n + 1 }, (_, i) => q(i / n * k)), marca.acentoTexto, 13); if (k > 0.96) { const [x1, y1] = q(0.9), [x2, y2] = q(1), an = Math.atan2(y2 - y1, x2 - x1); for (const s of [-0.6, 0.6]) p.lin([[x2, y2], [x2 - Math.cos(an + s) * 44, y2 - Math.sin(an + s) * 44]], marca.acentoTexto, 13); } };
  const garabatos = (p, t, e) => { const l = ['estrella', 'foco', 'engrane', 'corazon', 'cohete', 'grafica', 'lupa', 'reloj'], P = [[128, 700], [950, 660], [112, 1240], [960, 1230]]; P.forEach(([X, Y], i) => { if (e.muestra && i) return; const k = tramo(t - e.ini, 0.7 + i * 0.3, 1.1 + i * 0.3); if (k > 0) { p.x.save(); p.x.globalAlpha = 0.55 * k; icono(p, l[(i + e.i * 3) % 8], X, Y + Math.sin(t * 1.7 + i) * 9, 104, A, Math.sin(t * 1.3 + i * 2) * 0.14); p.x.restore(); } }); };
  function escena(x, e, t) {
    const d = t - e.ini, p = new Plumon(x, marca); p.t = t; const con = e.con ? completa(e.con === 'amigo' ? (D.amigo || gente(40)) : e.con) : null, acc = accionEn(e, t), md = medidas(personaje), s = (e.plano === 'cerca' ? 0.92 : con || e.muestra ? 0.74 : 0.80), X0 = con ? 300 : e.muestra ? 290 : W / 2, Y = 1345, en = e.accion === 'entra' ? mezcla(-260, 0, suave(tramo(d, 0, 1.25))) : 0;
    const uno = (q, quien, ac, X, sem, dir) => { q.x.save(); q.x.translate(X, Y); q.x.scale(s, s); const ps = pose(ac, t, { semilla: sem, dir }); if (dir) ps.mira = ps.mira * 0.5 + dir * 0.5; dibujaPersonaje(q, quien, ps); q.x.restore(); const m = medidas(quien); anota('cara', X - m.rx * s, Y + (m.cy - m.ry) * s, m.rx * 2 * s, m.ry * 2 * s, 'cara ' + sem); };
    traza(x, e.accion === 'entra' ? 1 : tramo(d, 0.05, 0.75), c => { const q = new Plumon(c, marca); q.t = t; q.lin(k => { k.moveTo(X0 - 250, Y + 8); k.quadraticCurveTo(X0, Y + 20, X0 + 260, Y + 4); }, '#9aa3ad', 8); uno(q, personaje, acc, X0 + en, 1, con ? 1 : 0); if (con) { q.lin(k => { k.moveTo(530, Y + 10); k.quadraticCurveTo(760, Y + 20, 1010, Y + 4); }, '#9aa3ad', 8); uno(q, con, e.con_accion || 'habla', 775, 2, -1); } });
    garabatos(p, t, e);
    if (e.muestra) { const [w, h] = TAM[e.muestra.tipo] || TAM.icono, k = Math.min(440 / w, 680 / h) * (e.muestra.escala || 1), X = 790, Y2 = 960; traza(x, tramo(d, 0.45, 1.05), c => { const q = new Plumon(c, marca, { hachura: true }); q.t = t; c.save(); c.translate(X, Y2 + Math.sin(t * 1.6) * 5); c.scale(k, k); muestra(q, e.muestra, Math.max(0, d - 0.55), marca); c.restore(); }); flecha(p, [430, 800], [X - w * k / 2 - 14, 800], sale(tramo(d, 0.95, 1.35)), -100); anota('inserto', X - w * k / 2, Y2 - h * k / 2, w * k, h * k, e.muestra.tipo); }
    if (e.reacciones) pintaReacciones(p, d, X0, Y - md.alto * s + 60, A);
    if (acc === 'celebra') for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; if (Math.abs(Math.sin(a)) > 0.8) continue; const r = 330 + 24 * Math.sin(t * 9 + i), r2 = r + 70; p.lin([[X0 + Math.cos(a) * r, 860 + Math.sin(a) * r * 1.25], [X0 + Math.cos(a) * r2, 860 + Math.sin(a) * r2 * 1.25]], i % 2 ? A : '#3f7cc4', 12); }
  }
  return { pinta(x, t, op = {}) {
    const e = escenaEn(L, t), d = t - e.ini; if (!op.sinFondo) fondo(x, t);
    if (e.i && d < 0.36 && !op.sinFondo) { const a = L.escenas[e.i - 1], k = suave(d / 0.36), X = k * (W + 260) - 130; x.save(); x.beginPath(); x.rect(X, 0, W, H); x.clip(); escena(x, a, a.fin - 0.02); x.restore(); x.save(); x.beginPath(); x.rect(0, 0, X, H); x.clip(); escena(x, e, t); x.restore(); x.fillStyle = '#4c5566'; x.beginPath(); x.roundRect(X - 70, 300 + 480 * Math.abs(Math.sin(k * 7)), 150, 420, 26); x.fill(); x.fillStyle = '#e9d9a8'; x.fillRect(X - 70, 340 + 480 * Math.abs(Math.sin(k * 7)), 40, 340); }
    else escena(x, e, t);
    if (!op.sinTexto) { letrero(x, e, t, 'pizarron', marca); subtitulo(x, L, t, 'pizarron', marca, { y: 1470 }); }
  } };
}
