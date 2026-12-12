// Motor común de los narrados en estilo «Papel» (sábado 19, martes 22 y jueves 24). Mismo cuarto que los 7 comandos
// Papel v3 (aprobado 10-dic): pared con ventana de noche, planta, taza y la hoja sobre la mesa de nogal. Cada idea del
// guion es un recorte que se levanta de la hoja como libro pop-up cuando la voz lo dice y se vuelve a acostar al
// terminar. Texto en pantalla en caja blanca con letra negra (el estilo aprobado del gancho y de los comandos).
import * as THREE from 'three';
import { W, H, C, clamp, lerp, tramo, suave, resorte, lienzo, textura, conBorde, planoConAlfa, mesaYHoja, luces, moverCamara } from './papel-kit.js';
import { paredCuarto, planta } from './utileria.js';
import { grupos, limpiaSub } from './voz.js';

export async function cargarFuentes(base = '../fuentes/') {
  for (const [w, f] of [['900', 'Inter-Black'], ['800', 'Inter-ExtraBold'], ['600', 'Inter-SemiBold'], ['400', 'Inter-Regular']]) {
    const ff = new FontFace('Inter', `url(${base}${f}.ttf)`, { weight: w }); await ff.load(); document.fonts.add(ff);
  }
}

export function montar() {
  const out = document.getElementById('out');
  const gl = document.createElement('canvas'); gl.width = W; gl.height = H;
  const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 60);
  cam.setViewOffset(W, H, 0, 80, W, H);
  mesaYHoja(scene); luces(scene);
  scene.add(new THREE.AmbientLight('#fff6ea', 0.45));
  { const relleno = new THREE.DirectionalLight('#fff1dc', 0.7); relleno.position.set(1.5, 2.0, 5.0); scene.add(relleno); }
  // decorado fijo (el del estilo aprobado)
  const fijo = (cv, alto, pos, giro = 0) => { const m = planoConAlfa(textura(cv), alto * cv.width / cv.height, alto); m.position.set(pos[0], pos[1] + alto / 2, pos[2]); m.rotation.y = giro; scene.add(m); return m; };
  fijo(paredCuarto(), 2.6, [0, 0.03, -0.95]);
  fijo(planta(), 0.66, [-0.62, 0.03, -0.5], 0.2);

  const piezas = [];
  // Recorte pop-up: se levanta en «entra» y se acuesta en «sale». pinta(x, t): contenido vivo encima del lienzo base.
  function pieza(cv, alto, pos, o = {}) {
    const base = cv, vivo = o.pinta ? lienzo(cv.width, cv.height) : null, tex = textura(vivo || cv);
    const ancho = alto * cv.width / cv.height, m = planoConAlfa(tex, ancho, alto); m.position.y = alto / 2;
    const g = new THREE.Group(); g.add(m); g.position.set(...pos); g.rotation.y = o.giroY || 0; scene.add(g);
    const p = { g, m, tex, base, vivo, alto, ancho, pos: [...pos], entra: o.entra ?? 0, sale: o.sale ?? 1e9, pinta: o.pinta, mueve: o.mueve, giroY: o.giroY || 0, cae: o.cae ?? 0.35 };
    piezas.push(p); return p;
  }
  function animarPiezas(t) {
    for (const p of piezas) {
      const sube = resorte(t - p.entra, 9, 0.5), baja = suave(tramo(t, p.sale, p.sale + p.cae));
      p.g.visible = t >= p.entra - 0.02 && baja < 1;
      if (!p.g.visible) continue;
      p.g.rotation.x = -Math.PI / 2 * (1 - clamp(sube, -0.2, 1.2)) - Math.PI / 2 * baja;
      p.g.position.set(...p.pos); p.g.rotation.y = p.giroY; p.g.scale.setScalar(1);
      if (p.mueve) p.mueve(p.g, t, p);
      if (p.pinta) { const x = p.vivo.getContext('2d'); x.clearRect(0, 0, p.vivo.width, p.vivo.height); x.drawImage(p.base, 0, 0); p.pinta(x, t, p); p.tex.needsUpdate = true; }
    }
  }
  return { out, gl, renderer, scene, cam, pieza, animarPiezas, THREE };
}

// ---------- caja blanca (estilo aprobado: letra negra Inter SemiBold con las letras juntas) ----------
export function cajaBlanca(x, lineas, cx, cy, tam, k = 1, rojas = new Set()) {
  if (k <= 0) return;
  x.save(); x.translate(cx, cy); x.scale(0.82 + 0.18 * k, 0.82 + 0.18 * k); x.globalAlpha = clamp(k * 1.5, 0, 1);
  x.font = `600 ${tam}px Inter`; x.letterSpacing = `${-0.05 * tam}px`;
  const anchos = lineas.map(l => x.measureText(l).width + 0.05 * tam), w = Math.max(...anchos) + tam * 0.8, lh = tam * 1.12, h = lh * lineas.length + tam * 0.55;
  x.shadowColor = 'rgba(0,0,0,0.35)'; x.shadowBlur = 18; x.shadowOffsetY = 6;
  x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, tam * 0.3); x.fill(); x.shadowColor = 'transparent';
  x.textBaseline = 'middle'; x.textAlign = 'left';
  lineas.forEach((l, i) => {
    const y = -h / 2 + tam * 0.275 + lh * (i + 0.5) + tam * 0.04; let px = -anchos[i] / 2;
    for (const palabra of l.split(' ')) {
      x.fillStyle = rojas.has(palabra.replace(/[^\wÁÉÍÓÚÑáéíóúñ]/g, '').toUpperCase()) ? C.rojo : '#111111';
      x.fillText(palabra, px, y); px += x.measureText(palabra + ' ').width;
    }
  });
  x.restore();
}
// parte un texto en renglones de hasta maxAncho px
export function renglones(x, texto, tam, maxAncho) {
  x.font = `600 ${tam}px Inter`; x.letterSpacing = `${-0.05 * tam}px`;
  const out = []; let l = '';
  for (const w of texto.split(' ')) { const prueba = l ? l + ' ' + w : w; if (l && x.measureText(prueba).width > maxAncho) { out.push(l); l = w; } else l = prueba; }
  if (l) out.push(l); x.letterSpacing = '0px'; return out;
}

// Subtítulos: frase por frase en caja blanca chica, centro en y 1250 (regla de las animaciones).
export function crearSubtitulos(voz, { cy = 1250, tam = 58, maxAncho = 760 } = {}) {
  const G = grupos(voz.palabras, 26, 5);
  return (x, t) => {
    let g = null, fin = 0;
    for (let i = 0; i < G.length; i++) { const f = i + 1 < G.length ? Math.min(G[i + 1].a, G[i].b + 0.9) : G[i].b + 0.5; if (t >= G[i].a - 0.06 && t < f) { g = G[i]; fin = f; break; } }
    if (!g) return;
    const texto = g.ps.map(p => limpiaSub(p.w)).join(' ');
    const k = resorte(t - g.a + 0.06, 16, 0.6) * (1 - suave(tramo(t, fin - 0.06, fin)));
    cajaBlanca(x, renglones(x, texto, tam, maxAncho), W / 2, cy, tam, clamp(k, 0, 1.05));
  };
}

// Título del gancho en caja blanca arriba; sale volando hacia arriba (como los 7 comandos Papel v3).
export function pintaTitulo(x, t, lineas, rojas, sale, cy = 420, tam = 76) {
  const k = resorte(t + 0.2, 9, 0.55), fuera = suave(tramo(t, sale, sale + 0.32));
  if (fuera >= 1) return;
  x.save(); x.translate(0, -fuera * 620); x.globalAlpha = 1 - fuera * 0.4;
  cajaBlanca(x, lineas, W / 2, cy, tam, clamp(k, 0, 1.05), rojas);
  x.restore();
}

// ---------- foto final: motion blur (promedio de subcuadros) + desenfoque de orillas + viñeta ----------
export function fotografo({ out, gl, renderer, scene, cam }, cuadro3D, encima) {
  const acumulado = lienzo(W, H), borroso = lienzo(W, H);
  const fotografiar = (t, muestras) => {
    const a = acumulado.getContext('2d'); a.clearRect(0, 0, W, H);
    for (let i = 0; i < muestras; i++) {
      const ts = muestras === 1 ? t : t + (i / (muestras - 1) - 0.5) * (0.5 / 30);
      cuadro3D(ts); renderer.render(scene, cam); a.globalAlpha = 1 / (i + 1); a.drawImage(gl, 0, 0);
    }
    a.globalAlpha = 1;
    const x = out.getContext('2d'); x.drawImage(acumulado, 0, 0);
    const b = borroso.getContext('2d'); b.save(); b.clearRect(0, 0, W, H); b.filter = 'blur(6px)'; b.drawImage(acumulado, 0, 0); b.filter = 'none';
    const g = b.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(0,0,0,0.7)'); g.addColorStop(0.12, 'rgba(0,0,0,0)'); g.addColorStop(0.86, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.9)');
    b.globalCompositeOperation = 'destination-in'; b.fillStyle = g; b.fillRect(0, 0, W, H); b.restore();
    x.drawImage(borroso, 0, 0);
    const v = x.createRadialGradient(W / 2, H * 0.48, H * 0.3, W / 2, H * 0.5, H * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,6,4,0.36)'); x.fillStyle = v; x.fillRect(0, 0, W, H);
    encima(x, t);
  };
  window.gpuInfo = () => renderer.getContext().getParameter(renderer.getContext().VERSION);
  window.MUESTRAS = 3;
  window.renderAt = async (t, type = 'image/png', q = 0.92) => { fotografiar(t, window.MUESTRAS); return out.toDataURL(type, q); };
  window.renderSheet = async (times, cols = 3, w = 360) => {
    const h = Math.round(w * H / W), filas = Math.ceil(times.length / cols);
    const hoja = lienzo(cols * w, filas * h), hx = hoja.getContext('2d'), t0 = performance.now();
    times.forEach((t, i) => { fotografiar(t, 1); hx.drawImage(out, (i % cols) * w, Math.floor(i / cols) * h, w, h); hx.fillStyle = '#ff0'; hx.font = '20px monospace'; hx.fillText(t.toFixed(2), (i % cols) * w + 6, Math.floor(i / cols) * h + 22); });
    return { url: hoja.toDataURL('image/jpeg', 0.9), ms: [Math.round(performance.now() - t0)] };
  };
  fotografiar(0, 1);
  window.ready = true;
}

export { THREE, moverCamara };
