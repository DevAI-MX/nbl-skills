// Muestra «4 estilos» (11-dic-2026): pixel art detallado. La misma historia que papel y 3D (comun/linea.js):
// Abrahán, nervioso en su cuarto de noche, aprieta grabar, se prende el aro, habla, le llueven reacciones y festeja.
// Lienzo nativo 135×240 escalado ×8 = 1080×1920. Mundo 100 % código; Abrahán = sprites de Codex ajustados a la rejilla.
import { NW, NH, ESC, hex, mezcla, bayer, ruido, crearBufer, texto, anchoTexto } from './pixel.js';
import { DUR, REAL, textoEn } from '../comun/linea.js';

window.DUR = DUR;
const out = document.getElementById('out'), ox = out.getContext('2d');
const chico = document.createElement('canvas'); chico.width = NW; chico.height = NH; const cx = chico.getContext('2d');
const b = crearBufer();
const clamp = (v, a = 0, c = 1) => Math.min(c, Math.max(a, v));
const resorte = (t, w = 12, z = 0.5) => t <= 0 ? 0 : 1 - Math.exp(-z * w * t) * Math.cos(w * Math.sqrt(1 - z * z) * t);
const paso = (t, fps) => Math.floor(t * fps) / fps;
const PISO = 150;

const P = Object.fromEntries(Object.entries({
  pared: '#d9c7ad', pared2: '#cbb798', paredSombra: '#a99377', zoclo: '#8c6a4c', zocloLuz: '#b08660',
  madera: '#9c6a42', madera2: '#86593a', maderaOsc: '#5f3e28', maderaLuz: '#c08a58',
  marco: '#f1ead9', marcoSombra: '#bfb39b', noche: '#1b1f3a', noche2: '#262b4f', luna: '#f4f0dc', lunaSombra: '#cfc8a8',
  edificio: '#11142a', edificio2: '#181c38', ventanaOn: '#ffd87a', ventanaRoja: '#e5352b',
  rojo: '#e5352b', rojoOsc: '#a82222', rojoLuz: '#ff6a55', tinta: '#1b1714', blanco: '#fff8ec', gris: '#8f8a84',
  hoja: '#3f8a5a', hojaLuz: '#6cbf6e', hojaOsc: '#255a3a', libro1: '#e5352b', libro2: '#f1ead9', libro3: '#2a2a30',
  metal: '#2c2b30', metalLuz: '#5a5860', aro: '#fff3d6', aroOff: '#bdb4a4', cel: '#141418', celLuz: '#3a3a44',
  luz: '#fff0c8', sudor: '#9fd6ff', sombra: '#3b2a1e',
}).map(([k, v]) => [k, hex(v)]));

// ---------- sprites ----------
const SPR = {};
function cargar(n) { return new Promise(r => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); SPR[n] = x.getImageData(0, 0, im.width, im.height); r(); }; im.onerror = () => r(); im.src = n; }); }
function sprite(img, x0, y0, luzK = 0) {
  const d = img.data;
  for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
    const i = (y * img.width + x) * 4; if (d[i + 3] < 128) continue;
    let c = [d[i], d[i + 1], d[i + 2]];
    // el aro ilumina el lado derecho del personaje (tramado, no degradado)
    if (luzK > 0 && x > img.width * 0.55 && bayer(x0 + x, y0 + y) < luzK * (x / img.width - 0.5) * 1.6) c = mezcla(c, P.luz, 0.3);
    b.px(x0 + x, y0 + y, c);
  }
}

// ---------- cuarto ----------
// cada pieza cae a su lugar al inicio (en pasos de pixel enteros), de atrás hacia adelante
const caida = (t, t0) => Math.round((1 - clamp(resorte(t - t0, 13, 0.55), 0, 1.15)) * -200);
function pared(t) {
  for (let y = 0; y < PISO; y++) for (let x = 0; x < NW; x++) {
    const raya = (x >> 3) % 2 === 0;                                  // tapiz de rayas
    b.px(x, y, raya ? P.pared : P.pared2);
    if (y > 4 && (x + y * 3) % 23 === 0 && raya) b.px(x, y, P.paredSombra);
  }
  for (let x = 0; x < NW; x++) { b.px(x, PISO - 5, P.zocloLuz); for (let y = PISO - 4; y < PISO; y++) b.px(x, y, P.zoclo); }
  // sombra de ambiente en las esquinas (tramada)
  for (let y = 0; y < PISO; y++) for (let x = 0; x < NW; x++) { const e = Math.max(0, 1 - Math.min(x, NW - x) / 22) * 0.5; if (bayer(x, y) < e) b.px(x, y, mezcla(b.leer(x, y), P.sombra, 0.35)); }
}
function ventana(t, dy) {
  const x0 = 64, y0 = 20 + dy, w = 62, h = 64;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const k = (y - y0) / h; b.trama(x, y, P.noche, P.noche2, k);
  }
  // estrellas que titilan y luna
  for (let n = 0; n < 16; n++) { const sx = x0 + 2 + Math.floor(ruido(n, 4) * (w - 4)), sy = y0 + 2 + Math.floor(ruido(n, 5) * 24); if ((Math.floor(t * 3) + n) % 7) b.px(sx, sy, P.blanco); }
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const d = Math.hypot(x, y); if (d < 6) b.px(x0 + 46 + x, y0 + 12 + y, d < 4 || x < 0 ? P.luna : P.lunaSombra); }
  // ciudad con ventanas encendidas que cambian
  for (let i = 0; i < 9; i++) {
    const bw = 6 + Math.floor(ruido(i, 1) * 5), bh = 14 + Math.floor(ruido(i, 2) * 22), bx = x0 + i * 7 - 1, by = y0 + h - bh;
    for (let y = by; y < y0 + h; y++) for (let x = bx; x < Math.min(bx + bw, x0 + w); x++) {
      b.px(x, y, i % 2 ? P.edificio : P.edificio2);
      if ((x - bx) % 2 === 1 && (y - by) % 3 === 1 && ruido(x, y + Math.floor(t * 0.7 + i), 8) > 0.55) b.px(x, y, ruido(x, y, 3) > 0.92 ? P.ventanaRoja : P.ventanaOn);
    }
  }
  // marco y cruz
  for (let x = x0 - 2; x < x0 + w + 2; x++) for (const y of [y0 - 2, y0 - 1, y0 + h, y0 + h + 1, y0 + h + 2]) b.px(x, y, y > y0 + h ? P.marcoSombra : P.marco);
  for (let y = y0 - 2; y < y0 + h + 3; y++) for (const x of [x0 - 2, x0 - 1, x0 + w, x0 + w + 1]) b.px(x, y, P.marco);
  for (let y = y0; y < y0 + h; y++) b.px(x0 + w / 2, y, P.marco);
  for (let x = x0; x < x0 + w; x++) b.px(x, y0 + 30, P.marco);
}
function repisa(t, dy) {
  const x0 = 6, y = 84 + dy;
  for (let x = x0; x < x0 + 42; x++) { b.px(x, y, P.maderaLuz); b.px(x, y + 1, P.madera); b.px(x, y + 2, P.maderaOsc); }
  [[P.libro1, 5, 12], [P.libro2, 4, 10], [P.libro3, 5, 13], [P.libro1, 3, 9]].reduce((xx, [c, w, h]) => {
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) b.px(xx + i, y - h + j, i === 0 ? mezcla(c, P.blanco, 0.25) : i === w - 1 ? mezcla(c, P.tinta, 0.3) : c);
    return xx + w + 1;
  }, x0 + 4);
  // cuadro con círculo rojo
  const qx = 14, qy = 34 + dy;
  for (let j = 0; j < 22; j++) for (let i = 0; i < 20; i++) {
    const borde = i < 2 || j < 2 || i > 17 || j > 19, d = Math.hypot(i - 9.5, j - 10.5);
    b.px(qx + i, qy + j, borde ? P.tinta : d < 6 ? (d < 5 ? P.rojo : P.rojoOsc) : P.marco);
  }
}
function piso() {
  for (let y = PISO; y < NH; y++) {
    const k = (y - PISO) / (NH - PISO);
    for (let x = 0; x < NW; x++) {
      const tabla = Math.floor((x + (Math.floor((y - PISO) / 9) % 2) * 17) / 34);
      let c = (tabla + Math.floor((y - PISO) / 9)) % 2 ? P.madera : P.madera2;
      if ((y - PISO) % 9 === 0) c = P.maderaOsc;
      if (ruido(x, y, 7) > 0.93) c = P.maderaLuz;
      b.px(x, y, c);
      if (bayer(x, y) < k * 0.35) b.px(x, y, mezcla(c, P.sombra, 0.3));
    }
  }
}
function tapete(t) {
  const k = clamp(resorte(t - (REAL.arma + 0.15), 11, 0.55), 0, 1.1), cxr = 54, cyr = 190, rx = 46 * k, ry = 11 * k;
  for (let y = cyr - 13; y <= cyr + 13; y++) for (let x = cxr - 50; x <= cxr + 50; x++) {
    const d = ((x - cxr) / rx) ** 2 + ((y - cyr) / ry) ** 2;
    if (d < 1) b.px(x, y, d > 0.8 ? P.rojoOsc : (d > 0.55 && d < 0.62) ? P.rojoLuz : P.rojo);
  }
}
function planta(t, dy) {
  const x0 = 4, base = 186 + dy, mece = Math.floor(t * 2) % 2;
  for (let j = 0; j < 14; j++) for (let i = 0; i < 16 - Math.floor(j / 5); i++) {
    const x = x0 + i + Math.floor(j / 10), y = base - 14 + j;
    b.px(x, y, i === 0 ? P.rojoLuz : i > 12 - Math.floor(j / 5) ? P.rojoOsc : P.rojo);
  }
  const hojas = [[6, -20, -1], [10, -26, 1], [3, -30, -1], [12, -34, 1], [7, -38, 0]];
  hojas.forEach(([hx, hy, dir], n) => {
    const sw = n % 2 ? mece : -mece;
    for (let j = 0; j < 10; j++) for (let i = -2; i <= 2; i++) {
      if (Math.abs(i) > 2 - Math.abs(j - 5) / 3) continue;
      b.px(x0 + hx + i + Math.round(dir * j * 0.4) + sw, base + hy + j, i < 0 ? P.hojaLuz : i > 0 ? P.hojaOsc : P.hoja);
    }
  });
}
// tripié con aro y celular; devuelve el centro del aro
function tripie(t, dy, aro, rec) {
  const cxr = 100, cyr = 128 + dy, r = 10;
  for (const [dx, x1] of [[0, -14], [0, 14], [0, 2]]) {         // patas
    for (let j = 0; j < 70; j++) { const y = cyr + r + j, x = Math.round(cxr + dx + x1 * j / 70); if (y < 196 + dy) { b.px(x, y, P.metal); if (x1 < 0) b.px(x - 1, y, P.metalLuz); } }
  }
  for (let a = 0; a < 64; a++) {                                  // aro
    const ang = a / 64 * Math.PI * 2;
    for (const rr of [r, r - 1]) b.px(Math.round(cxr + Math.cos(ang) * rr), Math.round(cyr + Math.sin(ang) * rr), aro > 0.5 ? P.aro : P.aroOff);
  }
  for (let j = -6; j <= 6; j++) for (let i = -3; i <= 3; i++) b.px(cxr + i, cyr + j, Math.abs(i) === 3 || Math.abs(j) === 6 ? P.celLuz : P.cel);
  if (rec) { b.px(cxr, cyr - 4, P.rojo); b.px(cxr + 1, cyr - 4, P.rojo); }
  return [cxr, cyr];
}
// luz del aro: anillo tramado que aclara lo que está cerca (sin alfa ni desenfoque)
function luzAro(cxr, cyr, nivel) {
  if (nivel <= 0) return;
  const R = 58;
  for (let y = cyr - R; y < cyr + R; y++) for (let x = cxr - R; x < cxr + R; x++) {
    const d = Math.hypot(x - cxr, y - cyr) / R; if (d >= 1 || x < 0 || y < 0 || x >= NW || y >= NH) continue;
    if (bayer(x, y) < (1 - d) * 0.8 * nivel) b.px(x, y, mezcla(b.leer(x, y), P.luz, 0.4));
  }
}

// ---------- reacciones (iconos pixel en caja blanca) ----------
const ICONOS = {
  corazon: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
  mensaje: ['#######', '#.#.#.#', '#######', '.#.....', '#......', '.......'],
  seguidor: ['..#....', '.###.#.', '..#.###', '.###.#.', '#####..', '.......'],
};
const TIPOS = ['corazon', 'mensaje', 'seguidor', 'corazon', 'mensaje'];
const DESTINOS = [[12, 126], [22, 110], [84, 106], [106, 100], [124, 112]];
function reaccion(tipo, x0, y0) {
  for (let j = -2; j < 9; j++) for (let i = -2; i < 10; i++) {
    const esquina = (i === -2 || i === 9) && (j === -2 || j === 8);
    if (esquina) continue;
    b.px(x0 + i, y0 + j, i === -2 || i === 9 || j === -2 || j === 8 ? P.tinta : P.blanco);
  }
  for (let j = 0; j < 7; j++) b.px(x0 + 1 + j, y0 + 9, P.sombra);
  ICONOS[tipo].forEach((f, j) => { for (let i = 0; i < 7; i++) if (f[i] === '#') b.px(x0 + i, y0 + j + 1, P.rojo); });
}

// ---------- confeti ----------
function confeti(t) {
  if (t < REAL.salto) return;
  const k = t - REAL.salto;
  for (let n = 0; n < 40; n++) {
    const vx = (ruido(n, 1) - 0.5) * 90, vy = -50 - ruido(n, 2) * 60, x = Math.round(46 + vx * k), y = Math.round(134 + vy * k + 60 * k * k);
    if (y > PISO + 50) continue;
    b.px(x, y, [P.rojo, P.blanco, P.ventanaOn, P.rojoLuz][n % 4]);
    if (Math.floor(t * 12 + n) % 2) b.px(x + 1, y, [P.rojo, P.blanco, P.ventanaOn, P.rojoLuz][n % 4]);
  }
}

// ---------- texto común en fuente pixel (dos renglones, contorno, palabra roja) ----------
function rotulo(t) {
  const tx = textoEn(t); if (!tx) return;
  if (t - tx.ini < 0.05 || tx.fin - t < 0.05) return;            // entra y sale de golpe, como en un juego
  const palabras = tx.linea.split(' '), lineas = palabras.length > 2 ? [palabras.slice(0, 2).join(' '), palabras.slice(2).join(' ')] : [palabras[0], palabras.slice(1).join(' ')];
  const sube = t - tx.ini < 0.1 ? 2 : 0;
  lineas.forEach((l, i) => {
    const w = anchoTexto(l, 2), y = 62 + i * 19 - sube;
    let x = Math.round(NW / 2 - w / 2);
    for (const p of l.split(' ')) { x += texto(b, p, x, y, p.includes(tx.roja) ? P.rojo : P.blanco, { esc: 2, tinta: P.tinta }) + anchoTexto(' ', 2); }
  });
}

// ---------- cuadro ----------
const PARPADEOS = [1.25, 3.3];
function cuadro(t) {
  const tp = paso(t, 12);                                          // sprites y utilería a 12 fps
  pared(tp);
  ventana(tp, caida(t, REAL.arma));
  repisa(tp, caida(t, REAL.arma + 0.1));
  piso();
  tapete(t);
  planta(tp, caida(t, REAL.arma + 0.3));
  const aroOn = t >= REAL.prende && !(t - REAL.prende > 0.05 && t - REAL.prende < 0.1);
  const rec = t > REAL.prende + 0.05 && Math.floor((t - REAL.prende) * 2) % 2 === 0;
  const [ax, ay] = tripie(tp, caida(t, REAL.arma + 0.55), aroOn ? 1 : 0, rec);
  // Abrahán: cae, tiembla de nervios, aprieta, habla, festeja de un salto
  const festeja = t >= REAL.salto;
  const img = festeja ? SPR['spr_festeja.png'] : (PARPADEOS.some(p => t >= p && t < p + 0.12) ? SPR['spr_ojos.png'] : SPR['spr.png']);
  if (img) {
    const pies = 192, xs = 34;
    let dy = Math.round((1 - clamp(resorte(t - REAL.persona, 12, 0.55), 0, 1.1)) * -220);
    if (t < REAL.aprieta) dx = 0;
    const tiembla = t > REAL.persona + 0.3 && t < REAL.aprieta ? (Math.floor(tp * 12) % 2) : 0;
    const respira = Math.floor(t * 1.6) % 2;
    let salto = 0;
    if (festeja) { const k = t - REAL.salto; salto = k < 0.45 ? -Math.round(Math.sin(k / 0.45 * Math.PI) * 10) : 0; }
    // sombra
    if (dy > -40) for (let x = xs + 5; x < xs + img.width - 5; x++) for (let y = pies - 3; y < pies - 1; y++) if (!salto || bayer(x, y) < 0.5) b.px(x, y, mezcla(b.leer(x, y), P.sombra, 0.45));
    sprite(img, xs + tiembla, pies - img.height + dy + respira + salto, aroOn && !festeja ? 1 : 0);
    // gota de sudor mientras está nervioso
    if (t > REAL.persona + 0.3 && t < REAL.aprieta && Math.floor(t * 3) % 3) {
      const gx = xs + 30, gy = pies - img.height + 6 + Math.floor((t * 6) % 4);
      b.px(gx, gy, P.sudor); b.px(gx, gy + 1, P.sudor); b.px(gx - 1, gy + 1, P.sudor); b.px(gx, gy + 2, P.blanco);
    }
    // habla a cámara: rayitas de voz que salen hacia el celular
    if (t > REAL.prende + 0.3 && t < REAL.reacciones[0] + 0.4) {
      const f = Math.floor(t * 8) % 3, hx = xs + 37, hy = pies - img.height + 14;
      for (let i = 0; i <= f; i++) { b.px(hx + i * 3, hy - 1 - i, P.blanco); b.px(hx + i * 3, hy + 2, P.blanco); b.px(hx + i * 3 + 1, hy + 5 + i, P.blanco); }
    }
  }
  luzAro(ax, ay, aroOn ? 1 : 0);
  // reacciones: salen del celular y suben en arco a su lugar
  REAL.reacciones.forEach((t0, i) => {
    if (t < t0) return;
    const k = clamp(resorte(t - t0, 9, 0.7), 0, 1.05), [dx, dy] = DESTINOS[i];
    const x = Math.round(ax + (dx - ax) * k) - 4, y = Math.round(ay + (dy - ay) * k + Math.sin((t - t0) * 3 + i) * 1.2) - 4;
    reaccion(TIPOS[i], x, y);
  });
  confeti(t);
  // polvo en la luz del aro
  if (aroOn) for (let n = 0; n < 10; n++) { const x = Math.round(ax - 30 + ruido(n, 1) * 50 + Math.sin(t + n) * 3), y = Math.round(ay - 20 + ((ruido(n, 2) * 50 + t * 4) % 50)); if ((Math.floor(t * 6) + n) % 3) b.px(x, y, P.luz); }
  rotulo(t);
}
let dx = 0;

function presentar() { cx.putImageData(b.img, 0, 0); ox.imageSmoothingEnabled = false; ox.drawImage(chico, 0, 0, NW * ESC, NH * ESC); }
window.renderAt = async (t, type = 'image/png', q = 0.92) => { cuadro(t); presentar(); return out.toDataURL(type, q); };
window.renderSheet = async (times, cols = 3, w = 360) => {
  const h = Math.round(w * NH / NW), hoja = document.createElement('canvas'); hoja.width = cols * w; hoja.height = Math.ceil(times.length / cols) * h;
  const hx = hoja.getContext('2d'); hx.imageSmoothingEnabled = false;
  times.forEach((t, i) => { cuadro(t); presentar(); hx.drawImage(out, (i % cols) * w, Math.floor(i / cols) * h, w, h); hx.fillStyle = '#ff0'; hx.font = '20px monospace'; hx.fillText(t.toFixed(2), (i % cols) * w + 6, Math.floor(i / cols) * h + 22); });
  return { url: hoja.toDataURL('image/jpeg', 0.92), ms: [0] };
};
await Promise.all(['spr.png', 'spr_ojos.png', 'spr_festeja.png'].map(cargar));
cuadro(0); presentar();
window.ready = true;
