// Clip de prueba (4.5 s): Abrahán en papel camina de perfil hablando, gira y habla de frente con un gesto.
// node render.mjs --clip --range=0:4.5 --page=personaje/clip.html --out=out/personaje/clip.mp4
import { C, lerp, tramo, suave } from '../escena/papel-kit.js';
import { AX, APIE, BAJA, recorteAbrahan } from './abrahan.js';

const out = document.getElementById('out'), W = out.width, H = out.height, x = out.getContext('2d');
window.DUR = 4.5; window.PROJECT = { audio: '' };
const PISO = 1600, ALTO = 1480, SUELO = APIE - BAJA - 16;

const grano = (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 14000; i++) { g.fillStyle = `rgba(80,60,40,${0.02 + rnd() * 0.04})`; g.fillRect(rnd() * W, rnd() * H, 2, 2); } return c; })();

function fondo() {
  x.fillStyle = C.hueso; x.fillRect(0, 0, W, H);
  x.fillStyle = '#e3dccd'; x.fillRect(0, PISO - 20, W, H - PISO + 20);
  x.strokeStyle = C.tinta; x.lineWidth = 6; x.beginPath(); x.moveTo(0, PISO - 20); x.lineTo(W, PISO - 20); x.stroke();
  x.drawImage(grano, 0, 0);
}
// ciclo de caminata de perfil: pies y manos en contrafase, el pie que avanza se levanta
function caminata(t) {
  const p = t * Math.PI * 2 * 1.5, s = Math.sin(p), c = Math.cos(p);
  const pie = (k) => [AX + 6 + 40 * k * s, SUELO - Math.max(0, k * c) * 20];
  return {
    vista: 'perfil', cara: 'habla', t, rebote: -Math.abs(s) * 6,
    pies: [pie(1), pie(-1)],
    manos: [[AX + 4 - 38 * s, 326 + Math.abs(s) * -6], [AX + 4 + 38 * s, 326 + Math.abs(s) * -6]],
  };
}
function pose(t) {
  if (t < 2.6) return caminata(t);
  if (t < 2.8) return { vista: 'tres', cara: 'habla', t, der: [62, 344], izq: [-78, 346] };
  const g = t - 2.8, gesto = suave(tramo(t, 2.8, 3.2));
  const cara = t > 3.9 ? 'contento' : 'habla';
  return { vista: 'frente', cara, t, der: [lerp(80, 44 + Math.sin(g * 6) * 12, gesto), lerp(346, 254 + Math.cos(g * 6) * 14, gesto)], izq: [-80, 346], rebote: Math.sin(g * 6) * 2 };
}
function cuadro(t) {
  fondo();
  const cx = t < 2.6 ? lerp(300, 560, t / 2.6) : 560;
  const r = recorteAbrahan(pose(t)), k = ALTO / r.height, w = r.width * k;
  const pieY = (APIE + 2) * 2 * k;   // fondo del dibujo en el recorte (escala 2) más el margen del borde
  x.fillStyle = 'rgba(27,23,20,0.16)'; x.beginPath(); x.ellipse(cx, PISO - 10, 210, 26, 0, 0, Math.PI * 2); x.fill();
  x.drawImage(r, cx - w / 2, PISO - 14 - pieY, w, r.height * k);
}
window.renderAt = async (t, type = 'image/png', q = 0.92) => { cuadro(t); return out.toDataURL(type, q); };
window.renderSheet = async (ts, cols, w) => {
  const rows = Math.ceil(ts.length / cols), h = Math.round(w * H / W), sh = document.createElement('canvas');
  sh.width = cols * w; sh.height = rows * h; const g = sh.getContext('2d'), ms = [];
  ts.forEach((t, i) => { const a = performance.now(); cuadro(t); ms.push(Math.round(performance.now() - a)); g.drawImage(out, (i % cols) * w, Math.floor(i / cols) * h, w, h); });
  return { url: sh.toDataURL('image/jpeg', 0.88), ms };
};
window.gpuInfo = () => 'canvas 2d';
cuadro(0);
window.ready = true;
