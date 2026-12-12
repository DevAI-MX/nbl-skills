// Muestra «4 estilos» (11-dic): papel v3 con Abrahán. Base: «Papel» v3 (10-dic-2026), la misma historia del coach, ahora en un diorama 3D de papel y cartón (piso de tablones,
// paredes con tapiz, ventana, repisa con libros, cuadro). La utilería (planta, tripié, tapete) y el personaje son de papel recortado, con sombra de
// contacto y un giro de papel al festejar. Pedido de Abrahán: que se parezca mucho a los visuales de Paper Mario.
// Para un video nuevo: copiar esta carpeta, cambiar GUION_POSES, las piezas del montaje y las claves de cámara.
import * as THREE from 'three';
import {
  W, H, clamp, lerp, tramo, suave, resorte, azar, conBorde, recorte, levantar, mesaYHoja, luces, moverCamara,
  planoConAlfa, textura, tarjetaReaccion, componer,
} from '../escena/papel-kit.js';
import { crearPersonaje, poseEn, LOOKS } from '../escena/personaje.js';
import { piso, paredFondo, paredLado, sombraBlob } from '../escena/diorama.js';
import { planta, tapete, tripieConAro } from '../escena/utileria.js';

import { DUR as DUR_REAL, historia, textoEn } from '../../comun/linea.js';
const DUR = 9;                 // la historia sigue en 9 s; el video dura DUR_REAL (comun/linea.js comprime los nervios)
window.DUR = DUR_REAL;
window.PROJECT = { audio: '' };

// ---------- tiempos de la historia (sonido.py lee los mismos) ----------
const T = { pared: 0.15, planta: 0.45, tripie: 0.7, persona: 0.95, aprieta: 3.45, prende: 3.55, salto: 6.6 };
const SALIDAS = [5.0, 5.35, 5.7, 6.05, 6.4];
const PARPADEOS = [1.3, 4.6, 7.9];
const GUION_POSES = [
  [0.0, { der: 'nuca', izq: 'panza', cejas: 'nerv', boca: 'nerv', mira: 12, sudor: 1 }],
  [2.85, { der: 'abajo', izq: 'abajo', cejas: 'nerv', boca: 'plana', mira: 8, sudor: 0.5 }],
  [3.22, { der: 'boton', izq: 'abajo', cejas: 'neutra', boca: 'plana', mira: 24 }],
  [3.8, { der: 'abajo', izq: 'gesto', cejas: 'neutra', boca: 'abierta', mira: 4 }],
  [4.55, { der: 'gesto2', izq: 'gesto2', cejas: 'neutra', boca: 'abierta', mira: 2 }],
  [5.25, { der: 'abajo', izq: 'gesto', cejas: 'feliz', boca: 'abierta', mira: -4 }],
  [5.95, { der: 'gesto', izq: 'abajo', cejas: 'feliz', boca: 'abierta', mira: 0 }],
  [6.42, { der: 'arriba', izq: 'arriba', cejas: 'feliz', boca: 'sonrisa', mira: 0 }],
];
const habla = t => t < 3.85 || t > 6.4 ? 0 : clamp(0.5 + 0.5 * Math.sin(t * 19) * Math.sin(t * 7.3 + 1), 0, 1);

// ---------- montaje ----------
const out = document.getElementById('out');
const gl = document.createElement('canvas'); gl.width = W; gl.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(42, W / H, 0.05, 60);

mesaYHoja(scene);
luces(scene);
const SUELO = 0.08;
piso(scene);
// utilería de papel recortado (regla del 10-dic: solo el fondo va en 3D)
const tapeteCv = tapete(), tap = planoConAlfa(textura(tapeteCv), 1.5, 1.5 * tapeteCv.height / tapeteCv.width);
tap.rotation.x = -Math.PI / 2; tap.position.set(-0.08, SUELO + 0.004, 0.2); tap.castShadow = false; scene.add(tap);
const pared = paredFondo(scene), lado = paredLado(scene);
const plantaCv = planta(), maceta = recorte(scene, plantaCv, 1.17, [-0.82, SUELO, -0.55]);
const tripie = tripieConAro();
const tripieG = recorte(scene, tripie.lienzo, 1.42, [0.48, SUELO, 0.4], -0.38);
const AROLOCAL = new THREE.Vector3(0, 1.42 * tripie.centroAro, 0);
let estadoTripie = -1;

const coach = crearPersonaje(LOOKS.abrahan);
const lienzoCoach = conBorde(coach.dibujar(poseEn(GUION_POSES, 0)), 16);
const persona = recorte(scene, lienzoCoach, 1.58, [-0.24, SUELO, 0.05], 0.12);
// el reverso del papel: silueta lisa (cuando gira se ve la espalda de la hoja, no el dibujo al revés)
const frente = persona.children[0]; frente.material.side = THREE.FrontSide;
const reversoCv = document.createElement('canvas'); reversoCv.width = lienzoCoach.width; reversoCv.height = lienzoCoach.height;
const reverso = planoConAlfa(textura(reversoCv), persona.userData.ancho, persona.userData.alto);
reverso.material.side = THREE.FrontSide; reverso.rotation.y = Math.PI; reverso.position.y = persona.userData.alto / 2; persona.add(reverso);
function pintaReverso() {
  const x = reversoCv.getContext('2d'); x.clearRect(0, 0, reversoCv.width, reversoCv.height);
  x.save(); x.translate(reversoCv.width, 0); x.scale(-1, 1); x.drawImage(lienzoCoach, 0, 0); x.restore();
  x.globalCompositeOperation = 'source-in'; x.fillStyle = '#e9e1d0'; x.fillRect(0, 0, reversoCv.width, reversoCv.height);
  x.globalCompositeOperation = 'source-over'; reverso.material.map.needsUpdate = true;
}
const sombra = sombraBlob(scene, 0.62);

const luzAro = new THREE.PointLight('#fff4e4', 0, 3.2, 1.6); scene.add(luzAro);

// reacciones: llegan en arco sobre la cabeza, con hueco entre ellas (nunca se enciman)
const TIPOS = ['corazon', 'mensaje', 'seguidor', 'corazon', 'mensaje'];
// se llenan de izquierda a derecha: cada tarjeta se detiene antes de llegar a las que ya aterrizaron
const DESTINOS = [[-0.54, 1.7], [-0.27, 1.9], [0.0, 2.02], [0.27, 1.9], [0.6, 1.62]].map(([x, y]) => [x, y, 0.3]);
const cartas = TIPOS.map(tipo => {
  const cv = tarjetaReaccion(tipo), m = planoConAlfa(textura(cv), 0.25, 0.25 * cv.height / cv.width, { basica: true });
  scene.add(m); return m;
});

const CAMARA = [
  [0.0, [0.0, 3.5, 3.3], [0.0, 0.5, -0.2], 44],
  [2.4, [0.0, 1.75, 3.5], [0.08, 0.9, -0.1], 42],
  [4.2, [-0.04, 1.5, 3.3], [-0.08, 0.98, 0.0], 43],
  [5.5, [0.06, 1.65, 3.95], [-0.04, 1.3, -0.1], 43],
  [9.0, [-0.08, 1.9, 4.2], [0.02, 1.42, -0.2], 44],
];

const nivelAro = t => {
  if (t < T.prende) return 0;
  const k = t - T.prende, parpadeo = k < 0.18 ? (k < 0.05 ? 1 : k < 0.09 ? 0.25 : 1) : 1;
  return clamp(k / 0.05, 0, 1) * parpadeo * (0.96 + 0.04 * Math.sin(t * 9));
};
const tmp = new THREE.Vector3();
const aPantalla = v => { tmp.copy(v).project(cam); return [(tmp.x * 0.5 + 0.5) * W, (-tmp.y * 0.5 + 0.5) * H]; };

function cuadro(t) {
  t = clamp(t, 0, DUR - 1e-4);
  // personaje: se repinta cada cuadro (mezcla de poses suave, respira, tiembla de nervios al inicio)
  const pose = { ...poseEn(GUION_POSES, t), habla: habla(t), parpadeo: PARPADEOS.some(b => t > b && t < b + 0.12) };
  const temblor = t < 2.85 ? (azar(Math.floor(t * 12)) - 0.5) * 3 : 0;
  conBorde(coach.dibujar(pose, { respira: Math.sin(t * 2.3) * 3, temblor }), 16, lienzoCoach);
  persona.userData.tex.needsUpdate = true;

  // pop-up de atras hacia adelante
  levantar(pared, t, T.pared); levantar(lado, t, T.pared + 0.08); { const k = clamp(resorte(t - T.pared - 0.15, 9, 0.55), 0, 1.2); tap.scale.set(k, k, 1); } levantar(maceta, t, T.planta); levantar(tripieG, t, T.tripie); levantar(persona, t, T.persona);
  // festejo: se agacha, salta y cae (estira y aplasta desde los pies)
  const agacha = Math.sin(tramo(t, T.salto - 0.16, T.salto) * Math.PI) * (t < T.salto ? 1 : 0);
  const k = t - T.salto, aire = t > T.salto ? Math.max(0, Math.sin(clamp(k / 0.42, 0, 1) * Math.PI)) : 0;
  const cae = t > T.salto + 0.42 ? Math.exp(-(k - 0.42) * 9) * Math.sin((k - 0.42) * 30) * 0.05 : 0;
  persona.position.y = SUELO + aire * 0.14;
  persona.scale.set(1 + agacha * 0.03, 1 - agacha * 0.06 + aire * 0.03 - cae, 1);
  // giro de papel en el aire: una vuelta completa sobre su eje (se ve el reverso liso de la hoja)
  const giro = suave(tramo(t, T.salto + 0.02, T.salto + 0.4));
  persona.rotation.y = 0.12 + giro * Math.PI * 2;
  if (giro > 0 && giro < 1) pintaReverso();
  // sombra de contacto: se achica y aclara cuando salta
  sombra.position.set(persona.position.x + 0.02, SUELO + 0.004, persona.position.z + 0.04);
  sombra.scale.setScalar((1 - aire * 0.35) * clamp(resorte(t - T.persona, 9, 0.5), 0, 1));
  sombra.material.opacity = 1 - aire * 0.5;

  // aro de luz y grabando
  const aro = nivelAro(t), rec = t > T.prende + 0.05 && Math.floor((t - T.prende - 0.05) * 2) % 2 === 0;
  const estado = (aro > 0.5 ? 1 : 0) + (rec ? 2 : 0);
  if (estado !== estadoTripie) { estadoTripie = estado; tripie.dibujar(aro > 0.5, rec); tripieG.userData.tex.needsUpdate = true; }
  tripieG.updateMatrixWorld(true);
  const aroMundo = tripieG.localToWorld(AROLOCAL.clone());
  luzAro.position.copy(aroMundo).add(new THREE.Vector3(-0.15, 0, 0.12)); luzAro.intensity = aro * 3.2;

  moverCamara(cam, CAMARA, t);

  // reacciones: salen del celular, primero suben y luego se abren (asi no cruzan la cara)
  cartas.forEach((m, i) => {
    const t0 = SALIDAS[i]; m.visible = t > t0; if (!m.visible) return;
    // las de la izquierda suben y luego se abren; las de la derecha se abren y luego suben. Sin rebote de lado.
    const d = DESTINOS[i], derecha = d[0] > aroMundo.x;
    const ky = resorte(t - t0 - (derecha ? 0.1 : 0), 10, 0.6), kx = clamp(resorte(t - t0 - (derecha ? 0 : 0.08), 7, 0.85), 0, 1);
    m.position.set(lerp(aroMundo.x, d[0], kx) + Math.sin((t - t0) * 2.4 + i) * 0.006,
      lerp(aroMundo.y, d[1], ky) + Math.sin((t - t0) * 1.7 + i * 2) * 0.012, lerp(aroMundo.z, d[2], kx));
    m.quaternion.copy(cam.quaternion);
    m.scale.setScalar(Math.max(0.001, clamp(resorte(t - t0, 12, 0.5), 0, 1.15)));
  });

  renderer.render(scene, cam);
  const cabeza = new THREE.Vector3().setFromMatrixPosition(persona.matrixWorld).add(new THREE.Vector3(0, 1.1, 0));
  const [, focoA] = aPantalla(cabeza), [, focoB] = aPantalla(new THREE.Vector3(0, 1.6, 0.2));
  const [ax, ay] = aPantalla(aroMundo);
  componer(out, gl, lerp(focoA, focoB, suave(tramo(t, 5.0, 6.6))), { x: ax, y: ay, nivel: aro });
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
// texto común en caja blanca de papel (Inter Black, palabra de acento en rojo), arriba en la zona segura
const ox = out.getContext('2d');
function rotulo(t) {
  const tx = textoEn(t); if (!tx) return;
  const k = clamp(resorte(t - tx.ini, 12, 0.6), 0, 1.04), a = clamp((t - tx.ini) / 0.12, 0, 1) * clamp((tx.fin - t) / 0.12, 0, 1);
  ox.save(); ox.font = '900 92px Inter'; ox.textBaseline = 'middle';
  const palabras = tx.linea.split(' '), esp = ox.measureText(' ').width, anchos = palabras.map(p => ox.measureText(p).width);
  const total = anchos.reduce((a, b) => a + b, 0) + esp * (palabras.length - 1), cx = W / 2, cy = 470;
  ox.globalAlpha = a; ox.translate(cx, cy); ox.rotate(-0.025); ox.scale(k, k);
  const bw = total + 80, bh = 140;
  ox.fillStyle = 'rgba(0,0,0,0.18)'; ox.beginPath(); ox.roundRect(-bw / 2 + 8, -bh / 2 + 10, bw, bh, 26); ox.fill();
  ox.fillStyle = '#ffffff'; ox.strokeStyle = '#e4dccb'; ox.lineWidth = 6; ox.beginPath(); ox.roundRect(-bw / 2, -bh / 2, bw, bh, 26); ox.fill(); ox.stroke();
  let x = -total / 2;
  palabras.forEach((p, i) => { ox.fillStyle = p.includes(tx.roja) ? '#e5352b' : '#1b1714'; ox.fillText(p, x, 4); x += anchos[i] + esp; });
  ox.restore();
}
const cuadroReal = t => { cuadro(historia(t)); rotulo(t); };
window.renderAt = async (t, type = 'image/png', q = 0.92) => { cuadroReal(t); return out.toDataURL(type, q); };
window.renderSheet = async (times, cols = 3, w = 360) => {
  const h = Math.round(w * H / W), filas = Math.ceil(times.length / cols);
  const hoja = document.createElement('canvas'); hoja.width = cols * w; hoja.height = filas * h;
  const hx = hoja.getContext('2d'); const t0 = performance.now();
  times.forEach((t, i) => {
    cuadroReal(t); hx.drawImage(out, (i % cols) * w, Math.floor(i / cols) * h, w, h);
    hx.fillStyle = '#ff0'; hx.font = '20px monospace'; hx.fillText(t.toFixed(2), (i % cols) * w + 6, Math.floor(i / cols) * h + 22);
  });
  return { url: hoja.toDataURL('image/jpeg', 0.9), ms: [Math.round(performance.now() - t0)] };
};
{ const f = new FontFace('Inter', 'url(../fuentes/Inter-Black.ttf)', { weight: '900' }); await f.load(); document.fonts.add(f); }
cuadroReal(0);
window.ready = true;
