// Prueba (6 s): Abrahán de papel dentro de un set 3D del estilo aprobado. No es un video de la semana.
// Entra caminando, habla de frente, se sienta en un banco con la laptop (asiento 0.5) y señala un cuadro de la pared.
import { C, lerp, tramo, suave, lienzo } from '../escena/papel-kit.js';
import { cargarFuentes, fotografo } from '../escena/papel-narrado.js';
import { THREE, out, gl, renderer, scene, cam, sol, hemi, recorte, tinta, rr, cuarto, ventanaViva, maceta, montarTomas } from '../escena/papel-mundo.js';
import { AX } from './abrahan.js';
import { crearAbrahan, travesanoAbrahan } from './abrahan-3d.js';

await cargarFuentes();
const DUR = 6; window.DUR = DUR; window.PROJECT = { audio: '' };
const g = new THREE.Group(); scene.add(g);
cuarto(g, { pared: '#e3e8e0', raya: '#d8dfd4' });
const ventana = ventanaViva(g, [-1.3, 1.55, -1.38]);
recorte(g, maceta('#4f9a5c', 380), 0.6, [-2.3, 0, -1.1]);
// banco rojo (asiento a 0.5) y un cuadro con una gráfica que sube
const ASIENTO = 0.5, RUNG = travesanoAbrahan(ASIENTO);
recorte(g, lienzo(260, 420, (x, w, h) => {
  tinta(x, 8); const yr = h - 12 - (h - 60) * RUNG / ASIENTO;
  x.strokeStyle = '#2b2b30'; x.lineWidth = 14; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 60, 60); x.lineTo(w / 2 + s * 90, h - 12); x.stroke(); }
  x.lineWidth = 10; x.beginPath(); x.moveTo(w / 2 - 82, yr); x.lineTo(w / 2 + 82, yr); x.stroke();
  tinta(x, 8); x.fillStyle = '#c4564f'; rr(x, 24, 26, w - 48, 44, 18); x.fill(); x.stroke();
}), ASIENTO + 0.02, [0.95, 0, -0.62]);
recorte(g, lienzo(420, 340, (x, w, h) => { tinta(x, 10); x.fillStyle = '#fff'; rr(x, 12, 12, w - 24, h - 24, 18); x.fill(); x.stroke(); x.fillStyle = '#d9d4ca'; for (let i = 0; i < 4; i++) x.fillRect(70 + i * 76, h - 60 - (i + 1) * 50, 52, (i + 1) * 50); x.strokeStyle = C.rojo; x.lineWidth = 14; x.beginPath(); x.moveTo(70, h - 110); x.lineTo(190, h - 170); x.lineTo(330, h - 270); x.stroke(); }), 0.5, [0.55, 1.15, -1.38]);
const yo = crearAbrahan(g);
const laptop = (x, oy) => { x.save(); x.lineJoin = 'round'; x.strokeStyle = C.tinta; x.lineWidth = 6; x.fillStyle = '#b9c2cc'; x.beginPath(); x.moveTo(AX + 100, 314 + oy); x.lineTo(AX + 116, 246 + oy); x.lineTo(AX + 126, 248 + oy); x.lineTo(AX + 110, 316 + oy); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#cfd6dd'; x.beginPath(); x.roundRect(AX + 18, 306 + oy, 96, 11, 4); x.fill(); x.stroke(); x.restore(); };

function pose(t) {
  if (t < 2.2) { const p = t * Math.PI * 3, s = Math.sin(p), c = Math.cos(p);
    return [lerp(-1.4, -0.35, t / 2.2), 0, { vista: 'perfil', cara: 'habla', t, rebote: -Math.abs(s) * 6, pies: [[AX + 6 + 40 * s, 510 - Math.max(0, c) * 20], [AX + 6 - 40 * s, 510 - Math.max(0, -c) * 20]], manos: [[AX + 4 - 38 * s, 326], [AX + 4 + 38 * s, 326]] }]; }
  if (t < 2.4) return [-0.35, 0, { vista: 'tres', cara: 'habla', t, der: [62, 344], izq: [-78, 346] }];
  if (t < 3.6) { const k = suave(tramo(t, 2.4, 2.8)), g6 = (t - 2.4) * 6; return [-0.35, 0, { vista: 'frente', cara: t > 3.2 ? 'contento' : 'habla', t, der: [lerp(80, 44 + Math.sin(g6) * 12, k), lerp(346, 254 + Math.cos(g6) * 14, k)], izq: [-80, 346] }]; }
  if (t < 4.9) { const tec = Math.floor(t * 10) % 2 * 5; return [0.95 - 0.06, ASIENTO, { sentado: true, cara: 'neutral', caraExtra: { mira: [3, 4] }, extra: laptop, manos: [[AX + 70, 344 - tec], [AX + 62, 340 - 5 + tec]] }]; }
  return [0.0, 0, { vista: 'tres', cara: 'habla', t, mira: 4, der: [190, 150], manoDer: 'apunta', izq: [-64, 268] }];
}
const SET = { sala: { g, luz: { sol: '#fff0d8', fuerza: 2.2, cielo: 0.9, fondo: '#e3e8e0' }, cuadro(t) {
  ventana.pinta(t, true);
  const [x, y, o] = pose(t); yo.pon(x, y, -0.6, o);
} } };
const TOMAS = [
  [0, 'sala', [[-0.8, 1.0, 4.4], [-0.8, 0.6, -0.6], 40], [[-0.5, 1.0, 4.2], [-0.5, 0.6, -0.6], 40]],
  [3.6, 'sala', [[0.85, 0.95, 3.7], [0.85, 0.6, -0.7], 40], [[0.85, 0.95, 3.5], [0.85, 0.62, -0.7], 40]],
  [4.9, 'sala', [[0.3, 1.0, 4.2], [0.3, 0.75, -0.7], 40], [[0.3, 1.0, 4.0], [0.3, 0.76, -0.7], 40]],
];
const { cuadro3D } = montarTomas({ SET, CX: { sala: 0 }, TOMAS, DUR });
fotografo({ out, gl, renderer, scene, cam }, cuadro3D, () => {});
