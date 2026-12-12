// Kit del estilo «Papel» (aprobado 10-dic-2026): recortes 2D con borde blanco, canto gris y grano, montados como
// libro pop-up en una escena 3D de three.js. Todo lo de aqui es reusable; la historia de cada video va en su escena.
import * as THREE from 'three';

export const W = 1080, H = 1920;
export const C = {
  rojo: '#e8333a', rojoOsc: '#b8242b', tinta: '#1b1714', hueso: '#f3efe6', blanco: '#fbfaf6',
  grafito: '#2b2b30', gris: '#8d8a85', bordePapel: '#fbf8f0', cantoPapel: '#9c968c',
};

// ---------- tiempo ----------
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const tramo = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
export const suave = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
export const azar = i => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
// resorte de forma cerrada: dt en segundos desde que arranca; rebase chico
export const resorte = (dt, w = 11, z = 0.62) => dt <= 0 ? 0 : 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt);

// ---------- lienzos y papel ----------
export function lienzo(w, h, dibuja) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  if (dibuja) dibuja(cv.getContext('2d'), w, h);
  return cv;
}
export function textura(cv) {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
export const grano = lienzo(512, 512, (x, w, h) => {
  const img = x.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const v = 200 + (azar(i * 0.37) - 0.5) * 70 + (azar(Math.floor(i / 3) * 1.7) - 0.5) * 30;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
  }
  x.putImageData(img, 0, 0);
});
function silueta(src, color) {
  return lienzo(src.width, src.height, x => {
    x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, src.width, src.height);
  });
}
// Recorte de papel: canto gris abajo + borde blanco ancho + grano encima. destino: reusar un lienzo (animaciones).
export function conBorde(src, r = 18, destino = null) {
  const pad = r + 10, w = src.width + pad * 2, h = src.height + pad * 2;
  const cv = destino || lienzo(w, h), x = cv.getContext('2d');
  x.clearRect(0, 0, w, h);
  const blanco = silueta(src, C.bordePapel), canto = silueta(src, C.cantoPapel);
  for (const [s, dy] of [[canto, 6], [blanco, 0]]) {
    for (let ring = 1; ring <= 3; ring++) {
      const rr = r * ring / 3;
      for (let a = 0; a < 24; a++) x.drawImage(s, pad + Math.cos(a / 24 * Math.PI * 2) * rr, pad + dy + Math.sin(a / 24 * Math.PI * 2) * rr);
    }
  }
  x.drawImage(src, pad, pad);
  x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.10; x.drawImage(grano, 0, 0, w, h);
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  return cv;
}

// ---------- piezas 3D ----------
export function planoConAlfa(tex, w, h, opts = {}) {
  const mat = opts.basica
    ? new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide })
    : new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.92, metalness: 0 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.castShadow = !opts.basica; m.receiveShadow = !opts.basica;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.4 });
  return m;
}
// Tarjeta parada sobre la hoja que se levanta desde su borde de abajo (bisagra de libro pop-up).
// alto: alto en metros; el ancho sale de la proporcion del lienzo.
export function recorte(scene, cv, alto, pos, giroY = 0) {
  const ancho = alto * cv.width / cv.height, tex = textura(cv);
  const mesh = planoConAlfa(tex, ancho, alto); mesh.position.y = alto / 2;
  const g = new THREE.Group(); g.add(mesh); g.position.set(...pos); g.rotation.y = giroY;
  g.userData = { tex, alto, ancho, lienzo: cv };
  scene.add(g); return g;
}
// pop-up: acostado hasta t0, luego se levanta con resorte
export function levantar(g, t, t0) {
  if (!g) return;
  const k = resorte(t - t0, 9, 0.5);
  g.rotation.x = -Math.PI / 2 * (1 - clamp(k, -0.2, 1.2));
}

// Mesa de nogal + hoja de papel donde vive el pop-up
export function mesaYHoja(scene) {
  scene.background = new THREE.Color('#1a1411');
  scene.fog = new THREE.Fog('#1a1411', 6, 14);
  const madera = textura(lienzo(1024, 1024, (x, w, h) => {
    x.fillStyle = '#4a3326'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      x.strokeStyle = `rgba(${azar(i) < 0.5 ? '30,18,12' : '110,78,55'},${0.10 + azar(i + 3) * 0.15})`; x.lineWidth = 1 + azar(i + 7) * 4;
      x.beginPath(); const y = azar(i + 1) * h; x.moveTo(0, y);
      for (let k = 0; k <= 8; k++) x.lineTo(k * w / 8, y + Math.sin(k * 0.9 + i) * 10 * azar(i + 2));
      x.stroke();
    }
  }));
  madera.wrapS = madera.wrapT = THREE.RepeatWrapping; madera.repeat.set(3, 3);
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: madera, roughness: 0.6 }));
  mesa.rotation.x = -Math.PI / 2; mesa.receiveShadow = true; scene.add(mesa);
  const hojaTex = textura(lienzo(1024, 768, (x, w, h) => { x.fillStyle = '#f2ecdf'; x.fillRect(0, 0, w, h); x.globalAlpha = 0.18; x.drawImage(grano, 0, 0, w, h); }));
  const hoja = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.03, 2.1), new THREE.MeshStandardMaterial({ map: hojaTex, roughness: 0.95 }));
  hoja.position.set(0, 0.015, -0.1); hoja.receiveShadow = true; hoja.castShadow = true; scene.add(hoja);
}
// Luz de lampara de escritorio (clave con sombras suaves) + relleno frio
export function luces(scene) {
  const clave = new THREE.DirectionalLight('#ffe2bd', 2.6); clave.position.set(-2.2, 4.2, 2.6); clave.castShadow = true;
  clave.shadow.mapSize.set(2048, 2048);
  Object.assign(clave.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 12 });
  clave.shadow.radius = 6; clave.shadow.bias = -0.0006;
  scene.add(clave);
  scene.add(new THREE.HemisphereLight('#c7d3ff', '#3b2a20', 0.9));
}

// ---------- camara: Hermite con tangentes Catmull-Rom (sin paradas ni saltos) ----------
// claves: [t, [x,y,z] posicion, [x,y,z] a donde mira, fov]
export function hermite(keys, t, get) {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(i - 1, 0)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(i + 2, keys.length - 1)];
  const u = clamp((t - k1[0]) / (k2[0] - k1[0]), 0, 1), dt = k2[0] - k1[0];
  const v1 = get(k1), v2 = get(k2), v0 = get(k0), v3 = get(k3);
  return v1.map((_, j) => {
    const m1 = i === 0 ? 0 : (v2[j] - v0[j]) / (k2[0] - k0[0]) * dt;
    const m2 = i + 2 >= keys.length ? 0 : (v3[j] - v1[j]) / (k3[0] - k1[0]) * dt;
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * v1[j] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * v2[j] + (u3 - u2) * m2;
  });
}
export function moverCamara(cam, claves, t) {
  const [px, py, pz, tx, ty, tz, fov] = hermite(claves, t, k => [...k[1], ...k[2], k[3]]);
  cam.position.set(px, py, pz); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(tx, ty, tz); cam.updateMatrixWorld();
}

// ---------- reacciones (iconos dibujados aqui, no de libreria) ----------
export function dibujaIcono(x, tipo, cx, cy, s, color) {
  x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = color; x.strokeStyle = color; x.lineJoin = 'round'; x.lineCap = 'round';
  if (tipo === 'corazon') {
    x.beginPath(); x.moveTo(0, 30); x.bezierCurveTo(-58, -6, -36, -52, 0, -22); x.bezierCurveTo(36, -52, 58, -6, 0, 30); x.fill();
  } else if (tipo === 'mensaje') {
    x.beginPath(); x.roundRect(-44, -36, 88, 62, 18); x.moveTo(-18, 24); x.lineTo(-30, 44); x.lineTo(2, 24); x.fill();
    x.fillStyle = '#fff'; for (const d of [-20, 0, 20]) { x.beginPath(); x.arc(d, -5, 6.5, 0, Math.PI * 2); x.fill(); }
  } else {
    x.beginPath(); x.arc(-10, -16, 17, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.moveTo(-42, 34); x.quadraticCurveTo(-42, 4, -10, 4); x.quadraticCurveTo(22, 4, 22, 34); x.closePath(); x.fill();
    x.lineWidth = 9; x.beginPath(); x.moveTo(36, -14); x.lineTo(36, 14); x.moveTo(22, 0); x.lineTo(50, 0); x.stroke();
  }
  x.restore();
}
export function tarjetaReaccion(tipo) {
  return conBorde(lienzo(220, 190, x => {
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(14, 14, 192, 162, 46); x.fill();
    x.strokeStyle = C.tinta; x.lineWidth = 9; x.stroke();
    dibujaIcono(x, tipo, 110, 98, 1.05, C.rojo);
  }), 14);
}

// ---------- composicion 2D final: enfoque, brillo, vineta ----------
const borroso = lienzo(W, H);
// foco: y en pantalla de la banda nitida. brillo: {x, y, nivel} del aro u otra luz (o null)
export function componer(salida, gl, foco, brillo) {
  const x = salida.getContext('2d'); x.save(); x.clearRect(0, 0, W, H); x.drawImage(gl, 0, 0);
  const b = borroso.getContext('2d'); b.save(); b.clearRect(0, 0, W, H);
  b.filter = 'blur(10px)'; b.drawImage(gl, 0, 0); b.filter = 'none';
  const banda = 520, suaveB = 520, tot = (banda + suaveB) * 2;
  const g = b.createLinearGradient(0, foco - banda - suaveB, 0, foco + banda + suaveB);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(suaveB / tot, 'rgba(0,0,0,0)'); g.addColorStop(1 - suaveB / tot, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  b.globalCompositeOperation = 'destination-in'; b.fillStyle = g; b.fillRect(0, 0, W, H); b.restore();
  x.drawImage(borroso, 0, 0);
  if (brillo && brillo.nivel > 0) {
    const r = 320, gr = x.createRadialGradient(brillo.x, brillo.y, 0, brillo.x, brillo.y, r);
    gr.addColorStop(0, `rgba(255,246,228,${0.55 * brillo.nivel})`); gr.addColorStop(0.35, `rgba(255,236,205,${0.22 * brillo.nivel})`); gr.addColorStop(1, 'rgba(255,236,205,0)');
    x.globalCompositeOperation = 'screen'; x.fillStyle = gr; x.fillRect(brillo.x - r, brillo.y - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over';
  }
  const v = x.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.42)');
  x.fillStyle = v; x.fillRect(0, 0, W, H);
  x.restore();
}
