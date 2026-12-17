// Muestra «4 estilos» (11-dic-2026): 2D detallado. La misma historia que papel, pixel y 3D (comun/linea.js).
// Ilustración vectorial dibujada con código: volumen por degradados, luz de borde, sombras de contacto, SIN contorno negro.
// La luz cuenta la historia: cuarto azul de luna; al prender el aro, una alberca de luz cálida y borde cálido en Abrahán.
import { DUR, REAL, textoEn } from '../comun/linea.js';

const W = 1080, H = 1920;
window.DUR = DUR;
const out = document.getElementById('out'), x = out.getContext('2d');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const tramo = (t, a, b) => clamp((t - a) / (b - a));
const suave = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const resorte = (t, w = 12, z = 0.5) => t <= 0 ? 0 : 1 - Math.exp(-z * w * t) * Math.cos(w * Math.sqrt(1 - z * z) * t);
const azar = i => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
const C = { rojo: '#e8333a', rojoOsc: '#9e1c22', rojoLuz: '#ff6b62', blanco: '#f4f4f6', tinta: '#09090b' };

function lineal(x0, y0, x1, y1, paradas) { const g = x.createLinearGradient(x0, y0, x1, y1); paradas.forEach(([k, c]) => g.addColorStop(k, c)); return g; }
function radial(cx, cy, r0, r1, paradas, fx = cx, fy = cy) { const g = x.createRadialGradient(fx, fy, r0, cx, cy, r1); paradas.forEach(([k, c]) => g.addColorStop(k, c)); return g; }
function rr(a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }
function sombraContacto(cx, cy, rx, ry, a = 0.55) {
  x.save(); x.translate(cx, cy); x.scale(1, ry / rx);
  x.fillStyle = radial(0, 0, 0, rx, [[0, `rgba(0,0,0,${a})`], [0.6, `rgba(0,0,0,${a * 0.45})`], [1, 'rgba(0,0,0,0)']]);
  x.beginPath(); x.arc(0, 0, rx, 0, Math.PI * 2); x.fill(); x.restore();
}

// ---------- estado de la luz ----------
const nivelAro = t => {
  if (t < REAL.prende) return 0;
  const k = t - REAL.prende, parpadea = k < 0.16 ? (k < 0.05 ? 1 : k < 0.09 ? 0.2 : 1) : 1;
  return clamp(k / 0.05) * parpadea * (0.97 + 0.03 * Math.sin(t * 9));
};
const ARO = { x: 812, y: 930, R: 108 };
const PISO = 1330;

// ---------- cuarto ----------
const EDIF = Array.from({ length: 11 }, (_, i) => ({ x: 560 + i * 42 - 10, w: 34 + azar(i) * 26, h: 120 + azar(i + 9) * 230 }));
function cuarto(t, aro) {
  // pared grafito con tapiz tenue
  x.fillStyle = lineal(0, 0, 0, PISO, [[0, '#17181f'], [0.6, '#1f2029'], [1, '#262630']]); x.fillRect(0, 0, W, PISO);
  x.globalAlpha = 0.035; x.fillStyle = '#ffffff';
  for (let i = 0; i < 30; i++) x.fillRect(i * 38, 0, 2, PISO);
  x.globalAlpha = 1;
  // ventana con noche, ciudad y luna
  const vx = 548, vy = 330, vw = 470, vh = 560;
  x.fillStyle = lineal(0, vy, 0, vy + vh, [[0, '#0b1030'], [0.7, '#1a2350'], [1, '#2c2f5e']]); x.fillRect(vx, vy, vw, vh);
  for (let i = 0; i < 40; i++) { const sx = vx + azar(i * 3) * vw, sy = vy + azar(i * 7) * vh * 0.5, tw = 0.5 + 0.5 * Math.sin(t * (2 + azar(i) * 3) + i); x.fillStyle = `rgba(255,255,255,${0.3 + 0.6 * tw})`; x.fillRect(sx, sy, 3, 3); }
  const lx = vx + 340, ly = vy + 120;
  x.fillStyle = radial(lx, ly, 30, 170, [[0, 'rgba(220,230,255,0.35)'], [1, 'rgba(220,230,255,0)']]); x.fillRect(vx, vy, vw, vh);
  x.fillStyle = radial(lx - 14, ly - 14, 6, 52, [[0, '#ffffff'], [1, '#d8dcf0']]); x.beginPath(); x.arc(lx, ly, 50, 0, Math.PI * 2); x.fill();
  x.fillStyle = 'rgba(160,170,210,0.35)'; for (const [a, b2, r] of [[-14, 8, 10], [12, -12, 7], [16, 18, 6]]) { x.beginPath(); x.arc(lx + a, ly + b2, r, 0, Math.PI * 2); x.fill(); }
  x.save(); x.beginPath(); x.rect(vx, vy, vw, vh); x.clip();
  EDIF.forEach((e, i) => {
    const top = vy + vh - e.h;
    x.fillStyle = lineal(0, top, 0, vy + vh, [[0, i % 2 ? '#0d1124' : '#121730'], [1, '#080a18']]); x.fillRect(e.x, top, e.w, e.h);
    for (let r = 0; r < e.h / 18; r++) for (let c = 0; c < 3; c++) {
      if (azar(i * 97 + r * 13 + c + Math.floor(t * 0.8 + i) * 7) < 0.55) continue;
      x.fillStyle = azar(i + r + c * 3) < 0.1 ? C.rojo : '#ffd98a'; x.fillRect(e.x + 6 + c * (e.w - 12) / 3, top + 10 + r * 18, 6, 8);
    }
  });
  x.restore();
  // marco blanco con bisel
  x.fillStyle = lineal(vx, 0, vx + vw, 0, [[0, '#d9d9df'], [1, '#a9a9b3']]);
  for (const [a, b2, w, h] of [[vx - 18, vy - 18, vw + 36, 18], [vx - 18, vy + vh, vw + 36, 24], [vx - 18, vy, 18, vh], [vx + vw, vy, 18, vh], [vx + vw / 2 - 7, vy, 14, vh], [vx, vy + vh / 2 - 7, vw, 14]]) x.fillRect(a, b2, w, h);
  // cortinas rojas con pliegues
  for (const [cx0, dir] of [[vx - 70, 1], [vx + vw + 20, -1]]) {
    const mece = Math.sin(t * 1.3 + dir) * 6;
    for (let i = 0; i < 4; i++) {
      const px = cx0 + i * 18 * dir;
      x.fillStyle = lineal(px, 0, px + 30, 0, [[0, C.rojoOsc], [0.5, i % 2 ? C.rojo : '#c9262e'], [1, C.rojoOsc]]);
      x.beginPath(); x.moveTo(px, vy - 40); x.lineTo(px + 34, vy - 40); x.quadraticCurveTo(px + 34 + mece, vy + vh / 2, px + 38 + mece * 1.6, PISO - 140); x.lineTo(px + 2 + mece * 1.6, PISO - 140); x.quadraticCurveTo(px + mece, vy + vh / 2, px, vy - 40); x.fill();
    }
  }
  x.fillStyle = lineal(0, vy - 52, 0, vy - 36, [[0, '#4a4a52'], [1, '#1c1c22']]); x.fillRect(vx - 90, vy - 52, vw + 180, 14);
  // repisa con libros y cuadro
  x.fillStyle = lineal(0, 780, 0, 800, [[0, '#8a6244'], [1, '#4a3222']]); x.fillRect(70, 780, 330, 20);
  sombraContacto(235, 806, 170, 10, 0.5);
  [[C.rojo, 40, 120], ['#e9e6dc', 32, 100], ['#2c2c34', 44, 130], [C.rojo, 28, 92], ['#e9e6dc', 36, 112]].reduce((bx, [c, w, h]) => {
    x.fillStyle = lineal(bx, 0, bx + w, 0, [[0, c], [0.15, '#ffffff22'], [0.2, c], [1, '#00000066']]); rr(bx, 780 - h, w, h, 4); x.fill();
    x.fillStyle = c; rr(bx + 1, 780 - h, w - 6, h, 4); x.fill();
    return bx + w + 6;
  }, 100);
  x.fillStyle = '#0f0f13'; rr(110, 470, 210, 250, 10); x.fill();
  x.fillStyle = lineal(0, 486, 0, 704, [[0, '#ecebe6'], [1, '#c9c7c0']]); rr(126, 486, 178, 218, 4); x.fill();
  x.fillStyle = radial(206, 586, 10, 64, [[0, C.rojoLuz], [0.6, C.rojo], [1, C.rojoOsc]], 190, 570); x.beginPath(); x.arc(215, 595, 62, 0, Math.PI * 2); x.fill();
  // zoclo y piso de madera oscura con vetas y reflejo
  x.fillStyle = '#121217'; x.fillRect(0, PISO - 22, W, 22);
  x.fillStyle = lineal(0, PISO, 0, H, [[0, '#4b3426'], [0.4, '#3a281d'], [1, '#1d140e']]); x.fillRect(0, PISO, W, H - PISO);
  x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 3;
  for (let i = 0; i < 9; i++) { const y = PISO + 26 + i * i * 9 + i * 20; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
  x.strokeStyle = 'rgba(255,220,180,0.05)'; x.lineWidth = 2;
  for (let i = 0; i < 16; i++) { const y = PISO + 40 + azar(i) * 560; x.beginPath(); x.moveTo(azar(i + 3) * W, y); x.lineTo(azar(i + 3) * W + 200, y + 4); x.stroke(); }
  // haz de luna sobre el piso
  x.save(); x.globalCompositeOperation = 'screen';
  x.fillStyle = lineal(vx, vy, 300, 1700, [[0, 'rgba(150,170,255,0.16)'], [1, 'rgba(150,170,255,0)']]);
  x.beginPath(); x.moveTo(vx, vy + vh); x.lineTo(vx + vw, vy + vh); x.lineTo(560, 1780); x.lineTo(80, 1700); x.fill(); x.restore();
  // tapete rojo
  x.save(); x.translate(430, 1520); x.scale(1, 0.24);
  x.fillStyle = radial(0, -40, 40, 330, [[0, '#ff5a55'], [0.7, C.rojo], [1, C.rojoOsc]]); x.beginPath(); x.arc(0, 0, 330, 0, Math.PI * 2); x.fill();
  x.strokeStyle = 'rgba(255,255,255,0.25)'; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, 270, 0, Math.PI * 2); x.stroke(); x.restore();
  // planta en maceta roja
  sombraContacto(150, 1478, 100, 16, 0.6);
  x.fillStyle = lineal(80, 0, 220, 0, [[0, C.rojoLuz], [0.4, C.rojo], [1, C.rojoOsc]]);
  x.beginPath(); x.moveTo(78, 1330); x.lineTo(222, 1330); x.lineTo(206, 1476); x.lineTo(94, 1476); x.fill();
  for (let i = 0; i < 7; i++) {
    const ang = -Math.PI / 2 + (i - 3) * 0.36 + Math.sin(t * 1.4 + i) * 0.03, L = 190 + azar(i) * 80, bx = 150, by = 1330;
    x.save(); x.translate(bx, by); x.rotate(ang + Math.PI / 2);
    x.fillStyle = lineal(-30, 0, 30, 0, [[0, '#6fc27a'], [0.5, '#3e8f55'], [1, '#1e5233']]);
    x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(46, -L * 0.5, 0, -L); x.quadraticCurveTo(-46, -L * 0.5, 0, 0); x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.18)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -6); x.lineTo(0, -L + 12); x.stroke();
    x.restore();
  }
}

// ---------- aro de luz (objeto héroe) ----------
function tripie(t, aro, rec) {
  const { x: ax, y: ay, R } = ARO;
  sombraContacto(ax, 1530, 150, 18, 0.55);
  x.strokeStyle = lineal(ax - 120, 0, ax + 120, 0, [[0, '#5a5a64'], [0.5, '#25252c'], [1, '#0e0e12']]); x.lineCap = 'round';
  for (const [dx, w] of [[-130, 14], [0, 16], [130, 14]]) { x.lineWidth = w; x.beginPath(); x.moveTo(ax, ay + R + 90); x.lineTo(ax + dx, 1530); x.stroke(); }
  x.lineWidth = 18; x.beginPath(); x.moveTo(ax, ay + R); x.lineTo(ax, ay + R + 100); x.stroke();
  // aro: tubo con degradado; encendido = emisivo con halo
  if (aro > 0) {
    x.save(); x.globalCompositeOperation = 'screen';
    x.fillStyle = radial(ax, ay, R * 0.6, R * 3.4, [[0, `rgba(255,240,210,${0.55 * aro})`], [0.35, `rgba(255,226,180,${0.22 * aro})`], [1, 'rgba(255,220,170,0)']]);
    x.fillRect(ax - R * 3.4, ay - R * 3.4, R * 6.8, R * 6.8); x.restore();
  }
  x.lineWidth = 34; x.strokeStyle = aro > 0.5 ? '#fff6e6' : lineal(ax - R, ay - R, ax + R, ay + R, [[0, '#d6d6dc'], [1, '#7d7d86']]);
  x.beginPath(); x.arc(ax, ay, R, 0, Math.PI * 2); x.stroke();
  x.lineWidth = 6; x.strokeStyle = aro > 0.5 ? '#ffffff' : 'rgba(255,255,255,0.45)'; x.beginPath(); x.arc(ax, ay, R - 10, Math.PI * 1.1, Math.PI * 1.6); x.stroke();
  // celular al centro
  x.fillStyle = lineal(ax - 40, ay - 78, ax + 40, ay + 78, [[0, '#3a3a44'], [1, '#0c0c10']]); rr(ax - 42, ay - 80, 84, 160, 16); x.fill();
  x.fillStyle = aro > 0.5 ? lineal(0, ay - 70, 0, ay + 70, [[0, '#2a2f3d'], [1, '#141821']]) : '#0a0a0d'; rr(ax - 34, ay - 70, 68, 140, 10); x.fill();
  if (rec) { x.fillStyle = C.rojo; x.beginPath(); x.arc(ax, ay - 48, 9, 0, Math.PI * 2); x.fill(); x.fillStyle = radial(ax, ay - 48, 2, 26, [[0, 'rgba(232,51,58,0.6)'], [1, 'rgba(232,51,58,0)']]); x.fillRect(ax - 26, ay - 74, 52, 52); }
  x.fillStyle = 'rgba(255,255,255,0.12)'; x.beginPath(); x.moveTo(ax - 34, ay - 70); x.lineTo(ax + 6, ay - 70); x.lineTo(ax - 34, ay + 10); x.fill();
}

// ---------- Abrahán 2D detallado ----------
const CX = 430, PIES = 1500, HOMBRO_Y = 1000, CABEZA_Y = 862;
const L1 = 150, L2 = 142;
const PIEL = ['#f3c7a2', '#e2a77f', '#b97a55'], CAMISETA = ['#34343c', '#1c1c22', '#0d0d10'], JEAN = ['#3b4458', '#283044', '#171c2a'];
const MANOS = {
  abajo: [180, 1300], nuca: [70, 790], panza: [-30, 1150], boton: [340, 960], gesto: [250, 1090], gesto2: [210, 1170], arriba: [190, 660],
};
const GUION = [
  [0.0, { der: 'nuca', izq: 'panza', cara: 'nerv' }],
  [1.6, { der: 'abajo', izq: 'abajo', cara: 'nerv' }],
  [1.95, { der: 'boton', izq: 'abajo', cara: 'neutra' }],
  [2.55, { der: 'abajo', izq: 'gesto', cara: 'habla' }],
  [3.15, { der: 'gesto2', izq: 'gesto2', cara: 'habla' }],
  [3.75, { der: 'abajo', izq: 'gesto', cara: 'feliz' }],
  [4.95, { der: 'arriba', izq: 'arriba', cara: 'grita' }],
];
function poseEn(t) {
  let i = 0; while (i < GUION.length - 1 && t >= GUION[i + 1][0]) i++;
  const [t1, b] = GUION[i], a = i ? GUION[i - 1][1] : b, k = suave((t - t1) / 0.26);
  const mano = lado => { const A = MANOS[a[lado]], B = MANOS[b[lado]]; return [lerp(A[0], B[0], k), lerp(A[1], B[1], k)]; };
  return { der: mano('der'), izq: mano('izq'), detrasDer: (k < 0.5 ? a : b).der === 'nuca', cara: b.cara };
}
function ik(S, T, s) {
  const dx = T[0] - S[0], dy = T[1] - S[1], d = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 2, L1 + L2 - 1), base = Math.atan2(dy, dx);
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const codos = [base + a, base - a].map(g => [S[0] + Math.cos(g) * L1, S[1] + Math.sin(g) * L1]);
  const E = s * codos[0][0] >= s * codos[1][0] ? codos[0] : codos[1];
  return { E, H: [S[0] + Math.cos(base) * d, S[1] + Math.sin(base) * d] };
}
function capsula(A, B, w, paradas) {
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]), nx = -Math.sin(ang), ny = Math.cos(ang);
  x.strokeStyle = lineal(A[0] - nx * w / 2, A[1] - ny * w / 2, A[0] + nx * w / 2, A[1] + ny * w / 2, paradas);
  x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(...A); x.lineTo(...B); x.stroke();
}
function brazo(s, mano, oy, calido) {
  const S = [CX + s * 128, HOMBRO_Y + 22 + oy], T = [CX + s * mano[0], mano[1] + oy], { E, H: M } = ik(S, T, s);
  const piel = [[0, PIEL[0]], [0.55, PIEL[1]], [1, PIEL[2]]];
  capsula(E, M, 64, piel); capsula(S, E, 72, piel);
  // manga corta
  const v = [E[0] - S[0], E[1] - S[1]], m = [S[0] + v[0] * 0.5, S[1] + v[1] * 0.5];
  capsula(S, m, 92, [[0, CAMISETA[0]], [0.5, CAMISETA[1]], [1, CAMISETA[2]]]);
  // mano
  x.fillStyle = radial(M[0] - 8, M[1] - 10, 4, 44, [[0, PIEL[0]], [0.7, PIEL[1]], [1, PIEL[2]]]); x.beginPath(); x.arc(M[0], M[1], 40, 0, Math.PI * 2); x.fill();
  if (calido > 0 && s > 0) { x.strokeStyle = `rgba(255,214,160,${0.7 * calido})`; x.lineWidth = 5; x.beginPath(); x.arc(M[0], M[1], 37, -1.2, 0.6); x.stroke(); }
}
function persona(t, aro) {
  const pose = poseEn(t);
  const entra = (1 - clamp(resorte(t - REAL.persona, 11, 0.55), 0, 1.12)) * -900;
  const nerv = t > REAL.persona + 0.3 && t < REAL.aprieta ? Math.sin(t * 70) * 2.5 : 0;
  const respira = Math.sin(t * 2.4) * 5;
  const kj = t - REAL.salto, aire = kj > 0 ? Math.max(0, Math.sin(clamp(kj / 0.44) * Math.PI)) : 0;
  const agacha = t < REAL.salto ? Math.sin(tramo(t, REAL.salto - 0.16, REAL.salto) * Math.PI) : 0;
  const oy = entra - aire * 120 + agacha * 26;
  x.save(); x.translate(nerv, 0);
  sombraContacto(CX, PIES + 10, 190 * (1 - aire * 0.3), 26, 0.7 * (1 - aire * 0.5) * clamp(1 + entra / 600));
  if (pose.detrasDer) brazo(1, pose.der, oy, aro);
  // piernas y tenis
  for (const s of [-1, 1]) {
    const px = CX + s * 58;
    x.fillStyle = lineal(px - 52, 0, px + 52, 0, [[0, JEAN[0]], [0.5, JEAN[1]], [1, JEAN[2]]]); rr(px - 52, 1250 + oy, 104, PIES - 1250 - 40, 30); x.fill();
    x.fillStyle = lineal(0, PIES - 54 + oy, 0, PIES + oy, [[0, '#ffffff'], [0.7, '#dcdad4'], [1, '#a9a59c']]); rr(px - 66 + s * 8, PIES - 58 + oy, 132, 58, 26); x.fill();
    x.fillStyle = '#8f8b83'; rr(px - 66 + s * 8, PIES - 12 + oy, 132, 12, 6); x.fill();
  }
  // torso: camiseta negra, hombros anchos, borde de luz cálida del lado del aro
  const top = HOMBRO_Y + oy - respira * 0.3;
  x.fillStyle = lineal(CX - 170, 0, CX + 170, 0, [[0, CAMISETA[0]], [0.45, CAMISETA[1]], [1, CAMISETA[2]]]);
  x.beginPath(); x.moveTo(CX - 168, top + 40); x.quadraticCurveTo(CX - 170, top, CX - 110, top - 8); x.lineTo(CX + 110, top - 8); x.quadraticCurveTo(CX + 170, top, CX + 168, top + 40);
  x.lineTo(CX + 132, 1280 + oy); x.quadraticCurveTo(CX, 1296 + oy, CX - 132, 1280 + oy); x.closePath(); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.05)'; x.beginPath(); x.ellipse(CX - 50, top + 110, 60, 120, -0.2, 0, Math.PI * 2); x.fill();   // pecho
  if (aro > 0) { x.strokeStyle = `rgba(255,210,150,${0.3 * aro})`; x.lineWidth = 14; x.beginPath(); x.moveTo(CX + 150, top + 20); x.lineTo(CX + 128, 1272 + oy); x.stroke(); }
  x.strokeStyle = 'rgba(120,150,255,0.25)'; x.lineWidth = 6; x.beginPath(); x.moveTo(CX - 160, top + 30); x.lineTo(CX - 128, 1272 + oy); x.stroke();   // borde de luna
  // cuello
  x.fillStyle = lineal(CX - 50, 0, CX + 50, 0, [[0, PIEL[1]], [1, PIEL[2]]]); rr(CX - 48, top - 70, 96, 90, 30); x.fill();
  x.fillStyle = CAMISETA[2]; x.beginPath(); x.ellipse(CX, top - 4, 70, 18, 0, 0, Math.PI); x.fill();
  cabeza(t, pose, oy + respira * 0.4, aro);
  if (!pose.detrasDer) brazo(1, pose.der, oy, aro);
  brazo(-1, pose.izq, oy, 0);
  // gota de sudor
  if (pose.cara === 'nerv' && t > REAL.persona + 0.3) {
    const gy = CABEZA_Y - 80 + oy + ((t * 60) % 40);
    x.fillStyle = radial(CX + 150, gy, 2, 22, [[0, '#ffffff'], [0.4, '#a9dcff'], [1, '#5aa8e0']], CX + 144, gy - 6);
    x.beginPath(); x.moveTo(CX + 150, gy - 26); x.quadraticCurveTo(CX + 168, gy, CX + 150, gy + 14); x.quadraticCurveTo(CX + 132, gy, CX + 150, gy - 26); x.fill();
  }
  x.restore();
}
const PARPADEOS = [1.3, 3.35];
// Cabeza rehecha el 12-dic para que se parezca a Abrahán (como el monito aprobado): ojos almendrados abiertos, sin párpado
// que los tape; cejas gruesas y marcadas; nariz recta; pelo con raya al centro y fleco de cortina que abre la frente y cae a los lados.
function cabeza(t, pose, oy, aro) {
  const cy = CABEZA_Y + oy, mira = pose.cara === 'nerv' ? 10 : 0;
  const PELO = ['#2b2622', '#141110', '#070606'];
  // volumen de pelo detrás de la cabeza (asoma a los lados, encima de las orejas)
  x.fillStyle = lineal(CX - 150, 0, CX + 150, 0, [[0, PELO[0]], [0.5, PELO[1]], [1, PELO[2]]]);
  x.beginPath(); x.moveTo(CX - 146, cy + 30); x.bezierCurveTo(CX - 186, cy - 236, CX + 186, cy - 236, CX + 146, cy + 30);
  x.quadraticCurveTo(CX, cy - 10, CX - 146, cy + 30); x.fill();
  // orejas
  for (const s of [-1, 1]) { x.fillStyle = radial(CX + s * 128, cy + 20, 4, 30, [[0, PIEL[0]], [1, PIEL[2]]]); x.beginPath(); x.ellipse(CX + s * 128, cy + 20, 24, 34, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(150,80,50,0.35)'; x.lineWidth = 4; x.beginPath(); x.arc(CX + s * 130, cy + 20, 13, s > 0 ? -1.2 : Math.PI - 1.9, s > 0 ? 1.9 : Math.PI + 1.2); x.stroke(); }
  // cara: un poco más larga, mandíbula marcada y barbilla definida
  x.fillStyle = radial(CX - 30, cy - 30, 20, 200, [[0, PIEL[0]], [0.65, PIEL[1]], [1, PIEL[2]]]);
  x.beginPath(); x.moveTo(CX - 126, cy - 50); x.quadraticCurveTo(CX - 132, cy + 80, CX - 96, cy + 116); x.quadraticCurveTo(CX - 52, cy + 154, CX, cy + 156);
  x.quadraticCurveTo(CX + 52, cy + 154, CX + 96, cy + 116); x.quadraticCurveTo(CX + 132, cy + 80, CX + 126, cy - 50);
  x.quadraticCurveTo(CX + 120, cy - 146, CX, cy - 148); x.quadraticCurveTo(CX - 120, cy - 146, CX - 126, cy - 50); x.fill();
  // sombra suave del lado lejano de la luz y bajo la mandíbula
  x.save(); x.beginPath(); x.moveTo(CX - 120, cy + 40); x.quadraticCurveTo(CX - 118, cy + 92, CX - 92, cy + 112); x.quadraticCurveTo(CX - 48, cy + 152, CX, cy + 156);
  x.quadraticCurveTo(CX + 48, cy + 152, CX + 92, cy + 112); x.quadraticCurveTo(CX + 118, cy + 92, CX + 120, cy + 40);
  x.quadraticCurveTo(CX + 96, cy + 110, CX + 40, cy + 118); x.quadraticCurveTo(CX, cy + 112, CX - 40, cy + 118); x.quadraticCurveTo(CX - 96, cy + 110, CX - 120, cy + 40);
  x.fillStyle = 'rgba(90,60,50,0.13)'; x.fill(); x.restore();   // sombra leve de barba en la mandíbula, como en su foto
  if (aro > 0) { x.strokeStyle = `rgba(255,214,160,${0.6 * aro})`; x.lineWidth = 6; x.beginPath(); x.moveTo(CX + 124, cy - 40); x.quadraticCurveTo(CX + 128, cy + 66, CX + 90, cy + 112); x.stroke(); }
  // mejillas
  x.fillStyle = 'rgba(232,90,80,0.12)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(CX + s * 76, cy + 56, 28, 14, 0, 0, Math.PI * 2); x.fill(); }
  // ojos: almendra abierta y a nivel (sin esquinas levantadas), blanco visible, iris café oscuro y línea de pestañas arriba
  const parpadea = PARPADEOS.some(p => t > p && t < p + 0.12);
  const abre = pose.cara === 'grita' || pose.cara === 'feliz' ? 1.12 : 1;
  for (const s of [-1, 1]) {
    const ex = CX + s * 52 + mira, ey = cy + 6, w = 27, h = 15 * abre;
    if (parpadea) {   // párpado cerrado: curva hacia abajo, como ojo dormido, nunca una rendija
      x.strokeStyle = '#1e130d'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(ex - w, ey); x.quadraticCurveTo(ex, ey + 12, ex + w, ey); x.stroke(); continue;
    }
    const almendra = () => { x.beginPath(); x.moveTo(ex - w, ey + 1); x.bezierCurveTo(ex - w * 0.55, ey - h * 1.25, ex + w * 0.55, ey - h * 1.25, ex + w, ey + 1);
      x.bezierCurveTo(ex + w * 0.5, ey + h * 1.05, ex - w * 0.5, ey + h * 1.05, ex - w, ey + 1); x.closePath(); };
    x.save(); almendra(); x.fillStyle = '#fbf7f2'; x.fill(); x.clip();
    const ix = ex + (pose.cara === 'nerv' ? 5 : 0) + s * -1;
    x.fillStyle = radial(ix, ey, 2, 14, [[0, '#5a3522'], [0.7, '#2a170e'], [1, '#120a06']]); x.beginPath(); x.arc(ix, ey + 1, 13.5, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#0a0604'; x.beginPath(); x.arc(ix, ey + 1, 6, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(90,50,30,0.25)'; x.fillRect(ex - w, ey - h * 1.3, w * 2, 6);   // sombra del párpado sobre el blanco
    x.restore();
    x.fillStyle = '#ffffff'; x.beginPath(); x.arc(ix - 4, ey - 4, 4, 0, Math.PI * 2); x.fill();
    // línea de pestañas (gruesa arriba, más larga hacia fuera) y pliegue del párpado
    x.strokeStyle = '#1a100a'; x.lineCap = 'round'; x.lineWidth = 5.5;
    x.beginPath(); x.moveTo(ex - w - 1, ey + 1); x.bezierCurveTo(ex - w * 0.55, ey - h * 1.25, ex + w * 0.55, ey - h * 1.25, ex + w + 1, ey + 1); x.stroke();
    x.strokeStyle = 'rgba(120,64,40,0.35)'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(ex - w * 0.6, ey + h * 0.85); x.quadraticCurveTo(ex, ey + h * 1.05, ex + w * 0.6, ey + h * 0.85); x.stroke();
  }
  // cejas gruesas y marcadas: arranque ancho cerca de la nariz, se afinan hacia fuera con un arco leve
  const alza = pose.cara === 'nerv' ? 2 : pose.cara === 'grita' || pose.cara === 'feliz' ? -8 : 0;
  x.fillStyle = '#16110e';
  for (const s of [-1, 1]) {
    x.save(); x.translate(CX + s * 54 + mira, cy - 30 + alza); x.scale(s, 1); x.rotate(pose.cara === 'nerv' ? -0.2 : 0);
    x.beginPath(); x.moveTo(-36, 9); x.quadraticCurveTo(-37, -9, -22, -11); x.quadraticCurveTo(8, -15, 32, -11); x.quadraticCurveTo(42, -8, 44, 0);
    x.quadraticCurveTo(24, 2, 0, 5); x.quadraticCurveTo(-20, 8, -36, 9); x.closePath(); x.fill(); x.restore();
  }
  // nariz recta: sombra larga de un lado, punta redondeada y aletas
  x.strokeStyle = 'rgba(140,72,44,0.25)'; x.lineWidth = 6; x.lineCap = 'round';
  x.beginPath(); x.moveTo(CX + 13, cy + 14); x.quadraticCurveTo(CX + 17, cy + 34, CX + 18, cy + 44); x.stroke();
  x.fillStyle = 'rgba(150,80,50,0.30)'; x.beginPath(); x.ellipse(CX + 4, cy + 54, 20, 10, 0, 0, Math.PI * 2); x.fill();
  x.strokeStyle = 'rgba(110,52,32,0.55)'; x.lineWidth = 4;
  x.fillStyle = 'rgba(100,46,28,0.55)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(CX + s * 10 + 3, cy + 58, 5, 3, s * 0.4, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = 'rgba(255,240,225,0.5)'; x.beginPath(); x.ellipse(CX - 2, cy + 42, 6, 5, 0, 0, Math.PI * 2); x.fill();
  // boca
  const habla = pose.cara === 'habla' ? clamp(0.5 + 0.5 * Math.sin(t * 19) * Math.sin(t * 7.3 + 1)) : 0;
  const by = cy + 94;
  if (pose.cara === 'grita' || pose.cara === 'feliz' || habla > 0.1) {
    const h = pose.cara === 'grita' ? 46 : pose.cara === 'feliz' ? 24 : 8 + habla * 26, w = pose.cara === 'grita' ? 50 : 40;
    x.fillStyle = '#5a1a1a'; x.beginPath(); x.moveTo(CX - w, by - 6); x.quadraticCurveTo(CX, by - 12, CX + w, by - 6); x.quadraticCurveTo(CX, by + h * 1.5, CX - w, by - 6); x.fill();
    x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(CX - w + 8, by - 6); x.quadraticCurveTo(CX, by - 11, CX + w - 8, by - 6); x.lineTo(CX + w - 12, by + 2); x.quadraticCurveTo(CX, by - 2, CX - w + 12, by + 2); x.fill();
  } else {
    x.strokeStyle = '#7a3a2a'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath();
    if (pose.cara === 'nerv') { x.moveTo(CX - 24, by); for (let i = 1; i <= 4; i++) x.lineTo(CX - 24 + i * 12, by + (i % 2 ? -5 : 3)); }
    else { x.moveTo(CX - 26, by - 2); x.quadraticCurveTo(CX, by + 8, CX + 26, by - 2); }
    x.stroke();
  }
  // pelo: raya al centro y fleco de cortina. La frente queda abierta en arco; los mechones caen hacia los lados
  // hasta la punta de las cejas y tapan las sienes y el arranque de las orejas.
  x.fillStyle = lineal(CX - 140, cy - 210, CX + 140, cy - 40, [[0, PELO[0]], [0.5, PELO[1]], [1, PELO[2]]]);
  x.beginPath(); x.moveTo(CX - 150, cy + 18); x.bezierCurveTo(CX - 184, cy - 238, CX + 184, cy - 238, CX + 150, cy + 18);
  x.quadraticCurveTo(CX + 144, cy + 30, CX + 132, cy + 8);                       // punta del mechón sobre la oreja
  x.quadraticCurveTo(CX + 126, cy - 24, CX + 116, cy - 40);                       // sien
  x.quadraticCurveTo(CX + 100, cy - 50, CX + 84, cy - 46);                        // el fleco cae sobre la cola de la ceja
  x.quadraticCurveTo(CX + 74, cy - 44, CX + 64, cy - 52);                         // punta del fleco
  x.quadraticCurveTo(CX + 36, cy - 80, CX + 18, cy - 108);                        // borde de la cortina
  x.quadraticCurveTo(CX + 6, cy - 124, CX, cy - 126);                             // raya
  x.quadraticCurveTo(CX - 6, cy - 124, CX - 18, cy - 108);
  x.quadraticCurveTo(CX - 36, cy - 80, CX - 64, cy - 52);
  x.quadraticCurveTo(CX - 74, cy - 44, CX - 84, cy - 46);
  x.quadraticCurveTo(CX - 100, cy - 50, CX - 116, cy - 40);
  x.quadraticCurveTo(CX - 126, cy - 24, CX - 132, cy + 8);
  x.quadraticCurveTo(CX - 144, cy + 30, CX - 150, cy + 18); x.closePath(); x.fill();
  // mechones que siguen la caída de la cortina (desde la raya hacia fuera y abajo) y brillo: luna a la izquierda, aro a la derecha
  x.lineCap = 'round';
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    x.strokeStyle = s < 0 ? 'rgba(160,180,255,0.20)' : `rgba(255,210,160,${0.10 + 0.28 * aro})`; x.lineWidth = 5 - i * 0.8;
    x.beginPath(); x.moveTo(CX + s * (4 + i * 4), cy - 190 + i * 16); x.quadraticCurveTo(CX + s * (58 + i * 18), cy - 150 + i * 14, CX + s * (88 + i * 12), cy - 62 + i * 14); x.stroke();
  }
  x.strokeStyle = 'rgba(0,0,0,0.45)'; x.lineWidth = 3;
  for (const s of [-1, 1]) { x.beginPath(); x.moveTo(CX + s * 14, cy - 140); x.quadraticCurveTo(CX + s * 50, cy - 100, CX + s * 72, cy - 52); x.stroke();
    x.beginPath(); x.moveTo(CX + s * 40, cy - 170); x.quadraticCurveTo(CX + s * 90, cy - 120, CX + s * 104, cy - 50); x.stroke(); }
  x.strokeStyle = '#3a322c'; x.lineWidth = 4; x.beginPath(); x.moveTo(CX, cy - 204); x.lineTo(CX, cy - 132); x.stroke();
}

// ---------- reacciones: tarjetas brillantes que salen del celular ----------
const TIPOS = ['corazon', 'mensaje', 'seguidor', 'corazon', 'mensaje'];
const DESTINOS = [[150, 690], [300, 600], [470, 580], [640, 600], [930, 690]];
function icono(tipo, cx, cy, s) {
  x.fillStyle = C.rojo; x.strokeStyle = C.rojo; x.lineWidth = 8 * s; x.lineCap = 'round';
  if (tipo === 'corazon') { x.beginPath(); x.moveTo(cx, cy + 26 * s); x.bezierCurveTo(cx - 52 * s, cy - 8 * s, cx - 26 * s, cy - 46 * s, cx, cy - 18 * s); x.bezierCurveTo(cx + 26 * s, cy - 46 * s, cx + 52 * s, cy - 8 * s, cx, cy + 26 * s); x.fill(); }
  if (tipo === 'mensaje') { rr(cx - 34 * s, cy - 26 * s, 68 * s, 46 * s, 14 * s); x.fill(); x.beginPath(); x.moveTo(cx - 14 * s, cy + 18 * s); x.lineTo(cx - 24 * s, cy + 34 * s); x.lineTo(cx + 2 * s, cy + 18 * s); x.fill(); x.fillStyle = '#fff'; for (const d of [-14, 0, 14]) { x.beginPath(); x.arc(cx + d * s, cy - 3 * s, 4.5 * s, 0, Math.PI * 2); x.fill(); } }
  if (tipo === 'seguidor') { x.beginPath(); x.arc(cx - 8 * s, cy - 14 * s, 15 * s, 0, Math.PI * 2); x.fill(); x.beginPath(); x.arc(cx - 8 * s, cy + 30 * s, 30 * s, Math.PI, 0); x.fill(); x.beginPath(); x.moveTo(cx + 26 * s, cy - 18 * s); x.lineTo(cx + 26 * s, cy + 6 * s); x.moveTo(cx + 14 * s, cy - 6 * s); x.lineTo(cx + 38 * s, cy - 6 * s); x.stroke(); }
}
function reacciones(t) {
  REAL.reacciones.forEach((t0, i) => {
    if (t < t0) return;
    const [dx, dy] = DESTINOS[i], ky = resorte(t - t0, 10, 0.6), kx = clamp(resorte(t - t0 - 0.05, 7, 0.85), 0, 1);
    const px = lerp(ARO.x, dx, kx) + Math.sin((t - t0) * 2.4 + i) * 4, py = lerp(ARO.y, dy, ky) + Math.sin((t - t0) * 1.7 + i * 2) * 8;
    const s = clamp(resorte(t - t0, 12, 0.5), 0, 1.12);
    const desenfoque = Math.max(0, 10 * (1 - (t - t0) / 0.16));
    x.save(); x.translate(px, py); x.scale(s, s); x.rotate(Math.sin(i * 2) * 0.08); if (desenfoque > 0.5) x.filter = `blur(${desenfoque}px)`;
    x.fillStyle = 'rgba(0,0,0,0.35)'; rr(-62, -52, 124, 124, 30); x.fill();
    x.fillStyle = lineal(0, -64, 0, 64, [[0, '#ffffff'], [1, '#dcdce2']]); rr(-64, -64, 128, 128, 30); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.8)'; rr(-56, -58, 112, 26, 13); x.fill();
    icono(TIPOS[i], 0, 4, 1);
    x.restore();
  });
}
function confeti(t) {
  if (t < REAL.salto) return;
  const k = t - REAL.salto;
  for (let n = 0; n < 60; n++) {
    const vx = (azar(n) - 0.5) * 1400, vy = -900 - azar(n + 7) * 900, px = CX + vx * k, py = 900 + vy * k + 1600 * k * k;
    if (py > 1700) continue;
    x.save(); x.translate(px, py); x.rotate(k * (6 + azar(n) * 10) + n); x.fillStyle = [C.rojo, '#ffffff', '#ffd98a', C.rojoLuz][n % 4]; x.fillRect(-9, -5, 18, 10); x.restore();
  }
}
function polvo(t, aro) {
  if (aro <= 0) return;
  for (let n = 0; n < 26; n++) {
    const px = ARO.x - 360 + azar(n) * 420 + Math.sin(t * 0.7 + n) * 20, py = 700 + ((azar(n + 3) * 700 + t * 30) % 700);
    const d = Math.hypot(px - ARO.x, py - ARO.y) / 500; if (d > 1) continue;
    x.fillStyle = `rgba(255,236,200,${(1 - d) * 0.6 * aro})`; x.beginPath(); x.arc(px, py, 2 + azar(n) * 2, 0, Math.PI * 2); x.fill();
  }
}

// ---------- texto común: pastilla oscura con la palabra clave en caja roja ----------
function rotulo(t) {
  const tx = textoEn(t); if (!tx) return;
  const k = clamp(resorte(t - tx.ini, 12, 0.7), 0, 1.03), a = clamp((t - tx.ini) / 0.1) * clamp((tx.fin - t) / 0.12);
  const desenfoque = Math.max(0, 12 * (1 - (t - tx.ini) / 0.18));
  x.save(); x.font = '800 78px Inter'; x.textBaseline = 'middle';
  const pal = tx.linea.split(' '), esp = x.measureText(' ').width, an = pal.map(p => x.measureText(p).width), total = an.reduce((s, v) => s + v, 0) + esp * (pal.length - 1);
  x.translate(W / 2, 470); x.scale(0.82 + 0.18 * k, 0.82 + 0.18 * k); x.globalAlpha = a; if (desenfoque > 0.5) x.filter = `blur(${desenfoque}px)`;
  const bw = total + 96, bh = 132;
  x.fillStyle = 'rgba(0,0,0,0.4)'; rr(-bw / 2, -bh / 2 + 12, bw, bh, bh / 2); x.fill();
  x.fillStyle = 'rgba(14,14,17,0.88)'; rr(-bw / 2, -bh / 2, bw, bh, bh / 2); x.fill();
  x.strokeStyle = 'rgba(255,255,255,0.16)'; x.lineWidth = 3; x.stroke();
  x.fillStyle = 'rgba(255,255,255,0.07)'; rr(-bw / 2 + 10, -bh / 2 + 8, bw - 20, bh * 0.36, bh / 3); x.fill();
  let cx = -total / 2;
  pal.forEach((p, i) => {
    if (p.includes(tx.roja)) { x.fillStyle = C.rojo; rr(cx - 14, -44, an[i] + 28, 88, 18); x.fill(); x.fillStyle = 'rgba(255,255,255,0.18)'; rr(cx - 8, -40, an[i] + 16, 24, 12); x.fill(); }
    x.fillStyle = C.blanco; x.fillText(p, cx, 4); cx += an[i] + esp;
  });
  x.restore();
}

// ---------- cámara: empuje lento, golpe al apretar, se abre al festejar ----------
function camara(t) {
  let s = lerp(1.0, 1.05, suave(tramo(t, 0, REAL.aprieta)));
  s += 0.05 * clamp(resorte(t - REAL.aprieta, 10, 0.6), 0, 1.1) * (1 - suave(tramo(t, REAL.reacciones[0] - 0.3, REAL.reacciones[0] + 0.6)));
  s -= 0.05 * suave(tramo(t, REAL.reacciones[0], REAL.salto + 0.4));
  const fx = lerp(540, 600, suave(tramo(t, REAL.aprieta - 0.2, REAL.aprieta + 0.3)) * (1 - suave(tramo(t, REAL.reacciones[0], REAL.salto)))), fy = 1000;
  const k = t - (REAL.salto + 0.44), tiembla = k > 0 ? Math.exp(-k * 9) * Math.sin(k * 60) * 10 : 0;
  x.translate(W / 2, H / 2 + tiembla); x.scale(s, s); x.translate(-fx, -fy);
}

function cuadro(t) {
  const aro = nivelAro(t), rec = t > REAL.prende + 0.05 && Math.floor((t - REAL.prende) * 2) % 2 === 0;
  x.setTransform(1, 0, 0, 1, 0, 0); x.filter = 'none'; x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  x.save(); camara(t);
  // armado: el cuarto se aclara desde negro en 0.6 s (el pop-up lo tienen papel y 3D; aquí el mundo «se enciende»)
  cuarto(t, aro);
  // alberca de luz cálida del aro
  if (aro > 0) { x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = radial(ARO.x - 120, 1150, 40, 760, [[0, `rgba(255,214,160,${0.32 * aro})`], [1, 'rgba(255,214,160,0)']]); x.fillRect(0, 0, W, H); x.restore(); }
  tripie(t, aro, rec);
  persona(t, aro);
  polvo(t, aro);
  reacciones(t);
  confeti(t);
  x.restore();
  // tono de noche: azul frío que baja cuando se prende el aro
  x.fillStyle = `rgba(20,30,80,${0.28 * (1 - aro * 0.8)})`; x.fillRect(0, 0, W, H);
  const v = x.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
  const apaga = 1 - tramo(t, 0, 0.6); if (apaga > 0) { x.fillStyle = `rgba(0,0,0,${apaga})`; x.fillRect(0, 0, W, H); }
  rotulo(t);
}

window.renderAt = async (t, type = 'image/png', q = 0.92) => { cuadro(t); return out.toDataURL(type, q); };
window.renderSheet = async (times, cols = 3, w = 360) => {
  const h = Math.round(w * H / W), hoja = document.createElement('canvas'); hoja.width = cols * w; hoja.height = Math.ceil(times.length / cols) * h;
  const hx = hoja.getContext('2d');
  times.forEach((t, i) => { cuadro(t); hx.drawImage(out, (i % cols) * w, Math.floor(i / cols) * h, w, h); hx.fillStyle = '#ff0'; hx.font = '20px monospace'; hx.fillText(t.toFixed(2), (i % cols) * w + 6, Math.floor(i / cols) * h + 22); });
  return { url: hoja.toDataURL('image/jpeg', 0.9), ms: [0] };
};
{ const f = new FontFace('Inter', 'url(../papel/fuentes/Inter-ExtraBold.ttf)', { weight: '800' }); await f.load(); document.fonts.add(f); }
cuadro(0);
window.ready = true;
