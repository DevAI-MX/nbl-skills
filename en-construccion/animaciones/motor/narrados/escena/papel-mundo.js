// Mundo de papel compartido (11-dic-2026): montaje 3D, ayudas, gente de papel, robot «IA», utilería y el motor de tomas
// con cortes, títulos y subtítulos. Sale de sabado19/escena.js (aprobado como referencia); el sábado conserva su copia.
// Lo usan martes22 y jueves24. Reglas: entornos que cambian, acciones que se ven pasar, gente completa y en movimiento.
import * as THREE from 'three';
import { W, H, C, clamp, lerp, tramo, suave, resorte, azar, lienzo, textura, conBorde, planoConAlfa } from './papel-kit.js';
import { cajaBlanca, pintaTitulo } from './papel-narrado.js';
import { textoAjustado } from './papel-objetos.js';
import { dibujaPersona, GW, GH, GX, PIE, MANOS } from './gente.js';
export { THREE };
// ====================================================================================================================
// montaje
// ====================================================================================================================
export const out = document.getElementById('out');
export const gl = document.createElement('canvas'); gl.width = W; gl.height = H;
export const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
export const scene = new THREE.Scene();
export const cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 80);
export const sol = new THREE.DirectionalLight('#fff0d8', 2.2); sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -2, near: 0.5, far: 18 });
sol.shadow.radius = 5; sol.shadow.bias = -0.0008; scene.add(sol, sol.target);
export const hemi = new THREE.HemisphereLight('#cfe0ff', '#6b5440', 0.9); scene.add(hemi);
export const amb = new THREE.AmbientLight('#fff6ea', 0.35); scene.add(amb);

// ---------- ayudas ----------
export const tex = (w, h, f, rep) => { const t = textura(lienzo(w, h, f)); if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; };
export const motas = (x, w, h, n = 900, a = 0.2, s = 1) => { x.save(); x.globalAlpha = a; for (let i = 0; i < n; i++) { x.fillStyle = azar(i * 1.3 + s) < 0.5 ? '#fff' : '#6a5a48'; x.fillRect(azar(i + 1 + s) * w, azar(i + 2 + s * 3) * h, 2, 2); } x.restore(); };
export const matT = (t, o = {}) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, ...o });
export const matC = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, ...o });
export const frente = (t, lado) => { const l = matC(lado); return [l, l, l, l, matT(t), l]; };
export function caja(padre, w, h, d, mats, pos, rotY = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.position.set(...pos); m.rotation.y = rotY;
  m.castShadow = true; m.receiveShadow = true; padre.add(m); return m;
}
export function plano(padre, t, w, h, pos, rot = [0, 0, 0], basica = false) {
  const mat = basica ? new THREE.MeshBasicMaterial({ map: t }) : matT(t);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(...pos); m.rotation.set(...rot); m.receiveShadow = !basica; padre.add(m); return m;
}
// recorte de papel fijo: alto en metros; pos = pie del recorte
export function recorte(padre, cv, alto, pos, rotY = 0, r = 10) {
  const c = conBorde(cv, r), m = planoConAlfa(textura(c), alto * c.width / c.height, alto);
  m.position.set(pos[0], pos[1] + alto / 2, pos[2]); m.rotation.y = rotY; padre.add(m); return m;
}
// recorte vivo: se repinta solo cuando cambia la clave
export function recorteVivo(padre, w, h, alto, pos, r = 10, basica = false) {
  const base = lienzo(w, h), pad = r + 10, dest = lienzo(w + pad * 2, h + pad * 2), t = textura(dest);
  const m = planoConAlfa(t, alto * dest.width / dest.height, alto, { basica }); m.position.set(pos[0], pos[1] + alto / 2, pos[2]); padre.add(m);
  let ultima = Symbol();
  return { m, alto, pinta(f, clave) { if (clave === ultima) return; ultima = clave; const x = base.getContext('2d'); x.clearRect(0, 0, w, h); f(x, w, h); conBorde(base, r, dest); t.needsUpdate = true; } };
}
export const tinta = (x, w = 6) => { x.strokeStyle = C.tinta; x.lineWidth = w; x.lineJoin = 'round'; x.lineCap = 'round'; };
export const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
export const circulo = (x, cx, cy, r) => { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); };

// ---------- gente ----------
export const PAD = 19, GH2 = GH + 150, PW = GW + PAD * 2, PHh = GH2 + PAD * 2, ASIENTO = 312;
// sentado: dibujaPersona no hace piernas; aquí van de la cadera al piso (largo en px del lienzo)
export function piernasSentado(x, o, largo) {
  // de frente, sentado: muslos cortos que vienen hacia la cámara (se ve su cara de arriba), rodillas y espinillas al piso
  const pie = ASIENTO + largo, rod = ASIENTO + 44, pant = o.pantalon || '#34343b', figs = [];
  for (const sg of [-1, 1]) {
    const x0 = GX + (sg < 0 ? -48 : 4);
    figs.push([o.zapato || C.tinta, q => q.roundRect(x0 - 14 + (sg < 0 ? 0 : 6), pie - 24, 60, 26, [14, 14, 8, 8])]);
    figs.push([pant, q => q.roundRect(x0 + 4, rod - 10, 36, pie - rod - 4, 12)]);
    figs.push([pant, q => q.roundRect(x0, 296, 44, rod - 296 + 8, [10, 10, 18, 18])]);
  }
  x.save(); x.globalCompositeOperation = 'destination-over'; x.lineJoin = 'round';
  for (const [c, f] of figs) { x.beginPath(); f(x); x.fillStyle = c; x.fill(); }
  for (const [, f] of figs) { x.beginPath(); f(x); x.strokeStyle = C.tinta; x.lineWidth = 10; x.stroke(); }
  x.restore();
  x.save(); x.globalCompositeOperation = 'source-atop';
  for (const sg of [-1, 1]) {
    const x0 = GX + (sg < 0 ? -48 : 4);
    x.fillStyle = 'rgba(255,255,255,0.16)'; x.beginPath(); x.roundRect(x0 + 4, ASIENTO - 6, 36, rod - ASIENTO, 10); x.fill();
    x.strokeStyle = C.tinta; x.lineWidth = 4; x.beginPath(); x.arc(x0 + 22, rod + 2, 15, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke();
    x.strokeStyle = 'rgba(0,0,0,0.25)'; x.beginPath(); x.moveTo(x0 + 8, rod + 20); x.lineTo(x0 + 36, rod + 20); x.stroke();
  }
  x.restore();
}
export const mano = m => typeof m === 'string' ? MANOS[m] : m;
export const manosDe = o => { const oy = o.respira || 0, d = mano(o.der || 'abajo'), i = mano(o.izq || 'abajo'); return { der: [GX + d[0], d[1] + oy], izq: [GX - i[0], i[1] + oy] }; };
export const TU = { piel: '#e0a47c', ropa: '#ece6d8', pantalon: '#34343b', pelo: '#2a1d17', peinado: 'corto', zapato: '#1b1714' };
export const TIENDA = { mandil: '#3f8a5a' };
export function crearPersona(padre, look, ancho = 1.0) {
  const w = ancho, h = ancho * PHh / PW, m = planoConAlfa(textura(lienzo(8, 8)), w, h); m.visible = false; padre.add(m);
  const cache = new Map();
  return {
    m, h,
    // y: altura del pie (o del asiento si sentado)
    pon(x, y, z, o = {}, extra = null, claveExtra = '', espejo = false) {
      const oo = { ...look, ...o }, k = JSON.stringify(oo) + '|' + claveExtra + (oo.sentado ? '|' + y.toFixed(2) : '');
      let t = cache.get(k);
      if (!t) { const cv = lienzo(GW, GH2), cx = cv.getContext('2d'); dibujaPersona(cx, oo); if (oo.robot) cabezaRobot(cx, oo); if (oo.sentado) piernasSentado(cx, oo, Math.round(y / h * PHh)); if (extra) extra(cx, manosDe(oo)); t = textura(conBorde(cv, 9)); cache.set(k, t); }
      if (m.material.map !== t) { m.material.map = t; m.customDepthMaterial.map = t; m.material.needsUpdate = true; m.customDepthMaterial.needsUpdate = true; }
      const fila = oo.sentado ? ASIENTO + PAD : PIE + PAD;
      m.position.set(x, y + (fila / PHh - 0.5) * h, z); m.scale.x = espejo ? -1 : 1; m.visible = true;
    },
    oculta() { m.visible = false; },
  };
}

// ---------- objetos de mano (se dibujan encima de la persona, en coordenadas del lienzo GW x GH) ----------
export const OBJ = {
  libroAbierto(x, h1, h2) {
    const cx = (h1[0] + h2[0]) / 2, cy = (h1[1] + h2[1]) / 2 - 22; tinta(x, 5);
    for (const s of [-1, 1]) { x.fillStyle = '#fbf8f0'; x.beginPath(); x.moveTo(cx, cy - 34); x.quadraticCurveTo(cx + s * 40, cy - 44, cx + s * 74, cy - 30); x.lineTo(cx + s * 74, cy + 26); x.quadraticCurveTo(cx + s * 40, cy + 14, cx, cy + 22); x.closePath(); x.fill(); x.stroke(); }
    x.strokeStyle = '#b9b0a0'; x.lineWidth = 3; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(cx + s * 14, cy - 22 + i * 11); x.lineTo(cx + s * 60, cy - 18 + i * 11); x.stroke(); }
    x.fillStyle = C.rojo; x.fillRect(cx - 4, cy - 38, 8, 64);
  },
  plumon(x, [hx, hy]) { tinta(x, 4); x.save(); x.translate(hx, hy); x.rotate(-0.6); x.fillStyle = C.rojo; rr(x, -9, -60, 18, 70, 6); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.fillRect(-9, -30, 18, 10); x.restore(); },
  borrador(x, [hx, hy], marcas = 0) {
    tinta(x, 5); x.fillStyle = '#fff'; rr(x, hx - 54, hy - 96, 108, 120, 8); x.fill(); x.stroke();
    x.fillStyle = '#c8c0b2'; for (let i = 0; i < 6; i++) x.fillRect(hx - 40, hy - 80 + i * 16, 80 - (i % 3) * 14, 6);
    if (marcas > 0) { x.strokeStyle = C.rojo; x.lineWidth = 5; for (let i = 0; i < marcas; i++) { x.beginPath(); x.moveTo(hx - 44, hy - 72 + i * 32); x.lineTo(hx + 30, hy - 78 + i * 32); x.stroke(); } if (marcas >= 3) { x.beginPath(); x.moveTo(hx + 10, hy + 6); x.lineTo(hx + 24, hy + 18); x.lineTo(hx + 46, hy - 10); x.stroke(); } }
  },
  portapapeles(x, h1, h2) {
    const cx = (h1[0] + h2[0]) / 2, cy = (h1[1] + h2[1]) / 2 - 40; tinta(x, 5);
    x.fillStyle = '#b07a46'; rr(x, cx - 62, cy - 70, 124, 150, 8); x.fill(); x.stroke();
    x.fillStyle = '#fff'; rr(x, cx - 52, cy - 56, 104, 128, 4); x.fill(); x.stroke();
    x.fillStyle = '#9a9a9a'; rr(x, cx - 24, cy - 80, 48, 22, 5); x.fill(); x.stroke();
    textoAjustado(x, 'TAREA', cx, cy - 34, 90, 20, 900, C.rojo); textoAjustado(x, 'CONTESTAR', cx, cy - 6, 92, 17, 900, C.tinta); textoAjustado(x, 'PREGUNTAS', cx, cy + 16, 92, 17, 900, C.tinta);
  },
  laptopRegazo(x, h1, h2) {
    const cx = (h1[0] + h2[0]) / 2, cy = (h1[1] + h2[1]) / 2; tinta(x, 5);
    x.fillStyle = '#9aa0a8'; x.beginPath(); x.moveTo(cx - 80, cy - 78); x.lineTo(cx + 80, cy - 78); x.lineTo(cx + 74, cy + 6); x.lineTo(cx - 74, cy + 6); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#c4c9cf'; rr(x, cx - 92, cy + 4, 184, 14, 5); x.fill(); x.stroke();
    x.fillStyle = '#e8ecf0'; circulo(x, cx, cy - 38, 10); x.fill();
  },
  taza(x, [hx, hy]) { tinta(x, 5); x.fillStyle = '#fff'; rr(x, hx - 20, hy - 30, 40, 42, 6); x.fill(); x.stroke(); x.beginPath(); x.arc(hx + 22, hy - 10, 11, -1.2, 1.2); x.stroke(); x.fillStyle = C.rojo; x.fillRect(hx - 18, hy - 16, 36, 8); },
  herramienta(x, [hx, hy]) { tinta(x, 5); x.fillStyle = '#7b5ea7'; rr(x, hx - 8, hy - 20, 16, 70, 6); x.fill(); x.stroke(); x.fillStyle = '#fff'; rr(x, hx - 40, hy - 74, 80, 52, 14); x.fill(); x.stroke(); x.fillStyle = C.rojo; for (let i = 0; i < 3; i++) { circulo(x, hx - 18 + i * 18, hy - 48, 5); x.fill(); } },
};

// ---------- utilería de papel (lienzos) ----------
export function burbuja(contenido, { w = 260, h = 170, cola = 'abajo' } = {}) {
  return lienzo(w, h + 40, x => {
    tinta(x, 7); x.fillStyle = '#fff'; rr(x, 8, 8, w - 16, h - 16, 40); x.fill(); x.stroke();
    x.beginPath(); const cx = cola === 'izq' ? w * 0.28 : cola === 'der' ? w * 0.72 : w / 2; x.moveTo(cx - 22, h - 12); x.lineTo(cx + (cola === 'der' ? 30 : -30), h + 30); x.lineTo(cx + 22, h - 12); x.fill(); x.stroke();
    x.fillStyle = '#fff'; x.fillRect(cx - 18, h - 20, 36, 12);
    contenido(x, w / 2, h / 2, w, h);
  });
}
export const interrogacion = (x, cx, cy, s = 1) => textoAjustado(x, '?', cx, cy + 6 * s, 200, 110 * s, 900, C.rojo);
export function arbol(alto = 900) {
  return lienzo(520, alto, (x, w, h) => {
    tinta(x, 8); x.fillStyle = '#7a5230'; x.beginPath(); x.moveTo(w / 2 - 24, h - 6); x.lineTo(w / 2 - 14, h * 0.42); x.lineTo(w / 2 + 14, h * 0.42); x.lineTo(w / 2 + 24, h - 6); x.closePath(); x.fill(); x.stroke();
    for (const [cx, cy, r, c] of [[w / 2, h * 0.3, 170, '#4f9a5c'], [w / 2 - 120, h * 0.38, 120, '#5aa86a'], [w / 2 + 120, h * 0.36, 130, '#478c53'], [w / 2, h * 0.14, 120, '#5fb070']]) { x.fillStyle = c; circulo(x, cx, cy, r); x.fill(); x.stroke(); }
    x.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < 18; i++) { circulo(x, w / 2 - 150 + azar(i) * 300, h * 0.1 + azar(i + 7) * h * 0.35, 12); x.fill(); }
  });
}
export function farol() { return lienzo(160, 980, (x, w, h) => { tinta(x, 7); x.fillStyle = '#3d4a52'; x.fillRect(w / 2 - 9, 120, 18, h - 140); x.strokeRect(w / 2 - 9, 120, 18, h - 140); rr(x, w / 2 - 34, h - 40, 68, 34, 6); x.fill(); x.stroke(); x.fillStyle = '#ffe9a8'; x.beginPath(); x.moveTo(w / 2 - 44, 40); x.lineTo(w / 2 + 44, 40); x.lineTo(w / 2 + 30, 120); x.lineTo(w / 2 - 30, 120); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#3d4a52'; rr(x, w / 2 - 52, 22, 104, 22, 6); x.fill(); x.stroke(); }); }
export function maceta(planta = '#4f9a5c', alto = 360, tallos = 7, flor = null) {
  return lienzo(300, alto, (x, w, h) => {
    tinta(x, 6);
    for (let i = 0; i < tallos; i++) { const a = -1.1 + i * (2.2 / (tallos - 1)), L = h * 0.55; x.save(); x.translate(w / 2, h - 110); x.rotate(a * 0.6); x.fillStyle = i % 2 ? planta : '#5fb070'; x.beginPath(); x.ellipse(0, -L / 2, 26, L / 2, 0, 0, Math.PI * 2); x.fill(); x.stroke(); if (flor) { x.fillStyle = flor[i % flor.length]; circulo(x, 0, -L + 6, 22); x.fill(); x.stroke(); x.fillStyle = '#ffd34d'; circulo(x, 0, -L + 6, 8); x.fill(); } x.restore(); }
    x.fillStyle = '#c4613f'; x.beginPath(); x.moveTo(w / 2 - 80, h - 120); x.lineTo(w / 2 + 80, h - 120); x.lineTo(w / 2 + 62, h - 8); x.lineTo(w / 2 - 62, h - 8); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#d97a55'; x.fillRect(w / 2 - 86, h - 132, 172, 22); x.strokeRect(w / 2 - 86, h - 132, 172, 22);
  });
}

// ====================================================================================================================
// ENTORNO 1 · el cruce de calles (no sabe por dónde empezar)
// ====================================================================================================================
export function fachada(w, h, { color, pisos = 3, tienda = null, toldo = '#c4564f', ladrillo = false, semilla = 1 }) {
  return tex(512, Math.round(512 * h / w), (x, W2, H2) => {
    x.fillStyle = color; x.fillRect(0, 0, W2, H2); motas(x, W2, H2, 1200, 0.18, semilla);
    if (ladrillo) { x.strokeStyle = 'rgba(80,40,20,0.22)'; x.lineWidth = 2; for (let y = 0; y < H2; y += 14) { x.beginPath(); x.moveTo(0, y); x.lineTo(W2, y); x.stroke(); for (let k = (y / 14) % 2 ? 0 : 18; k < W2; k += 36) { x.beginPath(); x.moveTo(k, y); x.lineTo(k, y + 14); x.stroke(); } } }
    x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(0, 0, W2, 18); x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(0, 18, W2, 6);
    const bajo = tienda ? H2 * 0.3 : 0, ph = (H2 - bajo - 30) / pisos;
    for (let p = 0; p < pisos; p++) for (let i = 0; i < 3; i++) {
      const vx = 40 + i * (W2 - 80) / 3 + 14, vy = 40 + p * ph + 12, vw = (W2 - 80) / 3 - 28, vh = ph - 40;
      tinta(x, 5); x.fillStyle = '#f3efe6'; x.fillRect(vx - 8, vy - 8, vw + 16, vh + 16); x.strokeRect(vx - 8, vy - 8, vw + 16, vh + 16);
      x.fillStyle = azar(semilla * 7 + p * 3 + i) > 0.6 ? '#ffe7a6' : '#8fb7d6'; x.fillRect(vx, vy, vw, vh); x.strokeRect(vx, vy, vw, vh);
      x.fillStyle = 'rgba(255,255,255,0.45)'; x.beginPath(); x.moveTo(vx + 6, vy + vh * 0.7); x.lineTo(vx + vw * 0.5, vy + 6); x.lineTo(vx + vw * 0.7, vy + 6); x.lineTo(vx + 6, vy + vh); x.fill();
      x.strokeStyle = C.tinta; x.lineWidth = 4; x.beginPath(); x.moveTo(vx + vw / 2, vy); x.lineTo(vx + vw / 2, vy + vh); x.stroke();
      const cort = ['#e8a33a', '#c4564f', '#5aa06a', '#3f7cc4'][(p + i + semilla) % 4]; x.fillStyle = cort; x.fillRect(vx, vy, vw * 0.18, vh); x.fillRect(vx + vw * 0.82, vy, vw * 0.18, vh);
      if ((p + i + semilla) % 3 === 0) { x.fillStyle = '#a5683a'; x.fillRect(vx - 10, vy + vh + 6, vw + 20, 16); x.strokeRect(vx - 10, vy + vh + 6, vw + 20, 16); for (let f = 0; f < 5; f++) { x.fillStyle = ['#e8333a', '#f2c230', '#d9739b'][f % 3]; circulo(x, vx + f * vw / 4, vy + vh + 2, 8); x.fill(); } }
    }
    if (tienda) {
      const ty = H2 - bajo; x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(0, ty, W2, bajo);
      tinta(x, 5); x.fillStyle = '#ffe7a6'; x.fillRect(30, ty + 60, W2 * 0.55, bajo - 70); x.strokeRect(30, ty + 60, W2 * 0.55, bajo - 70);
      for (let i = 0; i < 6; i++) { x.fillStyle = ['#e8a33a', '#c4564f', '#5aa06a', '#3f7cc4'][i % 4]; rr(x, 46 + i * (W2 * 0.55 - 30) / 6, ty + bajo - 60, 30, 40, 4); x.fill(); x.stroke(); }
      x.fillStyle = '#6b4a30'; x.fillRect(W2 * 0.68, ty + 50, W2 * 0.24, bajo - 50); x.strokeRect(W2 * 0.68, ty + 50, W2 * 0.24, bajo - 50);
      x.fillStyle = '#9fc4de'; x.fillRect(W2 * 0.71, ty + 70, W2 * 0.18, bajo * 0.35); x.strokeRect(W2 * 0.71, ty + 70, W2 * 0.18, bajo * 0.35);
      for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? toldo : '#fbf8f0'; x.fillRect(i * W2 / 10, ty, W2 / 10, 44); } x.strokeRect(0, ty, W2, 44);
      for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? toldo : '#fbf8f0'; x.beginPath(); x.arc(i * W2 / 10 + W2 / 20, ty + 44, W2 / 20, 0, Math.PI); x.fill(); x.stroke(); }
      x.fillStyle = '#fbf8f0'; rr(x, W2 * 0.15, ty - 64, W2 * 0.7, 52, 10); x.fill(); x.stroke(); textoAjustado(x, tienda, W2 / 2, ty - 38, W2 * 0.62, 38, 900, C.tinta);
    }
  });
}
export const FLECHAS = ['CHATBOTS', 'AGENTES', 'IMÁGENES', 'AUTOMATIZAR', 'VIDEOS CON IA', 'PROMPTS', 'CURSOS'];
export function flecha(texto, color) {
  return lienzo(620, 150, (x, w, h) => {
    tinta(x, 8); x.fillStyle = color; x.beginPath(); x.moveTo(10, 14); x.lineTo(w - 90, 14); x.lineTo(w - 10, h / 2); x.lineTo(w - 90, h - 14); x.lineTo(10, h - 14); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 4; x.strokeRect(24, 28, w - 130, h - 56);
    textoAjustado(x, texto, (w - 80) / 2 + 6, h / 2 + 2, w - 150, 58, 900, '#fff');
  });
}

// ====================================================================================================================
// robot «IA» de papel: cuerpo de persona (dos brazos, dos piernas) con cabeza de monitor y antena
// ====================================================================================================================
export const ROBOT = { robot: true, piel: '#b9c2cc', ropa: '#7b5ea7', pantalon: '#5a4785', pelo: '#b9c2cc', peinado: 'calvo', zapato: '#3d3550' };
export function cabezaRobot(x, o) {
  const hy = 92 + (o.respira || 0);
  x.save(); x.clearRect(GX - 70, hy - 80, 140, 136); x.restore();
  tinta(x, 7); x.lineWidth = 8;
  x.beginPath(); x.moveTo(GX, hy - 58); x.lineTo(GX, hy - 82); x.stroke(); x.fillStyle = C.rojo; circulo(x, GX, hy - 86, 11); x.fill(); x.stroke();
  for (const s of [-1, 1]) { x.fillStyle = '#9aa4ae'; rr(x, GX + s * 64 - 10, hy - 16, 20, 40, 6); x.fill(); x.stroke(); }
  x.fillStyle = '#d5dce3'; rr(x, GX - 62, hy - 60, 124, 112, 24); x.fill(); x.stroke();
  x.fillStyle = '#2b2b36'; rr(x, GX - 48, hy - 44, 96, 76, 14); x.fill();
  const ojo = o.ojos === 'cerrados' ? 'cerrados' : 'abiertos';
  x.fillStyle = '#7fe0ff'; x.strokeStyle = '#7fe0ff'; x.lineWidth = 6;
  for (const s of [-1, 1]) { if (ojo === 'cerrados') { x.beginPath(); x.moveTo(GX + s * 20 - 9, hy - 10); x.lineTo(GX + s * 20 + 9, hy - 10); x.stroke(); } else { rr(x, GX + s * 20 - 8 + (o.mira || 0), hy - 22, 16, 22, 6); x.fill(); } }
  x.beginPath(); if (o.boca === 'sonrisa') x.arc(GX, hy + 4, 14, 0.15 * Math.PI, 0.85 * Math.PI); else if (o.boca === 'abierta') x.arc(GX, hy + 12, 9, 0, Math.PI * 2); else { x.moveTo(GX - 12, hy + 14); x.lineTo(GX + 12, hy + 14); } x.stroke();
  x.fillStyle = '#fff'; rr(x, GX - 22, hy + 58, 44, 26, 6); x.fill(); tinta(x, 4); x.stroke(); textoAjustado(x, 'IA', GX, hy + 72, 40, 20, 900, C.rojo);
}

// ====================================================================================================================
// cascarones de entornos y utilería viva
// ====================================================================================================================
// cuarto: pared al fondo (z -1.45) y piso; tapiz y piso se pasan como lienzos
export function cuarto(g, { pared = '#e9dcc4', raya = '#e0d0b4', piso = 'madera', zoc = '#8a6440', ancho = 7 } = {}) {
  const tapiz = tex(1024, 512, (x, w, h) => {
    x.fillStyle = pared; x.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 64) { x.fillStyle = raya; x.fillRect(i, 0, 26, h); }
    motas(x, w, h, 1500, 0.15); x.fillStyle = zoc; x.fillRect(0, h - 40, w, 40); x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(0, h - 40, w, 8);
  }, [3, 1]);
  caja(g, ancho, 3.2, 0.1, matT(tapiz), [0, 1.6, -1.45]);
  const pisoT = piso === 'madera'
    ? tex(1024, 1024, (x, w, h) => { for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#9a6136' : '#8d5730'; x.fillRect(0, i * h / 12, w, h / 12 - 4); x.fillStyle = '#5e3a1f'; x.fillRect(0, i * h / 12 + h / 12 - 4, w, 4); for (let k = 0; k < 3; k++) x.fillRect(((i * 37 + k * 300) % w), i * h / 12, 4, h / 12); } motas(x, w, h, 2500, 0.15); }, [2, 2])
    : tex(1024, 1024, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? piso[0] : piso[1]; x.fillRect(i * w / 8, j * h / 8, w / 8, h / 8); } motas(x, w, h, 2500, 0.12); }, [3, 3]);
  plano(g, pisoT, ancho, 5, [0, 0, 1.0], [-Math.PI / 2, 0, 0]);
}
// ventana viva: cielo de día o de noche con ciudad; pinta(t, dia)
export function ventanaViva(g, pos, w = 1.2, h = 1.0, marco = '#f3efe6') {
  const v = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textura(lienzo(480, 400)) })); v.position.set(...pos); g.add(v);
  caja(g, w + 0.14, 0.08, 0.12, matC(marco), [pos[0], pos[1] - h / 2 - 0.05, pos[2] + 0.03]); caja(g, w + 0.14, 0.06, 0.06, matC(marco), [pos[0], pos[1] + h / 2 + 0.03, pos[2] + 0.01]);
  caja(g, 0.05, h + 0.04, 0.06, matC(marco), [pos[0], pos[1], pos[2] + 0.02]); caja(g, w + 0.1, 0.04, 0.06, matC(marco), [pos[0], pos[1], pos[2] + 0.02]);
  for (const s of [-1, 1]) caja(g, 0.05, h + 0.1, 0.06, matC(marco), [pos[0] + s * (w / 2 + 0.04), pos[1], pos[2] + 0.02]);
  let ult = '';
  return {
    pinta(t, dia) {
      const clave = dia + '|' + Math.floor(t * 0.7) + '|' + Math.floor(t * 6); if (clave === ult) return; ult = clave;
      const cv = v.material.map.image, x = cv.getContext('2d'), W2 = cv.width, H2 = cv.height;
      const gr = x.createLinearGradient(0, 0, 0, H2); gr.addColorStop(0, dia ? '#8fc9ef' : '#1d2547'); gr.addColorStop(1, dia ? '#e9f4f6' : '#3a3f6b'); x.fillStyle = gr; x.fillRect(0, 0, W2, H2);
      if (dia) { x.fillStyle = '#ffd34d'; circulo(x, W2 * 0.75, H2 * 0.25, 34); x.fill(); x.fillStyle = '#fff'; for (const [cx, cy] of [[90, 80], [250, 60]]) { circulo(x, cx, cy, 26); x.fill(); circulo(x, cx + 30, cy - 8, 22); x.fill(); circulo(x, cx + 56, cy, 20); x.fill(); } }
      else { x.fillStyle = '#f3efe0'; circulo(x, W2 * 0.78, H2 * 0.22, 26); x.fill(); x.fillStyle = '#1d2547'; circulo(x, W2 * 0.75, H2 * 0.2, 22); x.fill(); for (let i = 0; i < 30; i++) { x.fillStyle = '#fff'; x.fillRect(azar(i) * W2, azar(i + 9) * H2 * 0.5, 3, 3); } }
      for (let i = 0; i < 9; i++) { const bw = 40 + azar(i) * 30, bh = 120 + azar(i + 3) * 160, bx = i * 56 - 10; x.fillStyle = dia ? '#9fb0c4' : '#252a44'; x.fillRect(bx, H2 - bh, bw, bh); for (let k = 0; k < 14; k++) { const on = dia ? false : azar(i * 20 + k + Math.floor(t * 0.7)) > 0.55; x.fillStyle = on ? '#ffd877' : (dia ? '#c8d6e4' : '#343a5c'); x.fillRect(bx + 8 + (k % 3) * 12, H2 - bh + 14 + Math.floor(k / 3) * 22, 7, 10); } }
      // 12-dic (fondo vivo): de día cruzan pájaros aleteando; de noche, un avión con su luz que parpadea
      if (dia) { x.strokeStyle = '#2b2b30'; x.lineWidth = 4; x.lineCap = 'round'; for (let i = 0; i < 3; i++) { const bx = ((t * 0.07 + i * 0.09) % 1.2) * W2 - 60, by = H2 * 0.32 + i * 22 + Math.sin(t * 2 + i) * 6, a = Math.floor(t * 8 + i) % 2 ? 10 : -4; x.beginPath(); x.moveTo(bx - 14, by - a); x.quadraticCurveTo(bx - 6, by - 4, bx, by); x.quadraticCurveTo(bx + 6, by - 4, bx + 14, by - a); x.stroke(); } }
      else { const px = ((t * 0.05 + 0.15) % 1) * (W2 + 80) - 40, py = H2 * 0.3 + Math.sin(t * 0.4) * 6; x.fillStyle = '#d7dbe6'; x.fillRect(px - 14, py - 2, 28, 4); x.fillRect(px - 3, py - 9, 6, 18); if (Math.floor(t * 3) % 2) { x.fillStyle = '#ff4a4a'; circulo(x, px + 15, py, 4); x.fill(); } }
      v.material.map.needsUpdate = true;
    },
  };
}
export const madera = (c1 = '#a86a3b') => tex(256, 256, (x, w, h) => { x.fillStyle = c1; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(70,40,20,0.3)'; x.lineWidth = 2; for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(0, i * 19); x.bezierCurveTo(80, i * 19 + 8, 160, i * 19 - 8, w, i * 19); x.stroke(); } });
// escritorio de frente con laptop (tapa vista por detrás) y banco; la persona se sienta en [x, 0.5, z - 0.3] (mesa a 0.6: así las piernas se ven sentadas)
export function escritorio(g, x0, z0, { color = '#a86a3b', banco = '#c4564f' } = {}) {
  caja(g, 1.1, 0.04, 0.5, matT(madera(color)), [x0, 0.6, z0]);
  for (const [a, b] of [[-0.51, -0.2], [0.51, -0.2], [-0.51, 0.2], [0.51, 0.2]]) caja(g, 0.035, 0.58, 0.035, matC('#7a4f2e'), [x0 + a, 0.29, z0 + b]);
  caja(g, 0.42, 0.02, 0.28, matC('#a9aeb5'), [x0 - 0.05, 0.63, z0 - 0.06]);
  const tapa = caja(g, 0.42, 0.2, 0.012, [matC('#7c828a'), matC('#7c828a'), matC('#7c828a'), matC('#7c828a'), matT(tex(256, 170, (x, w, h) => { x.fillStyle = '#8d939a'; x.fillRect(0, 0, w, h); x.fillStyle = '#c4c9cf'; circulo(x, w / 2, h / 2, 22); x.fill(); })), matC('#dfe9f5')], [x0 - 0.05, 0.735, z0 + 0.09]);
  tapa.rotation.x = 0.18;
  recorte(g, lienzo(260, 360, (x, w, h) => { tinta(x, 7); x.fillStyle = banco; rr(x, 20, 20, w - 40, 50, 20); x.fill(); x.stroke(); x.fillStyle = '#8d5730'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 70, 70); x.lineTo(w / 2 + s * 100, h - 10); x.lineTo(w / 2 + s * 80, h - 10); x.lineTo(w / 2 + s * 50, 70); x.fill(); x.stroke(); } }), 0.5, [x0 - 0.05, 0, z0 - 0.43]);
  recorte(g, lienzo(200, 160, (x) => OBJ.taza(x, [70, 140])), 0.11, [x0 - 0.39, 0.62, z0 + 0.02]);
}
// pantalla grande (inserto) con una ventana de chat: preg (texto del usuario), resp (respuesta que se escribe sola)
export function pantallaChat(g, pos, alto = 0.42, { tam = 30 } = {}) {
  const ins = recorteVivo(g, 640, 470, alto, pos, 12);
  const cv = lienzo(640, 420);
  const parte = (x, texto, cx, y, maxW, tam, color) => { x.font = `600 ${tam}px Inter`; x.fillStyle = color; x.textAlign = 'left'; x.textBaseline = 'top'; let l = '', yy = y; for (const w of texto.split(' ')) { const p = l ? l + ' ' + w : w; if (l && x.measureText(p).width > maxW) { x.fillText(l, cx, yy); yy += tam * 1.25; l = w; } else l = p; } if (l) x.fillText(l, cx, yy); return yy + tam * 1.25; };
  return {
    ins,
    pinta(t, { preg = '', nPreg = 1e9, resp = '', nResp = 0, titulo = '', cursor = true, autor = null } = {}) {
      const p = preg.slice(0, nPreg), r = resp.slice(0, nResp), parpa = Math.floor(t * 2.2) % 2;
      ins.pinta((x, w, h) => {
        const xp = cv.getContext('2d'); xp.fillStyle = '#f7f5f0'; xp.fillRect(0, 0, 640, 420); xp.fillStyle = '#2b2b31'; xp.fillRect(0, 0, 640, 46);
        for (let i = 0; i < 3; i++) { xp.fillStyle = ['#e8333a', '#e8b54a', '#5aa06a'][i]; circulo(xp, 26 + i * 26, 23, 8); xp.fill(); }
        if (titulo) textoAjustado(xp, titulo, 400, 24, 420, 24, 800, '#ddd');
        let y = 66;
        if (p) {
          // burbuja del usuario a la derecha; si no cabe en un renglón, se parte en dos
          const tp = Math.round(tam * 0.93); xp.font = `600 ${tp}px Inter`; const pal = p.split(' '); let l1 = p, l2 = '';
          if (xp.measureText(p).width > 540) { let k = pal.length; while (k > 1 && xp.measureText(pal.slice(0, k).join(' ')).width > 540) k--; l1 = pal.slice(0, k).join(' '); l2 = pal.slice(k).join(' '); }
          const ww = Math.min(600, Math.max(xp.measureText(l1).width, xp.measureText(l2).width) + 48), hh = (l2 ? 2 : 1) * tp * 1.2 + 24;
          xp.fillStyle = '#e7e2d8'; rr(xp, 620 - ww, y, ww, hh, 24); xp.fill(); xp.fillStyle = C.tinta; xp.textAlign = 'right'; xp.textBaseline = 'top';
          xp.fillText(l1, 596, y + 12); if (l2) xp.fillText(l2, 596, y + 12 + tp * 1.2); y += hh + 22;
        }
        if (r) { if (autor) { xp.fillStyle = autor; circulo(xp, 46, y + 18, 16); xp.fill(); } const fin = parte(xp, r, tam > 34 ? 30 : 76, y, tam > 34 ? 580 : 520, tam, C.tinta); if (cursor && r.length < resp.length && parpa) { xp.fillStyle = C.tinta; xp.fillRect(80, fin - 4, 16, 4); } }
        else if (!p) { textoAjustado(xp, '¿En qué te ayudo hoy?', 320, 160, 520, 40, 600, '#555'); }
        tinta(x, 12); x.fillStyle = '#2b2b31'; rr(x, 8, 8, w - 16, h - 16, 26); x.fill(); x.stroke(); x.drawImage(cv, 30, 30, w - 60, h - 60);
      }, `${p}|${r.length}|${parpa}|${titulo}`);
    },
  };
}
// fila de edificios, banquetas y calle (fondo urbano); tiendas = [[x0, w, h, color, letrero]]
export function calleFondo(g, tiendas, { cielo = ['#7fc0ea', '#e6f3f4'] } = {}) {
  plano(g, tex(1024, 768, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, cielo[0]); gr.addColorStop(1, cielo[1]); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) { const cx = azar(i * 3) * w, cy = 80 + azar(i * 5) * h * 0.45; x.fillStyle = '#ffffff'; for (const [dx, dy, r] of [[0, 0, 46], [40, -18, 40], [80, 0, 44], [-38, 8, 32], [118, 10, 30]]) { circulo(x, cx + dx, cy + dy, r); x.fill(); } }
  }), 26, 16, [0, 6, -11], [0, 0, 0], true);
  tiendas.forEach(([x0, w, h, color, tienda], i) => caja(g, w, h, 1.4, frente(fachada(w, h, { color, tienda, pisos: tienda ? 2 : 3, ladrillo: i % 3 === 1, semilla: i + 2, toldo: ['#c4564f', '#3f7cc4', '#5aa06a'][i % 3] }), color), [x0, h / 2, -5.4]));
  const banq = s => tex(512, 128, (x, w, h) => { x.fillStyle = '#d4cbbd'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ada394'; x.lineWidth = 3; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * w / 16, 0); x.lineTo(i * w / 16, h); x.stroke(); } motas(x, w, h, 600, 0.2, s); }, [3, 1]);
  caja(g, 18, 0.14, 1.6, matT(banq(1)), [0, 0.07, -3.9]);
  plano(g, tex(1024, 1024, (x, w, h) => { x.fillStyle = '#5f5c5a'; x.fillRect(0, 0, w, h); motas(x, w, h, 4000, 0.16); x.fillStyle = '#e8c04a'; for (let i = 0; i < 6; i++) x.fillRect(i * w / 6 + 20, h * 0.1, w / 10, 12); }), 9, 9, [0, 0, 1.4], [-Math.PI / 2, 0, 0]);
  caja(g, 18, 0.12, 2.0, matT(banq(9)), [0, 0.06, -1.6]);
}
// portada de PDF voladora: llega desde arriba a la derecha y queda junto al personaje
export function pdfVolador(g, cv, fin, ancho = 0.62) {
  const grp = new THREE.Group(); g.add(grp); const m = planoConAlfa(textura(cv), ancho, ancho * cv.height / cv.width); grp.add(m); grp.visible = false;
  return (t, t0, crece = 1e9) => {
    grp.visible = t >= t0 - 0.05; if (!grp.visible) return;
    const llega = suave(tramo(t, t0, t0 + 0.55)), grande = suave(tramo(t, crece, crece + 0.5));
    const a = new THREE.Vector3(fin[0] + 1.1, fin[1] + 1.3, fin[2] + 0.4), b = new THREE.Vector3(...fin);
    grp.position.lerpVectors(a, b, llega); grp.position.y += Math.sin(llega * Math.PI) * 0.3;
    grp.rotation.z = (1 - llega) * 1.4 + Math.sin(t * 1.5) * 0.02; grp.scale.setScalar(lerp(0.5, 0.8, llega) * lerp(1, 1.25, grande));
  };
}
export const palomita = () => lienzo(150, 150, (x, w, h) => { tinta(x, 8); x.fillStyle = '#5aa06a'; circulo(x, w / 2, h / 2, 60); x.fill(); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 14; x.beginPath(); x.moveTo(42, 78); x.lineTo(66, 100); x.lineTo(108, 52); x.stroke(); });
export const tache = () => lienzo(150, 150, (x, w, h) => { tinta(x, 8); x.fillStyle = C.rojo; circulo(x, w / 2, h / 2, 60); x.fill(); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 14; x.beginPath(); x.moveTo(50, 50); x.lineTo(100, 100); x.moveTo(100, 50); x.lineTo(50, 100); x.stroke(); });
// aparece con resorte en t0 y se queda hasta t1
export const pop = (m, t, t0, t1 = 1e9, base = 1) => { m.visible = t >= t0 && t < t1; if (m.visible) m.scale.setScalar(Math.max(0.01, base * clamp(resorte(t - t0, 11, 0.45), 0, 1.15))); return m.visible; };

// ====================================================================================================================
// tomas, cortes, títulos y subtítulos
// ====================================================================================================================
// SET: { nombre: { g, luz:{sol,fuerza,cielo,fondo}, cuadro(t) } }; CX: x de cada entorno; TOMAS: [desde, entorno, [pos, mira, fov], [pos, mira, fov]]
export function montarTomas({ SET, CX, TOMAS, DUR, congela = null }) {
  const tomaEn = t => { let i = 0; while (i < TOMAS.length - 1 && t >= TOMAS[i + 1][0]) i++; return i; };
  const CORTES = TOMAS.slice(1).filter((tm, i) => tm[1] !== TOMAS[i][1] || JSON.stringify(tm[2]) !== JSON.stringify(TOMAS[i][3])).map(tm => tm[0]);
  window.CORTES = CORTES;
  function cuadro3D(t) {
    const i = tomaEn(t), [a, nombre, c0, c1] = TOMAS[i], b = i + 1 < TOMAS.length ? TOMAS[i + 1][0] : DUR;
    const te = congela && t >= congela[0] && t < congela[1] ? congela[0] : t;
    const k = suave(tramo(t, a, b));
    const pos = c0[0].map((v, j) => lerp(v, c1[0][j], k)), mira = c0[1].map((v, j) => lerp(v, c1[1][j], k)), x0 = CX[nombre];
    cam.position.set(x0 + pos[0] + Math.sin(te * 0.71) * 0.012, pos[1] + Math.sin(te * 0.53 + 1) * 0.008, pos[2]);
    cam.fov = lerp(c0[2], c1[2], k); cam.updateProjectionMatrix(); cam.lookAt(x0 + mira[0], mira[1], mira[2]);
    for (const [n, s] of Object.entries(SET)) s.g.visible = n === nombre;
    const s = SET[nombre];
    sol.color.set(s.luz.sol); sol.intensity = s.luz.fuerza; hemi.intensity = s.luz.cielo; scene.background = new THREE.Color(s.luz.fondo);
    sol.position.set(x0 - 2.5, 5.5, 5.5); sol.target.position.set(x0, 0, -0.5); sol.target.updateMatrixWorld();
    s.cuadro(te, t);
  }
  return { cuadro3D, CORTES };
}
// TITULOS: [desde, hasta, líneas, rojas]; el de t=0 es el gancho (pintaTitulo); flash: segundo del «a ver»
export function crearEncima({ CORTES, TITULOS, subs, flash = null }) {
  const copia = lienzo(W, H);
  return function encima(x, t) {
    for (const c of CORTES) { const d = t - c; if (d > -0.1 && d < 0.1) { const f = 1 - Math.abs(d) / 0.1, cx = copia.getContext('2d'); cx.clearRect(0, 0, W, H); cx.drawImage(x.canvas, 0, 0); x.save(); x.globalAlpha = 0.16 * f; for (let i = 1; i <= 6; i++) x.drawImage(copia, (d < 0 ? -1 : 1) * i * 28 * f, 0); x.restore(); } }
    if (flash !== null) { const fl = 1 - tramo(t, flash, flash + 0.18); if (t >= flash && fl > 0) { x.fillStyle = `rgba(255,255,255,${0.5 * fl})`; x.fillRect(0, 0, W, H); } }
    for (const [a, b, lineas, rojas] of TITULOS) {
      if (t < a - 0.05 || t >= b + 0.35) continue;
      if (a === 0) { if (!window.SIN_GANCHO) pintaTitulo(x, t, lineas, rojas, b); continue; }
      const k = clamp(resorte(t - a, 10, 0.55), 0, 1.05), fuera = suave(tramo(t, b, b + 0.3));
      x.save(); x.translate(0, -fuera * 620); cajaBlanca(x, lineas, 540, 400, 72, k, rojas); x.restore();
    }
    subs(x, t);
  };
}
