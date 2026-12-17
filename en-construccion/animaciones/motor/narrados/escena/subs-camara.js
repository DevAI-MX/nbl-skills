// Subtítulos con el estilo de «Editor de videos a cámara» (10dic-lote/montaje.py: subtitulos_ass + trozos), pedido de
// Abrahán del 11-dic para todos los animados:
// - Inter SemiBold blanca con contorno negro de 4.8 px, el mismo tamaño que en sus reels a cámara (medido en un cuadro
//   de «3 técnicas de encuadre v4»: 69 px de canvas = 88 de ASS), centrada, sin animación de entrada ni salida.
// - Grupos de 1 a 2 palabras que se cortan en la puntuación; uno que acabaría en palabra de enlace se alarga.
// - Posición fija (centro y=1100 por defecto). Donde taparía a un personaje, una cara o un objeto importante, cada día
//   pasa tramos [desde, hasta, y] con otra altura; siempre dentro de la zona segura de Instagram (y 260 a 1400; la interfaz de Instagram tapa de 1500 para abajo).
// - Se pinta al final del cuadro: va en la capa más alta.

import { limpiaSub } from './voz.js';

export const SUB = { tam: 69, contorno: 4.8, y: 1100, minY: 260, maxY: 1400, margen: 80 };
const PUNTUACION = ',.;:!?¿¡';
const ENLACE = new Set(['de', 'la', 'el', 'los', 'las', 'un', 'una', 'que', 'y', 'en', 'a', 'con', 'por', 'para', 'lo',
  'su', 'sus', 'se', 'le', 'ni', 'no', 'es', 'al', 'del', 'mis', 'tu', 'te', 'como', 'cuando', 'si']);
const sinPuntuacion = w => w.replace(new RegExp(`^[${PUNTUACION}]+|[${PUNTUACION}]+$`, 'g'), '');

export function trozos(palabras, maximo = 2) {
  const out = []; let actual = [];
  const cierra = () => { if (actual.length) out.push(actual); actual = []; };
  for (const p of palabras) {
    const w = p.w, previa = actual.length ? actual[actual.length - 1].w : '';
    if (actual.length && w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase() && previa[0] === previa[0].toLowerCase()) cierra();
    const ultima = sinPuntuacion(previa).toLowerCase(), colgada = ENLACE.has(ultima) || /^\d+$/.test(ultima);
    if (actual.length >= maximo + 2 || (actual.length >= maximo && !colgada)) cierra();
    actual.push(p);
    if (PUNTUACION.includes(w[w.length - 1])) cierra();
  }
  cierra();
  return out.map((g, i) => ({ texto: g.map(p => sinPuntuacion(limpiaSub(p.w))).join(' '), a: g[0].a, b: g[g.length - 1].b }));
}

// cortes: segundos donde cambia el plano; un grupo que cruza un corte toma la altura del plano nuevo desde el corte.
export function crearSubsCamara(voz, { alturas = [], y = SUB.y, cortes = [] } = {}) {
  const G = trozos(voz.palabras);
  G.forEach((g, i) => {
    const sig = i + 1 < G.length ? G[i + 1].a : g.b + 0.6;
    g.fin = Math.min(sig, sig - g.b < 0.6 ? sig : g.b + 0.25);
  });
  const alturaEn = t => { for (const [a, b, yy] of alturas) if (t >= a && t < b) return yy; return y; };
  for (const [, , yy] of alturas) if (yy < SUB.minY || yy > SUB.maxY) throw new Error(`subtítulo fuera de la zona segura: y=${yy}`);
  window.SUBS = G.map(g => ({ texto: g.texto, a: +g.a.toFixed(2), fin: +g.fin.toFixed(2), y: alturaEn(g.a) }));
  return (x, t) => {
    const g = G.find(g => t >= g.a && t < g.fin);
    if (!g) return;
    const cy = alturaEn(cortes.some(c => g.a < c && t >= c) ? t : g.a);
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = 'none'; x.shadowColor = 'transparent';
    x.font = `600 ${SUB.tam}px Inter`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    const ancho = x.measureText(g.texto).width, esc = Math.min(1, (1080 - 2 * SUB.margen) / ancho);
    x.translate(540, cy); x.scale(esc, esc);
    x.strokeStyle = '#000'; x.lineWidth = SUB.contorno * 2; x.strokeText(g.texto, 0, 0);
    x.fillStyle = '#fff'; x.fillText(g.texto, 0, 0);
    x.restore();
  };
}
