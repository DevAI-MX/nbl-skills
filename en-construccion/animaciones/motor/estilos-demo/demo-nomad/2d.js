// Demo de estilos para Nomad (12-dic-2026) · 2D DETALLADO. Parte de la muestra «4 estilos» con la cabeza rehecha el 12-dic
// (ojos abiertos, cejas gruesas, raya al centro). La historia de la demo en 4 escenarios: su cuarto de noche (miedo),
// una azotea al atardecer (se anima y graba con el aro), un café de día (publica) y la calle (le va bien y festeja). Sin voz.
// Ilustración vectorial dibujada con código: volumen por degradados, luz de borde, sombras de contacto, SIN contorno negro.
const DUR = 13.0;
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
  x.fillStyle = lineal(0, 486, 0, 704, [[0, '#8fc9ef'], [1, '#dff1f7']]); rr(126, 486, 178, 218, 4); x.fill(); x.fillStyle = '#ffd34d'; x.beginPath(); x.arc(250, 540, 22, 0, Math.PI * 2); x.fill(); x.fillStyle = lineal(0, 560, 0, 704, [[0, '#6fc27a'], [1, '#2f7a45']]); x.beginPath(); x.moveTo(126, 704); x.lineTo(180, 580); x.lineTo(222, 640); x.lineTo(262, 590); x.lineTo(304, 704); x.fill();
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
  pecho: [10, 1100], cara: [64, 884], cel: [36, 1130], tap: [56, 1060],
  abajo: [180, 1300], nuca: [70, 790], panza: [-30, 1150], boton: [340, 960], gesto: [250, 1090], gesto2: [210, 1170], arriba: [190, 660],
};
const GUION = [
  [0.0, { der: 'nuca', izq: 'panza', cara: 'nerv' }],
  [1.45, { der: 'pecho', izq: 'pecho', cara: 'nerv' }],
  [2.25, { der: 'cara', izq: 'cara', cara: 'nerv' }],
  [3.3, { der: 'abajo', izq: 'abajo', cara: 'neutra' }],
  [3.62, { der: 'arriba', izq: 'abajo', cara: 'feliz' }],
  [4.12, { der: 'boton', izq: 'abajo', cara: 'neutra' }],
  [4.55, { der: 'abajo', izq: 'gesto', cara: 'habla' }],
  [5.15, { der: 'gesto2', izq: 'gesto2', cara: 'habla' }],
  [5.75, { der: 'gesto', izq: 'abajo', cara: 'habla' }],
  [6.6, { der: 'cel', izq: 'cel', cara: 'neutra' }],
  [7.35, { der: 'tap', izq: 'cel', cara: 'neutra' }],
  [7.7, { der: 'cel', izq: 'cel', cara: 'neutra' }],
  [8.85, { der: 'arriba', izq: 'cel', cara: 'feliz' }],
  [9.8, { der: 'cel', izq: 'cel', cara: 'feliz' }],
  [11.4, { der: 'arriba', izq: 'arriba', cara: 'grita' }],
];
function poseEn(t) {
  let i = 0; while (i < GUION.length - 1 && t >= GUION[i + 1][0]) i++;
  const [t1, b] = GUION[i], a = i ? GUION[i - 1][1] : b, k = suave((t - t1) / 0.26);
  const mano = lado => { const A = MANOS[a[lado]], B = MANOS[b[lado]]; return [lerp(A[0], B[0], k), lerp(A[1], B[1], k)]; };
  return { der: mano('der'), izq: mano('izq'), detrasDer: (k < 0.5 ? a : b).der === 'nuca', cara: b.cara, cel: b.izq === 'cel', celAmbas: b.der === 'cel' };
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
  return M;
}
function persona(t, aro) {
  const pose = poseEn(t);
  const entra = 0;
  const nerv = t > R.miedo && t < E[1] ? Math.sin(t * 70) * 3 : 0;
  const respira = Math.sin(t * 2.4) * 5;
  const kj = t - R.salto, aire = kj > 0 ? Math.max(0, Math.sin(clamp(kj / 0.44) * Math.PI)) : 0;
  const agacha = t < R.salto ? Math.sin(tramo(t, R.salto - 0.16, R.salto) * Math.PI) : 0;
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
  const Md = !pose.detrasDer ? brazo(1, pose.der, oy, aro) : null;
  const Mi = brazo(-1, pose.izq, oy, 0);
  if (pose.cel) { CEL = Md && pose.celAmbas ? [(Md[0] + Mi[0]) / 2, (Md[1] + Mi[1]) / 2] : Mi; celularMano(CEL); }
  // gota de sudor
  if (pose.cara === 'nerv' && t > R.miedo) {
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
  const alza = pose.cara === 'nerv' ? -5 : pose.cara === 'grita' || pose.cara === 'feliz' ? -8 : 0;
  x.fillStyle = '#16110e';
  for (const s of [-1, 1]) {
    x.save(); x.translate(CX + s * 54 + mira, cy - 30 + alza); x.scale(s, 1); x.rotate(pose.cara === 'nerv' ? 0.3 : 0);   // demo: cejas de preocupación (punta interna arriba), no de enojo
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

// =====================================================================================================================
// DEMO NOMAD (12-dic-2026): la historia en 4 escenarios. Tiempos de la demo (13 s, igual que papel y pixel).
// =====================================================================================================================
const E = [0, 3.3, 6.6, 9.8], TR = 0.36;
const R = {
  miedo: 0.45,
  puno: 3.65, aprieta: 4.3, prende: 4.38,
  pub: 7.55, sube: 7.75, listo: 8.8,
  reacciones: [10.1, 10.35, 10.6, 10.85, 11.1], salto: 11.55,
};
window.MOMENTOS = R;
const TEXTOS = [
  { linea: '¿GRABARME?', roja: '¿GRABARME?', ini: 0.3, fin: 3.15 },
  { linea: 'ME ANIMO', roja: 'ANIMO', ini: 3.55, fin: 6.45 },
  { linea: 'LO PUBLICO', roja: 'PUBLICO', ini: 6.85, fin: 9.65 },
  { linea: '¡ME FUE BIEN!', roja: 'BIEN!', ini: 10.05, fin: 13.0 },
];
const textoEn = t => TEXTOS.find(q => t >= q.ini && t < q.fin) || null;
const nivelAro = t => {
  if (t < R.prende) return 0;
  const k = t - R.prende, parpadea = k < 0.16 ? (k < 0.05 ? 1 : k < 0.09 ? 0.2 : 1) : 1;
  return clamp(k / 0.05) * parpadea * (0.97 + 0.03 * Math.sin(t * 9));
};

function planta(bx, by, s = 1, t = 0, maceta = C.rojo) {
  sombraContacto(bx, by + 148 * s, 100 * s, 16 * s, 0.55);
  x.fillStyle = lineal(bx - 70 * s, 0, bx + 70 * s, 0, [[0, maceta === C.rojo ? C.rojoLuz : '#e9dccb'], [0.4, maceta], [1, '#00000088']]);
  x.beginPath(); x.moveTo(bx - 72 * s, by); x.lineTo(bx + 72 * s, by); x.lineTo(bx + 56 * s, by + 146 * s); x.lineTo(bx - 56 * s, by + 146 * s); x.fill();
  x.fillStyle = maceta; x.fillRect(bx - 78 * s, by - 6 * s, 156 * s, 22 * s);
  for (let i = 0; i < 7; i++) {
    const ang = -Math.PI / 2 + (i - 3) * 0.36 + Math.sin(t * 1.4 + i + bx) * 0.035, L = (190 + azar(i + bx) * 80) * s;
    x.save(); x.translate(bx, by); x.rotate(ang + Math.PI / 2);
    x.fillStyle = lineal(-30 * s, 0, 30 * s, 0, [[0, '#6fc27a'], [0.5, '#3e8f55'], [1, '#1e5233']]);
    x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(46 * s, -L * 0.5, 0, -L); x.quadraticCurveTo(-46 * s, -L * 0.5, 0, 0); x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.18)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -6); x.lineTo(0, -L + 12); x.stroke();
    x.restore();
  }
}
function foquitos(t, y0, y1, comba, n = 14) {
  x.strokeStyle = '#1b1820'; x.lineWidth = 4; x.beginPath(); x.moveTo(-20, y0); x.quadraticCurveTo(W / 2, (y0 + y1) / 2 + comba * 2, W + 20, y1); x.stroke();
  for (let i = 1; i < n; i++) {
    const u = i / n, bx = -20 + u * (W + 40), by = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * ((y0 + y1) / 2 + comba * 2) + u * u * y1;
    const on = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7);
    x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = radial(bx, by + 18, 2, 60, [[0, `rgba(255,214,140,${0.5 * on})`], [1, 'rgba(255,214,140,0)']]); x.fillRect(bx - 60, by - 42, 120, 120); x.restore();
    x.fillStyle = '#1b1820'; x.fillRect(bx - 5, by, 10, 10);
    x.fillStyle = radial(bx - 3, by + 16, 1, 13, [[0, '#fffbe8'], [0.6, '#ffd47a'], [1, '#e89a3a']]); x.beginPath(); x.ellipse(bx, by + 20, 9, 12, 0, 0, Math.PI * 2); x.fill();
  }
}

// ---------- escena 2: azotea al atardecer ----------
const SKY2 = Array.from({ length: 14 }, (_, i) => ({ x: i * 82 - 30, w: 60 + azar(i + 40) * 50, h: 180 + azar(i + 50) * 330 }));
const SKY2B = Array.from({ length: 10 }, (_, i) => ({ x: i * 118 - 40, w: 90 + azar(i + 60) * 60, h: 120 + azar(i + 70) * 220 }));
function azotea(t) {
  x.fillStyle = lineal(0, 0, 0, 1250, [[0, '#2a2450'], [0.35, '#7d3f74'], [0.62, '#e0686a'], [0.82, '#f6a35c'], [1, '#ffd88f']]); x.fillRect(0, 0, W, 1330);
  // sol grande que se esconde
  x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = radial(330, 1010, 40, 520, [[0, 'rgba(255,220,150,0.75)'], [0.4, 'rgba(255,160,110,0.25)'], [1, 'rgba(255,140,100,0)']]); x.fillRect(0, 400, W, 1000); x.restore();
  x.fillStyle = radial(316, 990, 10, 120, [[0, '#fff6d8'], [0.7, '#ffd27a'], [1, '#ffb05a']]); x.beginPath(); x.arc(330, 1010, 112, 0, Math.PI * 2); x.fill();
  // nubes alargadas
  for (let i = 0; i < 5; i++) { const cx = ((i * 260 + t * (8 + i * 3)) % 1400) - 160, cy = 260 + i * 120; x.fillStyle = `rgba(255,${180 + i * 10},${170 + i * 8},${0.35 - i * 0.04})`; x.beginPath(); x.ellipse(cx, cy, 180, 22, 0, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(cx + 90, cy - 14, 110, 18, 0, 0, Math.PI * 2); x.fill(); }
  // pájaros
  x.strokeStyle = '#3a2440'; x.lineWidth = 4; for (let i = 0; i < 4; i++) { const bx = ((t * 60 + i * 170) % 1300) - 100, by = 520 + i * 40 + Math.sin(t * 3 + i) * 10, a = Math.sin(t * 10 + i) * 10; x.beginPath(); x.moveTo(bx - 16, by - a); x.quadraticCurveTo(bx - 6, by - 4, bx, by); x.quadraticCurveTo(bx + 6, by - 4, bx + 16, by - a); x.stroke(); }
  // ciudad lejana y cercana con ventanas encendidas
  for (const [capa, base, col, ven] of [[SKY2, 1260, ['#6a4068', '#4b2d52'], 0.25], [SKY2B, 1280, ['#3a2440', '#231629'], 0.45]]) capa.forEach((e, i) => {
    const top = base - e.h; x.fillStyle = lineal(0, top, 0, base, [[0, col[0]], [1, col[1]]]); x.fillRect(e.x, top, e.w, e.h);
    for (let r = 0; r < e.h / 26; r++) for (let c = 0; c < 4; c++) { if (azar(i * 31 + r * 7 + c + (capa === SKY2 ? 0 : 500)) > ven) continue; x.fillStyle = 'rgba(255,214,140,0.85)'; x.fillRect(e.x + 8 + c * (e.w - 16) / 4, top + 14 + r * 26, 8, 11); }
  });
  // tinaco
  x.fillStyle = lineal(900, 0, 1010, 0, [[0, '#3a3440'], [1, '#141018']]); rr(905, 1040, 110, 150, 20); x.fill(); x.fillRect(920, 1190, 10, 60); x.fillRect(990, 1190, 10, 60);
  // azotea de enfrente: tendedero con ropa que se mece y una vecina que tiende (sus pies quedan detrás del pretil)
  x.strokeStyle = '#2a2030'; x.lineWidth = 3; x.beginPath(); x.moveTo(560, 1118); x.quadraticCurveTo(720, 1140, 880, 1112); x.stroke();
  [[600, '#e8333a'], [668, '#f4f4f6'], [736, '#3f7cc4'], [810, '#f2c230']].forEach(([cx, c], k) => { const m = Math.sin(t * 2.6 + k) * 0.12; x.save(); x.translate(cx, 1126); x.rotate(m); x.fillStyle = c; rr(-24, 0, 48, 58, 6); x.fill(); x.restore(); });
  { const sube = Math.max(0, Math.sin(t * 2.2)); paseante(lerp(690, 760, (Math.sin(t * 0.6) + 1) / 2), 1250, 0.3, ['#5aa06a', '#3e7a4c'], '#1b1714', -1, 0, () => { x.save(); x.translate(-4, -340); x.rotate(-2.2 - sube * 0.6); x.fillStyle = '#3e7a4c'; rr(-14, 0, 28, 150, 14); x.fill(); x.restore(); }); }
  // pretil de concreto y piso de azotea
  x.fillStyle = lineal(0, 1230, 0, 1330, [[0, '#a38b88'], [0.15, '#7c6670'], [1, '#4c3d48']]); x.fillRect(0, 1230, W, 100);
  x.fillStyle = 'rgba(255,220,180,0.35)'; x.fillRect(0, 1230, W, 8);
  x.fillStyle = lineal(0, PISO, 0, H, [[0, '#8a6a62'], [0.5, '#5f4747'], [1, '#2d2126']]); x.fillRect(0, PISO, W, H - PISO);
  x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 3;
  for (let i = 0; i < 9; i++) { const y = PISO + 20 + i * i * 9 + i * 22; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
  for (let i = -6; i <= 6; i++) { x.beginPath(); x.moveTo(W / 2 + i * 70, PISO); x.lineTo(W / 2 + i * 260, H); x.stroke(); }
  // luz del sol que pega en el piso
  x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = radial(330, 1400, 30, 600, [[0, 'rgba(255,190,120,0.35)'], [1, 'rgba(255,190,120,0)']]); x.fillRect(0, PISO, W, H - PISO); x.restore();
  foquitos(t, 330, 300, 90);
  planta(120, 1300, 0.9, t);
}

// ---------- escena 3: café de día ----------
function cafe(t) {
  x.fillStyle = lineal(0, 0, 0, PISO, [[0, '#e6d3b6'], [1, '#d9c3a2']]); x.fillRect(0, 0, W, PISO);
  x.globalAlpha = 0.05; x.fillStyle = '#7a5a3a'; for (let i = 0; i < 28; i++) x.fillRect(i * 40, 0, 3, 1040); x.globalAlpha = 1;
  // ventanal con la calle de día
  const vx = 40, vy = 250, vw = 470, vh = 720;
  x.fillStyle = lineal(0, vy, 0, vy + vh, [[0, '#8fd0f2'], [1, '#dff3f8']]); x.fillRect(vx, vy, vw, vh);
  x.save(); x.beginPath(); x.rect(vx, vy, vw, vh); x.clip();
  [[vx - 20, 300, '#f1c9a8'], [vx + 120, 380, '#e8dcc0'], [vx + 270, 260, '#c9dccf'], [vx + 380, 340, '#f2d6d0']].forEach(([bx, h, c], i) => {
    x.fillStyle = lineal(bx, 0, bx + 150, 0, [[0, c], [1, '#00000022']]); x.fillRect(bx, vy + vh - h, 150, h);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) { x.fillStyle = '#7fb4d6'; x.fillRect(bx + 24 + k * 64, vy + vh - h + 30 + r * 80, 40, 52); }
  });
  for (let i = 0; i < 3; i++) { const cx = ((vx + i * 200 + t * 14) % (vw + 200)) + vx - 100; x.fillStyle = 'rgba(255,255,255,0.9)'; x.beginPath(); x.arc(cx, vy + 80 + i * 30, 30, 0, Math.PI * 2); x.arc(cx + 36, vy + 70 + i * 30, 38, 0, Math.PI * 2); x.arc(cx + 76, vy + 82 + i * 30, 28, 0, Math.PI * 2); x.fill(); }
  // gente que pasa afuera
  for (let n = 0; n < 2; n++) { const px = vx + ((t * (60 + n * 25) + n * 260) % (vw + 120)) - 60, py = vy + vh - 40; x.fillStyle = ['#3f7cc4', '#c4564f'][n]; rr(px - 16, py - 90, 32, 70, 12); x.fill(); x.fillStyle = '#e2a77f'; x.beginPath(); x.arc(px, py - 108, 16, 0, Math.PI * 2); x.fill(); x.fillStyle = '#2a2a30'; x.fillRect(px - 12, py - 22, 9, 30); x.fillRect(px + 3, py - 22, 9, 30); }
  x.restore();
  x.fillStyle = lineal(vx, 0, vx + vw, 0, [[0, '#5a3a24'], [1, '#3a2416']]);
  for (const [a, b2, w, h] of [[vx - 22, vy - 22, vw + 44, 22], [vx - 22, vy + vh, vw + 44, 30], [vx - 22, vy, 22, vh], [vx + vw, vy, 22, vh], [vx + vw / 2 - 8, vy, 16, vh]]) x.fillRect(a, b2, w, h);
  // pizarrón con el menú
  x.fillStyle = '#4a3222'; rr(610, 300, 400, 440, 16); x.fill(); x.fillStyle = lineal(0, 318, 0, 722, [[0, '#2f3a33'], [1, '#1f2722']]); rr(628, 318, 364, 404, 10); x.fill();
  x.font = '800 54px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(245,240,225,0.92)'; x.fillText('MENÚ', 810, 380);
  x.font = '800 40px Inter'; x.fillStyle = 'rgba(245,240,225,0.75)'; ['CAFÉ', 'LATTE', 'PAN DULCE'].forEach((s, i) => x.fillText(s, 810, 470 + i * 72)); x.fillStyle = C.rojo; x.fillText('♥', 810, 680); x.textAlign = 'left';
  // lámparas colgantes encendidas
  for (const lx of [300, 820]) {
    x.strokeStyle = '#2a1f18'; x.lineWidth = 4; x.beginPath(); x.moveTo(lx, 0); x.lineTo(lx, 150); x.stroke();
    x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = radial(lx, 230, 10, 360, [[0, 'rgba(255,214,150,0.45)'], [1, 'rgba(255,214,150,0)']]); x.fillRect(lx - 360, 0, 720, 600); x.restore();
    x.fillStyle = lineal(lx - 80, 0, lx + 80, 0, [[0, '#3a3a40'], [0.5, '#1d1d22'], [1, '#0c0c10']]); x.beginPath(); x.moveTo(lx - 20, 150); x.lineTo(lx + 20, 150); x.lineTo(lx + 84, 222); x.lineTo(lx - 84, 222); x.fill();
    x.fillStyle = radial(lx, 226, 4, 60, [[0, '#fffbe6'], [1, '#ffcf7a']]); x.beginPath(); x.ellipse(lx, 224, 70, 12, 0, 0, Math.PI * 2); x.fill();
  }
  // barista detrás de la barra: se mueve entre la máquina y las tazas
  { const bx = lerp(700, 800, (Math.sin(t * 1.3) + 1) / 2);
    x.save(); x.translate(bx, 1036); x.scale(0.72, 0.72);
    x.fillStyle = lineal(-60, 0, 60, 0, [[0, '#2f2f36'], [1, '#18181d']]); rr(-56, -360, 112, 380, 40); x.fill();
    x.fillStyle = '#c4564f'; rr(-46, -300, 92, 320, 20); x.fill();
    const lim = Math.sin(t * 7) * 0.08, cy = -190 + Math.sin(t * 7) * 6;
    x.fillStyle = '#ffffff'; rr(-24, cy - 24, 48, 50, 8); x.fill(); x.fillStyle = '#f2ece0'; rr(-30, cy + 6, 60, 26, 8); x.fill();
    for (const sg of [-1, 1]) { x.save(); x.translate(sg * 52, -330); x.rotate(sg * (0.42 + lim)); x.fillStyle = '#2f2f36'; rr(-14, 0, 28, 150, 14); x.fill(); x.fillStyle = PIEL[1]; x.beginPath(); x.arc(0, 156, 18, 0, Math.PI * 2); x.fill(); x.restore(); }
    x.fillStyle = radial(-10, -430, 6, 70, [[0, PIEL[0]], [1, PIEL[2]]]); x.beginPath(); x.arc(0, -420, 56, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#5a3a24'; x.beginPath(); x.arc(0, -436, 58, Math.PI, 0); x.fill();
    x.fillStyle = '#1b1714'; for (const d of [-20, 20]) { x.beginPath(); x.arc(d, -420, 6, 0, Math.PI * 2); x.fill(); }
    x.strokeStyle = '#7a3a2a'; x.lineWidth = 5; x.beginPath(); x.arc(0, -404, 14, 0.2, Math.PI - 0.2); x.stroke();
    x.restore(); }
  // barra con máquina de café y tazas
  x.fillStyle = lineal(0, 1010, 0, 1036, [[0, '#f4f1ea'], [1, '#c9c3b8']]); x.fillRect(560, 1010, 540, 26);
  x.fillStyle = lineal(0, 1036, 0, PISO, [[0, '#7a4a2c'], [1, '#4a2c1a']]); x.fillRect(580, 1036, 520, PISO - 1036);
  x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 4; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(600 + i * 90, 1050); x.lineTo(600 + i * 90, PISO - 10); x.stroke(); }
  x.fillStyle = lineal(860, 0, 1030, 0, [[0, '#d8dde2'], [0.5, '#9aa3ab'], [1, '#5f666e']]); rr(860, 860, 170, 150, 14); x.fill();
  x.fillStyle = '#2a2a30'; rr(880, 900, 130, 40, 8); x.fill(); x.fillStyle = C.rojo; x.beginPath(); x.arc(990, 880, 8, 0, Math.PI * 2); x.fill();
  for (let n = 0; n < 6; n++) { const vt = (t * 0.9 + n / 6) % 1; x.fillStyle = `rgba(255,255,255,${0.4 * (1 - vt)})`; x.beginPath(); x.arc(945 + Math.sin(vt * 8 + n) * 10, 990 - vt * 140, 8 + vt * 10, 0, Math.PI * 2); x.fill(); }
  for (const tx of [650, 720]) { x.fillStyle = lineal(tx - 22, 0, tx + 22, 0, [[0, '#ffffff'], [1, '#cfcac0']]); rr(tx - 22, 962, 44, 48, 8); x.fill(); x.fillStyle = '#5a3420'; x.beginPath(); x.ellipse(tx, 966, 18, 5, 0, 0, Math.PI * 2); x.fill(); }
  // piso de duela clara con rayo de sol
  x.fillStyle = lineal(0, PISO, 0, H, [[0, '#a87a52'], [0.5, '#8a6040'], [1, '#4a3020']]); x.fillRect(0, PISO, W, H - PISO);
  x.strokeStyle = 'rgba(0,0,0,0.22)'; x.lineWidth = 3;
  for (let i = -8; i <= 8; i++) { x.beginPath(); x.moveTo(W / 2 + i * 80, PISO); x.lineTo(W / 2 + i * 300, H); x.stroke(); }
  x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = lineal(vx, vy, 600, 1800, [[0, 'rgba(255,240,200,0.22)'], [1, 'rgba(255,240,200,0)']]);
  x.beginPath(); x.moveTo(vx, vy + vh); x.lineTo(vx + vw, vy + vh); x.lineTo(760, 1850); x.lineTo(120, 1850); x.fill(); x.restore();
  planta(980, 1330, 0.85, t, '#e9dccb');
}
// celular grande con la app de publicar (inserto)
function celularPublica(t) {
  if (t < R.pub - 0.45) return;
  const k = clamp(resorte(t - R.pub + 0.45, 10, 0.55), 0, 1.08), cx = 830, cy = 1060, w = 300, h = 560;
  x.save(); x.translate(cx, cy + (1 - k) * 260); x.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); x.rotate(0.05 * (1 - k)); x.globalAlpha = clamp(k * 2);
  x.fillStyle = 'rgba(0,0,0,0.35)'; rr(-w / 2 + 10, -h / 2 + 22, w, h, 46); x.fill();
  x.fillStyle = lineal(-w / 2, 0, w / 2, 0, [[0, '#3a3a44'], [1, '#0c0c10']]); rr(-w / 2, -h / 2, w, h, 46); x.fill();
  x.fillStyle = lineal(0, -h / 2, 0, h / 2, [[0, '#ffffff'], [1, '#eceae4']]); rr(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 32); x.fill();
  x.fillStyle = '#0c0c10'; rr(-40, -h / 2 + 24, 80, 18, 9); x.fill();
  // miniatura del video con él a cuadro
  x.fillStyle = lineal(0, -200, 0, 60, [[0, '#ffd98a'], [1, '#f0a85a']]); rr(-110, -210, 220, 270, 20); x.fill();
  x.fillStyle = '#1c1c22'; x.beginPath(); x.moveTo(-60, 60); x.quadraticCurveTo(0, -20, 60, 60); x.fill();
  x.fillStyle = PIEL[1]; x.beginPath(); x.arc(0, -60, 38, 0, Math.PI * 2); x.fill(); x.fillStyle = '#141110'; x.beginPath(); x.arc(0, -78, 40, Math.PI, 0); x.fill();
  const listo = t >= R.listo, prog = clamp((t - R.sube) / (R.listo - R.sube));
  x.font = '800 40px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (t < R.sube) {
    const ap = t >= R.pub && t < R.pub + 0.14 ? 0.93 : 1;
    x.save(); x.translate(0, 150); x.scale(ap, ap); x.fillStyle = lineal(0, -46, 0, 46, [[0, C.rojoLuz], [1, C.rojo]]); rr(-118, -46, 236, 92, 46); x.fill(); x.fillStyle = '#fff'; x.fillText('PUBLICAR', 0, 3); x.restore();
  } else if (!listo) {
    x.fillStyle = '#1c1c22'; x.fillText('SUBIENDO', 0, 120);
    x.fillStyle = '#ddd8ce'; rr(-110, 160, 220, 24, 12); x.fill(); x.fillStyle = lineal(-110, 0, 110, 0, [[0, '#46c46a'], [1, '#2f9a4f']]); rr(-110, 160, Math.max(24, 220 * prog), 24, 12); x.fill();
  } else {
    const kk = clamp(resorte(t - R.listo, 12, 0.5), 0, 1.1);
    x.save(); x.translate(0, 130); x.scale(kk, kk); x.fillStyle = '#2f9a4f'; x.beginPath(); x.arc(0, 0, 44, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(-20, 2); x.lineTo(-4, 18); x.lineTo(22, -14); x.stroke(); x.restore();
    x.fillStyle = '#2f9a4f'; x.font = '800 36px Inter'; x.fillText('¡PUBLICADO!', 0, 214);
  }
  x.textAlign = 'left'; x.restore();
}

// ---------- escena 4: calle de día ----------
const FACH = [[-30, 300, '#f2d6c4', 3], [260, 260, '#cfe0d2', 2], [510, 300, '#f0e0b0', 3], [800, 300, '#d8d0e8', 2]];
function calle(t) {
  x.fillStyle = lineal(0, 0, 0, 900, [[0, '#62b6ea'], [1, '#dff1f7']]); x.fillRect(0, 0, W, 1330);
  for (let i = 0; i < 4; i++) { const cx = ((i * 330 + t * (14 + i * 4)) % 1500) - 200, cy = 170 + (i % 2) * 120; x.fillStyle = 'rgba(255,255,255,0.95)'; for (const [dx, dy, r] of [[0, 0, 50], [46, -22, 44], [92, 0, 48], [-40, 10, 34], [134, 10, 34]]) { x.beginPath(); x.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); x.fill(); } x.fillStyle = 'rgba(160,190,220,0.3)'; x.fillRect(cx - 74, cy + 14, 240, 30); }
  // fachadas con ventanas, toldos y tiendas
  FACH.forEach(([fx, fw, col, pisos], i) => {
    const top = 520 - i % 2 * 60;
    x.fillStyle = lineal(fx, 0, fx + fw, 0, [[0, col], [0.85, col], [1, '#00000030']]); x.fillRect(fx, top, fw, 1250 - top);
    x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(fx, top, fw, 16);
    for (let p = 0; p < pisos; p++) for (let k = 0; k < 2; k++) {
      const wx = fx + 40 + k * (fw - 150), wy = top + 60 + p * 170;
      if (wy > 960) continue;
      x.fillStyle = lineal(0, wy, 0, wy + 110, [[0, '#a9d4ee'], [1, '#5f8fb5']]); rr(wx, wy, 70, 110, 6); x.fill();
      x.fillStyle = 'rgba(255,255,255,0.55)'; x.fillRect(wx + 8, wy + 8, 14, 60);
      x.fillStyle = '#ffffffcc'; x.fillRect(wx - 6, wy + 110, 82, 10);
      if ((i + p + k) % 2 === 0) for (let f = 0; f < 4; f++) { x.fillStyle = [C.rojo, '#f2c230', '#ff8fb0', C.rojo][f]; x.beginPath(); x.arc(wx + 10 + f * 17, wy + 104, 9, 0, Math.PI * 2); x.fill(); }
    }
    // toldo de rayas y vitrina
    const ty = 1000; for (let s = 0; s < 8; s++) { x.fillStyle = s % 2 ? '#ffffff' : [C.rojo, '#3f7cc4', '#3e8f55', C.rojo][i]; x.beginPath(); x.moveTo(fx + s * fw / 8, ty); x.lineTo(fx + (s + 1) * fw / 8, ty); x.lineTo(fx + (s + 1) * fw / 8 + 4, ty + 70); x.lineTo(fx + s * fw / 8 + 4, ty + 70); x.fill(); }
    x.fillStyle = lineal(0, 1070, 0, 1250, [[0, '#3a2a22'], [1, '#22160f']]); x.fillRect(fx + 20, 1080, fw - 40, 170);
    x.fillStyle = 'rgba(255,214,140,0.5)'; x.fillRect(fx + 30, 1090, fw - 60, 70);
  });
  // árbol con copa en capas que se mece
  const tx = 930, mece = Math.sin(t * 1.2) * 8;
  x.fillStyle = lineal(tx - 20, 0, tx + 20, 0, [[0, '#7a5434'], [1, '#3e2a1a']]); x.fillRect(tx - 18, 760, 36, 520);
  for (const [dx, dy, r, c] of [[-90, 720, 130, '#2f7a45'], [80, 700, 140, '#2f7a45'], [0, 600, 160, '#3e8f55'], [-60, 640, 110, '#5aad6a'], [70, 600, 100, '#6fc27a']]) { x.fillStyle = radial(tx + dx + mece - r * 0.3, dy - r * 0.3, 10, r * 1.2, [[0, c], [1, '#1e5233']]); x.beginPath(); x.arc(tx + dx + mece, dy, r, 0, Math.PI * 2); x.fill(); }
  // banqueta, guarnición y calle
  x.fillStyle = lineal(0, 1250, 0, 1700, [[0, '#e2dbcf'], [1, '#b9b0a2']]); x.fillRect(0, 1250, W, 450);
  x.strokeStyle = 'rgba(0,0,0,0.12)'; x.lineWidth = 3; for (let i = -8; i <= 8; i++) { x.beginPath(); x.moveTo(W / 2 + i * 90, 1250); x.lineTo(W / 2 + i * 220, 1700); x.stroke(); } for (let i = 0; i < 5; i++) { const y = 1270 + i * i * 14 + i * 40; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
  x.fillStyle = '#f4f1ea'; x.fillRect(0, 1700, W, 24); x.fillStyle = '#9a948a'; x.fillRect(0, 1724, W, 16);
  x.fillStyle = lineal(0, 1740, 0, H, [[0, '#55535c'], [1, '#3a3940']]); x.fillRect(0, 1740, W, H - 1740);
  x.fillStyle = '#e8c04a'; for (let i = 0; i < 6; i++) x.fillRect(i * 200 + 40, 1850, 110, 14);
}
// gente que lo reconoce y lo saluda (siluetas con volumen, sin contorno)
function vecino(px, py, s, ropa, pelo, saluda, t, fase) {
  x.save(); x.translate(px, py); x.scale(s, s);
  sombraContacto(0, 4, 70, 12, 0.4);
  x.fillStyle = '#2a2a34'; rr(-34, -170, 30, 172, 12); x.fill(); rr(4, -170, 30, 172, 12); x.fill();
  x.fillStyle = lineal(-60, 0, 60, 0, [[0, ropa[0]], [1, ropa[1]]]); rr(-58, -360, 116, 210, 40); x.fill();
  const a = saluda ? Math.sin(t * 12 + fase) * 0.35 : 0;
  x.save(); x.translate(52, -330); x.rotate(saluda ? -2.4 + a : 0.15); x.fillStyle = ropa[1]; rr(-14, 0, 28, 150, 14); x.fill(); x.fillStyle = PIEL[1]; x.beginPath(); x.arc(0, 156, 18, 0, Math.PI * 2); x.fill(); x.restore();
  x.save(); x.translate(-52, -330); x.rotate(-0.15); x.fillStyle = ropa[1]; rr(-14, 0, 28, 150, 14); x.fill(); x.fillStyle = PIEL[1]; x.beginPath(); x.arc(0, 156, 18, 0, Math.PI * 2); x.fill(); x.restore();
  x.fillStyle = radial(-14, -430, 6, 70, [[0, PIEL[0]], [1, PIEL[2]]]); x.beginPath(); x.arc(0, -420, 58, 0, Math.PI * 2); x.fill();
  x.fillStyle = pelo; x.beginPath(); x.arc(0, -436, 60, Math.PI, 0); x.fill();
  x.fillStyle = '#1b1714'; for (const d of [-20, 20]) { x.beginPath(); x.arc(d, -420, 6, 0, Math.PI * 2); x.fill(); }
  x.strokeStyle = '#7a3a2a'; x.lineWidth = 5; x.beginPath(); x.arc(0, -404, 16, 0.2, Math.PI - 0.2); x.stroke();
  x.restore();
}


// ---------- fondo vivo (12-dic, Abrahán): animales y gente que hacen su vida; cada quien en su carril de profundidad ----------
// gato de perfil (mira a la derecha; m = -1 lo voltea). pose: 'camina', 'sentado', 'erizado'. (px, py) = patas en el piso.
function gato2d(px, py, s, pose, m, t) {
  x.save(); x.translate(px, py); x.scale(s * m, s);
  sombraContacto(0, 2, 70, 10, 0.4);
  const cuerpo = lineal(0, -110, 0, -20, [[0, '#f0a65a'], [1, '#b8702c']]), f = Math.floor(t * 8) % 2 ? 1 : -1, eriz = pose === 'erizado';
  x.strokeStyle = '#c47a34'; x.lineWidth = 14; x.lineCap = 'round';
  x.beginPath(); x.moveTo(-60, -70); x.quadraticCurveTo(eriz ? -80 : -110, eriz ? -170 : -100, eriz ? -66 : -96, eriz ? -200 : -150 + Math.sin(t * 4) * 12); x.stroke();
  if (pose === 'sentado') {
    x.fillStyle = cuerpo; x.beginPath(); x.ellipse(-10, -58, 48, 58, -0.2, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#c47a34'; rr(14, -70, 16, 70, 8); x.fill(); rr(-2, -64, 16, 64, 8); x.fill();
  } else {
    const sw = eriz ? 0 : f * 14, alto = eriz ? 70 : 52;
    x.fillStyle = '#a8642a'; for (const lx of [-46, 40]) { rr(lx + sw * (lx < 0 ? 1 : -1), -alto, 16, alto, 8); x.fill(); }
    x.fillStyle = cuerpo; x.beginPath();
    if (eriz) { x.moveTo(-66, -alto); x.quadraticCurveTo(0, -alto - 110, 66, -alto); x.closePath(); }
    else x.ellipse(0, -alto - 22, 74, 30, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = '#c47a34'; for (const lx of [-34, 52]) { rr(lx - sw * (lx < 0 ? 1 : -1), -alto, 16, alto, 8); x.fill(); }
  }
  const hx = pose === 'sentado' ? 20 : 74, hy = pose === 'sentado' ? -120 : eriz ? -150 : -104;
  x.fillStyle = radial(hx - 8, hy - 10, 4, 40, [[0, '#f6b46a'], [1, '#c47a34']]);
  for (const d of [-18, 18]) { x.beginPath(); x.moveTo(hx + d - 12, hy - 20); x.lineTo(hx + d, hy - 52); x.lineTo(hx + d + 12, hy - 20); x.fill(); }
  x.beginPath(); x.arc(hx, hy, 32, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#1b1714'; x.beginPath(); x.arc(hx + 14, hy - 6, eriz ? 8 : 5, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#e2707a'; x.beginPath(); x.arc(hx + 30, hy + 4, 4, 0, Math.PI * 2); x.fill();
  x.restore();
}
// persona de fondo caminando (siluetas con volumen); dir = 1 a la derecha, -1 a la izquierda
function paseante(px, py, s, ropa, pelo, dir, t, extra) {
  x.save(); x.translate(px, py); x.scale(s * dir, s);
  sombraContacto(0, 4, 70, 12, 0.35);
  const f = Math.sin(t * 9) * 0.35;
  for (const [a, c] of [[f, '#20202a'], [-f, '#2a2a34']]) { x.save(); x.translate(0, -170); x.rotate(a); x.fillStyle = c; rr(-15, 0, 30, 172, 12); x.fill(); x.fillStyle = '#f4f1ea'; rr(-16, 156, 44, 20, 8); x.fill(); x.restore(); }
  x.fillStyle = lineal(-60, 0, 60, 0, [[0, ropa[0]], [1, ropa[1]]]); rr(-56, -360, 112, 210, 40); x.fill();
  x.save(); x.translate(0, -330); x.rotate(-f * 0.8); x.fillStyle = ropa[1]; rr(-14, 0, 28, 150, 14); x.fill(); x.fillStyle = PIEL[1]; x.beginPath(); x.arc(0, 156, 18, 0, Math.PI * 2); x.fill(); x.restore();
  x.fillStyle = radial(10, -430, 6, 70, [[0, PIEL[0]], [1, PIEL[2]]]); x.beginPath(); x.arc(0, -420, 56, 0, Math.PI * 2); x.fill();
  x.fillStyle = pelo; x.beginPath(); x.arc(-6, -436, 58, Math.PI * 0.95, Math.PI * 2.05); x.fill();
  x.fillStyle = '#1b1714'; x.beginPath(); x.arc(28, -420, 6, 0, Math.PI * 2); x.fill();
  if (extra) extra();
  x.restore();
}
function perro2d(px, py, s, dir, t) {
  x.save(); x.translate(px, py); x.scale(s * dir, s);
  sombraContacto(0, 2, 70, 10, 0.35);
  const f = Math.floor(t * 9) % 2 ? 12 : -12;
  x.fillStyle = '#8a5a34'; rr(-44 + f, -56, 16, 56, 8); x.fill(); rr(38 - f, -56, 16, 56, 8); x.fill();
  x.fillStyle = lineal(0, -110, 0, -40, [[0, '#d69a60'], [1, '#a86c3a']]); x.beginPath(); x.ellipse(0, -78, 72, 30, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#b8794a'; rr(-34 - f, -56, 16, 56, 8); x.fill(); rr(48 + f, -56, 16, 56, 8); x.fill();
  x.strokeStyle = '#a86c3a'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(-66, -90); x.lineTo(-90, -126 + Math.sin(t * 14) * 8); x.stroke();
  x.fillStyle = radial(76, -120, 4, 44, [[0, '#e2a870'], [1, '#a86c3a']]); x.beginPath(); x.arc(70, -116, 34, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(104, -104, 26, 16, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#6b4020'; x.beginPath(); x.ellipse(52, -110, 12, 28, 0.4, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#1b1714'; x.beginPath(); x.arc(82, -124, 5, 0, Math.PI * 2); x.fill(); x.beginPath(); x.arc(128, -106, 7, 0, Math.PI * 2); x.fill();
  x.restore();
}
function coche(px, py, s, dir, color) {
  x.save(); x.translate(px, py); x.scale(s * dir, s);
  sombraContacto(0, 4, 260, 22, 0.45);
  x.fillStyle = lineal(0, -230, 0, -40, [[0, color[0]], [1, color[1]]]);
  x.beginPath(); x.moveTo(-250, -60); x.lineTo(-240, -140); x.quadraticCurveTo(-150, -150, -110, -150); x.lineTo(-60, -230); x.lineTo(120, -230); x.lineTo(190, -150); x.quadraticCurveTo(250, -140, 256, -100); x.lineTo(256, -60); x.closePath(); x.fill();
  x.fillStyle = lineal(0, -220, 0, -150, [[0, '#cfe8f6'], [1, '#7fb4d6']]); x.beginPath(); x.moveTo(-40, -216); x.lineTo(30, -216); x.lineTo(30, -156); x.lineTo(-90, -156); x.closePath(); x.fill(); x.beginPath(); x.moveTo(46, -216); x.lineTo(112, -216); x.lineTo(164, -156); x.lineTo(46, -156); x.closePath(); x.fill();
  for (const wx of [-150, 150]) { x.fillStyle = '#1b1b20'; x.beginPath(); x.arc(wx, -50, 48, 0, Math.PI * 2); x.fill(); x.fillStyle = '#b9c0c6'; x.beginPath(); x.arc(wx, -50, 20, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = '#ffe9a8'; rr(236, -122, 20, 22, 6); x.fill();
  x.restore();
}
// ---------- celular en las manos (se ve por detrás) ----------
function celularMano(M) {
  x.save(); x.translate(M[0], M[1] - 30); x.rotate(-0.08);
  x.fillStyle = lineal(-36, 0, 36, 0, [[0, '#3a3a44'], [1, '#0c0c10']]); rr(-38, -70, 76, 140, 14); x.fill();
  x.fillStyle = '#1c1c22'; rr(-24, -58, 26, 26, 8); x.fill(); x.fillStyle = '#4a5260'; x.beginPath(); x.arc(-11, -45, 7, 0, Math.PI * 2); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.12)'; rr(-34, -66, 10, 120, 5); x.fill();
  x.restore();
}

let CEL = [CX, 1100];
const TIPOS = ['corazon', 'mensaje', 'seguidor', 'corazon', 'mensaje'];
const DESTINOS = [[130, 820], [230, 640], [850, 640], [950, 820], [900, 1020]];
function icono(tipo, cx, cy, s) {
  x.fillStyle = C.rojo; x.strokeStyle = C.rojo; x.lineWidth = 8 * s; x.lineCap = 'round';
  if (tipo === 'corazon') { x.beginPath(); x.moveTo(cx, cy + 26 * s); x.bezierCurveTo(cx - 52 * s, cy - 8 * s, cx - 26 * s, cy - 46 * s, cx, cy - 18 * s); x.bezierCurveTo(cx + 26 * s, cy - 46 * s, cx + 52 * s, cy - 8 * s, cx, cy + 26 * s); x.fill(); }
  if (tipo === 'mensaje') { rr(cx - 34 * s, cy - 26 * s, 68 * s, 46 * s, 14 * s); x.fill(); x.beginPath(); x.moveTo(cx - 14 * s, cy + 18 * s); x.lineTo(cx - 24 * s, cy + 34 * s); x.lineTo(cx + 2 * s, cy + 18 * s); x.fill(); x.fillStyle = '#fff'; for (const d of [-14, 0, 14]) { x.beginPath(); x.arc(cx + d * s, cy - 3 * s, 4.5 * s, 0, Math.PI * 2); x.fill(); } }
  if (tipo === 'seguidor') { x.beginPath(); x.arc(cx - 8 * s, cy - 14 * s, 15 * s, 0, Math.PI * 2); x.fill(); x.beginPath(); x.arc(cx - 8 * s, cy + 30 * s, 30 * s, Math.PI, 0); x.fill(); x.beginPath(); x.moveTo(cx + 26 * s, cy - 18 * s); x.lineTo(cx + 26 * s, cy + 6 * s); x.moveTo(cx + 14 * s, cy - 6 * s); x.lineTo(cx + 38 * s, cy - 6 * s); x.stroke(); }
}
function reacciones(t) {
  R.reacciones.forEach((t0, i) => {
    if (t < t0) return;
    const [dx, dy] = DESTINOS[i], kx = resorte(t - t0, 10, 0.6), ky = clamp(resorte(t - t0 - 0.05, 7, 0.85), 0, 1);   // primero de lado (no tapa la cara), luego arriba
    const px = lerp(CEL[0], dx, kx) + Math.sin((t - t0) * 2.4 + i) * 4, py = lerp(CEL[1] - 70, dy, ky) + Math.sin((t - t0) * 1.7 + i * 2) * 8;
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
  if (t < R.salto) return;
  const k = t - R.salto;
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


// ---------- cámara por escena: empuje lento; golpe al grabar; temblor al aterrizar el salto ----------
function camara(t, i) {
  const a = E[i], b = i < 3 ? E[i + 1] : DUR;
  let s = lerp(1.0, 1.06, suave(tramo(t, a, b))), fx = 540;
  if (i === 0) { fx = 500; s += 0.05 * suave(tramo(t, 2.1, 3.1)); }
  if (i === 1) s += 0.05 * clamp(resorte(t - R.aprieta, 10, 0.6), 0, 1.1) * (1 - suave(tramo(t, R.aprieta + 0.8, b)));
  const k = t - (R.salto + 0.44), tiembla = i === 3 && k > 0 ? Math.exp(-k * 9) * Math.sin(k * 60) * 10 : 0;
  x.translate(W / 2, H / 2 + tiembla); x.scale(s, s); x.translate(-fx, -1000);
}
function vineta() { const v = x.createRadialGradient(W / 2, H * 0.48, H * 0.28, W / 2, H * 0.5, H * 0.8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.5)'); x.fillStyle = v; x.fillRect(0, 0, W, H); }
function escena(i, t) {
  x.save(); camara(t, i);
  if (i === 0) {
    cuarto(t, 0);
    { const gy = 1440, gs = 0.62;
      if (t >= 0.1 && t < R.miedo) gato2d(lerp(1120, 600, suave(tramo(t, 0.1, R.miedo))), gy, gs, 'camina', -1, t);
      else if (t >= R.miedo && t < R.miedo + 0.45) gato2d(600, gy - Math.sin(tramo(t, R.miedo, R.miedo + 0.45) * Math.PI) * 40, gs, 'erizado', -1, t);
      else if (t >= R.miedo + 0.45 && t < 1.6) gato2d(lerp(600, 1200, tramo(t, R.miedo + 0.45, 1.6)), gy, gs, 'camina', 1, t * 1.8);
      else if (t >= 2.0) gato2d(lerp(1200, 600, suave(tramo(t, 2.0, 2.8))), gy, gs, t < 2.8 ? 'camina' : 'sentado', -1, t); }
    tripie(t, 0, t > 0.2 && Math.floor(t * 2.5) % 2 === 0); persona(t, 0);
  }
  else if (i === 1) {
    const aro = nivelAro(t), rec = t > R.prende + 0.05 && Math.floor((t - R.prende) * 2) % 2 === 0;
    azotea(t);
    if (aro > 0) { x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = radial(ARO.x - 120, 1150, 40, 760, [[0, `rgba(255,214,160,${0.32 * aro})`], [1, 'rgba(255,214,160,0)']]); x.fillRect(0, 0, W, H); x.restore(); }
    tripie(t, aro, rec); persona(t, aro); polvo(t, aro);
  } else if (i === 2) { cafe(t); persona(t, 0); }
  else {
    calle(t);
    const sal = t > R.reacciones[1];
    { const u = tramo(t, E[3], DUR), px = lerp(-120, 1180, u); paseante(px, 1268, 0.46, ['#7b5ea7', '#5a4785'], '#b0a090', 1, t); perro2d(px + 110, 1270, 0.42, 1, t); }
    vecino(130, 1300, 0.62, ['#e8b54a', '#b98a2a'], '#3a2a22', sal, t, 0);
    vecino(790, 1290, 0.58, ['#3f7cc4', '#2a5a94'], '#8a5a34', t > R.reacciones[2], t, 1.7);
    persona(t, 0);
    { const u = tramo(t, 10.0, 11.3); if (u > 0 && u < 1) coche(lerp(1400, -360, u), 1880, 0.7, -1, ['#e8333a', '#9e1c22']); }
    reacciones(t); confeti(t);
  }
  x.restore();
  if (i === 0) { x.fillStyle = 'rgba(20,30,80,0.3)'; x.fillRect(0, 0, W, H); }
  if (i === 1) { x.fillStyle = 'rgba(110,40,90,0.08)'; x.fillRect(0, 0, W, H); }
  vineta();
  if (i === 2) celularPublica(t);
}
function cuadro(t) {
  x.setTransform(1, 0, 0, 1, 0, 0); x.filter = 'none'; x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  let corte = -1; for (let j = 1; j < 4; j++) if (t >= E[j] - TR / 2 && t < E[j] + TR / 2) corte = j;
  if (corte > 0) {
    const kk = suave((t - (E[corte] - TR / 2)) / TR);
    x.save(); x.translate(-Math.round(kk * W), 0); escena(corte - 1, Math.min(t, E[corte] - 0.001)); x.restore();
    x.save(); x.translate(Math.round((1 - kk) * W), 0); escena(corte, Math.max(t, E[corte])); x.restore();
    const f = Math.sin(kk * Math.PI); x.fillStyle = `rgba(255,255,255,${0.55 * f})`;
    for (let n = 0; n < 22; n++) { const y = azar(n * 3 + corte) * H, l = (200 + azar(n + 7) * 500) * f, xx = ((azar(n + 11) * W - kk * 1600) % W + W) % W; x.fillRect(xx, y, l, 4 + (n % 3) * 3); }
  } else { let i = 0; while (i < 3 && t >= E[i + 1]) i++; escena(i, t); }
  x.globalAlpha = 1; x.filter = 'none'; rotulo(t);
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
