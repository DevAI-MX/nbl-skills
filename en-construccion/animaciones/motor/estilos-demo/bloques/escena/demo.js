// Demo de estilos para Nomad (12-dic-2026) · 3D DE BLOQUES. Personaje y utilería de la muestra «4 estilos» (mismo
// Abrahán de bloques: camiseta negra, raya al centro con fleco de cortina) en 4 dioramas, uno por parte de la historia:
// su cuarto de noche (miedo), una azotea al atardecer (se anima y graba), un café de día (publica) y la calle (le va bien).
// Sin voz. Todo es función pura del tiempo (cuadro(t)).
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';

const W = 1080, H = 1920, DUR = 13.0, FPS = 30;
window.DUR = DUR;
window.PROJECT = { audio: '' };
const C = {
  rojo: '#e8333a', rojoOsc: '#b8242b', tinta: '#1b1714', hueso: '#f3efe6', piel: '#f0c29c', pelo: '#2a1d16',
  pantalon: '#2b3140', camiseta: '#26262c', camisetaOsc: '#1a1a1f', madera: '#a8774f', maderaOsc: '#7a5136', pared: '#efe6d6', verde: '#3f8a5a',
};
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


// =====================================================================================================================
// DEMO NOMAD (12-dic-2026): 4 dioramas de bloques, uno por parte de la historia. Mismos tiempos que papel, pixel y 2D.
// =====================================================================================================================
const E = [0, 3.3, 6.6, 9.8], TR = 0.36, SEP = 12;   // inicio de cada escena; duración del barrido; separación entre dioramas
const R = { miedo: 0.45, atras: 1.0, puno: 3.65, aprieta: 4.3, prende: 4.38, habla: 4.55, callar: 6.45, pub: 7.55, sube: 7.75, listo: 8.8, reacciones: [10.1, 10.35, 10.6, 10.85, 11.1], salto: 11.55 };
window.MOMENTOS = R;
const TEXTOS = [
  { linea: '¿GRABARME?', roja: '¿GRABARME?', ini: 0.3, fin: 3.15 },
  { linea: 'ME ANIMO', roja: 'ANIMO', ini: 3.55, fin: 6.45 },
  { linea: 'LO PUBLICO', roja: 'PUBLICO', ini: 6.85, fin: 9.65 },
  { linea: '¡ME FUE BIEN!', roja: 'BIEN!', ini: 10.05, fin: 13.0 },
];
const textoEn = t => TEXTOS.find(q => t >= q.ini && t < q.fin) || null;
const fondo = (padre, cv, w, h, pos) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textura(cv) })); m.position.set(...pos); padre.add(m); return m; };
const texMat = (cv, rough = 0.8) => new THREE.MeshStandardMaterial({ map: textura(cv), roughness: rough });
function pisoTex(padre, cv, color, w = 3.0, d = 2.2) {
  const p = new THREE.Mesh(new RoundedBoxGeometry(w, 0.2, d, 3, 0.04), [mat(color), mat(color), texMat(cv, 0.75), mat(color), mat(color), mat(color)]);
  p.position.set(0, -0.1, 0); p.receiveShadow = true; padre.add(p); return p;
}
function maceta(padre, pos, c = C.rojo, s = 1) {
  const g = grupo(padre, pos); g.scale.setScalar(s);
  bloque(g, [0.26, 0.26, 0.26], c, [0, 0.13, 0], 0.03);
  [[0, 0.42, 0, 0.2], [-0.1, 0.58, 0.02, 0.15], [0.1, 0.6, -0.02, 0.14], [0.02, 0.74, 0, 0.12]].forEach(([x, y, z, s2]) => bloque(g, [s2, s2, s2], C.verde, [x, y, z], 0.02, 0.7));
  return g;
}
function tripieAro(padre, pos, rotY) {
  const g = grupo(padre, pos); g.rotation.y = rotY; g.scale.setScalar(0.7);
  for (const a of [0, 2.1, 4.2]) { const pata = bloque(g, [0.03, 0.78, 0.03], C.tinta, [Math.sin(a) * 0.15, 0.36, Math.cos(a) * 0.15], 0.01); pata.rotation.set(-Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42); }
  bloque(g, [0.035, 0.6, 0.035], C.tinta, [0, 0.95, 0], 0.01);
  const am = mat('#e9e3d8', 0.5, { emissive: new THREE.Color('#fff2dc'), emissiveIntensity: 0 });
  const a = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.035, 14, 48), am); a.position.set(0, 1.36, 0); a.castShadow = true; g.add(a);
  bloque(g, [0.12, 0.22, 0.025], C.tinta, [0, 1.36, 0.01], 0.015);
  const cv = lienzo(120, 220), tx = textura(cv);
  const pant = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.19), new THREE.MeshBasicMaterial({ map: tx })); pant.position.set(0, 1.36, 0.024); g.add(pant);
  let ult = '';
  return {
    g, aro: a, aroMat: am,
    pinta(on, rec) {
      const k = on + '|' + rec; if (k === ult) return; ult = k;
      const x = cv.getContext('2d'); x.fillStyle = on ? '#3a3a46' : '#24242a'; x.fillRect(0, 0, 120, 220);
      x.fillStyle = rec ? C.rojo : '#d8d2c8'; x.beginPath(); x.arc(60, 180, 18, 0, Math.PI * 2); x.fill();
      if (rec) { x.fillStyle = C.rojo; x.fillRect(14, 16, 16, 16); }
      tx.needsUpdate = true;
    },
  };
}
const cieloCv = (arriba, abajo, f) => lienzo(1024, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); arriba.forEach((c, i) => g.addColorStop(i / (arriba.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, w, h); if (f) f(x, w, h); });
function edificios(x, w, h, base, cols, ventana, prob, sem) {
  let xx = -10, i = 0;
  while (xx < w) { const bw = 60 + azar(i + sem) * 70, bh = h * (0.18 + azar(i + 7 + sem) * 0.32); x.fillStyle = cols[i % cols.length]; x.fillRect(xx, base - bh, bw, bh);
    for (let r = 0; r < bh / 26 - 1; r++) for (let c = 0; c < 4; c++) if (azar(i * 91 + r * 7 + c + sem) < prob) { x.fillStyle = ventana; x.fillRect(xx + 10 + c * (bw - 20) / 4, base - bh + 14 + r * 26, 9, 12); }
    xx += bw + 4; i++; }
}

// ---------- fondo vivo (12-dic, Abrahán): animales y gente de bloques que hacen su vida por espacio libre ----------
// cuadrúpedo de bloques (gato o perro). Mira hacia +x con rotation.y = 0. pos = patas en el piso.
function cuadrupedo(padre, tipo) {
  const P = tipo === 'gato' ? { c: '#e08a3a', o: '#a85c22', cu: [0.26, 0.11, 0.11], ca: 0.1, pata: 0.08 } : { c: '#c98a4a', o: '#8a5a30', cu: [0.32, 0.14, 0.14], ca: 0.13, pata: 0.1 };
  const g = grupo(padre); g.visible = false;
  const cuerpo = grupo(g, [0, P.pata, 0]);
  bloque(cuerpo, P.cu, P.c, [0, P.cu[1] / 2, 0], 0.03);
  const cab = grupo(cuerpo, [P.cu[0] / 2 + P.ca * 0.3, P.cu[1] + P.ca * 0.25, 0]);
  bloque(cab, [P.ca, P.ca, P.ca], P.c, [0, 0, 0], 0.025);
  for (const sz of [-1, 1]) {
    if (tipo === 'gato') bloque(cab, [0.03, 0.045, 0.025], P.o, [-0.01, P.ca / 2 + 0.018, sz * 0.03], 0.006);
    else bloque(cab, [0.04, 0.07, 0.025], P.o, [-0.02, P.ca * 0.2, sz * (P.ca / 2 + 0.012)], 0.008);
    bloque(cab, [0.012, 0.022, 0.022], C.tinta, [P.ca / 2 + 0.002, 0.012, sz * 0.026], 0.004);   // ojos al frente
  }
  bloque(cab, [0.03, 0.025, 0.03], tipo === 'gato' ? '#e2707a' : C.tinta, [P.ca / 2 + 0.01, -0.015, 0], 0.006);
  const cola = grupo(cuerpo, [-P.cu[0] / 2, P.cu[1] * 0.8, 0]);
  bloque(cola, [0.03, tipo === 'gato' ? 0.15 : 0.09, 0.03], P.o, [0, tipo === 'gato' ? 0.075 : 0.045, 0], 0.01);
  const patas = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz]) => {
    const pg = grupo(g, [sx * (P.cu[0] / 2 - 0.035), P.pata, sz * (P.cu[2] / 2 - 0.02)]);
    bloque(pg, [0.035, P.pata, 0.035], sx > 0 ? P.c : P.o, [0, -P.pata / 2, 0], 0.01); return pg;
  });
  // pose: 'camina' | 'corre' | 'sentado' | 'erizado'
  g.pon = (x, y, z, rotY, pose, t) => {
    g.visible = true; g.position.set(x, y, z); g.rotation.y = rotY;
    const f = pose === 'corre' ? 14 : 8, a = pose === 'camina' || pose === 'corre' ? 0.55 : 0;
    patas.forEach((pg, j) => { pg.rotation.z = Math.sin(t * f + (j === 0 || j === 3 ? 0 : Math.PI)) * a; pg.scale.y = 1; });
    cuerpo.rotation.z = 0; cuerpo.position.y = P.pata; cuerpo.scale.set(1, 1, 1); cola.rotation.z = 0.5 + Math.sin(t * 5) * 0.25;
    if (pose === 'sentado') { cuerpo.rotation.z = 0.55; cuerpo.position.y = P.pata * 0.55; patas[2].scale.y = 0.4; patas[3].scale.y = 0.4; patas[2].position.y = P.pata * 0.4; patas[3].position.y = P.pata * 0.4; cola.rotation.z = 1.4; }
    else { patas[2].position.y = P.pata; patas[3].position.y = P.pata; }
    if (pose === 'erizado') { cuerpo.scale.set(1, 1.25, 1.1); cola.rotation.z = 0; }
  };
  g.oculta = () => { g.visible = false; };
  return g;
}
// paloma o pájaro de bloques: alas que aletean. Mira hacia +x.
function ave(padre, color = '#8d93a1') {
  const g = grupo(padre); g.visible = false;
  bloque(g, [0.1, 0.06, 0.06], color, [0, 0.05, 0], 0.02);
  const cab = grupo(g, [0.06, 0.09, 0]); bloque(cab, [0.05, 0.05, 0.05], '#5e8f86', [0, 0, 0], 0.012); bloque(cab, [0.025, 0.012, 0.015], '#e8a06a', [0.035, -0.005, 0], 0.004);
  bloque(g, [0.05, 0.012, 0.04], color, [-0.07, 0.06, 0], 0.005);
  const alas = [-1, 1].map(sz => { const a = grupo(g, [0, 0.07, sz * 0.03]); bloque(a, [0.07, 0.01, 0.07], '#bcc1cc', [0, 0, sz * 0.035], 0.004); return a; });
  for (const sz of [-1, 1]) bloque(g, [0.012, 0.025, 0.012], '#d06a5a', [0, 0.012, sz * 0.015], 0.003);
  g.pon = (x, y, z, rotY, vuela, t, pica = 0) => {
    g.visible = true; g.position.set(x, y, z); g.rotation.y = rotY;
    const a = vuela ? Math.sin(t * 30) * 0.9 : 0; alas[0].rotation.x = a; alas[1].rotation.x = -a;
    cab.rotation.z = -pica * 0.9; cab.position.set(0.06 + pica * 0.02, 0.09 - pica * 0.05, 0);
  };
  g.oculta = () => { g.visible = false; };
  return g;
}
// persona de bloques con piernas y brazos articulados (vecinos de fondo). Mira hacia +z.
function persona(padre, pos, ropa, pelo, s = 0.85) {
  const v = grupo(padre, pos); v.scale.setScalar(s);
  const piernas = [-1, 1].map(sx => { const pg = grupo(v, [sx * 0.07, 0.3, 0]); bloque(pg, [0.12, 0.3, 0.13], '#2b3140', [0, -0.15, 0], 0.03); return pg; });
  bloque(v, [0.36, 0.36, 0.22], ropa, [0, 0.48, 0], 0.04);
  bloque(v, [0.34, 0.32, 0.3], C.piel, [0, 0.84, 0], 0.06); bloque(v, [0.35, 0.08, 0.31], pelo, [0, 1.0, 0], 0.03);
  const cv = lienzo(128, 128, x => { x.fillStyle = C.tinta; x.fillRect(30, 44, 14, 22); x.fillRect(84, 44, 14, 22); x.fillRect(42, 88, 44, 10); });
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: textura(cv), transparent: true })); cara.position.set(0, 0.84, 0.152); v.add(cara);
  const brazos = [1, -1].map(sx => { const b = grupo(v, [sx * 0.22, 0.62, 0]); bloque(b, [0.09, 0.3, 0.1], ropa, [0, -0.15, 0], 0.03); bloque(b, [0.08, 0.08, 0.08], C.piel, [0, -0.32, 0], 0.02); return b; });
  v.camina = (t, f = 7) => { const a = Math.sin(t * f) * 0.45; piernas[0].rotation.x = a; piernas[1].rotation.x = -a; brazos[0].rotation.x = -a * 0.7; brazos[1].rotation.x = a * 0.7; };
  return { v, brazoD: brazos[0], brazoI: brazos[1], piernas, camina: v.camina };
}

// ---------- 1 · su cuarto de noche ----------
const SET = [];
{
  const g = grupo(scene, [0, 0, 0]);
  const tablas = lienzo(512, 512, (x, w, h) => { x.fillStyle = C.madera; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? 'rgba(80,45,20,0.10)' : 'rgba(255,225,190,0.07)'; x.fillRect(0, i * h / 8, w, h / 8 - 3); x.fillStyle = 'rgba(60,35,20,0.45)'; x.fillRect(0, (i + 1) * h / 8 - 3, w, 3); } });
  pisoTex(g, tablas, C.maderaOsc);
  bloque(g, [3.0, 3.6, 0.14], '#d9d3e6', [0, 1.8, -1.03], 0.03);
  const cielo = cieloCv(['#15161f', '#2b2c3a'], null, (x, w, h) => { x.fillStyle = C.hueso; x.beginPath(); x.arc(w * 0.72, h * 0.2, 50, 0, Math.PI * 2); x.fill(); edificios(x, w, h, h, ['#0e0e13', '#1e1e27'], '#f3e8cd', 0.5, 3); });
  const ven = grupo(g, [0.45, 1.42, -0.95]);
  fondo(ven, cielo, 1.0, 0.8, [0, 0, 0]);
  for (const [w, h, x, y] of [[1.1, 0.07, 0, 0.43], [1.1, 0.07, 0, -0.43], [0.07, 0.93, -0.52, 0], [0.07, 0.93, 0.52, 0], [0.045, 0.8, 0, 0], [1.0, 0.045, 0, 0]]) bloque(ven, [w, h, 0.06], C.hueso, [x, y, 0.02], 0.012);
  const repisa = grupo(g, [-0.85, 1.12, -0.9]);
  bloque(repisa, [0.62, 0.05, 0.2], C.maderaOsc, [0, 0, 0], 0.01);
  [[C.rojo, -0.22, 0.26], [C.hueso, -0.13, 0.21], [C.tinta, -0.05, 0.24], [C.rojo, 0.04, 0.18]].forEach(([c, x, h]) => bloque(repisa, [0.07, h, 0.16], c, [x, 0.025 + h / 2, 0], 0.01));
  const cuadroP = grupo(g, [-0.85, 1.62, -0.94]);
  bloque(cuadroP, [0.36, 0.3, 0.04], C.hueso, [0, 0, 0], 0.01); bloque(cuadroP, [0.28, 0.08, 0.03], C.verde, [0, -0.06, 0.02], 0.01); bloque(cuadroP, [0.06, 0.06, 0.03], '#f2c230', [0.08, 0.06, 0.02], 0.01);
  maceta(g, [-1.1, 0, -0.45]);
  bloque(g, [1.2, 0.025, 0.9], C.rojo, [-0.07, 0.012, 0.25], 0.01);
  // cama al fondo a la izquierda
  bloque(g, [0.9, 0.22, 0.6], '#e9e4d6', [-0.95, 0.11, -0.62], 0.04); bloque(g, [0.92, 0.07, 0.5], '#3f7cc4', [-0.95, 0.25, -0.58], 0.03); bloque(g, [0.3, 0.09, 0.18], C.hueso, [-1.2, 0.3, -0.8], 0.04);
  const tr = tripieAro(g, [0.55, 0, 0.45], -0.85);
  const gato = cuadrupedo(g, 'gato');
  SET.push({ g, tr, gato, luz: { clave: '#a9b8ff', fuerza: 1.3, hemi: 0.5, contra: 1.1, fondo: '#0d0e17' }, pers: [-0.14, 0.22, 0.35] });
}
// ---------- 2 · azotea al atardecer ----------
{
  const g = grupo(scene, [SEP, 0, 0]);
  const losa = lienzo(512, 512, (x, w, h) => { x.fillStyle = '#b07a62'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(70,40,30,0.4)'; x.lineWidth = 4; for (let i = 0; i <= 6; i++) { x.beginPath(); x.moveTo(i * w / 6, 0); x.lineTo(i * w / 6, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 6); x.lineTo(w, i * h / 6); x.stroke(); } });
  pisoTex(g, losa, '#7c5242');
  const cielo = cieloCv(['#2a2450', '#7d3f74', '#e0686a', '#f6a35c', '#ffd88f'], null, (x, w, h) => {
    const sg = x.createRadialGradient(w * 0.3, h * 0.72, 10, w * 0.3, h * 0.72, 300); sg.addColorStop(0, 'rgba(255,240,200,1)'); sg.addColorStop(0.3, 'rgba(255,200,130,0.6)'); sg.addColorStop(1, 'rgba(255,180,120,0)'); x.fillStyle = sg; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff3d0'; x.beginPath(); x.arc(w * 0.3, h * 0.72, 70, 0, Math.PI * 2); x.fill();
    edificios(x, w, h, h, ['#6a4068', '#5a3560'], 'rgba(255,214,140,0.9)', 0.25, 11); edificios(x, w, h, h, ['#3a2440', '#2b1b33'], 'rgba(255,214,140,0.9)', 0.4, 23);
  });
  fondo(g, cielo, 7, 7, [0, 2.2, -2.2]);
  // pretil, tinaco y foquitos
  bloque(g, [3.0, 0.42, 0.16], '#9a7f80', [0, 0.21, -1.02], 0.03); bloque(g, [3.04, 0.05, 0.2], '#c9b3ae', [0, 0.44, -1.02], 0.02);
  const tin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 24), mat('#2b2630', 0.6)); tin.position.set(1.15, 0.67, -0.95); tin.castShadow = true; g.add(tin);
  bloque(g, [0.5, 0.05, 0.5], '#2b2630', [1.15, 0.47, -0.95], 0.01);
  const focos = [];
  for (let i = 0; i < 11; i++) { const u = i / 10, fx = -1.45 + u * 2.9, fy = 1.85 - Math.sin(u * Math.PI) * 0.28; const f = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), mat('#ffd58a', 0.4, { emissive: new THREE.Color('#ffb84a'), emissiveIntensity: 1.6 })); f.position.set(fx, fy, -0.7); g.add(f); focos.push(f); }
  for (let i = 0; i < 10; i++) { const a = focos[i].position, b = focos[i + 1].position, c = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, a.distanceTo(b), 4), mat('#1b1820')); c.position.copy(a).add(b).multiplyScalar(0.5); c.lookAt(b); c.rotateX(Math.PI / 2); g.add(c); }
  maceta(g, [-1.15, 0, -0.55]); maceta(g, [-1.25, 0, 0.35], '#e8b54a', 0.8);
  const tr = tripieAro(g, [0.55, 0, 0.45], -0.85);
  const gato = cuadrupedo(g, 'gato'), palomas = [ave(g), ave(g, '#7f8696')], pajaros = [ave(g, '#3a2440'), ave(g, '#3a2440'), ave(g, '#3a2440')];
  SET.push({ g, tr, focos, gato, palomas, pajaros, luz: { clave: '#ffc08a', fuerza: 2.3, hemi: 0.75, contra: 1.4, fondo: '#f0a070' }, pers: [-0.14, 0.22, 0.35] });
}
// ---------- 3 · café de día ----------
{
  const g = grupo(scene, [SEP * 2, 0, 0]);
  const ajedrez = lienzo(512, 512, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#2b2b31' : '#efe9dd'; x.fillRect(i * w / 8, j * h / 8, w / 8, h / 8); } });
  pisoTex(g, ajedrez, '#5a3a24');
  bloque(g, [3.0, 3.6, 0.14], '#ead9bd', [0, 1.8, -1.03], 0.03);
  bloque(g, [3.0, 0.9, 0.16], '#7a4a2c', [0, 0.45, -1.0], 0.02);
  const calle = cieloCv(['#8fd0f2', '#dff3f8'], null, (x, w, h) => { edificios(x, w, h, h, ['#f1c9a8', '#cfe0d2', '#f2d6d0', '#e8dcc0'], '#7fb4d6', 0.7, 5); x.fillStyle = '#fff'; for (const [cx, cy] of [[200, 160], [700, 120]]) { x.beginPath(); x.arc(cx, cy, 50, 0, Math.PI * 2); x.arc(cx + 60, cy - 20, 60, 0, Math.PI * 2); x.arc(cx + 120, cy, 46, 0, Math.PI * 2); x.fill(); } });
  const ven = grupo(g, [-0.65, 1.55, -0.95]);
  // vidrio vivo: la calle de afuera con gente que pasa (se repinta cada cuadro sobre la calle fija)
  const calleViva = lienzo(1024, 1024), vidrio = fondo(ven, calleViva, 1.1, 0.95, [0, 0, 0]);
  const pintaVentana = t => {
    const x = calleViva.getContext('2d'); x.drawImage(calle, 0, 0);
    x.fillStyle = '#d9d2c5'; x.fillRect(0, 950, 1024, 74);
    [['#3f7cc4', '#2a1d16', 150, 0], ['#c4564f', '#8a5a34', -110, 520], ['#3e8f55', '#1b1714', 190, 260]].forEach(([ropa, pelo, v, f0]) => {
      const px = (((t * v + f0) % 1400) + 1400) % 1400 - 190, py = 1000, a = Math.sin(t * 8 + f0) * 0.4;
      for (const s of [1, -1]) { x.save(); x.translate(px, py - 120); x.rotate(a * s); x.fillStyle = '#2b3140'; x.fillRect(-14, 0, 28, 120); x.restore(); }
      x.fillStyle = ropa; x.fillRect(px - 38, py - 250, 76, 140);
      x.fillStyle = C.piel; x.beginPath(); x.arc(px, py - 290, 38, 0, Math.PI * 2); x.fill();
      x.fillStyle = pelo; x.fillRect(px - 39, py - 330, 78, 26);
    });
    vidrio.material.map.needsUpdate = true;
  };
  for (const [w, h, x, y] of [[1.2, 0.07, 0, 0.5], [1.2, 0.07, 0, -0.5], [0.07, 1.07, -0.57, 0], [0.07, 1.07, 0.57, 0], [0.045, 0.95, 0, 0]]) bloque(ven, [w, h, 0.06], '#4a2c1a', [x, y, 0.02], 0.012);
  const menu = lienzo(400, 440, (x, w, h) => { x.fillStyle = '#4a3222'; x.fillRect(0, 0, w, h); x.fillStyle = '#26302a'; x.fillRect(16, 16, w - 32, h - 32); x.font = '900 58px Inter'; x.textAlign = 'center'; x.fillStyle = '#f2ecdc'; x.fillText('MENÚ', w / 2, 92); x.font = '900 40px Inter'; x.fillStyle = 'rgba(242,236,220,0.8)'; ['CAFÉ', 'LATTE', 'PAN DULCE'].forEach((s, i) => x.fillText(s, w / 2, 180 + i * 70)); x.fillStyle = C.rojo; x.fillText('♥', w / 2, 400); });
  const mn = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.66, 0.04, 2, 0.015), [mat('#4a3222'), mat('#4a3222'), mat('#4a3222'), mat('#4a3222'), texMat(menu), mat('#4a3222')]); mn.position.set(0.75, 1.65, -0.94); g.add(mn);
  // barra con máquina y tazas
  bloque(g, [1.3, 0.8, 0.45], '#7a4a2c', [0.85, 0.4, -0.45], 0.02); bloque(g, [1.36, 0.05, 0.5], '#f1ede4', [0.85, 0.82, -0.45], 0.015);
  bloque(g, [0.32, 0.3, 0.26], '#b9c0c6', [1.2, 1.0, -0.5], 0.04); bloque(g, [0.2, 0.06, 0.1], '#2a2a30', [1.2, 0.95, -0.35], 0.01); bloque(g, [0.04, 0.04, 0.02], C.rojo, [1.3, 1.1, -0.365], 0.008);
  for (const tx of [0.45, 0.62]) { const taza = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.09, 16), mat('#ffffff', 0.4)); taza.position.set(tx, 0.89, -0.35); taza.castShadow = true; g.add(taza); }
  for (const lx of [-0.6, 0.85]) { bloque(g, [0.01, 0.7, 0.01], '#1b1714', [lx, 2.95, -0.4], 0.003); const pant = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.16, 20, 1, true), mat('#1d1d22', 0.5, { side: THREE.DoubleSide })); pant.position.set(lx, 2.55, -0.4); g.add(pant); const foco = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), mat('#fff5da', 0.3, { emissive: new THREE.Color('#ffd58a'), emissiveIntensity: 2 })); foco.position.set(lx, 2.48, -0.4); g.add(foco); }
  maceta(g, [-1.2, 0, -0.5], '#e9dccb');
  // celular grande con la app (inserto de bloque)
  const appCv = lienzo(360, 640), appTex = textura(appCv);
  const cel = grupo(g, [0.3, 1.02, 0.62]); cel.visible = false;
  bloque(cel, [0.36, 0.64, 0.045], '#1b1b20', [0, 0, 0], 0.05, 0.4);
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.6), new THREE.MeshBasicMaterial({ map: appTex })); pantalla.position.z = 0.024; cel.add(pantalla);
  // barista detrás de la barra (entre el lambrín, z -0.92, y la barra, z -0.70); de la cintura para abajo lo tapa el mueble
  const barista = persona(g, [0.45, 0.3, -0.81], '#2f2f36', '#5a3a24', 1.0); barista.v.scale.z = 0.85;
  bloque(barista.v, [0.3, 0.3, 0.02], '#c4564f', [0, 0.5, 0.115], 0.01);   // mandil
  const vapor = Array.from({ length: 8 }, (_, j) => { const m = bloque(g, [0.035, 0.035, 0.035], '#ffffff', [0, 0, 0], 0.012); m.castShadow = false; m.material.transparent = true; return m; });
  SET.push({ g, cel, appCv, appTex, barista, vapor, pintaVentana, luz: { clave: '#fff0d8', fuerza: 2.2, hemi: 0.95, contra: 0.8, fondo: '#2a1d14' }, pers: [-0.25, 0.25, 0.1] });
}
// ---------- 4 · la calle de día ----------
{
  const g = grupo(scene, [SEP * 3, 0, 0]);
  const banq = lienzo(512, 512, (x, w, h) => { x.fillStyle = '#d9d2c5'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(0,0,0,0.15)'; x.lineWidth = 4; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * w / 8, 0); x.lineTo(i * w / 8, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 8); x.lineTo(w, i * h / 8); x.stroke(); } });
  pisoTex(g, banq, '#a9a196', 3.6, 2.2);
  bloque(g, [3.6, 0.12, 0.5], '#4f4d56', [0, -0.06, 1.35], 0.01); bloque(g, [3.6, 0.04, 0.06], '#f4f1ea', [0, 0.0, 1.1], 0.01);
  const cielo = cieloCv(['#62b6ea', '#dff1f7'], null, (x, w, h) => { x.fillStyle = '#fff'; for (const [cx, cy] of [[160, 200], [620, 140], [880, 260]]) { x.beginPath(); x.arc(cx, cy, 50, 0, Math.PI * 2); x.arc(cx + 60, cy - 20, 60, 0, Math.PI * 2); x.arc(cx + 120, cy, 46, 0, Math.PI * 2); x.fill(); } });
  fondo(g, cielo, 9, 7, [0, 2.4, -2.6]);
  // fachadas de bloques con ventanas, toldos y tiendas
  [[-1.25, 1.0, 2.4, '#f2d6c4', C.rojo], [-0.2, 1.05, 2.0, '#cfe0d2', '#3f7cc4'], [0.85, 1.0, 2.6, '#f0e0b0', '#3e8f55'], [1.85, 0.95, 2.2, '#d8d0e8', C.rojo]].forEach(([fx, fw, fh, col, toldo], i) => {
    bloque(g, [fw, fh, 0.5], col, [fx, fh / 2, -1.3], 0.02);
    for (let p = 0; p < 3; p++) for (let k = 0; k < 2; k++) { const wy = 0.95 + p * 0.5; if (wy > fh - 0.25) continue; bloque(g, [0.2, 0.28, 0.04], '#7fb4d6', [fx - 0.22 + k * 0.44, wy, -1.04], 0.01); bloque(g, [0.26, 0.04, 0.07], '#ffffff', [fx - 0.22 + k * 0.44, wy - 0.16, -1.03], 0.01); }
    bloque(g, [fw - 0.1, 0.05, 0.3], toldo, [fx, 0.78, -0.95], 0.01).rotation.x = 0.35;
    bloque(g, [fw - 0.2, 0.45, 0.04], '#3a2a22', [fx, 0.3, -1.04], 0.01); bloque(g, [fw - 0.3, 0.2, 0.02], '#ffd58a', [fx, 0.4, -1.02], 0.01);
  });
  // árbol y farol
  bloque(g, [0.1, 0.9, 0.1], '#6b4a2e', [1.25, 0.45, -0.55], 0.02);
  for (const [dx, dy, dz, s, c] of [[0, 1.05, 0, 0.5, '#3e8f55'], [-0.22, 0.95, 0.05, 0.36, '#2f7a45'], [0.2, 1.0, -0.05, 0.38, '#5aad6a'], [0.02, 1.3, 0, 0.3, '#6fc27a']]) bloque(g, [s, s, s], c, [1.25 + dx, dy, -0.55 + dz], 0.05, 0.7);
  bloque(g, [0.05, 1.4, 0.05], '#2b3238', [-1.35, 0.7, -0.6], 0.01); bloque(g, [0.16, 0.16, 0.16], '#ffe9a8', [-1.35, 1.45, -0.6], 0.03);
  // vecinos de bloque que lo reconocen y lo saludan
  const vecino = (pos, ropa, pelo) => {
    const v = grupo(g, pos); v.scale.setScalar(0.85);
    for (const s of [-1, 1]) bloque(v, [0.12, 0.3, 0.13], '#2b3140', [s * 0.07, 0.15, 0], 0.03);
    bloque(v, [0.36, 0.36, 0.22], ropa, [0, 0.48, 0], 0.04);
    bloque(v, [0.34, 0.32, 0.3], C.piel, [0, 0.84, 0], 0.06); bloque(v, [0.35, 0.08, 0.31], pelo, [0, 1.0, 0], 0.03);
    const cv = lienzo(128, 128, x => { x.fillStyle = C.tinta; x.fillRect(30, 44, 14, 22); x.fillRect(84, 44, 14, 22); x.fillRect(42, 88, 44, 10); });
    const cara = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: textura(cv), transparent: true })); cara.position.set(0, 0.84, 0.152); v.add(cara);
    const brazo = grupo(v, [0.22, 0.62, 0]); bloque(brazo, [0.09, 0.3, 0.1], ropa, [0, -0.15, 0], 0.03); bloque(brazo, [0.08, 0.08, 0.08], C.piel, [0, -0.32, 0], 0.02);
    bloque(v, [0.09, 0.3, 0.1], ropa, [-0.22, 0.47, 0], 0.03);
    return { v, brazo };
  };
  const vecinos = [vecino([-0.95, 0, -0.55], '#e8b54a', '#3a2a22'), vecino([0.75, 0, -0.65], '#3f7cc4', '#8a5a34')];
  const confeti = Array.from({ length: 34 }, (_, i) => { const m = bloque(g, [0.04, 0.025, 0.012], [C.rojo, '#ffffff', '#f2c230', '#3f7cc4'][i % 4], [0, 0, 0], 0.004); m.castShadow = false; m.visible = false; return m; });
  const paseante = persona(g, [0, 0, -0.29], '#7b5ea7', '#b0a090', 0.85); paseante.v.rotation.y = Math.PI / 2;
  const perro = cuadrupedo(g, 'perro'), pajaros = [ave(g, '#2a3a4a'), ave(g, '#2a3a4a')];
  SET.push({ g, vecinos, confeti, paseante, perro, pajaros, luz: { clave: '#fff3dc', fuerza: 2.6, hemi: 1.0, contra: 0.7, fondo: '#9fd2ef' }, pers: [-0.1, 0.25, 0] });
}

// luces
const clave = new THREE.DirectionalLight('#ffe0bc', 2.4); clave.position.set(-2.4, 4.2, 3.0); clave.castShadow = true;
clave.shadow.mapSize.set(2048, 2048); Object.assign(clave.shadow.camera, { left: -2.5, right: 2.5, top: 3, bottom: -2, near: 0.5, far: 12 }); clave.shadow.radius = 5; clave.shadow.bias = -0.0005;
scene.add(clave);
const contra = new THREE.DirectionalLight('#9fb6ff', 0.9); contra.position.set(2.5, 2.5, -2); scene.add(contra);
const hemi = new THREE.HemisphereLight('#d7dcff', '#4a3324', 0.85); scene.add(hemi);
// ---------- personaje de bloques ----------
const pers = grupo(scene, [-0.14, 0, 0.22]); pers.rotation.y = 0.28;
const piernas = grupo(pers);
for (const s of [-1, 1]) {
  bloque(piernas, [0.13, 0.27, 0.15], C.pantalon, [s * 0.08, 0.205, 0], 0.03);
  bloque(piernas, [0.15, 0.075, 0.22], '#f4f1ea', [s * 0.08, 0.04, 0.03], 0.025);   // tenis blancos
  bloque(piernas, [0.152, 0.02, 0.222], '#bdb6a8', [s * 0.08, 0.006, 0.03], 0.008);
}
const cuerpo = grupo(pers, [0, 0.32, 0]);
// Abrahán (personaje base, 11-dic): camiseta negra lisa, hombros anchos, jeans oscuros, tenis blancos
bloque(cuerpo, [0.48, 0.4, 0.28], C.camiseta, [0, 0.2, 0], 0.05);
bloque(cuerpo, [0.2, 0.03, 0.12], mat(C.piel, 0.7), [0, 0.4, 0.04], 0.012);  // cuello redondo
const cabeza = grupo(cuerpo, [0, 0.4, 0]);
const pielMat = mat(C.piel, 0.7);
bloque(cabeza, [0.46, 0.42, 0.42], pielMat, [0, 0.23, 0], 0.07);
for (const s of [-1, 1]) bloque(cabeza, [0.05, 0.1, 0.08], pielMat, [s * 0.24, 0.22, 0], 0.02);
const peloMat = mat(C.pelo, 0.85);
bloque(cabeza, [0.47, 0.085, 0.43], peloMat, [0, 0.455, -0.005], 0.035);
bloque(cabeza, [0.47, 0.2, 0.08], peloMat, [0, 0.35, -0.18], 0.03);
bloque(cabeza, [0.44, 0.06, 0.4], peloMat, [0, 0.505, 0], 0.03);              // volumen arriba
for (const s of [-1, 1]) {
  // fleco de cortina: dos mechones que salen de la raya y caen hacia los lados hasta las cejas
  bloque(cabeza, [0.22, 0.11, 0.05], peloMat, [s * 0.11, 0.435, 0.2], 0.02).rotation.z = s * -0.3;
  bloque(cabeza, [0.09, 0.11, 0.05], peloMat, [s * 0.195, 0.385, 0.2], 0.02).rotation.z = s * -0.55;
  bloque(cabeza, [0.03, 0.14, 0.18], peloMat, [s * 0.232, 0.35, -0.05], 0.012);  // patillas
}
const caraCv = lienzo(512, 512), caraTex = textura(caraCv);
const cara = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.44), new THREE.MeshStandardMaterial({ map: caraTex, transparent: true, roughness: 0.7 }));
cara.position.set(0, 0.22, 0.2105); cabeza.add(cara);
const brazos = {};
for (const s of [-1, 1]) {
  const hombro = grupo(cuerpo, [s * 0.27, 0.34, 0]);
  bloque(hombro, [0.13, 0.13, 0.14], C.camiseta, [0, -0.045, 0], 0.035);        // manga corta
  bloque(hombro, [0.105, 0.12, 0.115], pielMat, [0, -0.14, 0], 0.03);            // brazo (piel)
  const codo = grupo(hombro, [0, -0.19, 0]);
  bloque(codo, [0.1, 0.16, 0.11], pielMat, [0, -0.07, 0], 0.03);
  bloque(codo, [0.1, 0.1, 0.1], pielMat, [0, -0.2, 0], 0.03);
  brazos[s] = { hombro, codo };
}

// poses: [hombro x, hombro z, codo x, codo z] del brazo DERECHO de la pantalla; el izquierdo es espejo en z
const POSES = {
  abajo: [0, 0.1, 0, 0], nuca: [-0.25, 2.45, 0, 1.85], panza: [-0.75, -0.3, -1.35, 0], boton: [-0.95, 1.3, -0.2, 0],
  saludo: [0, 2.2, 0, 0.6], gesto: [-0.35, 0.45, -1.45, 0], gesto2: [-0.55, 0.25, -1.0, 0.35], arriba: [0, 2.75, 0, -0.35],
  cubre: [-1.55, -0.3, -1.45, 0], cel: [-0.62, -0.32, -1.25, 0], tap: [-0.8, -0.5, -1.05, 0],
};
const GUION = [
  [0.0, { der: 'nuca', izq: 'panza', cara: 'nerv', sudor: 1, mira: 0.25 }],
  [1.45, { der: 'abajo', izq: 'abajo', cara: 'nerv', sudor: 0.7, mira: 0.35 }],
  [2.25, { der: 'cubre', izq: 'cubre', cara: 'nerv', sudor: 1, mira: 0 }],
  [3.3, { der: 'abajo', izq: 'abajo', cara: 'neutra', mira: 0 }],
  [3.62, { der: 'arriba', izq: 'abajo', cara: 'feliz', mira: 0 }],
  [4.12, { der: 'boton', izq: 'abajo', cara: 'neutra', mira: 0.6 }],
  [4.55, { der: 'saludo', izq: 'gesto', cara: 'feliz', mira: 0 }],
  [5.15, { der: 'gesto2', izq: 'gesto2', cara: 'neutra', mira: 0 }],
  [5.75, { der: 'gesto', izq: 'abajo', cara: 'neutra', mira: 0.1 }],
  [6.6, { der: 'cel', izq: 'cel', cara: 'neutra', mira: 0, arriba: -0.6, cel: 1 }],
  [7.35, { der: 'tap', izq: 'cel', cara: 'neutra', mira: 0, arriba: -0.6, cel: 1 }],
  [7.7, { der: 'cel', izq: 'cel', cara: 'neutra', mira: 0, arriba: -0.6, cel: 1 }],
  [8.85, { der: 'arriba', izq: 'cel', cara: 'feliz', mira: 0, arriba: 0, cel: 1 }],
  [9.8, { der: 'cel', izq: 'cel', cara: 'feliz', mira: 0, arriba: -0.4, cel: 1 }],
  [11.4, { der: 'arriba', izq: 'arriba', cara: 'feliz', mira: 0 }],
];
function poseEn(t) {
  let i = 0; while (i < GUION.length - 1 && t >= GUION[i + 1][0]) i++;
  const [t1, b] = GUION[i], a = i ? GUION[i - 1][1] : b, k = suave((t - t1) / 0.24);
  const brazo = lado => POSES[a[lado]].map((v, j) => lerp(v, POSES[b[lado]][j], k));
  return { der: brazo('der'), izq: brazo('izq'), cara: b.cara, sudor: lerp(a.sudor || 0, b.sudor || 0, k), mira: lerp(a.mira || 0, b.mira || 0, k), arriba: lerp(a.arriba || 0, b.arriba || 0, k), cel: !!b.cel };
}

function dibujaCara(t, pose, boca) {
  const x = caraCv.getContext('2d'); x.clearRect(0, 0, 512, 512);
  const parpadea = [1.5, 4.1, 8.2].some(b => t > b && t < b + 0.1), mx = pose.mira * 30, feliz = pose.cara === 'feliz', sorpresa = pose.cara === 'sorpresa';
  x.fillStyle = `rgba(232,51,58,${feliz ? 0.45 : 0.28})`; for (const s of [-1, 1]) x.fillRect(256 + s * 150 - 38 + mx * 0.6, 300, 76, 34);
  x.fillStyle = C.tinta;
  for (const s of [-1, 1]) {
    const ex = 256 + s * 96 + mx, ey = 230 - pose.arriba * 14;
    if (parpadea) { x.fillRect(ex - 30, ey + 8, 60, 12); continue; }
    if (feliz && t > R.salto - 0.2) { x.fillRect(ex - 32, ey + 4, 22, 14); x.fillRect(ex - 12, ey - 10, 24, 14); x.fillRect(ex + 10, ey + 4, 22, 14); continue; }
    const ew = sorpresa ? 52 : 44, eh = sorpresa ? 92 : 78;
    x.beginPath(); x.roundRect(ex - ew / 2, ey - eh / 2, ew, eh, 14); x.fill();
    x.fillStyle = '#fff'; x.fillRect(ex - ew / 2 + 8, ey - eh / 2 + 10, 14, 16); x.fillStyle = C.tinta;
  }
  for (const s of [-1, 1]) {   // cejas
    const bx = 256 + s * 96 + mx, by = 150 - pose.arriba * 16 - (sorpresa ? 14 : 0);
    x.save(); x.translate(bx, by); x.rotate(pose.cara === 'nerv' ? s * 0.28 : feliz ? -s * 0.12 : 0); x.fillRect(-42, -9, 84, 18); x.restore();
  }
  const mx2 = 256 + mx * 0.6, my = 372;
  if (boca > 0.04 || (feliz && t > R.salto)) {
    const abre = Math.max(boca, feliz && t > R.salto ? 0.55 : 0), w = feliz ? 150 : 110, h = 14 + 78 * abre;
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


let subArriba = null; // borde de arriba del subtitulo dibujado en el ultimo cuadro (para el QA)
let tReal = 0;
function subtitulo(x) {
  subArriba = null;
  const tx = textoEn(tReal); if (!tx) return;
  const k = resorte(tReal - tx.ini, 16, 0.6), tam = 96, y = 470;
  x.save(); x.font = `900 ${tam}px Inter`; x.textBaseline = 'middle'; x.lineJoin = 'round';
  const palabras = tx.linea.split(' '), esp = x.measureText(' ').width, anchos = palabras.map(p => x.measureText(p).width);
  const total = anchos.reduce((a, b) => a + b, 0) + esp * (palabras.length - 1);
  x.translate(W / 2, y); x.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k); x.globalAlpha = clamp(k * 1.5, 0, 1) * clamp((tx.fin - tReal) / 0.12, 0, 1);
  let cx = -total / 2;
  palabras.forEach((p, i) => {
    if (p.includes(tx.roja)) { x.fillStyle = C.rojo; x.strokeStyle = C.tinta; x.lineWidth = 8; x.beginPath(); x.roundRect(cx - 16, -tam * 0.6, anchos[i] + 32, tam * 1.16, 20); x.fill(); x.stroke(); }
    else { x.strokeStyle = C.tinta; x.lineWidth = 18; x.strokeText(p, cx, 0); }
    x.fillStyle = '#ffffff'; x.fillText(p, cx, 0); cx += anchos[i] + esp;
  });
  x.restore();
}


// ---------- celular en la mano izquierda (se ve por detrás) ----------
const celMano = bloque(brazos[-1].codo, [0.13, 0.21, 0.03], C.rojo, [0.0, -0.27, 0.08], 0.025, 0.4);   // funda roja: se lee contra la camiseta negra celMano.visible = false;
const luzAro = new THREE.PointLight('#fff4e2', 0, 3.5, 1.5); scene.add(luzAro);
scene.add(clave.target);

// ---------- cámara por escena: [pos inicial, mira inicial, pos final, mira final, fov] (x relativa al diorama) ----------
const CAMS = [
  [[0.9, 1.75, 3.7], [0.0, 0.85, 0.1], [0.3, 1.3, 2.75], [-0.12, 0.95, 0.25], 40],
  [[0.7, 1.45, 3.6], [0.02, 0.95, 0.1], [0.2, 1.3, 3.05], [-0.06, 0.98, 0.2], 40],
  [[0.35, 1.4, 3.4], [0.05, 0.98, 0.0], [0.2, 1.32, 2.95], [0.05, 1.0, 0.1], 40],
  [[0.15, 1.5, 4.0], [0.05, 1.1, -0.1], [0.1, 1.45, 3.5], [0.05, 1.12, -0.1], 42],
];
const DESTINOS3 = [[-0.66, 1.22], [-0.5, 1.48], [0.52, 1.48], [0.7, 1.22], [0.62, 0.95]];
function dibujaApp(S, t) {
  const listo = t >= R.listo, prog = clamp((t - R.sube) / (R.listo - R.sube), 0, 1), ap = t >= R.pub && t < R.pub + 0.14;
  const clave2 = (t < R.sube ? 'b' + ap : listo ? 'l' : 's' + Math.round(prog * 24));
  if (S.ultApp === clave2) return; S.ultApp = clave2;
  const x = S.appCv.getContext('2d'), w = 360, h = 640;
  x.fillStyle = '#f7f5f0'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#ffd98a'; x.beginPath(); x.roundRect(40, 50, w - 80, 300, 24); x.fill();
  x.fillStyle = C.piel; x.fillRect(w / 2 - 50, 130, 100, 100); x.fillStyle = C.pelo; x.fillRect(w / 2 - 54, 118, 108, 34); x.fillStyle = C.camiseta; x.fillRect(w / 2 - 80, 240, 160, 110);
  x.font = '900 40px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (t < R.sube) { const s = ap ? 0.92 : 1; x.save(); x.translate(w / 2, 470); x.scale(s, s); x.fillStyle = C.rojo; x.beginPath(); x.roundRect(-130, -48, 260, 96, 48); x.fill(); x.fillStyle = '#fff'; x.fillText('PUBLICAR', 0, 4); x.restore(); }
  else if (!listo) { x.fillStyle = C.tinta; x.fillText('SUBIENDO', w / 2, 430); x.fillStyle = '#ddd8ce'; x.beginPath(); x.roundRect(50, 480, w - 100, 30, 15); x.fill(); x.fillStyle = '#3fae5c'; x.beginPath(); x.roundRect(50, 480, Math.max(30, (w - 100) * prog), 30, 15); x.fill(); }
  else { x.fillStyle = '#2f9a4f'; x.beginPath(); x.arc(w / 2, 440, 50, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(w / 2 - 22, 442); x.lineTo(w / 2 - 4, 460); x.lineTo(w / 2 + 24, 424); x.stroke(); x.fillStyle = '#2f9a4f'; x.font = '900 40px Inter'; x.fillText('¡PUBLICADO!', w / 2, 540); }
  S.appTex.needsUpdate = true;
}
function renderEscena(i, t) {
  SET.forEach((s, j) => { s.g.visible = j === i; });
  const S = SET[i], X0 = i * SEP, fin = i < 3 ? E[i + 1] : DUR;
  clave.color.set(S.luz.clave); clave.intensity = S.luz.fuerza; clave.position.set(X0 - 2.4, 4.2, 3.0); clave.target.position.set(X0, 0, 0); clave.target.updateMatrixWorld();
  contra.position.set(X0 + 2.5, 2.5, -2); contra.intensity = S.luz.contra; hemi.intensity = S.luz.hemi; scene.background = new THREE.Color(S.luz.fondo);
  // personaje
  const respira = Math.sin(t * 2.4) * 0.006;
  const kj = t - R.salto, aire = i === 3 && t > R.salto ? Math.max(0, Math.sin(clamp(kj / 0.44, 0, 1) * Math.PI)) : 0;
  const agacha = i === 3 && t < R.salto ? Math.sin(tramo(t, R.salto - 0.16, R.salto) * Math.PI) : 0;
  const tiembla = i === 0 && t > R.miedo ? (azar(Math.floor(t * 16)) - 0.5) * 0.014 : 0;
  const atras = i === 0 ? -0.22 * suave(tramo(t, R.atras, R.atras + 0.6)) : 0;
  const animo = i === 1 ? Math.sin(tramo(t, R.puno, R.puno + 0.35) * Math.PI) * 0.06 : 0;
  pers.position.set(X0 + S.pers[0] + atras + tiembla, aire * 0.24 + animo, S.pers[2]); pers.rotation.y = S.pers[1];
  pers.scale.set(1 + agacha * 0.04, 1 + respira - agacha * 0.08 + aire * 0.04, 1 + agacha * 0.04);
  const pose = poseEn(t);
  const boca = i === 1 && t > R.habla && t < R.callar ? clamp(0.5 + 0.5 * Math.sin(t * 19) * Math.sin(t * 7.3 + 1), 0, 1) * 0.8 : (i === 2 && t > R.listo + 0.05) ? 0.45 : (i === 3 && t > R.reacciones[0] && t < R.salto) ? 0.3 : 0;
  for (const [s, lado] of [[1, 'der'], [-1, 'izq']]) {
    const [hx, hz, cxr, cz] = pose[lado], b = brazos[s];
    const ola = lado === 'der' && i === 1 && t > R.habla && t < R.habla + 0.6 ? Math.sin((t - R.habla) * 16) * 0.35 : 0;
    b.hombro.rotation.set(hx, 0, s * hz); b.codo.rotation.set(cxr, 0, s * (cz + ola));
  }
  cabeza.rotation.set(-pose.arriba * 0.28 + boca * 0.05, pose.mira * 0.5, Math.sin(t * 1.7) * 0.03);
  cuerpo.rotation.y = pose.mira * 0.15;
  dibujaCara(t, pose, boca);
  celMano.visible = i >= 2 && pose.cel;
  // cámara
  const [p0, m0, p1, m1, fov] = CAMS[i], k = suave(tramo(t, E[i], fin));
  let golpe = i === 1 ? 0.12 * clamp(resorte(t - R.aprieta, 10, 0.6), 0, 1.1) * (1 - suave(tramo(t, R.aprieta + 0.7, fin))) : 0;
  const tiemblaCam = i === 3 && t > R.salto + 0.44 ? Math.exp(-(t - R.salto - 0.44) * 9) * Math.sin((t - R.salto) * 60) * 0.02 : 0;
  cam.position.set(X0 + lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k) + tiemblaCam, lerp(p0[2], p1[2], k) - golpe);
  cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(X0 + lerp(m0[0], m1[0], k), lerp(m0[1], m1[1], k), lerp(m0[2], m1[2], k)); cam.updateMatrixWorld();
  // lo propio de cada escena
  luzAro.intensity = 0; let nivel = 0, aroMundo = null;
  if (i === 0) {
    S.tr.aroMat.emissiveIntensity = 0; S.tr.pinta(false, t > 0.2 && Math.floor(t * 2.5) % 2 === 0);
    // gato: entra por la derecha detrás de él (z -0.6, libre entre la cama y el tapete), se eriza con su susto, huye y regresa a sentarse
    const z = -0.6, X = 0;   // hijos del diorama: coordenadas locales
    if (t < R.miedo) S.gato.pon(X + lerp(1.0, 0.55, tramo(t, 0, R.miedo)), 0, z, Math.PI, 'camina', t);
    else if (t < R.miedo + 0.4) S.gato.pon(X + 0.55, Math.sin(tramo(t, R.miedo, R.miedo + 0.4) * Math.PI) * 0.1, z, -Math.PI / 2, 'erizado', t);
    else if (t < 1.4) S.gato.pon(X + lerp(0.55, 1.9, tramo(t, R.miedo + 0.4, 1.4)), 0, z, 0, 'corre', t);
    else if (t < 1.9) S.gato.oculta();
    else if (t < 2.7) S.gato.pon(X + lerp(1.9, 0.3, suave(tramo(t, 1.9, 2.7))), 0, z, Math.PI, 'camina', t);
    else S.gato.pon(X + 0.3, 0, z, -Math.PI / 2, 'sentado', t);
  }
  if (i === 1) {
    nivel = t < R.prende ? 0 : clamp((t - R.prende) / 0.05, 0, 1) * ((t - R.prende) > 0.05 && (t - R.prende) < 0.1 ? 0.3 : 1);
    S.tr.aroMat.emissiveIntensity = nivel * 1.8; S.tr.pinta(nivel > 0.5, t > R.aprieta && Math.floor((t - R.aprieta) * 2) % 2 === 0);
    S.tr.g.updateMatrixWorld(true); aroMundo = S.tr.aro.getWorldPosition(new THREE.Vector3());
    luzAro.position.copy(aroMundo).add(new THREE.Vector3(-0.2, 0, 0.15)); luzAro.intensity = nivel * 0.9;
    S.focos.forEach((f, j) => { f.material.emissiveIntensity = 1.3 + 0.5 * Math.sin(t * 3 + j * 1.7); });
    // gato que camina sobre el pretil (arriba en y 0.465, z -1.02) y espanta a las palomas; se sienta antes del tinaco (x 0.9)
    const yP = 0.465, zP = -1.02, gx = lerp(-1.6, 0.55, suave(tramo(t, E[1], 5.9)));
    S.gato.pon(gx, yP, zP, t < 5.9 ? 0 : -Math.PI / 2, t < 5.9 ? 'camina' : 'sentado', t);
    const SUSTO = 4.05;
    S.palomas.forEach((p, j) => {
      const px0 = -0.62 + j * 0.16, s2 = t - SUSTO - j * 0.08;
      if (s2 < 0) p.pon(px0, yP, zP + (j ? 0.04 : -0.04), j ? Math.PI : 0, false, t, Math.max(0, Math.sin(t * 5 + j * 2)) > 0.7 ? 1 : 0);
      else if (s2 < 1.6) p.pon(px0 + s2 * 0.9, yP + s2 * 1.1 + s2 * s2 * 0.3, zP + s2 * 0.2, 0, true, t);
      else p.oculta();
    });
    S.pajaros.forEach((p, j) => { const u = ((t - E[1]) * 0.35 + j * 0.27) % 1.4; p.pon(-1.5 + u * 2.4, 1.75 + j * 0.12 + Math.sin(t * 2 + j) * 0.03, -1.6, 0, true, t + j); p.scale.setScalar(0.7); });
  }
  if (i === 2) {
    const kc = t < R.pub - 0.45 ? 0 : clamp(resorte(t - R.pub + 0.45, 10, 0.55), 0, 1.08);
    S.cel.visible = kc > 0.01; S.cel.scale.setScalar(Math.max(0.001, kc)); S.cel.rotation.set(0, -0.25 + (1 - kc) * 0.6, (1 - kc) * 0.3);
    if (S.cel.visible) dibujaApp(S, t);
    // barista: limpia la barra de un lado a otro con la mano apoyada encima (contacto real: la mano queda sobre la cubierta)
    const b = S.barista, lim = Math.sin(t * 5) * 0.28;
    b.v.position.x = 0.45 + Math.sin(t * 1.1) * 0.05;   // dentro del largo de la barra (0.2 a 1.5)
    S.pintaVentana(t);
    b.brazoD.rotation.set(-1.42, 0, lim);
    b.brazoI.rotation.set(0, 0, t > R.listo + 0.1 ? -2.5 + Math.sin(t * 12) * 0.35 : -0.08);   // al ver que publicó, lo saluda
    S.vapor.forEach((m, j) => { const tx = j % 2 ? 0.62 : 0.45, u = (t * 0.7 + j / 8) % 1; m.position.set(tx + Math.sin(u * 7 + j) * 0.02, 0.95 + u * 0.35, -0.35); m.material.opacity = 0.55 * (1 - u); m.scale.setScalar(0.6 + u * 0.8); });
  }
  cartas.forEach(g => { g.visible = false; });
  if (i === 3) {
    // paseante con su perro: carril libre z -0.29 (él ocupa hasta z -0.11 y los vecinos desde z -0.46)
    const u = tramo(t, E[3], DUR), px = lerp(-1.7, 0.3, u);   // termina antes de la copa del árbol (x 0.85 a 1.6, y desde 0.77)
    S.paseante.v.position.set(px, 0, -0.29); S.paseante.camina(t, 7);
    S.perro.pon(px + 0.42, 0, -0.27, 0, 'camina', t);
    S.pajaros.forEach((p, j) => { p.pon(-1.6 + ((t - E[3]) * (0.5 + j * 0.15) + j * 0.5) % 3.4, 2.1 + j * 0.15, -0.85, 0, true, t + j); });   // delante de las fachadas (cara en z -1.05)
    S.vecinos.forEach(({ brazo }, j) => { const sal = t > R.reacciones[1 + j]; brazo.rotation.z = sal ? 2.5 + Math.sin(t * 12 + j * 1.7) * 0.35 : 0.1; });
    pers.updateMatrixWorld(true); const celW = celMano.visible ? celMano.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(X0, 1.0, 0.4);
    cartas.forEach((g, j) => {
      const t0 = R.reacciones[j]; g.visible = t > t0; if (!g.visible) return;
      const d = DESTINOS3[j], kx = clamp(resorte(t - t0, 10, 0.6), 0, 1.05), ky = clamp(resorte(t - t0 - 0.06, 7, 0.85), 0, 1);
      g.position.set(lerp(celW.x, X0 + d[0], kx), lerp(celW.y, d[1], ky) + Math.sin((t - t0) * 2 + j) * 0.012, lerp(celW.z, 0.45, kx));
      g.quaternion.copy(cam.quaternion); g.rotateY(Math.sin((t - t0) * 2.2 + j) * 0.25 * Math.exp(-(t - t0) * 1.2));
      g.scale.setScalar(Math.max(0.001, clamp(resorte(t - t0, 12, 0.5), 0, 1.15)));
    });
    S.confeti.forEach((m, j) => {
      const d = t - R.salto - 0.05; m.visible = d > 0; if (!m.visible) return;
      const a = azar(j) * Math.PI * 2, v = 0.7 + azar(j + 5) * 0.8;
      m.position.set(S.pers[0] + Math.cos(a) * v * d * 0.9, 1.35 + Math.sin(a) * 0.3 + 1.6 * d - 1.9 * d * d, 0.2 + azar(j + 9) * 0.4);
      m.rotation.set(d * (3 + azar(j + 2) * 6), d * 4, d * (4 + azar(j + 3) * 5));
      if (m.position.y < 0.02) m.visible = false;
    });
  }
  renderer.render(scene, cam);
  return { nivel, aroMundo };
}
function capa(dx, { nivel, aroMundo }) {
  ox.drawImage(gl, dx, 0);
  if (nivel > 0 && aroMundo) {
    const [ax, ay] = aPantalla(aroMundo), r = 300, g = ox.createRadialGradient(ax + dx, ay, 0, ax + dx, ay, r);
    g.addColorStop(0, `rgba(255,246,228,${0.42 * nivel})`); g.addColorStop(0.35, `rgba(255,236,205,${0.2 * nivel})`); g.addColorStop(1, 'rgba(255,236,205,0)');
    ox.globalCompositeOperation = 'screen'; ox.fillStyle = g; ox.fillRect(ax + dx - r, ay - r, r * 2, r * 2); ox.globalCompositeOperation = 'source-over';
  }
}
function cuadro(t) {
  t = clamp(t, 0, DUR - 1e-4); tReal = t;
  ox.save(); ox.clearRect(0, 0, W, H); ox.fillStyle = '#000'; ox.fillRect(0, 0, W, H);
  let corte = -1; for (let j = 1; j < 4; j++) if (t >= E[j] - TR / 2 && t < E[j] + TR / 2) corte = j;
  if (corte > 0) {
    const kk = suave((t - (E[corte] - TR / 2)) / TR);
    capa(-Math.round(kk * W), renderEscena(corte - 1, Math.min(t, E[corte] - 0.001)));
    capa(Math.round((1 - kk) * W), renderEscena(corte, Math.max(t, E[corte])));
    const f = Math.sin(kk * Math.PI); ox.fillStyle = `rgba(255,255,255,${0.55 * f})`;
    for (let n = 0; n < 22; n++) { const y = azar(n * 3 + corte) * H, l = (200 + azar(n + 7) * 500) * f, xx = ((azar(n + 11) * W - kk * 1600) % W + W) % W; ox.fillRect(xx, y, l, 4 + (n % 3) * 3); }
  } else { let i = 0; while (i < 3 && t >= E[i + 1]) i++; capa(0, renderEscena(i, t)); }
  const v = ox.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.5, H * 0.78);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)'); ox.fillStyle = v; ox.fillRect(0, 0, W, H);
  subtitulo(ox);
  ox.restore();
}
window.renderAt = async (t, type = 'image/png', q = 0.92) => { cuadro(t); return out.toDataURL(type, q); };
window.renderSheet = async (times, cols = 3, w = 360) => {
  const h = Math.round(w * H / W), filas = Math.ceil(times.length / cols), hoja = lienzo(cols * w, filas * h), hx = hoja.getContext('2d'), t0 = performance.now();
  times.forEach((t, i) => { cuadro(t); hx.drawImage(out, (i % cols) * w, Math.floor(i / cols) * h, w, h); hx.fillStyle = '#ff0'; hx.font = '20px monospace'; hx.fillText(t.toFixed(2), (i % cols) * w + 6, Math.floor(i / cols) * h + 22); });
  return { url: hoja.toDataURL('image/jpeg', 0.9), ms: [Math.round(performance.now() - t0)] };
};
(async () => {
  const f = new FontFace('Inter', 'url(fuentes/Inter-Black.ttf)', { weight: '900' });
  await f.load(); document.fonts.add(f);
  cuadro(0);
  window.ready = true;
})();
