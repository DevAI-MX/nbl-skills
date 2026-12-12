// Prueba de pixel art detallado (estilo de la referencia DgxQmBMMWd_): carretera en el desierto al atardecer.
// Mundo 100 % código a 135×240 nativo; el personaje es un sprite (generado con Codex y ajustado a la rejilla).
import { NW, NH, ESC, hex, mezcla, bayer, ruido, crearBufer, texto, anchoTexto } from './pixel.js';

const DUR = 7.0;
window.DUR = DUR;
const out = document.getElementById('out'), ox = out.getContext('2d');
const chico = document.createElement('canvas'); chico.width = NW; chico.height = NH; const cx = chico.getContext('2d');
const b = crearBufer();
const H0 = 128;                 // horizonte
const paso = (t, fps) => Math.floor(t * fps) / fps;   // los sprites animan a pocos cuadros por segundo

// ---------- paleta (atardecer cálido; la luz viene del sol, a la izquierda) ----------
const P = Object.fromEntries(Object.entries({
  cielo0: '#24133a', cielo1: '#4b1f4f', cielo2: '#8f2f55', cielo3: '#d2553f', cielo4: '#f08a34', cielo5: '#ffc65a', cielo6: '#ffe39a',
  sol: '#fff6d2', solBorde: '#ffe9a6', nube: '#f7a35c', nubeSombra: '#b8484f', nubeLuz: '#ffd28a',
  mesaLejos: '#6a2c4c', mesaLejosLuz: '#93424f', mesa: '#7d3527', mesaLuz: '#b85a33', mesaSombra: '#5a2620',
  arena0: '#eaa65a', arena1: '#d88a44', arena2: '#bd6c33', arena3: '#9a5228', piedra: '#6b351c', brillo: '#ffd08a',
  asfalto: '#2c2731', asfalto2: '#38323f', asfalto3: '#211d26', raya: '#f3c534', orilla: '#e7dccb',
  madera: '#5b3720', maderaLuz: '#8c5a33', maderaSombra: '#3a2214', papel: '#f5ecd6', papel2: '#e2d3b2', naranja: '#f07a2a', tinta: '#22181f',
  cactus: '#2f7d3b', cactusLuz: '#62b54d', cactusSombra: '#1c522a', cactusTinta: '#12321b',
  pajaro: '#2a1630', sombra: '#5e2e1a', blanco: '#fff8ec', rojo: '#e5352b',
}).map(([k, v]) => [k, hex(v)]));

// ---------- cielo con tramado ordenado por bandas ----------
const PARADAS = [[0, P.cielo0], [26, P.cielo1], [54, P.cielo2], [80, P.cielo3], [100, P.cielo4], [116, P.cielo5], [H0, P.cielo6]];
function cielo() {
  for (let y = 0; y < H0; y++) {
    let i = 0; while (i < PARADAS.length - 2 && y >= PARADAS[i + 1][0]) i++;
    const [y0, c0] = PARADAS[i], [y1, c1] = PARADAS[i + 1], k = (y - y0) / (y1 - y0);
    for (let x = 0; x < NW; x++) b.trama(x, y, c0, c1, k);
  }
}
function sol(t) {
  const sx = 30, sy = 86, r = 12;
  for (let y = sy - 24; y <= sy + 24; y++) for (let x = sx - 24; x <= sx + 24; x++) {
    const d = Math.hypot(x - sx + 0.5, y - sy + 0.5);
    if (d < r - 1) b.px(x, y, P.sol);
    else if (d < r) b.px(x, y, P.solBorde);
    else if (d < r + 9) { const k = 1 - (d - r) / 9; if (bayer(x, y) < k * 0.55) b.px(x, y, mezcla(b.leer(x, y), P.cielo6, 0.75)); }
  }
  // bandas de calor que cruzan el sol (se mueven 1 px a 4 cuadros por segundo)
  const f = Math.floor(t * 4) % 3;
  for (const yy of [sy + 3 + f, sy + 7 + f]) for (let x = sx - r; x <= sx + r; x++) if (Math.hypot(x - sx, yy - sy) < r) b.px(x, yy, P.solBorde);
}
const NUBES = [[6, 30, 30, 0.0], [74, 16, 40, 1.7], [100, 56, 26, 3.1], [24, 62, 22, 4.4]];
function nubes(t) {
  for (const [x0, y0, w, sem] of NUBES) {
    const dx = Math.floor(t * 1.5 + sem);
    const lobulos = [[0.2, 0.0, 0.28], [0.45, -0.25, 0.32], [0.7, 0.0, 0.26], [0.88, 0.15, 0.18], [0.05, 0.2, 0.16]];
    for (let y = y0 - 10; y < y0 + 6; y++) for (let x = x0 - 4; x < x0 + w + 4; x++) {
      let dentro = false, alto = 0;
      for (const [lx, ly, r] of lobulos) { const ex = (x - (x0 + lx * w)) / (r * w), ey = (y - (y0 + ly * w * 0.4)) / (r * w * 0.45); if (ex * ex + ey * ey < 1) { dentro = true; alto = Math.max(alto, 1 - ey); } }
      if (!dentro || y > y0 + 3) continue;
      const c = y >= y0 + 2 ? P.nubeSombra : alto > 1.55 ? P.nubeLuz : P.nube;
      b.px(x + dx, y, c);
    }
    for (let x = x0; x < x0 + w; x++) if (bayer(x, y0 + 4) < 0.5) b.px(x + dx, y0 + 4, P.nubeSombra);
  }
}

// ---------- mesas: dos capas con borde iluminado del lado del sol ----------
function perfil(x, semilla, base, alto) {
  const n = Math.sin(x * 0.07 + semilla) * 0.5 + Math.sin(x * 0.19 + semilla * 2) * 0.3;
  return Math.round(base - alto * (n > 0.15 ? 1 : n > -0.2 ? 0.55 : 0.2));
}
function mesas() {
  for (let x = 0; x < NW; x++) {
    const top = perfil(x, 1.3, H0 - 2, 16), prev = perfil(x - 1, 1.3, H0 - 2, 16);
    for (let y = top; y < H0; y++) {
      const c = y === top || (prev > top && y < prev && x > 0) ? P.mesaLejosLuz : (y - top) % 5 === 3 && bayer(x, y) < 0.5 ? P.mesaLejosLuz : P.mesaLejos;
      b.px(x, y, c);
    }
  }
  for (let x = 0; x < NW; x++) {
    const top = perfil(x + 40, 4.1, H0, 10), prev = perfil(x + 39, 4.1, H0, 10), sig = perfil(x + 41, 4.1, H0, 10);
    for (let y = top; y < H0; y++) {
      let c = P.mesa;
      if (y === top || (prev > top && y < prev)) c = P.mesaLuz;                 // borde que ve al sol
      else if (sig > top && y < sig + 2 && bayer(x, y) < 0.6) c = P.mesaSombra;   // cara en sombra
      else if ((y - top) % 4 === 2) c = bayer(x, y) < 0.4 ? P.mesaSombra : P.mesa; // estratos
      if (y > H0 - 3) c = P.mesaSombra;
      b.px(x, y, c);
    }
  }
}

// ---------- suelo de arena con piedritas ----------
function suelo() {
  for (let y = H0; y < NH; y++) {
    const k = (y - H0) / (NH - H0);
    const [c0, c1, kk] = k < 0.25 ? [P.arena0, P.arena1, k / 0.25] : k < 0.6 ? [P.arena1, P.arena2, (k - 0.25) / 0.35] : [P.arena2, P.arena3, (k - 0.6) / 0.4];
    for (let x = 0; x < NW; x++) {
      b.trama(x, y, c0, c1, kk);
      const r = ruido(x, y, 3);
      if (r < 0.018 + k * 0.03) b.px(x, y, P.piedra);
      else if (r > 0.985) { b.px(x, y, P.brillo); }
    }
  }
  // piedras con luz arriba a la izquierda
  for (const [x, y, w] of [[58, 150, 4], [16, 228, 6], [122, 210, 5], [44, 140, 3]]) {
    for (let i = 0; i < w; i++) { b.px(x + i, y, i < w / 2 ? P.brillo : P.arena2); b.px(x + i, y + 1, P.piedra); }
    b.px(x - 1, y + 1, P.piedra); b.px(x + w, y + 1, P.sombra);
  }
}

// ---------- carretera en perspectiva; las rayas avanzan hacia la cámara ----------
const VX = 90;
function carretera(t) {
  for (let y = H0 + 1; y < NH; y++) {
    const k = (y - H0) / (NH - H0);
    const izqF = VX + (26 - VX) * k, derF = VX + (172 - VX) * k, izq = Math.round(izqF), der = Math.round(derF), centro = (izqF + derF) / 2;
    for (let x = izq; x <= der; x++) {
      const r = ruido(x, y, 9);
      b.px(x, y, r < 0.08 ? P.asfalto3 : r > 0.9 ? P.asfalto2 : P.asfalto);
    }
    if (k > 0.04) { b.px(izq, y, P.orilla); b.px(izq - 1, y, P.arena3); if (k > 0.4) b.px(izq + 1, y, P.orilla); b.px(der, y, P.orilla); }
    // raya amarilla: distancia en el mundo = 1/k; avanza 6 unidades por segundo
    const dist = 1 / (k + 0.015), fase = (dist * 0.55 + t * 3.2) % 2;
    if (fase < 0.9) { const w = Math.max(1, Math.round(4 * k)); for (let i = 0; i < w; i++) b.px(Math.round(centro - w / 2 + i), y, P.raya); }
  }
}

// ---------- letrero de la carretera ----------
function letrero() {
  const x0 = 62, y0 = 34, w = 70, h = 58;
  for (const px of [x0 + 10, x0 + w - 13]) {          // postes con luz del lado izquierdo
    for (let y = y0 + h; y < H0 + 6; y++) { b.px(px, y, P.maderaLuz); b.px(px + 1, y, P.madera); b.px(px + 2, y, P.maderaSombra); }
  }
  b.rect(x0, y0, w, h, P.maderaSombra);
  b.rect(x0 + 1, y0 + 1, w - 2, h - 2, P.madera);
  for (let y = y0 + 1; y < y0 + h - 1; y++) b.px(x0 + 1, y, P.maderaLuz);
  for (let y = y0 + 3; y < y0 + h - 3; y++) for (let x = x0 + 3; x < x0 + w - 3; x++) b.trama(x, y, P.papel, P.papel2, (y - y0) / h * 0.9);
  b.rect(x0 + 3, y0 + 3, w - 6, 11, P.naranja);
  for (let x = x0 + 3; x < x0 + w - 3; x++) b.px(x, y0 + 14, mezcla(P.naranja, P.tinta, 0.5));
  const cab = 'PRUEBA'; texto(b, cab, Math.round(x0 + w / 2 - anchoTexto(cab) / 2), y0 + 5, P.papel, { tinta: null });
  for (const [s, yy] of [['PIXEL', y0 + 19], ['ART', y0 + 37]]) texto(b, s, Math.round(x0 + w / 2 - anchoTexto(s, 2) / 2), yy, P.tinta, { esc: 2, tinta: null });
  // sombra del letrero en la arena
  for (let x = x0 + 6; x < x0 + w + 4; x++) for (let y = H0 + 4; y < H0 + 7; y++) if (bayer(x, y) < 0.5) b.px(x, y, P.sombra);
}

// ---------- cactus (saguaro) con tres tonos y contorno ----------
function cactus(x, y, alto, brazos) {
  const tronco = (cx, y0, y1, w) => {
    for (let yy = y0; yy <= y1; yy++) for (let i = -1; i <= w; i++) {
      const c = i < 0 || i === w || (yy === y0 && (i === 0 || i === w - 1)) ? P.cactusTinta : i === 0 ? P.cactusLuz : i === w - 1 ? P.cactusSombra : (i + yy) % 3 === 0 ? P.cactusSombra : P.cactus;
      b.px(cx + i, yy, c);
    }
    for (let i = -1; i <= w; i++) b.px(cx + i, y0 - 1, P.cactusTinta);
  };
  tronco(x, y - alto, y, 4);
  if (brazos) {
    tronco(x - 4, y - alto + 5, y - alto + 11, 3); for (let i = -4; i < 0; i++) { b.px(x + i, y - alto + 11, P.cactusSombra); b.px(x + i, y - alto + 12, P.cactusTinta); }
    tronco(x + 5, y - alto + 3, y - alto + 9, 3); for (let i = 4; i < 7; i++) { b.px(x + i, y - alto + 9, P.cactus); b.px(x + i, y - alto + 10, P.cactusTinta); }
  }
  for (let i = -2; i < 7; i++) if (bayer(x + i, y + 1) < 0.6) b.px(x + i + 2, y + 1, P.sombra);
}

// ---------- vida: pájaros, rodadora, polvo ----------
function pajaros(t) {
  const f = Math.floor(t * 6) % 2;
  [[0, 40], [7, 44], [13, 39]].forEach(([dx, dy], i) => {
    const x = Math.round(-20 + t * 9 + dx), y = Math.round(dy + Math.sin(t * 2 + i) * 1.5);
    const forma = f ? [[-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1]] : [[-2, 1], [-1, 0], [0, 0], [1, 0], [2, 1]];
    for (const [a, c] of forma) b.px(x + a, y + c, P.pajaro);
  });
}
const RODADORA = ['..###..', '.#.#.#.', '##.#.##', '#.###.#', '##.#.##', '.#.#.#.', '..###..'];
function rodadora(t) {
  if (t < 1.6) return;
  const x = Math.round(150 - (t - 1.6) * 26), y = 206 + Math.round(-Math.abs(Math.sin((t - 1.6) * 5)) * 4);
  const giro = Math.floor(t * 10) % 4;
  RODADORA.forEach((f, j) => { for (let i = 0; i < 7; i++) {
    const [a, c] = giro % 2 ? [6 - j, i] : [i, j]; const ch = RODADORA[c][a];
    if (ch === '#') b.px(x + i, y + j, (i + j + giro) % 3 ? P.brillo : P.maderaLuz);
  } });
  for (let i = 1; i < 7; i++) if (bayer(x + i, 214) < 0.5) b.px(x + i, 214, P.sombra);
}
function polvo(t) {
  for (let n = 0; n < 14; n++) {
    const sx = ruido(n, 1) * NW, sy = H0 + ruido(n, 2) * 100, v = 2 + ruido(n, 3) * 3;
    const x = Math.round((sx - t * v * 2 + NW * 3) % NW), y = Math.round(sy - (t * v) % 20);
    if (Math.floor(t * 8 + n) % 5) b.px(x, y, P.brillo, 0.8);
  }
}

// ---------- personaje: sprite nativo (si ya existe) con parpadeo y respiración de 1 px ----------
const SPR = {};
function cargar(nombre) { return new Promise(r => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); SPR[nombre] = x.getImageData(0, 0, im.width, im.height); r(); }; im.onerror = () => r(); im.src = nombre; }); }
function dibujaSprite(img, x0, y0) {
  const d = img.data;
  for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) { const i = (y * img.width + x) * 4; if (d[i + 3] > 128) b.px(x0 + x, y0 + y, [d[i], d[i + 1], d[i + 2]]); }
}
const PARPADEOS = [1.4, 3.9, 6.1];
function personaje(t) {
  const base = SPR['sprite.png'];
  const pies = 176, xs = 12;
  if (!base) { b.rect(xs + 8, pies - 60, 26, 60, P.tinta); return; }
  // sombra suave tramada bajo los pies
  for (let x = xs + 2; x < xs + base.width - 2; x++) for (let y = pies - 2; y < pies + 2; y++) if (bayer(x, y) < 0.55) b.px(x, y, P.sombra);
  const respira = Math.floor(t * 1.6) % 2;                 // 1 px cada ~0.6 s
  const cerrado = PARPADEOS.some(p => t >= p && t < p + 0.12) && SPR['sprite_ojos.png'];
  dibujaSprite(cerrado ? SPR['sprite_ojos.png'] : base, xs, pies - base.height + respira);
}

// ---------- subtítulo palabra por palabra (como la referencia) ----------
const PALABRAS = [['PRUEBA', 0.5, P.blanco], ['DE', 0.9, P.blanco], ['PIXEL', 1.25, P.rojo], ['ART', 1.6, P.rojo]];
function subtitulo(t) {
  const vis = PALABRAS.filter(p => t >= p[1]); if (!vis.length) return;
  const linea = vis.map(p => p[0]).join(' '), total = anchoTexto(PALABRAS.map(p => p[0]).join(' '));
  let x = Math.round(NW / 2 - total / 2); const y = 190;
  for (const [s, t0, c] of vis) {
    const sube = t - t0 < 0.08 ? 1 : 0;                       // entra 1 px más arriba el primer cuadro
    x += texto(b, s, x, y - sube, c) + anchoTexto(' ');
  }
  return linea;
}

function cuadro(t) {
  cielo(); sol(t); nubes(t); pajaros(t); mesas(); suelo(); carretera(t); letrero();
  cactus(56, H0 + 4, 12, true); cactus(126, 172, 20, true); cactus(30, H0 + 10, 7, false);
  rodadora(t); personaje(paso(t, 12)); polvo(t); subtitulo(t);
}

function presentar() {
  cx.putImageData(b.img, 0, 0);
  ox.imageSmoothingEnabled = false; ox.drawImage(chico, 0, 0, NW * ESC, NH * ESC);
}
window.renderAt = async (t, type = 'image/png', q = 0.92) => { cuadro(t); presentar(); return out.toDataURL(type, q); };
window.renderSheet = async (times, cols = 3, w = 360) => {
  const h = Math.round(w * NH / NW), hoja = document.createElement('canvas'); hoja.width = cols * w; hoja.height = Math.ceil(times.length / cols) * h;
  const hx = hoja.getContext('2d'); hx.imageSmoothingEnabled = false;
  times.forEach((t, i) => { cuadro(t); presentar(); hx.drawImage(out, (i % cols) * w, Math.floor(i / cols) * h, w, h); hx.fillStyle = '#ff0'; hx.font = '20px monospace'; hx.fillText(t.toFixed(2), (i % cols) * w + 6, Math.floor(i / cols) * h + 22); });
  return { url: hoja.toDataURL('image/jpeg', 0.92), ms: [0] };
};
await Promise.all([cargar('sprite.png'), cargar('sprite_ojos.png')]);
cuadro(0); presentar();
window.ready = true;
