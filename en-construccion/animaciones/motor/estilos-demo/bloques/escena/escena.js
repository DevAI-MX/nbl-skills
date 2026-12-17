// Prueba de 9 s del estilo «Personaje de bloques 3D que habla» (Estilo 2 del Scouter, 10-dic-2026).
// Misma historia que las pruebas de estilo: un coach nervioso aprieta grabar, se prende el aro, le llueven reacciones
// y festeja. Personaje y cuarto hechos de bloques en three.js; cara pintada en lienzo con boca movida por la voz.
// Todo es función pura del tiempo (cuadro(t)). Voz: voz de la Mac, SOLO para prueba interna.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { VOZ } from './datos.js';

const W = 1080, H = 1920, DUR = 9, FPS = 30;
window.DUR = DUR;
window.PROJECT = { audio: '' };
const C = {
  rojo: '#e8333a', rojoOsc: '#b8242b', tinta: '#1b1714', hueso: '#f3efe6', piel: '#f0c29c', pelo: '#2a1d16',
  pantalon: '#35353d', madera: '#a8774f', maderaOsc: '#7a5136', pared: '#efe6d6', verde: '#3f8a5a',
};
const T = { cae: 0.1, aprieta: 3.45, prende: 3.55, salto: 6.6 };
const SALIDAS = [5.0, 5.35, 5.7, 6.05, 6.4];

// ---------- utilidades ----------
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const tramo = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const suave = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const azar = i => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
const resorte = (dt, w = 11, z = 0.62) => dt <= 0 ? 0 : 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt);
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (f) f(c.getContext('2d'), w, h); return c; };
const textura = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ---------- renderer ----------
const out = document.getElementById('out'), ox = out.getContext('2d');
const gl = lienzo(W, H);
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#17120f');
const cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 60);

const mat = (color, rough = 0.78, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });
function bloque(padre, [w, h, d], color, pos, r = 0.02, rough) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), typeof color === 'string' ? mat(color, rough) : color);
  m.castShadow = true; m.receiveShadow = true; m.position.set(...pos); padre.add(m); return m;
}
const grupo = (padre, pos = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); padre.add(g); return g; };

// ---------- cuarto (diorama de bloques) ----------
const cuarto = grupo(scene);
const piezasCuarto = [];
const entra = (obj, t0) => { piezasCuarto.push({ obj, t0, y: obj.position.y, s: obj.scale.x }); return obj; };
const tablas = lienzo(512, 512, (x, w, h) => {
  x.fillStyle = C.madera; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? 'rgba(80,45,20,0.10)' : 'rgba(255,225,190,0.07)'; x.fillRect(0, i * h / 8, w, h / 8 - 3); x.fillStyle = 'rgba(60,35,20,0.45)'; x.fillRect(0, (i + 1) * h / 8 - 3, w, 3); }
});
const piso = new THREE.Mesh(new RoundedBoxGeometry(3.0, 0.2, 2.2, 3, 0.04),
  [mat(C.maderaOsc), mat(C.maderaOsc), new THREE.MeshStandardMaterial({ map: textura(tablas), roughness: 0.75 }), mat(C.maderaOsc), mat(C.maderaOsc), mat(C.maderaOsc)]);
piso.position.set(0, -0.1, 0); piso.receiveShadow = true; cuarto.add(piso);
bloque(cuarto, [3.0, 3.6, 0.14], C.pared, [0, 1.8, -1.03], 0.03);
// ventana de noche
const cielo = lienzo(600, 480, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#15161f'); g.addColorStop(1, '#2b2c3a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = C.hueso; x.fillRect(w * 0.68, h * 0.14, 64, 64);
  let xx = 0, i = 0;
  while (xx < w) {
    const bw = 50 + azar(i + 3) * 50, bh = h * (0.25 + azar(i + 7) * 0.35);
    x.fillStyle = i % 2 ? '#0e0e13' : '#1e1e27'; x.fillRect(xx, h - bh, bw, bh);
    for (let r = 0; r < 14; r++) for (let c = 0; c < 4; c++) if (azar(i * 91 + r * 7 + c) > 0.45 && h - bh + 12 + r * 18 < h - 8) { x.fillStyle = azar(i + r * 3 + c) < 0.12 ? C.rojo : '#f3e8cd'; x.fillRect(xx + 8 + c * (bw - 16) / 4, h - bh + 12 + r * 18, 8, 8); }
    xx += bw + 3; i++;
  }
});
const ventana = grupo(cuarto, [0.45, 1.42, -0.95]);
const vid = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.8), new THREE.MeshBasicMaterial({ map: textura(cielo) })); ventana.add(vid);
for (const [w, h, x, y] of [[1.1, 0.07, 0, 0.43], [1.1, 0.07, 0, -0.43], [0.07, 0.93, -0.52, 0], [0.07, 0.93, 0.52, 0], [0.045, 0.8, 0, 0], [1.0, 0.045, 0, 0]]) bloque(ventana, [w, h, 0.06], C.hueso, [x, y, 0.02], 0.012);

// repisa con libros y un cuadro
const repisa = grupo(cuarto, [-0.85, 1.12, -0.9]);
bloque(repisa, [0.62, 0.05, 0.2], C.maderaOsc, [0, 0, 0], 0.01);
[[C.rojo, -0.22, 0.26], [C.hueso, -0.13, 0.21], [C.tinta, -0.05, 0.24], [C.rojo, 0.04, 0.18]].forEach(([c, x, h]) => bloque(repisa, [0.07, h, 0.16], c, [x, 0.025 + h / 2, 0], 0.01));

const cuadroPared = grupo(cuarto, [-0.85, 1.6, -0.94]);
bloque(cuadroPared, [0.34, 0.4, 0.04], C.hueso, [0, 0, 0], 0.01); bloque(cuadroPared, [0.18, 0.18, 0.03], C.rojo, [0, 0, 0.02], 0.01);

// planta
const planta = grupo(cuarto, [-1.1, 0, -0.45]);
bloque(planta, [0.26, 0.26, 0.26], C.rojo, [0, 0.13, 0], 0.03);
[[0, 0.42, 0, 0.2], [-0.1, 0.58, 0.02, 0.15], [0.1, 0.6, -0.02, 0.14], [0.02, 0.74, 0, 0.12]].forEach(([x, y, z, s]) => bloque(planta, [s, s, s], C.verde, [x, y, z], 0.02, 0.7));

// tapete
bloque(cuarto, [1.2, 0.025, 0.9], C.rojo, [-0.07, 0.012, 0.25], 0.01);
// tripie con aro y celular (mira al personaje)
const tripie = grupo(cuarto, [0.4, 0, 0.5]); tripie.rotation.y = -0.75; tripie.scale.setScalar(0.7);
for (const a of [0, 2.1, 4.2]) { const pata = bloque(tripie, [0.03, 0.78, 0.03], C.tinta, [Math.sin(a) * 0.15, 0.36, Math.cos(a) * 0.15], 0.01); pata.rotation.set(-Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42); }
bloque(tripie, [0.035, 0.6, 0.035], C.tinta, [0, 0.95, 0], 0.01);
const aroMat = mat('#e9e3d8', 0.5, { emissive: new THREE.Color('#fff2dc'), emissiveIntensity: 0 });
const aro = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.035, 14, 48), aroMat); aro.position.set(0, 1.36, 0); aro.castShadow = true; tripie.add(aro);
bloque(tripie, [0.12, 0.22, 0.025], C.tinta, [0, 1.36, 0.01], 0.015);
const pantallaCv = lienzo(120, 220), pantallaTex = textura(pantallaCv);
const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.19), new THREE.MeshBasicMaterial({ map: pantallaTex })); pantalla.position.set(0, 1.36, 0.024); tripie.add(pantalla);
function dibujaPantalla(on, rec) {
  const x = pantallaCv.getContext('2d'); x.fillStyle = on ? '#3a3a46' : '#24242a'; x.fillRect(0, 0, 120, 220);
  x.fillStyle = rec ? C.rojo : '#d8d2c8'; x.beginPath(); x.arc(60, 180, 18, 0, Math.PI * 2); x.fill();
  if (rec) { x.fillStyle = C.rojo; x.fillRect(14, 16, 16, 16); }
  pantallaTex.needsUpdate = true;
}
dibujaPantalla(false, false);
entra(tripie, 0.3);
const luzAro = new THREE.PointLight('#fff4e2', 0, 3.5, 1.5); scene.add(luzAro);

// luces
const clave = new THREE.DirectionalLight('#ffe0bc', 2.4); clave.position.set(-2.4, 4.2, 3.0); clave.castShadow = true;
clave.shadow.mapSize.set(2048, 2048); Object.assign(clave.shadow.camera, { left: -2.5, right: 2.5, top: 3, bottom: -2, near: 0.5, far: 12 }); clave.shadow.radius = 5; clave.shadow.bias = -0.0005;
scene.add(clave);
const contra = new THREE.DirectionalLight('#9fb6ff', 0.9); contra.position.set(2.5, 2.5, -2); scene.add(contra);
scene.add(new THREE.HemisphereLight('#d7dcff', '#4a3324', 0.85));

// ---------- personaje de bloques ----------
const pers = grupo(scene, [-0.14, 0, 0.22]); pers.rotation.y = 0.28;
const piernas = grupo(pers);
for (const s of [-1, 1]) {
  bloque(piernas, [0.13, 0.27, 0.15], C.pantalon, [s * 0.08, 0.205, 0], 0.03);
  bloque(piernas, [0.15, 0.075, 0.22], C.tinta, [s * 0.08, 0.04, 0.03], 0.025);
  bloque(piernas, [0.152, 0.02, 0.222], C.hueso, [s * 0.08, 0.006, 0.03], 0.008);
}
const cuerpo = grupo(pers, [0, 0.32, 0]);
bloque(cuerpo, [0.44, 0.4, 0.27], C.rojo, [0, 0.2, 0], 0.05);
bloque(cuerpo, [0.45, 0.07, 0.28], C.rojoOsc, [0, 0.035, 0], 0.03);
bloque(cuerpo, [0.24, 0.1, 0.02], C.rojoOsc, [0, 0.12, 0.135], 0.01);
for (const s of [-1, 1]) bloque(cuerpo, [0.02, 0.1, 0.02], C.hueso, [s * 0.05, 0.31, 0.14], 0.006);
bloque(cuerpo, [0.32, 0.09, 0.16], C.rojoOsc, [0, 0.4, -0.07], 0.03); // gorro
const cabeza = grupo(cuerpo, [0, 0.4, 0]);
const pielMat = mat(C.piel, 0.7);
bloque(cabeza, [0.46, 0.42, 0.42], pielMat, [0, 0.23, 0], 0.07);
for (const s of [-1, 1]) bloque(cabeza, [0.05, 0.1, 0.08], pielMat, [s * 0.24, 0.22, 0], 0.02);
const peloMat = mat(C.pelo, 0.85);
bloque(cabeza, [0.47, 0.085, 0.43], peloMat, [0, 0.455, -0.005], 0.035);
bloque(cabeza, [0.47, 0.2, 0.08], peloMat, [0, 0.35, -0.18], 0.03);
for (const [x, w, h] of [[-0.15, 0.17, 0.075], [0.01, 0.15, 0.055], [0.15, 0.16, 0.085]]) bloque(cabeza, [w, h, 0.04], peloMat, [x, 0.44 - h / 2, 0.2], 0.015);
for (const s of [-1, 1]) bloque(cabeza, [0.03, 0.12, 0.18], peloMat, [s * 0.232, 0.36, -0.05], 0.012);
bloque(cabeza, [0.06, 0.08, 0.06], peloMat, [0.04, 0.51, 0.02], 0.02).rotation.z = -0.35; // remolino
const caraCv = lienzo(512, 512), caraTex = textura(caraCv);
const cara = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.44), new THREE.MeshStandardMaterial({ map: caraTex, transparent: true, roughness: 0.7 }));
cara.position.set(0, 0.22, 0.2105); cabeza.add(cara);
const brazos = {};
for (const s of [-1, 1]) {
  const hombro = grupo(cuerpo, [s * 0.27, 0.34, 0]);
  bloque(hombro, [0.12, 0.2, 0.13], C.rojo, [0, -0.08, 0], 0.035);
  const codo = grupo(hombro, [0, -0.19, 0]);
  bloque(codo, [0.115, 0.15, 0.125], C.rojo, [0, -0.06, 0], 0.035);
  bloque(codo, [0.12, 0.04, 0.13], C.rojoOsc, [0, -0.135, 0], 0.012);
  bloque(codo, [0.1, 0.1, 0.1], pielMat, [0, -0.2, 0], 0.03);
  brazos[s] = { hombro, codo };
}

// poses: [hombro x, hombro z, codo x, codo z] del brazo DERECHO de la pantalla; el izquierdo es espejo en z
const POSES = {
  abajo: [0, 0.1, 0, 0], nuca: [-0.25, 2.45, 0, 1.85], panza: [-0.75, -0.3, -1.35, 0], boton: [-0.95, 1.3, -0.2, 0],
  saludo: [0, 2.2, 0, 0.6], gesto: [-0.35, 0.45, -1.45, 0], gesto2: [-0.55, 0.25, -1.0, 0.35], arriba: [0, 2.75, 0, -0.35],
};
const GUION = [
  [0.0, { der: 'nuca', izq: 'panza', cara: 'nerv', sudor: 1, mira: 0.25 }],
  [2.3, { der: 'abajo', izq: 'abajo', cara: 'nerv', sudor: 0.4, mira: 0.35 }],
  [3.2, { der: 'boton', izq: 'abajo', cara: 'neutra', mira: 0.6 }],
  [3.75, { der: 'saludo', izq: 'gesto', cara: 'feliz', mira: 0 }],
  [4.6, { der: 'abajo', izq: 'gesto2', cara: 'neutra', mira: 0 }],
  [5.1, { der: 'gesto2', izq: 'gesto2', cara: 'sorpresa', mira: -0.1, arriba: 1 }],
  [6.42, { der: 'arriba', izq: 'arriba', cara: 'feliz', mira: 0 }],
];
function poseEn(t) {
  let i = 0; while (i < GUION.length - 1 && t >= GUION[i + 1][0]) i++;
  const [t1, b] = GUION[i], a = i ? GUION[i - 1][1] : b, k = suave((t - t1) / 0.24);
  const brazo = lado => POSES[a[lado]].map((v, j) => lerp(v, POSES[b[lado]][j], k));
  return { der: brazo('der'), izq: brazo('izq'), cara: b.cara, sudor: lerp(a.sudor || 0, b.sudor || 0, k), mira: lerp(a.mira || 0, b.mira || 0, k), arriba: lerp(a.arriba || 0, b.arriba || 0, k) };
}

function dibujaCara(t, pose, boca) {
  const x = caraCv.getContext('2d'); x.clearRect(0, 0, 512, 512);
  const parpadea = [1.5, 4.1, 8.2].some(b => t > b && t < b + 0.1), mx = pose.mira * 30, feliz = pose.cara === 'feliz', sorpresa = pose.cara === 'sorpresa';
  x.fillStyle = `rgba(232,51,58,${feliz ? 0.45 : 0.28})`; for (const s of [-1, 1]) x.fillRect(256 + s * 150 - 38 + mx * 0.6, 300, 76, 34);
  x.fillStyle = C.tinta;
  for (const s of [-1, 1]) {
    const ex = 256 + s * 96 + mx, ey = 230 - pose.arriba * 14;
    if (parpadea) { x.fillRect(ex - 30, ey + 8, 60, 12); continue; }
    if (feliz && t > T.salto - 0.2) { x.fillRect(ex - 32, ey + 4, 22, 14); x.fillRect(ex - 12, ey - 10, 24, 14); x.fillRect(ex + 10, ey + 4, 22, 14); continue; }
    const ew = sorpresa ? 52 : 44, eh = sorpresa ? 92 : 78;
    x.beginPath(); x.roundRect(ex - ew / 2, ey - eh / 2, ew, eh, 14); x.fill();
    x.fillStyle = '#fff'; x.fillRect(ex - ew / 2 + 8, ey - eh / 2 + 10, 14, 16); x.fillStyle = C.tinta;
  }
  for (const s of [-1, 1]) {   // cejas
    const bx = 256 + s * 96 + mx, by = 150 - pose.arriba * 16 - (sorpresa ? 14 : 0);
    x.save(); x.translate(bx, by); x.rotate(pose.cara === 'nerv' ? s * 0.28 : feliz ? -s * 0.12 : 0); x.fillRect(-42, -9, 84, 18); x.restore();
  }
  const mx2 = 256 + mx * 0.6, my = 372;
  if (boca > 0.04 || (feliz && t > T.salto)) {
    const abre = Math.max(boca, feliz && t > T.salto ? 0.55 : 0), w = feliz ? 150 : 110, h = 14 + 78 * abre;
    x.fillStyle = '#6b1d1f'; x.beginPath(); x.roundRect(mx2 - w / 2, my - 10, w, h, Math.min(24, h / 2)); x.fill();
    x.fillStyle = '#e2707a'; x.beginPath(); x.roundRect(mx2 - w / 3, my - 10 + h * 0.55, w * 0.66, h * 0.45, 12); x.fill();
    if (feliz) { x.fillStyle = '#fff'; x.fillRect(mx2 - w / 2 + 10, my - 10, w - 20, Math.min(16, h * 0.3)); }
  } else if (pose.cara === 'nerv') {
    for (let i = 0; i < 4; i++) x.fillRect(mx2 - 64 + i * 32, my + (i % 2 ? -8 : 4), 34, 12);
  } else {
    x.fillRect(mx2 - 40, my, 80, 14);
  }
  if (pose.sudor > 0.05) {
    x.save(); x.globalAlpha = clamp(pose.sudor * 1.4, 0, 1); x.fillStyle = '#cfe8f6'; x.strokeStyle = C.tinta; x.lineWidth = 7;
    const gx = 58, gy = 110 + (t % 1.2) * 30;
    x.beginPath(); x.moveTo(gx, gy - 36); x.lineTo(gx + 24, gy); x.lineTo(gx + 14, gy + 20); x.lineTo(gx - 14, gy + 20); x.lineTo(gx - 24, gy); x.closePath(); x.fill(); x.stroke(); x.restore();
  }
  caraTex.needsUpdate = true;
}

// ---------- reacciones: tarjetas de bloque que salen del celular ----------
function dibujaIcono(x, tipo, cx, cy, s, color) {
  x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = color; x.strokeStyle = color; x.lineCap = 'round';
  if (tipo === 'corazon') { x.beginPath(); x.moveTo(0, 30); x.bezierCurveTo(-58, -6, -36, -52, 0, -22); x.bezierCurveTo(36, -52, 58, -6, 0, 30); x.fill(); }
  else if (tipo === 'mensaje') { x.beginPath(); x.roundRect(-44, -36, 88, 62, 18); x.moveTo(-18, 24); x.lineTo(-30, 44); x.lineTo(2, 24); x.fill(); x.fillStyle = '#fff'; for (const d of [-20, 0, 20]) { x.beginPath(); x.arc(d, -5, 6.5, 0, Math.PI * 2); x.fill(); } }
  else { x.beginPath(); x.arc(-10, -16, 17, 0, Math.PI * 2); x.fill(); x.beginPath(); x.moveTo(-42, 34); x.quadraticCurveTo(-42, 4, -10, 4); x.quadraticCurveTo(22, 4, 22, 34); x.closePath(); x.fill(); x.lineWidth = 9; x.beginPath(); x.moveTo(36, -14); x.lineTo(36, 14); x.moveTo(22, 0); x.lineTo(50, 0); x.stroke(); }
  x.restore();
}
const TIPOS = ['corazon', 'mensaje', 'seguidor', 'corazon', 'mensaje'];
const DESTINOS = [[-0.52, 1.5], [-0.25, 1.7], [0.03, 1.8], [0.31, 1.7], [0.58, 1.5]];
const cartas = TIPOS.map(tipo => {
  const g = new THREE.Group(); scene.add(g);
  bloque(g, [0.24, 0.21, 0.05], '#fbfaf6', [0, 0, 0], 0.04, 0.5);
  const cv = lienzo(256, 224, x => dibujaIcono(x, tipo, 128, 118, 1.25, C.rojo));
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.19), new THREE.MeshBasicMaterial({ map: textura(cv), transparent: true }));
  cara.position.z = 0.026; g.add(cara); return g;
});

// ---------- cámara ----------
const CAMARA = [
  [0.0, [1.2, 2.5, 4.6], [0.0, 0.8, 0.0], 40],
  [1.6, [0.3, 1.35, 3.4], [-0.1, 0.9, 0.1], 40],
  [3.3, [0.7, 1.3, 3.5], [0.18, 0.92, 0.2], 42],
  [4.5, [0.15, 1.25, 3.0], [-0.12, 0.98, 0.15], 40],
  [5.6, [0.2, 1.5, 3.9], [0.0, 1.2, 0.0], 43],
  [9.0, [0.0, 1.55, 4.4], [0.05, 1.12, 0.0], 44],
];
function hermite(keys, t, get) {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(i - 1, 0)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(i + 2, keys.length - 1)];
  const u = clamp((t - k1[0]) / (k2[0] - k1[0]), 0, 1), dt = k2[0] - k1[0], v1 = get(k1), v2 = get(k2), v0 = get(k0), v3 = get(k3);
  return v1.map((_, j) => {
    const m1 = i === 0 ? 0 : (v2[j] - v0[j]) / (k2[0] - k0[0]) * dt, m2 = i + 2 >= keys.length ? 0 : (v3[j] - v1[j]) / (k3[0] - k1[0]) * dt, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * v1[j] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * v2[j] + (u3 - u2) * m2;
  });
}
const tmp = new THREE.Vector3();
const aPantalla = v => { tmp.copy(v).project(cam); return [(tmp.x * 0.5 + 0.5) * W, (-tmp.y * 0.5 + 0.5) * H]; };

// ---------- subtítulos: la frase completa, palabra que suena en rojo; nunca sobre la cara ----------
const SUB_Y = 1440, SUB_MAX = W - 2 * 80;
let subArriba = null; // borde de arriba del subtitulo dibujado en el ultimo cuadro (para el QA)
const FRASES = VOZ.frases.map(f => {
  const palabras = f.texto.split(' '), pesos = palabras.map(p => p.replace(/[^\p{L}]/gu, '').length + 1), total = pesos.reduce((a, b) => a + b, 0);
  let t = f.t0; return { ...f, palabras: palabras.map((p, i) => { const d = (f.t1 - f.t0) * pesos[i] / total, w = { p: p.toUpperCase(), t0: t, t1: t + d }; t += d; return w; }) };
});
function subtitulo(x, t) {
  subArriba = null;
  const f = FRASES.find(fr => t >= fr.t0 - 0.05 && t < fr.t1 + 0.35); if (!f) return;
  const k = resorte(t - f.t0 + 0.05, 16, 0.6), tam = 76;
  x.save(); x.font = `900 ${tam}px Inter`; x.textBaseline = 'middle'; x.lineJoin = 'round';
  const esp = x.measureText(' ').width, anchos = f.palabras.map(w => x.measureText(w.p).width);
  const lineas = [[]]; let ancho = 0;
  f.palabras.forEach((w, i) => { if (ancho + anchos[i] > SUB_MAX && lineas.at(-1).length) { lineas.push([]); ancho = 0; } lineas.at(-1).push(i); ancho += anchos[i] + esp; });
  subArriba = SUB_Y - lineas.length * tam * 0.56 - tam * 0.1;
  x.translate(W / 2, SUB_Y); x.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k); x.globalAlpha = clamp(k * 1.5, 0, 1);
  lineas.forEach((ids, li) => {
    const total = ids.reduce((s, i) => s + anchos[i], 0) + esp * (ids.length - 1);
    let cx = -total / 2; const cy = (li - (lineas.length - 1) / 2) * tam * 1.12;
    for (const i of ids) {
      const w = f.palabras[i], activa = t >= w.t0 && t < w.t1;
      if (activa) {
        x.fillStyle = C.rojo; x.strokeStyle = C.tinta; x.lineWidth = 8;
        x.beginPath(); x.roundRect(cx - 14, cy - tam * 0.58, anchos[i] + 28, tam * 1.12, 18); x.fill(); x.stroke();
      } else { x.strokeStyle = C.tinta; x.lineWidth = 16; x.strokeText(w.p, cx, cy); }
      x.fillStyle = '#ffffff'; x.fillText(w.p, cx, cy); cx += anchos[i] + esp;
    }
  });
  x.restore();
}

// ---------- cuadro ----------
let estadoCel = -1;
function cuadro(t) {
  t = clamp(t, 0, DUR - 1e-4);
  // el cuarto se arma: cada bloque cae a su lugar
  for (const p of piezasCuarto) { const k = resorte(t - p.t0, 12, 0.55); p.obj.position.y = p.y + (1 - clamp(k, 0, 1.15)) * 1.2; p.obj.scale.setScalar(p.s * clamp(0.4 + k * 0.6, 0.001, 1.08)); }
  // personaje: cae, respira, tiembla de nervios, toma aire, salta
  const kc = resorte(t - T.cae, 11, 0.5), caida = (1 - clamp(kc, 0, 1.2)) * 3.2;
  const respira = Math.sin(t * 2.4) * 0.006, tomaAire = Math.sin(tramo(t, 2.35, 2.95) * Math.PI) * 0.04;
  const kj = t - T.salto, aire = t > T.salto ? Math.max(0, Math.sin(clamp(kj / 0.44, 0, 1) * Math.PI)) : 0;
  const agacha = t < T.salto ? Math.sin(tramo(t, T.salto - 0.16, T.salto) * Math.PI) : 0;
  pers.position.y = caida + aire * 0.22;
  pers.position.x = -0.14 + (t < 2.3 ? (azar(Math.floor(t * 14)) - 0.5) * 0.008 : 0);
  pers.scale.set(1 + agacha * 0.04, 1 + respira + tomaAire - agacha * 0.08 + aire * 0.04, 1 + agacha * 0.04);
  const pose = poseEn(t), boca = VOZ.boca[clamp(Math.floor(t * FPS), 0, VOZ.boca.length - 1)];
  for (const [s, lado] of [[1, 'der'], [-1, 'izq']]) {
    const [hx, hz, cxr, cz] = pose[lado], b = brazos[s];
    const ola = lado === 'der' && pose.der[1] > 2.0 && t > 3.85 && t < 4.6 ? Math.sin((t - 3.85) * 16) * 0.35 : 0;
    b.hombro.rotation.set(hx, 0, s * hz); b.codo.rotation.set(cxr, 0, s * (cz + ola));
  }
  cabeza.rotation.set(-pose.arriba * 0.28 + boca * 0.05, pose.mira * 0.5, Math.sin(t * 1.7) * 0.03);
  cuerpo.rotation.y = pose.mira * 0.15;
  dibujaCara(t, pose, boca);

  // aro y celular
  const nivel = t < T.prende ? 0 : clamp((t - T.prende) / 0.05, 0, 1) * ((t - T.prende) > 0.05 && (t - T.prende) < 0.1 ? 0.3 : 1);
  aroMat.emissiveIntensity = nivel * 1.8;
  const rec = t > T.aprieta && Math.floor((t - T.aprieta) * 2) % 2 === 0, estado = (nivel > 0.5 ? 1 : 0) + (rec ? 2 : 0);
  if (estado !== estadoCel) { estadoCel = estado; dibujaPantalla(nivel > 0.5, rec); }
  tripie.updateMatrixWorld(true);
  const aroMundo = aro.getWorldPosition(new THREE.Vector3());
  luzAro.position.copy(aroMundo).add(new THREE.Vector3(-0.2, 0, 0.15)); luzAro.intensity = nivel * 1.6;

  const [px, py, pz, tx, ty, tz, fov] = hermite(CAMARA, t, k => [...k[1], ...k[2], k[3]]);
  cam.position.set(px, py, pz); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(tx, ty, tz); cam.updateMatrixWorld();

  // reacciones: suben del celular y se abren de izquierda a derecha (no se cruzan)
  cartas.forEach((g, i) => {
    const t0 = SALIDAS[i]; g.visible = t > t0; if (!g.visible) return;
    const d = DESTINOS[i], derecha = d[0] > aroMundo.x;
    const ky = resorte(t - t0 - (derecha ? 0.1 : 0), 10, 0.6), kx = clamp(resorte(t - t0 - (derecha ? 0 : 0.08), 7, 0.85), 0, 1);
    g.position.set(lerp(aroMundo.x, d[0], kx), lerp(aroMundo.y, d[1], ky) + Math.sin((t - t0) * 2 + i) * 0.012, lerp(aroMundo.z, 0.3, kx));
    g.quaternion.copy(cam.quaternion); g.rotateY(Math.sin((t - t0) * 2.2 + i) * 0.25 * Math.exp(-(t - t0) * 1.2));
    g.scale.setScalar(Math.max(0.001, clamp(resorte(t - t0, 12, 0.5), 0, 1.15)));
  });

  renderer.render(scene, cam);
  ox.save(); ox.clearRect(0, 0, W, H); ox.drawImage(gl, 0, 0);
  if (nivel > 0) {
    const [ax, ay] = aPantalla(aroMundo), r = 300, g = ox.createRadialGradient(ax, ay, 0, ax, ay, r);
    g.addColorStop(0, `rgba(255,246,228,${0.42 * nivel})`); g.addColorStop(0.35, `rgba(255,236,205,${0.2 * nivel})`); g.addColorStop(1, 'rgba(255,236,205,0)');
    ox.globalCompositeOperation = 'screen'; ox.fillStyle = g; ox.fillRect(ax - r, ay - r, r * 2, r * 2); ox.globalCompositeOperation = 'source-over';
  }
  const v = ox.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.5, H * 0.78);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)'); ox.fillStyle = v; ox.fillRect(0, 0, W, H);
  subtitulo(ox, t);
  ox.restore();
}


// para el QA: rectangulos en pantalla de las tarjetas visibles (para medir que no se enciman)
window.cajasCartas = t => {
  cuadro(t);
  return cartas.filter(m => m.visible && m.scale.x > 0.9).map(m => {
    m.updateMatrixWorld(true);
    const malla = m.isMesh ? m : m.children[0]; malla.geometry.computeBoundingBox();
    const box = malla.geometry.boundingBox, pts = [];
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) pts.push(aPantalla(malla.localToWorld(new THREE.Vector3(x, y, z))));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  });
};
window.renderAt = async (t, type = 'image/png', q = 0.92) => { cuadro(t); return out.toDataURL(type, q); };
window.renderSheet = async (times, cols = 3, w = 360) => {
  const h = Math.round(w * H / W), filas = Math.ceil(times.length / cols), hoja = lienzo(cols * w, filas * h), hx = hoja.getContext('2d'), t0 = performance.now();
  times.forEach((t, i) => { cuadro(t); hx.drawImage(out, (i % cols) * w, Math.floor(i / cols) * h, w, h); hx.fillStyle = '#ff0'; hx.font = '20px monospace'; hx.fillText(t.toFixed(2), (i % cols) * w + 6, Math.floor(i / cols) * h + 22); });
  return { url: hoja.toDataURL('image/jpeg', 0.9), ms: [Math.round(performance.now() - t0)] };
};
// para el QA: borde de abajo de la cara (barbilla) en pantalla y el borde de arriba del subtitulo en ese cuadro
window.caraYSub = t => {
  cuadro(t);
  const barbilla = Math.max(...[-0.2, 0.2].map(dx => aPantalla(cabeza.localToWorld(new THREE.Vector3(dx, 0.0, 0.21)))[1]));
  return { barbilla, subArriba };
};

(async () => {
  const f = new FontFace('Inter', 'url(fuentes/Inter-Black.ttf)', { weight: '900' });
  await f.load(); document.fonts.add(f);
  cuadro(0);
  window.ready = true;
})();
