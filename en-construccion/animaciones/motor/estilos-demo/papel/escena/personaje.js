// Personaje del estilo «Papel», pulido el 10-dic-2026 (pedido de Abrahán: «personajes más pulidos, sin muñecos
// deformes ni cosas encimadas»). Proporción chibi tipo libro pop-up: cabeza grande, cuerpo corto, mangas sin costuras.
// - Brazos con cinemática inversa de dos huesos: la mano va a un punto y el codo se acomoda; el brazo NUNCA se estira.
// - Cada grupo (piernas, torso, cabeza, brazo) se contornea como UNA silueta: sin rayas internas entre piezas.
// - La pose nerviosa rasca la nuca por DETRÁS de la cabeza: la mano nunca tapa la cara.
// Uso: const p = crearPersonaje(LOOKS.coach); p.dibujar(pose, t) -> p.lienzo (sin borde; el borde lo pone conBorde).
import { C, clamp, lerp, suave, lienzo } from './papel-kit.js';

export const PW = 720, PH = 900, CX = 360, PISO = 868;
const L1 = 108, L2 = 102, MANGA = 58, CONTORNO = 12, MANO = 30;
const HOMBRO = [108, 392];

export const LOOKS = {
  coach: { sudadera: C.rojo, sudaderaSombra: '#c4262d', puno: C.rojoOsc, piel: '#efbf98', pielSombra: '#dea27c',
    pelo: '#241a15', pantalon: '#34343b', zapato: C.tinta, suela: C.hueso, cordon: C.hueso },
  // Abrahán (personaje base, 11-dic): camiseta negra lisa, jeans oscuros, tenis blancos, raya al centro con fleco de
  // cortina, rasurado. Ver 3-marca-personal/personaje-abrahan/PERSONAJE.md.
  abrahan: { sudadera: '#24242a', sudaderaSombra: '#17171b', puno: '#17171b', piel: '#ebb892', pielSombra: '#d89c74',
    pelo: '#17120f', pantalon: '#2b3140', zapato: '#f4f1ea', suela: '#cfc9bd', cordon: C.hueso, camiseta: true, raya: true },
};

// Manos en coordenadas del lado DERECHO de la pantalla (x hacia afuera desde el centro, y absoluta).
// El lado izquierdo es el espejo. detras: el brazo va detrás de la cabeza y el torso.
export const BRAZOS = {
  abajo: { mano: [122, 592] },
  nuca: { mano: [158, 198], detras: true },
  panza: { mano: [-22, 532] },
  boton: { mano: [290, 262] },
  gesto: { mano: [186, 432] },
  gesto2: { mano: [196, 512] },
  arriba: { mano: [178, 176] },
};

// ---------- linea de tiempo de poses ----------
// claves: [[t, { der, izq, cejas, boca, mira, sudor }], ...] ; los brazos se mezclan en `mezcla` segundos
export function poseEn(claves, t, mezcla = 0.22) {
  let i = 0; while (i < claves.length - 1 && t >= claves[i + 1][0]) i++;
  const [t1, b] = claves[i], a = i > 0 ? claves[i - 1][1] : b;
  const k = suave((t - t1) / mezcla);
  // la mano gira alrededor del hombro (ángulo y distancia), no en línea recta: el brazo nunca se dobla raro a la mitad
  const polar = m => [Math.atan2(m[1] - HOMBRO[1], m[0] - HOMBRO[0]), Math.hypot(m[0] - HOMBRO[0], m[1] - HOMBRO[1])];
  const brazo = lado => {
    const A = BRAZOS[a[lado] || 'abajo'], B = BRAZOS[b[lado] || 'abajo'];
    const [angA, dA] = polar(A.mano), [angB0, dB] = polar(B.mano);
    let angB = angB0; while (angB - angA > Math.PI) angB -= 2 * Math.PI; while (angA - angB > Math.PI) angB += 2 * Math.PI;
    const ang = lerp(angA, angB, k), d = lerp(dA, dB, k);
    return { mano: [HOMBRO[0] + Math.cos(ang) * d, HOMBRO[1] + Math.sin(ang) * d], detras: (k < 0.5 ? A : B).detras || false };
  };
  return {
    der: brazo('der'), izq: brazo('izq'),
    cejas: b.cejas || 'neutra', boca: b.boca || 'plana', sudor: lerp(a.sudor || 0, b.sudor || 0, k),
    mira: lerp(a.mira || 0, b.mira || 0, k),
  };
}

// ---------- cinemática inversa ----------
function brazoIK(lado, mano, oy = 0) {
  const s = lado === 'der' ? 1 : -1;
  const S = [CX + s * HOMBRO[0], HOMBRO[1] + oy], T = [CX + s * mano[0], mano[1]];
  let dx = T[0] - S[0], dy = T[1] - S[1]; const d0 = Math.hypot(dx, dy);
  const d = clamp(d0, Math.abs(L1 - L2) + 2, L1 + L2 - 1), base = Math.atan2(dy, dx);
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  // de los dos codos posibles se queda el que va hacia AFUERA del cuerpo
  const codos = [base + a, base - a].map(ang => [S[0] + Math.cos(ang) * L1, S[1] + Math.sin(ang) * L1]);
  const E = s * codos[0][0] >= s * codos[1][0] ? codos[0] : codos[1];
  const H = [S[0] + Math.cos(base) * d, S[1] + Math.sin(base) * d];
  return { S, E, H };
}

// ---------- dibujo ----------
function silueta(x, figuras, color, ancho = CONTORNO) {
  // contorno de todas las figuras juntas y luego el relleno: un solo borde por grupo
  x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = C.tinta; x.lineWidth = ancho * 2;
  for (const f of figuras) x.stroke(f.p || f);
  for (const f of figuras) { x.fillStyle = f.c || color; x.fill(f.p || f); }
}
const camino = f => { const p = new Path2D(); f(p); return p; };

function dibujaBrazo(x, look, ik) {
  const { S, E, H } = ik;
  const manga = camino(p => { p.moveTo(...S); p.lineTo(...E); p.lineTo(...H); });
  x.lineJoin = 'round'; x.lineCap = 'round';
  x.strokeStyle = C.tinta; x.lineWidth = MANGA + CONTORNO * 2; x.stroke(manga);
  const mano = camino(p => p.arc(H[0], H[1], MANO, 0, Math.PI * 2));
  x.lineWidth = CONTORNO * 2; x.stroke(mano);
  if (look.camiseta) {
    // camiseta: brazo de piel (un poco más delgado que la manga) y manga corta solo en el primer 60 % del brazo
    x.strokeStyle = look.piel; x.lineWidth = MANGA - 8; x.stroke(manga);
    const v = [E[0] - S[0], E[1] - S[1]], m = [S[0] + v[0] * 0.62, S[1] + v[1] * 0.62];
    x.strokeStyle = C.tinta; x.lineWidth = MANGA + 10; x.lineCap = 'butt'; x.beginPath(); x.moveTo(...S); x.lineTo(...m); x.stroke();
    x.strokeStyle = look.sudadera; x.lineWidth = MANGA + 2; x.beginPath(); x.moveTo(...S); x.lineTo(m[0] - v[0] * 0.02, m[1] - v[1] * 0.02); x.stroke();
    x.lineCap = 'round'; x.fillStyle = look.piel; x.fill(mano);
    x.strokeStyle = C.tinta; x.lineWidth = 5; const u = [H[0] - E[0], H[1] - E[1]], n = Math.hypot(...u);
    x.beginPath(); x.arc(H[0] + u[0] / n * 6, H[1] + u[1] / n * 6, 15, Math.atan2(u[1], u[0]) + 0.6, Math.atan2(u[1], u[0]) + 1.9); x.stroke();
    return;
  }
  x.strokeStyle = look.sudadera; x.lineWidth = MANGA; x.stroke(manga);
  // puño de la manga: el ultimo tramo del antebrazo en rojo oscuro
  const u = [H[0] - E[0], H[1] - E[1]], n = Math.hypot(...u), q = [E[0] + u[0] * (1 - 26 / n), E[1] + u[1] * (1 - 26 / n)];
  x.strokeStyle = look.puno; x.lineCap = 'butt'; x.lineWidth = MANGA; x.beginPath(); x.moveTo(...q); x.lineTo(H[0] - u[0] * 6 / n, H[1] - u[1] * 6 / n); x.stroke();
  x.lineCap = 'round';
  x.fillStyle = look.piel; x.fill(mano);
  // pulgar
  x.strokeStyle = C.tinta; x.lineWidth = 5; x.beginPath(); x.arc(H[0] + u[0] / n * 6, H[1] + u[1] / n * 6, 15, Math.atan2(u[1], u[0]) + 0.6, Math.atan2(u[1], u[0]) + 1.9); x.stroke();
}

function dibujaPiernas(x, look) {
  const piernas = [-1, 1].map(s => camino(p => p.roundRect(CX + (s < 0 ? -72 : 12), 610, 60, 222, 22)));
  const zapatos = [-1, 1].map(s => camino(p => p.roundRect(CX + (s < 0 ? -104 : 10), 818, 94, 50, [26, 26, 14, 14])));
  silueta(x, [...piernas.map(p => ({ p, c: look.pantalon })), ...zapatos.map(p => ({ p, c: look.zapato }))]);
  x.strokeStyle = look.suela; x.lineWidth = 6; x.lineCap = 'round';
  for (const s of [-1, 1]) { const x0 = CX + (s < 0 ? -96 : 18); x.beginPath(); x.moveTo(x0, 858); x.lineTo(x0 + 78, 858); x.stroke(); }
}

function dibujaTorso(x, look, oy) {
  const torso = camino(p => {
    p.moveTo(CX - 122, 440 + oy); p.bezierCurveTo(CX - 124, 372 + oy, CX - 96, 350 + oy, CX - 60, 348 + oy);
    p.lineTo(CX + 60, 348 + oy); p.bezierCurveTo(CX + 96, 350 + oy, CX + 124, 372 + oy, CX + 122, 440 + oy);
    p.lineTo(CX + 116, 632); p.quadraticCurveTo(CX, 646, CX - 116, 632); p.closePath();
  });
  silueta(x, [torso], look.sudadera);
  x.save(); x.clip(torso);
  x.fillStyle = look.sudaderaSombra; x.beginPath(); x.ellipse(CX + 150, 520, 90, 220, 0, 0, Math.PI * 2); x.fill();   // sombra de volumen
  if (!look.camiseta) { x.fillStyle = look.puno; x.fillRect(CX - 130, 606, 260, 40); }                            // resorte de abajo
  x.restore();
  if (look.camiseta) {                                                                                             // cuello redondo
    x.strokeStyle = C.tinta; x.lineWidth = 6; x.lineCap = 'round';
    x.beginPath(); x.moveTo(CX - 118, 612); x.quadraticCurveTo(CX, 624, CX + 118, 612); x.stroke();
    silueta(x, [camino(p => p.ellipse(CX, 356 + oy, 70, 22, 0, 0, Math.PI * 2))], look.piel, 6);
    return;
  }
  x.strokeStyle = C.tinta; x.lineWidth = 6; x.lineCap = 'round';
  x.beginPath(); x.moveTo(CX - 118, 606); x.quadraticCurveTo(CX, 618, CX + 118, 606); x.stroke();
  x.beginPath(); x.moveTo(CX - 66, 606); x.lineTo(CX - 52, 540); x.quadraticCurveTo(CX, 528, CX + 52, 540); x.lineTo(CX + 66, 606); x.stroke(); // bolsa canguro
  // gorro (detras de la cabeza) y cordones
  silueta(x, [camino(p => p.ellipse(CX, 352 + oy, 92, 30, 0, 0, Math.PI * 2))], look.puno, 6);
  for (const s of [-1, 1]) {
    x.strokeStyle = C.tinta; x.lineWidth = 11; x.beginPath(); x.moveTo(CX + s * 24, 366 + oy); x.lineTo(CX + s * 28, 448 + oy); x.stroke();
    x.strokeStyle = look.cordon; x.lineWidth = 5; x.beginPath(); x.moveTo(CX + s * 24, 366 + oy); x.lineTo(CX + s * 28, 448 + oy); x.stroke();
  }
}

function dibujaCabeza(x, look, pose, oy, parpadeo) {
  const hy = 226 + oy, mx = pose.mira;
  const orejas = [-1, 1].map(s => camino(p => p.arc(CX + s * 136, hy + 18, 26, 0, Math.PI * 2)));
  silueta(x, orejas, look.piel, 10);
  x.strokeStyle = look.pielSombra; x.lineWidth = 6; for (const s of [-1, 1]) { x.beginPath(); x.arc(CX + s * 138, hy + 18, 11, 0, Math.PI * 2); x.stroke(); }
  const cara = camino(p => p.ellipse(CX, hy, 140, 134, 0, 0, Math.PI * 2));
  silueta(x, [cara], look.piel);
  x.save(); x.clip(cara); x.fillStyle = look.pielSombra; x.globalAlpha = 0.55;
  x.beginPath(); x.ellipse(CX + 120, hy + 30, 60, 150, 0, 0, Math.PI * 2); x.fill(); x.restore();
  const pelo = camino(p => {
    p.moveTo(CX - 142, hy + 4); p.bezierCurveTo(CX - 150, hy - 150, CX + 130, hy - 172, CX + 144, hy - 2);
    p.quadraticCurveTo(CX + 128, hy - 72, CX + 70, hy - 80); p.quadraticCurveTo(CX + 30, hy - 58, CX + 4, hy - 86);
    p.quadraticCurveTo(CX - 40, hy - 62, CX - 84, hy - 74); p.quadraticCurveTo(CX - 128, hy - 56, CX - 142, hy + 4); p.closePath();
  });
  if (look.raya) { dibujaPeloRaya(x, look, hy); dibujaCara(x, look, pose, hy, mx, parpadeo); return; }
  silueta(x, [pelo], look.pelo);
  x.strokeStyle = C.tinta; x.lineWidth = 9; x.lineCap = 'round';                                   // remolino
  x.fillStyle = look.pelo; x.beginPath(); x.moveTo(CX - 6, hy - 128); x.quadraticCurveTo(CX - 4, hy - 168, CX + 34, hy - 172); x.quadraticCurveTo(CX + 8, hy - 150, CX + 16, hy - 128); x.fill(); x.stroke();
  dibujaCara(x, look, pose, hy, mx, parpadeo);
}

// raya al centro con fleco de cortina que cae a los dos lados hasta las cejas, con volumen arriba
function dibujaPeloRaya(x, look, hy) {
  const pelo = camino(p => {
    p.moveTo(CX - 148, hy + 20); p.bezierCurveTo(CX - 186, hy - 196, CX + 186, hy - 196, CX + 148, hy + 20);
    p.quadraticCurveTo(CX + 136, hy - 18, CX + 116, hy - 24);                // patilla y punta derecha del fleco
    p.quadraticCurveTo(CX + 74, hy - 92, CX + 6, hy - 76);                   // fleco de cortina (arco) hasta la raya
    p.lineTo(CX - 6, hy - 76);
    p.quadraticCurveTo(CX - 74, hy - 92, CX - 116, hy - 24);
    p.quadraticCurveTo(CX - 136, hy - 18, CX - 148, hy + 20); p.closePath();
  });
  silueta(x, [pelo], look.pelo);
  x.strokeStyle = '#3a2d25'; x.lineWidth = 5; x.lineCap = 'round';           // brillo y mechones
  for (const s of [-1, 1]) {
    x.beginPath(); x.moveTo(CX + s * 14, hy - 150); x.quadraticCurveTo(CX + s * 80, hy - 150, CX + s * 122, hy - 92); x.stroke();
    x.beginPath(); x.moveTo(CX + s * 18, hy - 100); x.quadraticCurveTo(CX + s * 70, hy - 104, CX + s * 104, hy - 52); x.stroke();
  }
  x.strokeStyle = C.tinta; x.lineWidth = 6; x.beginPath(); x.moveTo(CX, hy - 168); x.lineTo(CX, hy - 80); x.stroke();   // raya
}

function dibujaCara(x, look, pose, hy, mx, parpadeo) {
  const feliz = pose.cejas === 'feliz';
  x.fillStyle = `rgba(232,51,58,${feliz ? 0.42 : 0.26})`;                                       // chapas
  for (const s of [-1, 1]) { x.beginPath(); x.ellipse(CX + s * 84 + mx * 0.7, hy + 58, 24, 13, 0, 0, Math.PI * 2); x.fill(); }
  const ey = hy + 14;
  x.fillStyle = C.tinta; x.strokeStyle = C.tinta; x.lineCap = 'round';
  for (const s of [-1, 1]) {
    const ex = CX + s * 50 + mx;
    if (parpadeo) { x.lineWidth = 8; x.beginPath(); x.arc(ex, ey - 4, 14, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke(); continue; }
    if (feliz && pose.boca === 'sonrisa') { x.lineWidth = 9; x.beginPath(); x.arc(ex, ey + 6, 16, 1.15 * Math.PI, 1.85 * Math.PI); x.stroke(); continue; }
    x.beginPath(); x.ellipse(ex, ey, 15, 25, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.arc(ex - 4, ey - 10, 5.5, 0, Math.PI * 2); x.fill(); x.fillStyle = C.tinta;
  }
  // cejas
  x.lineWidth = 9;
  for (const s of [-1, 1]) {
    const afuera = CX + s * 74 + mx, adentro = CX + s * 30 + mx;
    x.beginPath();
    if (pose.cejas === 'nerv') { x.moveTo(afuera, ey - 38); x.lineTo(adentro, ey - 52); }
    else if (feliz) { x.moveTo(afuera, ey - 40); x.quadraticCurveTo((afuera + adentro) / 2, ey - 60, adentro, ey - 44); }
    else { x.moveTo(afuera, ey - 44); x.lineTo(adentro, ey - 46); }
    x.stroke();
  }
  // boca
  const bx = CX + mx * 0.6, by = hy + 76;
  x.lineWidth = 7;
  if (pose.boca === 'nerv') {
    x.beginPath(); x.moveTo(bx - 24, by); x.bezierCurveTo(bx - 12, by - 9, bx - 2, by + 9, bx + 10, by); x.quadraticCurveTo(bx + 18, by - 6, bx + 24, by - 1); x.stroke();
  } else if (pose.boca === 'abierta' || pose.boca === 'sonrisa') {
    const ancho = pose.boca === 'sonrisa' ? 38 : 22, hondo = pose.boca === 'sonrisa' ? 40 : 10 + 24 * (pose.habla || 0);
    const boca = camino(p => { p.moveTo(bx - ancho, by - 8); p.quadraticCurveTo(bx, by - 12, bx + ancho, by - 8); p.bezierCurveTo(bx + ancho, by + hondo, bx - ancho, by + hondo, bx - ancho, by - 8); p.closePath(); });
    x.fillStyle = '#6b1d1f'; x.fill(boca);
    x.save(); x.clip(boca); x.fillStyle = '#e2707a'; x.beginPath(); x.ellipse(bx, by + hondo * 0.78, ancho * 0.62, hondo * 0.38, 0, 0, Math.PI * 2); x.fill();
    if (pose.boca === 'sonrisa') { x.fillStyle = '#fff'; x.fillRect(bx - ancho, by - 12, ancho * 2, 11); }
    x.restore(); x.lineJoin = 'round'; x.stroke(boca);
  } else {
    x.beginPath(); x.moveTo(bx - 14, by + 2); x.quadraticCurveTo(bx, by + 6, bx + 14, by + 2); x.stroke();
  }
  // gota de sudor (afuera de la cara, junto a la sien)
  if (pose.sudor > 0.05) {
    const s = pose.sudor, gx = CX - 166, gy = hy - 46 + (1 - s) * 10;
    x.save(); x.globalAlpha = clamp(s * 1.4, 0, 1); x.fillStyle = '#d7ecf6'; x.strokeStyle = C.tinta; x.lineWidth = 6;
    x.beginPath(); x.moveTo(gx, gy - 30); x.bezierCurveTo(gx + 20, gy - 4, gx + 18, gy + 16, gx, gy + 16); x.bezierCurveTo(gx - 18, gy + 16, gx - 20, gy - 4, gx, gy - 30); x.fill(); x.stroke();
    x.restore();
  }
}

export function crearPersonaje(look = LOOKS.coach) {
  const cv = lienzo(PW, PH);
  return {
    lienzo: cv,
    // pose: salida de poseEn + { habla, parpadeo }; vida: respiracion y temblor en pixeles
    dibujar(pose, { respira = 0, temblor = 0 } = {}) {
      const x = cv.getContext('2d'); x.clearRect(0, 0, PW, PH);
      x.save(); x.translate(temblor, 0);
      const oy = respira, ik = { der: brazoIK('der', pose.der.mano, oy), izq: brazoIK('izq', pose.izq.mano, oy) };
      for (const lado of ['der', 'izq']) if (pose[lado].detras) dibujaBrazo(x, look, ik[lado]);
      dibujaPiernas(x, look);
      dibujaTorso(x, look, oy);
      dibujaCabeza(x, look, pose, oy + (pose.habla || 0) * 3, pose.parpadeo);
      for (const lado of ['der', 'izq']) if (!pose[lado].detras) dibujaBrazo(x, look, ik[lado]);
      x.restore();
      return cv;
    },
  };
}
