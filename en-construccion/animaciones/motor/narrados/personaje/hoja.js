// Hoja de personaje de Abrahán en papel (12-dic-2026): vistas, expresiones, poses y la foto real para comparar.
// node render.mjs --page=personaje/hoja.html --stills=0 --out=out/personaje
import { C, lienzo, conBorde } from '../escena/papel-kit.js';
import { cargarFuentes } from '../escena/papel-narrado.js';
import { textoAjustado } from '../escena/papel-objetos.js';
import { AX, APIE, recorteAbrahan } from './abrahan.js';
import FOTO from './foto.js';
const masY = (a, b) => (a[1] >= b[1] ? a : b);

await cargarFuentes();
const out = document.getElementById('out'), W = out.width, H = out.height;
window.DUR = 1; window.PROJECT = { audio: '' };

// ---------- lo que se dibuja ----------
export const VISTAS = [
  ['DE FRENTE', { vista: 'frente', cara: 'neutral', der: [80, 346], izq: [-80, 346] }],
  ['TRES CUARTOS', { vista: 'tres', cara: 'neutral', der: [62, 344], izq: [-78, 346] }],
  ['PERFIL', { vista: 'perfil', cara: 'neutral' }],
];
export const CARAS = [
  ['HABLANDO', { vista: 'frente', cara: 'habla', t: 0.05, der: [36, 228], izq: [-80, 346] }],
  ['SORPRENDIDO', { vista: 'frente', cara: 'sorpresa', der: [80, 346], izq: [-80, 346] }],
  ['CONTENTO', { vista: 'frente', cara: 'contento', der: [80, 346], izq: [-80, 346] }],
  ['PENSANDO', { vista: 'tres', cara: 'piensa', der: [62, 344], izq: [30, 176], codoIzq: masY }],
];
const banco = (x, oy) => {
  x.save(); x.lineJoin = 'round'; x.strokeStyle = C.tinta; x.lineWidth = 7;
  x.fillStyle = '#2b2b30'; for (const lx of [AX - 50, AX + 30]) { x.beginPath(); x.roundRect(lx, 392 + oy - 40, 14, APIE - 30 - 352 - oy + 2, 6); x.fill(); x.stroke(); }
  x.fillStyle = '#c4564f'; x.beginPath(); x.roundRect(AX - 70, 372 + oy - 40, 130, 22, 10); x.fill(); x.stroke(); x.restore();
};
const laptop = (x, oy) => {
  x.save(); x.lineJoin = 'round'; x.strokeStyle = C.tinta; x.lineWidth = 6;
  x.fillStyle = '#b9c2cc'; x.beginPath(); x.moveTo(AX + 100, 352 + oy - 40 + 2); x.lineTo(AX + 116, 286 + oy - 40); x.lineTo(AX + 126, 288 + oy - 40); x.lineTo(AX + 110, 354 + oy - 40 + 2); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#cfd6dd'; x.beginPath(); x.roundRect(AX + 18, 346 + oy - 40, 96, 11, 4); x.fill(); x.stroke(); x.restore();
};
export const POSES = [
  ['CAMINANDO', { vista: 'perfil', cara: 'habla', t: 0.05, pies: [[AX + 44, APIE - 48], [AX - 38, APIE - 60]], manos: [[AX - 36, 318], [AX + 40, 316]] }],
  ['SEÑALANDO', { vista: 'tres', cara: 'habla', t: 0.11, mira: 4, der: [196, 196], manoDer: 'apunta', izq: [-64, 268] }],
  ['SENTADO CON LAPTOP', { vista: 'perfil', cara: 'neutral', oy: 40, caraExtra: { mira: [3, 4] }, antes: banco, extra: laptop, pies: [[AX + 86, APIE - 48], [AX + 76, APIE - 52]], manos: [[AX + 70, 344 + 40 - 40], [AX + 62, 340]] }],
  ['CELEBRANDO', { vista: 'frente', cara: 'contento', rebote: -10, der: [100, 46], izq: [-100, 46], manoDer: 'puno', manoIzq: 'puno', pies: [[AX - 32, APIE - 44], [AX + 46, 428]] }],
];

// ---------- hoja ----------
function papel(x) {
  x.fillStyle = C.hueso; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { const a = Math.random(); x.fillStyle = `rgba(80,60,40,${0.02 + a * 0.04})`; x.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
}
function etiqueta(x, txt, cx, cy) { textoAjustado(x, txt, cx, cy, 460, 40, 900, C.tinta); }
function figura(x, o, cx, top, alto, recorte = null) {
  const r = recorteAbrahan(o);
  if (o.antes) { /* el banco ya va dentro del recorte */ }
  const k = alto / r.height;
  if (recorte) { const [sx, sy, sw, sh] = recorte, kk = alto / sh; x.drawImage(r, sx, sy, sw, sh, cx - sw * kk / 2, top, sw * kk, sh * kk); }
  else x.drawImage(r, cx - r.width * k / 2, top, r.width * k, r.height * k);
  return k;
}
async function dibujaHoja() {
  const x = out.getContext('2d'); papel(x);
  textoAjustado(x, 'ABRAHÁN EN PAPEL', W / 2, 110, W - 200, 104, 900, C.tinta);
  textoAjustado(x, 'PROPUESTA 2 · PELO Y OJOS NUEVOS', W / 2, 192, W - 200, 38, 800, C.rojo);
  // foto real
  const img = new Image(); img.src = FOTO; await img.decode();
  const fw = 440, fh = Math.round(img.height * fw / img.width), fx = 70, fy = 330;
  x.save(); x.translate(fx + fw / 2, fy + fh / 2); x.rotate(-0.025);
  x.fillStyle = '#fbf8f0'; x.fillRect(-fw / 2 - 16, -fh / 2 - 16, fw + 32, fh + 80); x.strokeStyle = 'rgba(27,23,20,0.25)'; x.lineWidth = 2; x.strokeRect(-fw / 2 - 16, -fh / 2 - 16, fw + 32, fh + 80);
  x.drawImage(img, -fw / 2, -fh / 2, fw, fh);
  textoAjustado(x, 'FOTO REAL', 0, fh / 2 + 34, fw, 34, 900, C.rojo); x.restore();
  // vistas
  VISTAS.forEach(([txt, o], i) => { const cx = 820 + i * 520; figura(x, o, cx, 250, 880); etiqueta(x, txt, cx, 1150); });
  // expresiones (de la cabeza a los hombros)
  // las caras van dentro de una tarjeta para que el corte a la altura del pecho se vea intencional
  CARAS.forEach(([txt, o], i) => {
    const cx = 290 + i * 527, cw = 450, ch = 470, ct = 1230;
    x.save(); x.beginPath(); x.roundRect(cx - cw / 2, ct, cw, ch, 26); x.fillStyle = '#e8e1d2'; x.fill(); x.clip();
    figura(x, o, cx, ct + 14, 500, [238, 20, 520, 640]); x.restore();
    x.lineWidth = 6; x.strokeStyle = C.tinta; x.beginPath(); x.roundRect(cx - cw / 2, ct, cw, ch, 26); x.stroke();
    etiqueta(x, txt, cx, 1760);
  });
  // poses
  POSES.forEach(([txt, o], i) => { const cx = [250, 800, 1380, 1900][i]; figura(x, o, cx, 1830, 700); etiqueta(x, txt, cx, 2560); });
  // lo que señala: una tarjeta con una gráfica que sube
  const tarjeta = conBorde(lienzo(220, 180, (c, w, h) => { c.lineJoin = 'round'; c.fillStyle = '#fff'; c.strokeStyle = C.tinta; c.lineWidth = 8; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 16); c.fill(); c.stroke(); c.fillStyle = '#d9d4ca'; for (let i = 0; i < 3; i++) c.fillRect(40 + i * 50, h - 40 - (i + 1) * 30, 34, (i + 1) * 30); c.strokeStyle = C.rojo; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(40, h - 60); c.lineTo(100, h - 90); c.lineTo(180, h - 140); c.stroke(); }), 12);
  x.drawImage(tarjeta, 1080, 1950, 150, 150 * tarjeta.height / tarjeta.width);
  textoAjustado(x, 'Sacado de sus fotos reales · papel 2D recortado con borde blanco · playera negra · 12-dic', W / 2, H - 50, W - 200, 30, 600, '#6d6a64');
}
await dibujaHoja();
window.renderAt = async (t, type = 'image/png', q = 0.92) => out.toDataURL(type, q);
window.renderSheet = async () => ({ url: out.toDataURL('image/jpeg', 0.9), ms: 0 });
window.gpuInfo = () => 'canvas 2d'; window.ready = true;
