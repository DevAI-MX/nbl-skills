// Diorama 3D de papel y cartón para el estilo «Papel» v3 (10-dic-2026). Abrahán pidió que se pareciera mucho a los
// visuales de Paper Mario: escenario y objetos con volumen, personajes 2D de papel encima.
// Todo es geometría con caras planas (se leen como dobleces) + textura de papel con grano + cantos de cartón.
// Cada pieza es un grupo con el origen en su base y rotation.order 'YXZ': levantar() la abre como pop-up en su eje local.
import * as THREE from 'three';
import { C, azar, lienzo, textura } from './papel-kit.js';
import { cielo } from './utileria.js';

const CARTON = '#b9976d';
// textura de papel clara (el color del material la tiñe)
const papelTex = (() => {
  const t = textura(lienzo(256, 256, (x, w, h) => {
    const img = x.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const v = 238 + (azar(i * 0.73) - 0.5) * 22 + (azar(Math.floor(i / 5) * 2.1) - 0.5) * 10;
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
    }
    x.putImageData(img, 0, 0);
  }));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
})();
export function papel(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, map: papelTex, roughness: 0.93, metalness: 0, flatShading: true, ...extra });
}
const carton = papel(CARTON);
function malla(geo, mat, sombra = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = sombra; m.receiveShadow = true; return m; }
// tabla de cartón forrada: la cara del frente lleva el papel; los cantos se ven de cartón
function tabla(w, h, d, frente) {
  return malla(new THREE.BoxGeometry(w, h, d), [carton, carton, carton, carton, frente, carton]);
}
function grupo(pos, giroY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.order = 'YXZ'; g.rotation.y = giroY; return g; }

// ---------- texturas dibujadas ----------
function tapiz() {
  return textura(lienzo(1024, 900, (x, w, h) => {
    x.fillStyle = '#f1e9da'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) { x.fillStyle = i % 2 ? 'rgba(232,51,58,0.07)' : 'rgba(120,96,70,0.05)'; x.fillRect(i * w / 18, 0, w / 36, h * 0.66); }
    x.fillStyle = '#ded1bb'; x.fillRect(0, h * 0.66, w, h * 0.34);                    // lambrín
    for (let i = 0; i < 12; i++) { x.strokeStyle = 'rgba(90,70,50,0.18)'; x.lineWidth = 3; x.strokeRect(i * w / 12 + 10, h * 0.7, w / 12 - 20, h * 0.25); }
    x.fillStyle = C.rojo; x.fillRect(0, h * 0.655, w, 10);
    x.globalAlpha = 0.25; for (let i = 0; i < 600; i++) { x.fillStyle = azar(i) < 0.5 ? '#fff' : '#b9a98f'; x.fillRect(azar(i + 1) * w, azar(i + 2) * h, 2, 2); }
  }));
}
function tablones() {
  const t = textura(lienzo(1024, 1024, (x, w, h) => {
    x.fillStyle = '#d2ab7c'; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) {
      const y = r * h / 8, tono = 0.92 + azar(r) * 0.1;
      x.fillStyle = `rgba(${Math.round(210 * tono)},${Math.round(168 * tono)},${Math.round(120 * tono)},1)`; x.fillRect(0, y, w, h / 8);
      x.fillStyle = '#8a6a4f'; x.fillRect(0, y, w, 5);
      const corte = azar(r + 9) * w; x.fillRect(corte, y, 5, h / 8);
      x.strokeStyle = 'rgba(120,85,55,0.25)'; x.lineWidth = 2;
      for (let k = 0; k < 5; k++) { x.beginPath(); const yy = y + 14 + k * 22; x.moveTo(0, yy); x.bezierCurveTo(w * 0.3, yy + 6, w * 0.6, yy - 6, w, yy + 3); x.stroke(); }
    }
  }));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function cuadroRojo() {
  return textura(lienzo(340, 400, (x, w, h) => {
    x.fillStyle = '#fbf8f0'; x.fillRect(0, 0, w, h);
    x.fillStyle = C.rojo; x.beginPath(); x.arc(w / 2, h / 2, 96, 0, Math.PI * 2); x.fill();
    x.strokeStyle = C.tinta; x.lineWidth = 10; x.stroke();
  }));
}

// ---------- piezas ----------
export function piso(scene) {
  const tex = tablones(); tex.repeat.set(2, 1.4);
  const p = tabla(2.9, 0.05, 2.0, papel('#ffffff', { map: tex }));
  p.material[2] = papel('#ffffff', { map: tex });
  p.position.set(0, 0.03 + 0.025, -0.05); scene.add(p);
  return p;
}
export function paredFondo(scene) {
  const g = grupo([0, 0.08, -1.0]);
  const muro = tabla(2.9, 3.6, 0.07, papel('#ffffff', { map: tapiz() })); muro.position.y = 1.8; g.add(muro);
  // ventana de noche con marco de cartón blanco que sobresale
  const cv = cielo(600, 520), cieloM = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.86),
    new THREE.MeshBasicMaterial({ map: textura(cv) }));
  cieloM.position.set(0.32, 1.5, 0.036); g.add(cieloM);
  const blanco = papel('#fbf8f0');
  for (const [w, h, x, y] of [[1.12, 0.07, 0.32, 1.93], [1.12, 0.07, 0.32, 1.07], [0.07, 0.93, -0.21, 1.5], [0.07, 0.93, 0.85, 1.5], [0.04, 0.86, 0.32, 1.5], [1.0, 0.04, 0.32, 1.5]]) {
    const m = malla(new THREE.BoxGeometry(w, h, 0.07), blanco); m.position.set(x, y, 0.07); g.add(m);
  }
  const alfeizar = malla(new THREE.BoxGeometry(1.24, 0.05, 0.16), blanco); alfeizar.position.set(0.32, 1.02, 0.1); g.add(alfeizar);
  // repisa con libros
  const repisa = malla(new THREE.BoxGeometry(0.62, 0.04, 0.17), papel('#8a6a4f')); repisa.position.set(-0.78, 1.22, 0.12); g.add(repisa);
  [[C.rojo, 0.2], ['#2b2b30', 0.16], ['#e4d6bf', 0.19], [C.rojo, 0.14], ['#2b2b30', 0.17]].forEach(([c, h], i) => {
    const libro = malla(new THREE.BoxGeometry(0.075, h, 0.13), papel(c)); libro.position.set(-1.0 + i * 0.09, 1.24 + h / 2, 0.12);
    libro.rotation.z = i === 4 ? -0.28 : 0; if (i === 4) libro.position.x += 0.02; g.add(libro);
  });
  // cuadro con marco de cartón
  const marco = malla(new THREE.BoxGeometry(0.36, 0.42, 0.04), papel('#2b2b30')); marco.position.set(-0.78, 1.72, 0.06); g.add(marco);
  const lamina = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.36), papel('#ffffff', { map: cuadroRojo() })); lamina.position.set(-0.78, 1.72, 0.081); g.add(lamina);
  scene.add(g); return g;
}
export function paredLado(scene) {
  const g = grupo([-1.45, 0.08, -0.05], Math.PI / 2);
  const muro = tabla(2.0, 3.6, 0.07, papel('#ffffff', { map: tapiz() })); muro.position.y = 1.8; muro.castShadow = false; g.add(muro);
  scene.add(g); return g;
}
// hoja doblada: dos mitades de una hoja con el doblez en la vena
function hoja(largo, ancho, color) {
  const g = new THREE.Group();
  const forma = new THREE.Shape(); forma.moveTo(0, 0); forma.quadraticCurveTo(ancho, largo * 0.45, 0, largo); forma.lineTo(0, 0);
  const geo = new THREE.ShapeGeometry(forma, 6);
  for (const s of [1, -1]) {
    const m = malla(geo, papel(color, { side: THREE.DoubleSide })); m.scale.x = s; m.rotation.y = s * 0.42; g.add(m);
  }
  return g;
}
export function planta3D(scene) {
  const g = grupo([-0.95, 0.08, -0.5]);
  const maceta = malla(new THREE.CylinderGeometry(0.15, 0.11, 0.27, 8), papel(C.rojo)); maceta.position.y = 0.135; g.add(maceta);
  const borde = malla(new THREE.CylinderGeometry(0.165, 0.165, 0.05, 8), papel('#c4262d')); borde.position.y = 0.27; g.add(borde);
  const tierra = malla(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 8), papel('#3a2a20')); tierra.position.y = 0.285; g.add(tierra);
  const hojas = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + azar(i) * 0.4, inclina = 0.35 + azar(i + 3) * 0.45, l = 0.34 + azar(i + 5) * 0.2;
    const h = hoja(l, 0.09, i % 2 ? '#3f8a5a' : '#2f6b4a'); h.position.y = 0.29;
    h.rotation.order = 'YXZ'; h.rotation.y = a; h.rotation.x = -inclina; h.userData = { a, inclina, i };
    g.add(h); hojas.push(h);
  }
  g.userData.mecer = t => hojas.forEach(h => { h.rotation.x = -h.userData.inclina + Math.sin(t * 1.6 + h.userData.i) * 0.04; });
  scene.add(g); return g;
}
export function tapete3D(scene) {
  const g = grupo([-0.08, 0.08, 0.2]);
  const base = malla(new THREE.CylinderGeometry(0.72, 0.72, 0.014, 40), papel(C.rojo), false); base.scale.z = 0.66; base.position.y = 0.007; g.add(base);
  const aro = malla(new THREE.TorusGeometry(0.52, 0.012, 4, 40), papel('#f6e6dc'), false); aro.rotation.x = Math.PI / 2; aro.scale.y = 0.66; aro.position.y = 0.016; g.add(aro);
  scene.add(g); return g;
}
// Tripié con aro de luz y celular. ALTO_ARO: altura del centro del aro (el personaje aprieta el botón ahí).
export const ALTO_ARO = 1.12;
export function tripie3D(scene, pos, giroY) {
  const g = grupo(pos, giroY), negro = papel('#2b2b30');
  const cubo = new THREE.Vector3(0, 0.74, 0);
  for (let i = 0; i < 3; i++) {                     // tres patas que salen del cubo al piso
    const a = i / 3 * Math.PI * 2 + 0.5, pie = new THREE.Vector3(Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26);
    const dir = new THREE.Vector3().subVectors(pie, cubo), L = dir.length();
    const pata = malla(new THREE.BoxGeometry(0.03, L, 0.03), negro);
    pata.position.copy(cubo).addScaledVector(dir, 0.5); pata.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); g.add(pata);
    const zapata = malla(new THREE.BoxGeometry(0.06, 0.02, 0.06), negro); zapata.position.copy(pie).setY(0.01); g.add(zapata);
  }
  const poste = malla(new THREE.BoxGeometry(0.035, ALTO_ARO - 0.66, 0.035), negro); poste.position.y = 0.66 + (ALTO_ARO - 0.66) / 2 - 0.1; g.add(poste);
  const nudo = malla(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 6), negro); nudo.position.y = 0.74; g.add(nudo);
  const aroMat = papel('#d9d2c4', { emissive: new THREE.Color('#fff3dc'), emissiveIntensity: 0 });
  const aro = malla(new THREE.TorusGeometry(0.19, 0.03, 8, 28), aroMat); aro.position.y = ALTO_ARO; g.add(aro);
  const aroCanto = malla(new THREE.TorusGeometry(0.19, 0.036, 4, 28), negro); aroCanto.position.set(0, ALTO_ARO, -0.012); g.add(aroCanto);
  const cel = malla(new THREE.BoxGeometry(0.11, 0.2, 0.016), papel('#141417')); cel.position.set(0, ALTO_ARO, 0.006); g.add(cel);
  const pantallaCv = lienzo(110, 200), pantallaTex = textura(pantallaCv);
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(0.094, 0.18), new THREE.MeshBasicMaterial({ map: pantallaTex })); pantalla.position.set(0, ALTO_ARO, 0.0152); g.add(pantalla);
  const sujetador = malla(new THREE.BoxGeometry(0.03, 0.08, 0.02), negro); sujetador.position.set(0, ALTO_ARO - 0.13, 0); g.add(sujetador);
  let estado = -1;
  g.userData.dibujar = (nivel, rec) => {
    aroMat.emissiveIntensity = nivel * 1.6; aroMat.color.set(nivel > 0.5 ? '#fffaf0' : '#d9d2c4');
    const e = (nivel > 0.5 ? 1 : 0) + (rec ? 2 : 0); if (e === estado) return; estado = e;
    const x = pantallaCv.getContext('2d');
    x.fillStyle = nivel > 0.5 ? '#2c2c36' : '#1d1d22'; x.fillRect(0, 0, 110, 200);
    if (nivel > 0.5) { x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(0, 60, 110, 90); }
    if (rec) { x.fillStyle = C.rojo; x.beginPath(); x.arc(55, 34, 13, 0, Math.PI * 2); x.fill(); }
    pantallaTex.needsUpdate = true;
  };
  g.userData.dibujar(0, false);
  scene.add(g); return g;
}
// sombra de contacto suave bajo los personajes de papel (como en los juegos de papel)
export function sombraBlob(scene, ancho = 0.55) {
  const tex = textura(lienzo(256, 128, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(20,12,8,0.55)'); g.addColorStop(1, 'rgba(20,12,8,0)');
    x.fillStyle = g; x.scale(1, 0.5); x.fillRect(0, 0, w, h * 2);
  }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, ancho * 0.5), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; scene.add(m); return m;
}
