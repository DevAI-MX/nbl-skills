// Zoom de hombros (12-dic): la manga tiene que tapar el arranque del brazo en todas las poses.
// Fila 1-3: las poses que usan los videos (vía el adaptador). Fila 4: poses de la hoja.
import { C } from '../escena/papel-kit.js';
import { cargarFuentes } from '../escena/papel-narrado.js';
import { textoAjustado } from '../escena/papel-objetos.js';
import { recorteAbrahan, AX, APIE } from './abrahan.js';
import { dibujaProtagonista } from '../escena/abrahan-persona.js';

await cargarFuentes();
const out = document.getElementById('out'), W = out.width, H = out.height, x = out.getContext('2d');
window.DUR = 1; window.PROJECT = { audio: '' };
x.fillStyle = C.hueso; x.fillRect(0, 0, W, H);
textoAjustado(x, window.TITULO || 'HOMBROS DE CERCA', W / 2, 70, W - 160, 60, 900, C.tinta);
const VIDEO = [
  ['BRAZOS ABAJO', {}], ['MANOS EN LA CADERA', { der: 'cadera', izq: 'cadera' }], ['CAMINA', { der: 'frente', izq: 'abajo' }],
  ['OFRECE', { der: 'ofrece', izq: 'cadera' }], ['BRAZOS ARRIBA', { der: 'arriba', izq: 'arriba' }], ['SALUDA', { der: 'saluda', izq: 'abajo' }],
  ['MANO EN LA CABEZA', { der: [30, 60], izq: 'cadera' }], ['PIENSA', { der: [30, 140], izq: 'pecho' }], ['CELULAR', { der: 'celular', izq: 'pecho', objDer: 'celular' }],
  ['SENTADO TECLEA', { sentado: true, der: [48, 214], izq: [54, 214] }], ['SENTADO BOSTEZA', { sentado: true, der: 'arriba', izq: [48, 220] }], ['SEÑALA ARRIBA', { der: [100, 150], izq: 'cadera' }],
];
const HOJA = [
  ['HOJA: CAMINANDO', { vista: 'perfil', cara: 'habla', pies: [[AX + 44, APIE - 48], [AX - 38, APIE - 60]], manos: [[AX - 36, 318], [AX + 40, 316]] }],
  ['HOJA: SEÑALANDO', { vista: 'tres', cara: 'habla', mira: 4, der: [196, 196], manoDer: 'apunta', izq: [-64, 268] }],
  ['HOJA: TRES CUARTOS', { vista: 'tres', cara: 'neutral', der: [62, 344], izq: [-78, 346] }],
  ['HOJA: CELEBRANDO', { vista: 'frente', cara: 'contento', rebote: -10, der: [100, 46], izq: [-100, 46], manoDer: 'puno', manoIzq: 'puno' }],
];
const cw = 440, ch = 440, xs = [40, 510, 980, 1450], y0 = 130, paso = 500;
function celda(i, txt, f) {
  const cx = xs[i % 4], cy = y0 + Math.floor(i / 4) * paso;
  x.save(); x.beginPath(); x.roundRect(cx, cy, cw, ch, 20); x.fillStyle = '#e8e1d2'; x.fill(); x.clip(); f(cx, cy); x.restore();
  x.lineWidth = 5; x.strokeStyle = C.tinta; x.beginPath(); x.roundRect(cx, cy, cw, ch, 20); x.stroke();
  textoAjustado(x, txt, cx + cw / 2, cy + ch + 28, cw, 28, 900, C.tinta);
}
VIDEO.forEach(([txt, o], i) => celda(i, txt, (cx, cy) => {
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 1420; const c = cv.getContext('2d');
  c.scale(2, 2); c.translate(0, 40); dibujaProtagonista(c, { vista: 'frente', ...o }, 220);
  const sy = (o.sentado ? 40 : 80) * 2, k = ch / 640; x.drawImage(cv, 0, sy, 640, 640, cx, cy, cw, cw * 1);
}));
HOJA.forEach(([txt, o], i) => celda(12 + i, txt, (cx, cy) => {
  const r = recorteAbrahan(o, 2); x.drawImage(r, 28 + 40 * 2, 28 + 70 * 2, 780, 780, cx, cy, cw, ch);
}));
window.renderAt = async (t, type = 'image/png', q = 0.92) => out.toDataURL(type, q);
window.renderSheet = async () => ({ url: out.toDataURL('image/jpeg', 0.9), ms: [0] });
window.gpuInfo = () => 'canvas 2d'; window.ready = true;
