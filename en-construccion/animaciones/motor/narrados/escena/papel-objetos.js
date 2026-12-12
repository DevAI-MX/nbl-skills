// Objetos de papel para los narrados Papel: dibujados a mano con tinta negra gruesa y colores planos (nada de íconos
// de librería). Cada uno regresa { cv } ya con borde de papel y, si tiene pantalla, el rectángulo de la pantalla en
// coordenadas del lienzo con borde (para pintar contenido vivo encima con pieza(..., { pinta })).
import { C, lienzo, conBorde } from './papel-kit.js';

const T = 10;   // grosor de la tinta
const PAD = r => r + 10;
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
export function textoAjustado(x, texto, cx, cy, maxW, tam, peso = 900, color = C.tinta) {
  let s = tam; x.font = `${peso} ${s}px Inter`; while (x.measureText(texto).width > maxW && s > 10) { s -= 2; x.font = `${peso} ${s}px Inter`; }
  x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(texto, cx, cy);
}

// tarjeta de papel con texto (una o varias líneas)
export function tarjeta(lineas, { w = 640, h = 300, fondo = C.blanco, color = C.tinta, tam = 70, borde = 14, acento = null } = {}) {
  const cv = conBorde(lienzo(w, h, x => {
    x.fillStyle = fondo; x.strokeStyle = C.tinta; x.lineWidth = T; rr(x, 8, 8, w - 16, h - 16, 30); x.fill(); x.stroke();
    if (acento) { x.fillStyle = acento; rr(x, 8, 8, w - 16, 34, [30, 30, 0, 0]); x.fill(); x.stroke(); }
    const lh = tam * 1.12, y0 = h / 2 - (lineas.length - 1) * lh / 2 + (acento ? 14 : 0);
    lineas.forEach((l, i) => textoAjustado(x, l, w / 2, y0 + i * lh, w - 80, tam, 900, color));
  }), borde);
  return { cv };
}
// listón rojo (como los rótulos de los comandos)
export function liston(texto, { w = 900, h = 190, color = C.rojo, tam = 80 } = {}) {
  const cv = conBorde(lienzo(w, h, x => {
    x.fillStyle = color; x.strokeStyle = C.tinta; x.lineWidth = T;
    x.beginPath(); x.moveTo(14, 14); x.lineTo(w - 14, 14); x.lineTo(w - 54, h / 2); x.lineTo(w - 14, h - 14); x.lineTo(14, h - 14); x.lineTo(54, h / 2); x.closePath(); x.fill(); x.stroke();
    textoAjustado(x, texto, w / 2, h / 2 + 4, w - 160, tam, 900, '#ffffff');
  }), 14);
  return { cv };
}
// laptop de frente: tapa con pantalla y base
export function laptop({ w = 900, h = 680 } = {}) {
  const r = 14, p = PAD(r), sx = 70, sy = 50, sw = w - 140, sh = h - 230;
  const cv = conBorde(lienzo(w, h, x => {
    x.strokeStyle = C.tinta; x.lineWidth = T; x.lineJoin = 'round';
    x.fillStyle = C.grafito; rr(x, 40, 20, w - 80, h - 170, 30); x.fill(); x.stroke();
    x.fillStyle = '#1d1d22'; rr(x, sx, sy, sw, sh, 12); x.fill();
    x.fillStyle = '#c9c4bb'; x.beginPath(); x.moveTo(10, h - 150); x.lineTo(w - 10, h - 150); x.lineTo(w - 50, h - 40); x.lineTo(50, h - 40); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#a9a39a'; rr(x, w / 2 - 90, h - 128, 180, 36, 10); x.fill(); x.stroke();
  }), r);
  return { cv, pantalla: { x: sx + p, y: sy + p, w: sw, h: sh } };
}
// celular parado
export function celular({ w = 470, h = 900 } = {}) {
  const r = 14, p = PAD(r), sx = 34, sy = 70, sw = w - 68, sh = h - 150;
  const cv = conBorde(lienzo(w, h, x => {
    x.strokeStyle = C.tinta; x.lineWidth = T; x.fillStyle = C.grafito; rr(x, 8, 8, w - 16, h - 16, 60); x.fill(); x.stroke();
    x.fillStyle = '#111'; rr(x, sx, sy, sw, sh, 24); x.fill();
    x.fillStyle = '#111'; rr(x, w / 2 - 50, 30, 100, 18, 9); x.fill();
  }), r);
  return { cv, pantalla: { x: sx + p, y: sy + p, w: sw, h: sh } };
}
// carpeta con pestaña y etiqueta
export function carpeta(texto, { w = 760, h = 560, color = '#e8b54a' } = {}) {
  const r = 14, p = PAD(r);
  const cv = conBorde(lienzo(w, h, x => {
    x.strokeStyle = C.tinta; x.lineWidth = T; x.lineJoin = 'round';
    x.fillStyle = '#c99532'; x.beginPath(); x.moveTo(20, 60); x.lineTo(260, 60); x.lineTo(300, 110); x.lineTo(w - 20, 110); x.lineTo(w - 20, h - 20); x.lineTo(20, h - 20); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = color; rr(x, 20, 160, w - 40, h - 180, 18); x.fill(); x.stroke();
    x.fillStyle = C.blanco; rr(x, w / 2 - 230, h - 200, 460, 110, 16); x.fill(); x.stroke();
    textoAjustado(x, texto, w / 2, h - 145, 400, 60);
  }), r);
  return { cv, boca: { x: 20 + p, y: 110 + p, w: w - 40, h: 60 } };
}
// hoja de libreta con renglones
export function libreta({ w = 760, h = 900 } = {}) {
  const r = 14, p = PAD(r);
  const cv = conBorde(lienzo(w, h, x => {
    x.strokeStyle = C.tinta; x.lineWidth = T; x.fillStyle = '#fffdf6'; rr(x, 10, 10, w - 20, h - 20, 20); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(70,110,200,0.35)'; x.lineWidth = 4; for (let y = 170; y < h - 40; y += 110) { x.beginPath(); x.moveTo(40, y); x.lineTo(w - 40, y); x.stroke(); }
    x.strokeStyle = 'rgba(232,51,58,0.55)'; x.beginPath(); x.moveTo(110, 20); x.lineTo(110, h - 20); x.stroke();
    x.fillStyle = C.grafito; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(60, 120 + i * 130, 14, 0, Math.PI * 2); x.fill(); }
  }), r);
  return { cv, renglon: i => ({ x: 130 + p, y: 170 + i * 110 + p - 18 }), p };
}
// calendario de pared (los días se pintan vivos)
export function calendario({ w = 820, h = 760 } = {}) {
  const r = 14, p = PAD(r);
  const cv = conBorde(lienzo(w, h, x => {
    x.strokeStyle = C.tinta; x.lineWidth = T; x.fillStyle = C.blanco; rr(x, 10, 40, w - 20, h - 50, 24); x.fill(); x.stroke();
    x.fillStyle = C.rojo; rr(x, 10, 40, w - 20, 130, [24, 24, 0, 0]); x.fill(); x.stroke();
    x.fillStyle = C.grafito; for (const cx of [180, w - 180]) { rr(x, cx - 14, 8, 28, 80, 12); x.fill(); x.stroke(); }
  }), r);
  return { cv, cuerpo: { x: 10 + p, y: 170 + p, w: w - 20, h: h - 180 }, cabeza: { x: 10 + p, y: 40 + p, w: w - 20, h: 130 } };
}
// portada de PDF con la marca (negro, blanco y rojo)
export function portadaPDF(lineas, sub, { w = 700, h = 900 } = {}) {
  const cv = conBorde(lienzo(w, h, x => {
    x.strokeStyle = C.tinta; x.lineWidth = T; x.fillStyle = '#111'; rr(x, 10, 10, w - 20, h - 20, 26); x.fill(); x.stroke();
    x.fillStyle = C.rojo; x.fillRect(10, 110, w - 20, 22);
    x.fillStyle = '#fff'; x.font = '800 34px Inter'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('@narcioabrahan', 60, 70);
    x.fillStyle = C.rojo; x.beginPath(); x.arc(w - 64, 70, 18, 0, Math.PI * 2); x.fill();
    const lh = 96; lineas.forEach((l, i) => textoAjustado(x, l, w / 2, 290 + i * lh, w - 100, 88, 900, i === lineas.length - 1 ? C.rojo : '#ffffff'));
    textoAjustado(x, sub, w / 2, h - 130, w - 120, 40, 600, '#d8d2c6');
    x.fillStyle = C.rojo; rr(x, w / 2 - 120, h - 80, 240, 16, 8); x.fill();
  }), 16);
  return { cv };
}
// reloj de pared (manecillas vivas)
export function reloj({ s = 520 } = {}) {
  const r = 14, p = PAD(r);
  const cv = conBorde(lienzo(s, s, x => {
    x.strokeStyle = C.tinta; x.lineWidth = T; x.fillStyle = C.rojo; x.beginPath(); x.arc(s / 2, s / 2, s / 2 - 12, 0, Math.PI * 2); x.fill(); x.stroke();
    x.fillStyle = C.blanco; x.beginPath(); x.arc(s / 2, s / 2, s / 2 - 52, 0, Math.PI * 2); x.fill(); x.stroke();
    x.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.beginPath(); x.moveTo(s / 2 + Math.cos(a) * (s / 2 - 70), s / 2 + Math.sin(a) * (s / 2 - 70)); x.lineTo(s / 2 + Math.cos(a) * (s / 2 - 92), s / 2 + Math.sin(a) * (s / 2 - 92)); x.stroke(); }
  }), r);
  return { cv, centro: { x: s / 2 + p, y: s / 2 + p }, radio: s / 2 - 90 };
}
export function manecillas(x, cx, cy, rad, ang) {
  x.strokeStyle = C.tinta; x.lineCap = 'round';
  x.lineWidth = 16; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(ang / 12 - Math.PI / 2) * rad * 0.55, cy + Math.sin(ang / 12 - Math.PI / 2) * rad * 0.55); x.stroke();
  x.lineWidth = 11; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(ang - Math.PI / 2) * rad * 0.85, cy + Math.sin(ang - Math.PI / 2) * rad * 0.85); x.stroke();
  x.fillStyle = C.tinta; x.beginPath(); x.arc(cx, cy, 14, 0, Math.PI * 2); x.fill();
}
// burbuja de chat de papel
export function burbuja(texto, { w = 620, h = 200, fondo = C.blanco, color = C.tinta, tam = 56, cola = 'izq' } = {}) {
  const cv = conBorde(lienzo(w, h + 40, x => {
    x.fillStyle = fondo; x.strokeStyle = C.tinta; x.lineWidth = T; x.lineJoin = 'round';
    x.beginPath(); x.roundRect(10, 10, w - 20, h - 20, 40);
    const cx = cola === 'izq' ? 80 : w - 80; x.moveTo(cx - 20, h - 12); x.lineTo(cx + (cola === 'izq' ? -30 : 30), h + 30); x.lineTo(cx + 20, h - 12);
    x.fill(); x.stroke();
    textoAjustado(x, texto, w / 2, h / 2, w - 90, tam, 800, color);
  }), 12);
  return { cv };
}
// perfil de negocio (tarjeta con avatar y nombre genérico) para «todos suenan igual»
export function perfilNegocio(nombre, color, { w = 520, h = 600 } = {}) {
  const r = 12, p = PAD(r);
  const cv = conBorde(lienzo(w, h, x => {
    x.strokeStyle = C.tinta; x.lineWidth = T; x.fillStyle = C.blanco; rr(x, 8, 8, w - 16, h - 16, 30); x.fill(); x.stroke();
    x.fillStyle = color; x.beginPath(); x.arc(100, 100, 56, 0, Math.PI * 2); x.fill(); x.stroke();
    x.fillStyle = C.tinta; x.font = '800 40px Inter'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(nombre, 176, 100);
    x.fillStyle = '#ece6da'; rr(x, 30, 180, w - 60, h - 210, 18); x.fill();
  }), r);
  return { cv, texto: { x: 30 + p, y: 180 + p, w: w - 60, h: h - 210 } };
}
