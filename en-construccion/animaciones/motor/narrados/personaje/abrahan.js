// Abrahán en papel (propuesta 12-dic-2026). Personaje propio, 2D recortado con borde blanco, sacado de sus fotos reales
// (3-marca-personal/personaje-abrahan/fotos y hoja-real.jpg). Rasgos que tienen que reconocerse:
// pelo negro grueso con raya al centro y fleco de cortina hasta las cejas, cara ancha de mejillas llenas, cejas gruesas
// y rectas, párpado relajado, sin barba (solo sombra de bigote), cuello grueso, hombros anchos y brazos fuertes sin ser
// fisicoculturista, playera negra y jeans.
// Uso: dibujaAbrahan(ctx, opciones) en un lienzo de AW x AH (o el doble con escala 2); recorteAbrahan() le pone el borde.
import { C, clamp, lienzo, conBorde } from '../escena/papel-kit.js';

export const AW = 470, AH = 590, AX = 235, APIE = 556, BAJA = 30;   // BAJA: todo baja 30 px para que la cabeza grande quepa
const T = C.tinta, LW = 7;
export const LOOK = {
  piel: '#e4b08a', pielOsc: '#c99470', pelo: '#1b1613', peloLuz: '#3d342e', playera: '#1f1f24', playeraLuz: '#34343c', playeraOsc: '#141417',
  jeans: '#41618c', jeansOsc: '#33507a', tenis: '#f2eee6', suela: '#2b2b30', iris: '#3b2418', labio: '#c27b6c',
};
const L = LOOK;

const camino = f => { const p = new Path2D(); f(p); return p; };
function silueta(x, figs, ancho = LW) {
  x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = T; x.lineWidth = ancho * 2;
  for (const f of figs) x.stroke(f.p);
  for (const f of figs) { x.fillStyle = f.c; x.fill(f.p); }
}
function trazo(x, pts, ancho, color, tinta = true) {
  const p = camino(q => { q.moveTo(...pts[0]); for (const P of pts.slice(1)) q.lineTo(...P); });
  x.lineJoin = 'round'; x.lineCap = 'round';
  if (tinta) { x.strokeStyle = T; x.lineWidth = ancho + LW * 2; x.stroke(p); }
  x.strokeStyle = color; x.lineWidth = ancho; x.stroke(p);
}
const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
// dos huesos: devuelve hombro/cadera S, codo/rodilla E y mano/pie H; «elige» decide hacia dónde dobla
function ik(S, H, L1, L2, elige) {
  const dx = H[0] - S[0], dy = H[1] - S[1], d0 = Math.hypot(dx, dy);
  const d = clamp(d0, Math.abs(L1 - L2) + 2, L1 + L2 - 0.5), base = Math.atan2(dy, dx);
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const [E1, E2] = [base + a, base - a].map(g => [S[0] + Math.cos(g) * L1, S[1] + Math.sin(g) * L1]);
  return { S, E: elige(E1, E2), H: [S[0] + Math.cos(base) * d, S[1] + Math.sin(base) * d] };
}
const masX = (s) => (a, b) => (s * a[0] >= s * b[0] ? a : b);     // dobla hacia +x (s=1) o -x (s=-1)
const masY = (a, b) => (a[1] >= b[1] ? a : b);                     // dobla hacia abajo

// ---------------------------------------------------------------- manos y piernas
function mano(x, H, dir, tipo, piel) {
  const [hx, hy] = H;
  if (tipo === 'apunta') {
    const fx = hx + Math.cos(dir) * 34, fy = hy + Math.sin(dir) * 34;
    trazo(x, [[hx, hy], [fx, fy]], 11, piel);
  }
  silueta(x, [{ p: camino(q => q.arc(hx, hy, 16, 0, Math.PI * 2)), c: piel }]);
  if (tipo === 'puno') { x.strokeStyle = 'rgba(27,23,20,0.55)'; x.lineWidth = 3; for (const d of [-6, 1, 8]) { x.beginPath(); x.moveTo(hx + d, hy - 9); x.lineTo(hx + d, hy - 2); x.stroke(); } }
}
// el brazo se dibuja en dos partes: hombro y manga (detrás del torso, para que salga de la playera) y antebrazo con mano
// manga corta con boca: redonda en el hombro y abierta (recta y más ancha que el brazo) donde sale el brazo,
// así el arranque del brazo siempre queda adentro de la manga, en cualquier pose
function manga(x, S, E, color) {
  const dx = E[0] - S[0], dy = E[1] - S[1], d = Math.hypot(dx, dy) || 1, u = [dx / d, dy / d], n = [-u[1], u[0]], a = Math.atan2(dy, dx);
  const largo = Math.min(d * 0.5 + 6, d - 24), r0 = 23, r1 = 26, B = [S[0] + u[0] * largo, S[1] + u[1] * largo];
  const p = camino(q => {
    q.moveTo(S[0] + n[0] * r0, S[1] + n[1] * r0); q.arc(S[0], S[1], r0, a + Math.PI / 2, a + Math.PI * 1.5);
    q.lineTo(B[0] - n[0] * r1, B[1] - n[1] * r1); q.lineTo(B[0] + n[0] * r1, B[1] + n[1] * r1); q.closePath();
  });
  x.save(); x.lineJoin = 'round'; x.strokeStyle = T; x.lineWidth = LW * 2; x.stroke(p); x.fillStyle = color; x.fill(p);
  // dobladillo de la manga
  x.strokeStyle = 'rgba(255,255,255,0.10)'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath();
  x.moveTo(B[0] - u[0] * 7 - n[0] * (r1 - 5), B[1] - u[1] * 7 - n[1] * (r1 - 5)); x.lineTo(B[0] - u[0] * 7 + n[0] * (r1 - 5), B[1] - u[1] * 7 + n[1] * (r1 - 5)); x.stroke();
  x.restore();
}
function brazoArriba(x, b, atras) {
  trazo(x, [b.S, b.E], 33, atras ? L.pielOsc : L.piel);
  manga(x, b.S, b.E, atras ? L.playeraOsc : L.playera);
}
function brazoAbajo(x, b, atras, tipo) {
  const piel = atras ? L.pielOsc : L.piel;
  trazo(x, [b.E, b.H], 30, piel);
  mano(x, b.H, Math.atan2(b.H[1] - b.E[1], b.H[0] - b.E[0]), tipo, piel);
}
function brazo(x, S, H, s, o, atras = false, tipo = null) {
  const b = ik(S, H, 76, 72, o.codo || masX(s));
  brazoArriba(x, b, atras); brazoAbajo(x, b, atras, tipo);
  return b;
}
function tenisFrente(x, fx, fy, atras) {
  silueta(x, [{ p: camino(q => q.roundRect(fx - 29, fy - 8, 58, 26, [12, 12, 8, 8])), c: atras ? '#d9d4ca' : L.tenis }]);
  x.fillStyle = L.suela; x.fillRect(fx - 28, fy + 10, 56, 7);
  x.strokeStyle = 'rgba(27,23,20,0.45)'; x.lineWidth = 3; x.beginPath(); x.moveTo(fx - 8, fy - 2); x.lineTo(fx + 8, fy - 2); x.moveTo(fx - 8, fy + 4); x.lineTo(fx + 8, fy + 4); x.stroke();
}
function tenisPerfil(x, fx, fy, atras) {
  silueta(x, [{ p: camino(q => { q.moveTo(fx - 22, fy + 16); q.lineTo(fx - 24, fy - 8); q.quadraticCurveTo(fx - 6, fy - 14, fx + 10, fy - 6); q.quadraticCurveTo(fx + 40, fy - 2, fx + 42, fy + 10); q.lineTo(fx + 40, fy + 16); q.closePath(); }), c: atras ? '#d9d4ca' : L.tenis }]);
  x.fillStyle = L.suela; x.fillRect(fx - 22, fy + 10, 62, 7);
}
function pierna(x, cadera, pie, o, atras, perfil) {
  const elige = perfil ? masX(o.mira0 || 1) : (o.rodilla || masX(cadera[0] < AX ? -1 : 1));
  const f = o.largoPierna || 1, b = ik(cadera, pie, 90 * f, 84 * f, elige);   // largoPierna: solo sentado, para alcanzar el piso
  trazo(x, [b.S, b.E, b.H], 42, atras ? L.jeansOsc : L.jeans);
  (perfil ? tenisPerfil : tenisFrente)(x, b.H[0], b.H[1] + 4, atras);
  return b;
}

// ---------------------------------------------------------------- ojos, cejas y boca
function ojo(x, cx, cy, w, h, modo, mira, piel) {
  const [mx, my] = mira;
  if (modo === 'feliz') { x.strokeStyle = T; x.lineWidth = 4.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - w, cy + 2); x.quadraticCurveTo(cx, cy - h * 1.4, cx + w, cy + 2); x.stroke(); return; }
  if (modo === 'cerrado') { x.strokeStyle = T; x.lineWidth = 4.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - w, cy); x.quadraticCurveTo(cx, cy + h * 0.5, cx + w, cy); x.stroke(); return; }
  // ojos simples como los de la demás gente de papel: óvalo negro, sin pestañas ni brillos
  const abierto = modo === 'abierto', rx = w * (abierto ? 0.5 : 0.44), ry = h * (abierto ? 0.95 : 0.8);
  x.fillStyle = T; x.beginPath(); x.ellipse(cx + mx * 0.5, cy + my * 0.4, rx, ry, 0, 0, Math.PI * 2); x.fill();
}
function ceja(x, ax, ay, bx, by, grueso) {
  x.fillStyle = L.pelo; x.beginPath(); x.moveTo(ax, ay - grueso * 0.55); x.lineTo(bx, by - grueso * 0.4); x.lineTo(bx, by + grueso * 0.35); x.lineTo(ax, ay + grueso * 0.55); x.closePath(); x.fill();
  x.strokeStyle = L.pelo; x.lineWidth = 3; x.lineJoin = 'round'; x.stroke();
}
function boca(x, mx, my, tipo, ancho = 1, t = 0) {
  x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = T;
  // sombra de bigote apenas (está rasurado)
  x.fillStyle = 'rgba(70,45,35,0.10)'; x.beginPath(); x.ellipse(mx, my - 8, 19 * ancho, 6, 0, 0, Math.PI * 2); x.fill();
  if (tipo === 'abierta' || tipo === 'sonrisa') {
    const a = (tipo === 'sonrisa' ? 21 : 14) * ancho, h = tipo === 'sonrisa' ? 19 : 11 + Math.abs(Math.sin(t * 17)) * 5, sube = tipo === 'sonrisa' ? 5 : 0;
    const p = camino(q => { q.moveTo(mx - a, my - 1 - sube); q.quadraticCurveTo(mx, my + 2, mx + a, my - 1 - sube); q.bezierCurveTo(mx + a * 0.8, my + h, mx - a * 0.8, my + h, mx - a, my - 1 - sube); q.closePath(); });
    x.fillStyle = '#5a1a1c'; x.fill(p);
    x.save(); x.clip(p); x.fillStyle = '#fbf8f0'; x.fillRect(mx - a, my - 8, a * 2, tipo === 'sonrisa' ? 13 : 8); x.fillStyle = '#c95b5b'; x.beginPath(); x.ellipse(mx, my + h - 2, a * 0.5, 6, 0, 0, Math.PI * 2); x.fill(); x.restore();
    x.lineWidth = 4; x.stroke(p);
  } else if (tipo === 'o') {
    x.fillStyle = '#5a1a1c'; x.beginPath(); x.ellipse(mx, my + 5, 8 * ancho, 11, 0, 0, Math.PI * 2); x.fill(); x.lineWidth = 4; x.stroke();
  } else if (tipo === 'triste') {
    x.lineWidth = 4; x.beginPath(); x.moveTo(mx - 13 * ancho, my + 6); x.quadraticCurveTo(mx, my - 3, mx + 13 * ancho, my + 6); x.stroke();
  } else if (tipo === 'ladeada') {
    x.lineWidth = 4; x.beginPath(); x.moveTo(mx - 12 * ancho, my + 3); x.quadraticCurveTo(mx, my + 2, mx + 13 * ancho, my - 3); x.stroke();
  } else {
    x.fillStyle = 'rgba(194,123,108,0.55)'; x.beginPath(); x.ellipse(mx, my + 6, 11 * ancho, 4, 0, 0, Math.PI * 2); x.fill();
    x.lineWidth = 4; x.beginPath(); x.moveTo(mx - 15 * ancho, my); x.quadraticCurveTo(mx, my + 4, mx + 15 * ancho, my); x.stroke();
  }
}
// expresión -> ojos, cejas, boca
const CARAS = {
  neutral: { ojos: 'relajado', cejas: [0, 0], boca: 'neutral', mira: [0, 1] },
  habla: { ojos: 'relajado', cejas: [-2, -2], boca: 'abierta', mira: [0, 1] },
  sorpresa: { ojos: 'abierto', cejas: [-9, -9], boca: 'o', mira: [0, 0] },
  contento: { ojos: 'feliz', cejas: [-5, -5], boca: 'sonrisa', mira: [0, 0] },
  piensa: { ojos: 'relajado', cejas: [-8, 1], boca: 'ladeada', mira: [-3, -3] },
};

// ---------------------------------------------------------------- cabeza
// giro: 0 de frente, 1 tres cuartos (mira a la derecha), 2 perfil (mira a la derecha)
function cabeza(x, o, hy) {
  x.save(); x.translate(AX, hy + 62); x.scale(1.14, 1.14); x.translate(-AX, -(hy + 62));
  cabezaSola(x, o, hy); x.restore();
}
function cabezaSola(x, o, hy) {
  const giro = o.giro || 0, cara = { ...CARAS[o.cara || 'neutral'], ...(o.caraExtra || {}) };
  const mira = [cara.mira[0] + (o.mira || 0), cara.mira[1]], t = o.t || 0;
  const ey = hy + 2, my = hy + 42;
  if (giro === 2) return cabezaPerfil(x, o, hy, cara, t);
  const d = giro ? 16 : 0;                     // los rasgos se corren hacia donde mira
  // orejas
  const orejas = giro ? [-1] : [-1, 1];
  silueta(x, orejas.map(s => ({ p: camino(q => q.ellipse(AX + s * 61 + (giro ? 4 : 0), hy + 10, 11, 16, 0, 0, Math.PI * 2)), c: L.piel })));
  // cara ancha, de redonda a cuadrada, mejillas llenas
  const fz = camino(q => {
    q.moveTo(AX - 58, hy - 30); q.bezierCurveTo(AX - 61, hy + 18, AX - 54, hy + 44, AX - 30 + d * 0.2, hy + 61);
    q.quadraticCurveTo(AX + d * 0.5, hy + 73, AX + 30 + d * 0.4, hy + 60); q.bezierCurveTo(AX + 53, hy + 44, AX + 60, hy + 18, AX + 58, hy - 30);
    q.bezierCurveTo(AX + 56, hy - 72, AX - 56, hy - 72, AX - 58, hy - 30); q.closePath();
  });
  silueta(x, [{ p: fz, c: L.piel }]);
  x.save(); x.clip(fz);
  x.fillStyle = 'rgba(150,80,45,0.16)'; x.beginPath(); x.ellipse(AX + 52 - (giro ? 0 : 0), hy + 16, 22, 64, 0, 0, Math.PI * 2); x.fill();   // lado en sombra
  x.fillStyle = 'rgba(225,120,95,0.18)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(AX + s * 33 + d * (s > 0 ? 0.9 : 0.6), hy + 28, 11, 7, 0, 0, Math.PI * 2); x.fill(); }
  x.restore();
  // pelo (foto real): raya al centro, frente libre en arco, mechones abiertos que caen a los lados hasta media oreja
  // y terminan en puntas, volumen arriba. Nada de casco: la silueta se abre a los lados y la frente queda a la vista.
  const r = d * 0.9, p0 = r * 0.3;
  const pelo = camino(q => {
    q.moveTo(AX - 50 + p0, hy - 4); q.lineTo(AX - 56 + p0, hy + 8); q.lineTo(AX - 61, hy - 1); q.lineTo(AX - 69, hy + 10);
    q.bezierCurveTo(AX - 72, hy - 22, AX - 64, hy - 58, AX - 40, hy - 70);
    q.bezierCurveTo(AX - 26, hy - 78, AX - 10, hy - 79, AX - 2 + p0, hy - 74); q.lineTo(AX + 4 + p0, hy - 84);
    q.bezierCurveTo(AX + 16, hy - 80, AX + 30, hy - 78, AX + 42, hy - 70);
    q.bezierCurveTo(AX + 64, hy - 58, AX + 72, hy - 22, AX + 69, hy + 10);
    q.lineTo(AX + 61, hy - 1); q.lineTo(AX + 56 + p0, hy + 8); q.lineTo(AX + 50 + p0, hy - 4);
    q.lineTo(AX + 43, hy - 12); q.bezierCurveTo(AX + 44, hy - 42, AX + 24 + r, hy - 58, AX + 5 + r, hy - 60);
    q.lineTo(AX + r, hy - 66); q.lineTo(AX - 5 + r, hy - 60);
    q.bezierCurveTo(AX - 24 + r, hy - 58, AX - 44, hy - 42, AX - 43, hy - 12); q.closePath();
  });
  silueta(x, [{ p: pelo, c: L.pelo }]);
  x.save(); x.clip(pelo); x.strokeStyle = L.peloLuz; x.lineWidth = 2.6; x.lineCap = 'round';
  for (const s of [-1, 1]) for (const k of [0, 1]) { x.beginPath(); x.moveTo(AX + r + s * (6 + k * 6), hy - 68 - k * 4); x.bezierCurveTo(AX + r + s * (30 + k * 8), hy - 62 + k * 2, AX + s * (50 + k * 6) + p0, hy - 36, AX + s * (58 + k * 3) + p0, hy - 4 - k * 8); x.stroke(); }
  x.restore();
  // ojos y cejas (el de atrás se encoge en tres cuartos)
  const ojos = [[-1, AX - 22 + d * 0.9, 13], [1, AX + 22 + d * 1.1, giro ? 9.5 : 13]];
  for (const [s, ex, w] of ojos) {
    ojo(x, ex, ey, w, 9, cara.ojos, [mira[0] + (giro ? 2 : 0), mira[1]], L.piel);
    const sube = cara.cejas[s < 0 ? 0 : 1];
    // cejas gruesas y rectas, pegadas al ojo y con la punta de afuera un poco abajo: insinúan el párpado caído
    ceja(x, ex - s * 8, ey - 14 + sube - (cara.inclina || 0) + (cara.ojos === 'feliz' ? 2 : 0), ex + s * (w + 3), ey - 13 + sube + (cara.inclina || 0) * 0.4, 7);
  }
  // nariz recta de punta redonda
  const nx = AX + d * 1.15;
  x.strokeStyle = 'rgba(27,23,20,0.45)'; x.lineWidth = 3; x.lineCap = 'round';
  x.beginPath(); x.moveTo(nx + 5, ey + 4); x.quadraticCurveTo(nx + 8, ey + 14, nx + 7, ey + 21); x.stroke();
  x.strokeStyle = T; x.lineWidth = 3.6; x.beginPath(); x.moveTo(nx - 9, ey + 25); x.quadraticCurveTo(nx, ey + 31, nx + 9 + (giro ? 3 : 0), ey + 24); x.stroke();
  boca(x, AX + d * 1.0, my, cara.boca, giro ? 0.85 : 1, t);
}
function cabezaPerfil(x, o, hy, cara, t) {
  const ey = hy + 2;
  const fz = camino(q => {
    q.moveTo(AX + 40, hy - 46); q.quadraticCurveTo(AX + 47, hy - 28, AX + 48, hy - 12);
    q.quadraticCurveTo(AX + 52, hy - 4, AX + 56, hy + 6); q.quadraticCurveTo(AX + 66, hy + 16, AX + 60, hy + 22); q.quadraticCurveTo(AX + 54, hy + 25, AX + 51, hy + 26);
    q.quadraticCurveTo(AX + 55, hy + 32, AX + 52, hy + 38); q.quadraticCurveTo(AX + 54, hy + 44, AX + 50, hy + 50);
    q.quadraticCurveTo(AX + 50, hy + 62, AX + 38, hy + 66); q.quadraticCurveTo(AX + 10, hy + 70, AX - 6, hy + 60);
    q.lineTo(AX - 22, hy + 44); q.bezierCurveTo(AX - 62, hy + 30, AX - 64, hy - 56, AX - 4, hy - 66); q.quadraticCurveTo(AX + 30, hy - 66, AX + 40, hy - 46); q.closePath();
  });
  silueta(x, [{ p: fz, c: L.piel }]);
  x.save(); x.clip(fz); x.fillStyle = 'rgba(150,80,45,0.14)'; x.beginPath(); x.ellipse(AX - 10, hy + 40, 40, 22, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = 'rgba(225,120,95,0.18)'; x.beginPath(); x.ellipse(AX + 26, hy + 28, 11, 7, 0, 0, Math.PI * 2); x.fill(); x.restore();
  silueta(x, [{ p: camino(q => q.ellipse(AX - 12, hy + 12, 11, 16, 0, 0, Math.PI * 2)), c: L.piel }]);
  x.strokeStyle = 'rgba(27,23,20,0.45)'; x.lineWidth = 3; x.beginPath(); x.arc(AX - 12, hy + 12, 6, -1.2, 1.4); x.stroke();
  // perfil: pegado a la nuca, volumen arriba de la frente peinado hacia atrás, mechón al frente que deja libre la frente
  // y mechón lateral que baja delante de la oreja hasta media oreja
  const pelo = camino(q => {
    q.moveTo(AX - 30, hy + 16); q.lineTo(AX - 38, hy + 22);
    q.bezierCurveTo(AX - 60, hy + 2, AX - 60, hy - 46, AX - 32, hy - 70);
    q.bezierCurveTo(AX - 14, hy - 82, AX + 20, hy - 86, AX + 42, hy - 78); q.lineTo(AX + 48, hy - 84);
    q.quadraticCurveTo(AX + 62, hy - 70, AX + 60, hy - 52); q.quadraticCurveTo(AX + 62, hy - 36, AX + 53, hy - 27);
    q.quadraticCurveTo(AX + 44, hy - 40, AX + 28, hy - 40);
    q.quadraticCurveTo(AX + 16, hy - 26, AX + 9, hy - 2); q.lineTo(AX + 5, hy + 10); q.lineTo(AX - 1, hy + 1);
    q.quadraticCurveTo(AX - 12, hy - 6, AX - 22, hy + 4); q.lineTo(AX - 26, hy + 12); q.closePath();
  });
  silueta(x, [{ p: pelo, c: L.pelo }]);
  x.save(); x.clip(pelo); x.strokeStyle = L.peloLuz; x.lineWidth = 2.6; x.lineCap = 'round';
  for (const k of [0, 1, 2]) { x.beginPath(); x.moveTo(AX - 14 + k * 10, hy - 80 + k * 2); x.quadraticCurveTo(AX + 30 + k * 4, hy - 74 + k * 6, AX + 50 - k * 10, hy - 36 + k * 4); x.stroke(); }
  x.restore();
  const mira = cara.mira, ex = AX + 38;
  if (cara.ojos === 'feliz' || cara.ojos === 'cerrado') ojo(x, ex, ey, 8, 6, cara.ojos, [0, 0], L.piel);
  else { const ab = cara.ojos === 'abierto'; x.fillStyle = T; x.beginPath(); x.ellipse(ex + 3 + mira[0] * 0.3, ey + mira[1] * 0.3, ab ? 5 : 4.2, ab ? 8 : 6.5, 0, 0, Math.PI * 2); x.fill(); }
  const sube = cara.cejas[1];
  ceja(x, AX + 28, ey - 15 + sube, AX + 48, ey - 13 + sube, 7);
  // boca de perfil
  const bx = AX + 50, by = hy + 36;
  x.lineCap = 'round'; x.strokeStyle = T;
  if (cara.boca === 'abierta' || cara.boca === 'sonrisa' || cara.boca === 'o') {
    const h = cara.boca === 'sonrisa' ? 10 : 6 + Math.abs(Math.sin(t * 17)) * 4;
    x.fillStyle = '#5a1a1c'; x.beginPath(); x.moveTo(bx + 3, by - 3); x.lineTo(bx - 12, by - (cara.boca === 'sonrisa' ? 5 : 1)); x.lineTo(bx + 2, by + h); x.closePath(); x.fill(); x.lineWidth = 3.5; x.stroke();
  } else { x.lineWidth = 4; x.beginPath(); x.moveTo(bx - 10, by + 1); x.lineTo(bx + 3, by); x.stroke(); }
}

// ---------------------------------------------------------------- cuerpo
// o: { vista: 'frente'|'tres'|'perfil', cara, mira, t, oy (agacharse/sentarse), der/izq: [x,y] de cada mano relativo
//      al centro (frente/tres) o absolutas en perfil, manoDer/manoIzq: 'apunta'|'puno'|null, pies: [[x,y],[x,y]],
//      sentado, rebote, extra(x) para dibujar utilería encima de las piernas y debajo de las manos }
export function dibujaAbrahan(x, o) {
  x.save(); x.translate(0, BAJA); dibujaCuerpo(x, o); x.restore();
}
function dibujaCuerpo(x, o) {
  const vista = o.vista || 'frente', oy = (o.oy || 0) + (o.rebote || 0), hy = 104 + oy, giro = vista === 'perfil' ? 2 : vista === 'tres' ? 1 : 0;
  const ho = { ...o, giro };
  if (vista === 'perfil') return cuerpoPerfil(x, ho, oy, hy);
  const tres = vista === 'tres', sx = tres ? 10 : 0;
  const caderas = [[AX - 26 + sx * 0.6, 338 + oy], [AX + 26 + sx * 1.2, 338 + oy]];
  const pies = o.pies || [[AX - 30, APIE - BAJA - 14], [AX + 30, APIE - BAJA - 14]];
  const hombros = [[AX - 70 + (tres ? 4 : 0), 206 + oy], [AX + 70 + (tres ? -10 : 0), 206 + oy]];
  const der = o.der || [62, 330], izq = o.izq || [-62, 330];
  if (o.antes) o.antes(x, oy);
  // el brazo de atrás (en tres cuartos el derecho de la pantalla) va detrás del torso
  if (tres && !o.derEncima) brazo(x, hombros[1], [AX + der[0], der[1] + oy], 1, o, true, o.manoDer);
  // piernas (la que está más arriba va atrás)
  const ordenP = pies[0][1] < pies[1][1] ? [0, 1] : [1, 0];
  for (const i of ordenP) pierna(x, caderas[i], pies[i], o, tres && i === 1, false);
  // brazos de adelante: hombro y manga detrás del torso, antebrazo encima
  const cerca = [];
  if (!tres || o.derEncima) cerca.push([ik(hombros[1], [AX + der[0], der[1] + oy], 76, 72, o.codo || masX(1)), o.manoDer]);
  cerca.push([ik(hombros[0], [AX + izq[0], izq[1] + oy], 76, 72, o.codoIzq || masX(-1)), o.manoIzq]);
  // cadera de mezclilla y torso con playera negra
  silueta(x, [{ p: camino(q => q.roundRect(AX - 58 + sx * 0.5, 316 + oy, 116 - (tres ? 8 : 0), 40, 14)), c: L.jeans }]);
  const torso = camino(q => {
    const a = tres ? -72 : -75, b = tres ? 62 : 75;
    q.moveTo(AX - 30 + sx, 174 + oy); q.bezierCurveTo(AX + a + 22, 174 + oy, AX + a, 186 + oy, AX + a, 214 + oy);
    q.bezierCurveTo(AX + a + 6, 262 + oy, AX + a + 14, 300 + oy, AX + a + 16, 336 + oy); q.quadraticCurveTo(AX + sx, 344 + oy, AX + b - 16, 336 + oy);
    q.bezierCurveTo(AX + b - 14, 300 + oy, AX + b - 6, 262 + oy, AX + b, 214 + oy); q.bezierCurveTo(AX + b, 186 + oy, AX + b - 22, 174 + oy, AX + 30 + sx, 174 + oy);
    q.quadraticCurveTo(AX + sx, 192 + oy, AX - 30 + sx, 174 + oy); q.closePath();
  });
  // cuello grueso
  silueta(x, [{ p: camino(q => q.roundRect(AX - 26 + sx, hy + 40, 52, 196 + oy - hy - 40, 12)), c: L.piel }]);
  silueta(x, [{ p: torso, c: L.playera }]);
  x.save(); x.clip(torso);
  x.fillStyle = 'rgba(255,255,255,0.05)'; x.beginPath(); x.ellipse(AX - 36 + sx, 232 + oy, 22, 44, 0.2, 0, Math.PI * 2); x.fill();
  x.fillStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.ellipse(AX + 86, 260 + oy, 34, 120, 0, 0, Math.PI * 2); x.fill();
  x.strokeStyle = 'rgba(255,255,255,0.10)'; x.lineWidth = 3; x.lineCap = 'round';
  x.beginPath(); x.moveTo(AX - 46 + sx, 250 + oy); x.quadraticCurveTo(AX - 22 + sx, 262 + oy, AX - 4 + sx, 254 + oy); x.moveTo(AX + 4 + sx, 254 + oy); x.quadraticCurveTo(AX + 22 + sx, 262 + oy, AX + 44 + sx, 250 + oy); x.stroke();
  x.restore();
  x.strokeStyle = '#3a3a42'; x.lineWidth = 5; x.beginPath(); x.moveTo(AX - 28 + sx, 177 + oy); x.quadraticCurveTo(AX + sx, 195 + oy, AX + 28 + sx, 177 + oy); x.stroke();
  for (const [bb] of cerca) brazoArriba(x, bb, false);   // brazo encima del torso y la manga encima del brazo
  if (o.extra) o.extra(x, oy);
  cabeza(x, ho, hy);
  for (const [bb, tipo] of cerca) brazoAbajo(x, bb, false, tipo);
}
function cuerpoPerfil(x, o, oy, hy) {
  const S = [AX - 2, 198 + oy], cad = [AX - 6, 336 + oy];
  const pies = o.pies || [[AX - 4, APIE - BAJA - 16], [AX + 6, APIE - BAJA - 16]];
  const manos = o.manos || [[AX + 8, 330 + oy], [AX - 2, 332 + oy]];        // [cerca, lejos]
  const codo = o.codo || masX(-1);
  if (o.antes) o.antes(x, oy);
  // lejos: brazo y pierna en tono más oscuro, detrás de todo
  brazo(x, [S[0] + 6, S[1] - 2], manos[1], -1, { codo }, true, o.manoLejos);
  pierna(x, cad, pies[1], { mira0: 1, largoPierna: o.largoPierna }, true, true);
  pierna(x, [cad[0] - 2, cad[1] + 2], pies[0], { mira0: 1, largoPierna: o.largoPierna }, false, true);
  silueta(x, [{ p: camino(q => q.roundRect(AX - 38, 316 + oy, 74, 40, 14)), c: L.jeans }]);
  silueta(x, [{ p: camino(q => q.roundRect(AX - 16, hy + 36, 38, 196 + oy - hy - 36, 12)), c: L.piel }]);
  const torso = camino(q => {
    q.moveTo(AX - 24, 176 + oy); q.bezierCurveTo(AX - 46, 186 + oy, AX - 44, 262 + oy, AX - 38, 338 + oy);
    q.quadraticCurveTo(AX, 344 + oy, AX + 36, 336 + oy); q.bezierCurveTo(AX + 40, 296 + oy, AX + 52, 236 + oy, AX + 40, 196 + oy);
    q.quadraticCurveTo(AX + 30, 178 + oy, AX + 16, 176 + oy); q.quadraticCurveTo(AX - 4, 184 + oy, AX - 24, 176 + oy); q.closePath();
  });
  silueta(x, [{ p: torso, c: L.playera }]);
  x.save(); x.clip(torso); x.fillStyle = L.playeraLuz; x.beginPath(); x.ellipse(AX + 30, 234 + oy, 16, 40, 0.1, 0, Math.PI * 2); x.fill(); x.restore();
  if (o.extra) o.extra(x, oy);
  cabeza(x, o, hy);
  brazo(x, S, manos[0], -1, { codo }, false, o.manoCerca);
}

// recorte con borde blanco y canto (como toda la gente de papel). escala 2 para que se vea nítido.
export function recorteAbrahan(o, escala = 2) {
  const cv = lienzo(AW * escala, AH * escala), x = cv.getContext('2d'); x.scale(escala, escala); dibujaAbrahan(x, o);
  return conBorde(cv, 9 * escala);
}
