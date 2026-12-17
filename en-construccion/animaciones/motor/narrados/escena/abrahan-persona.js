// Abrahán (monito de papel v2, aprobado el 12-dic-2026) como protagonista de las fábulas de papel.
// Misma interfaz que crearPersona() de papel-mundo.js y de sabado19: pon(x, y, z, o, extra, claveExtra, espejo) y oculta().
// Recibe las mismas opciones que la gente de papel (der/izq, boca, ojos, cejas, mira, sentado, respira, ropa, mandil,
// objDer) y las traduce al monito. Las manos y la utilería se quedan en el mismo lugar del lienzo GW x GH de la gente,
// así que laptops, tazas, plumones y escritorios siguen empatando con la escena.
import { C, clamp, lienzo, textura, conBorde, planoConAlfa } from './papel-kit.js';
import { GW, GH, GX, PIE, MANOS, dibujaConcha } from './gente.js';
import { dibujaAbrahan, LOOK, AX } from '../personaje/abrahan.js';

const PAD = 19, GH2 = GH + 150, ASIENTO = 312, TOPE = 40;        // TOPE: margen arriba para su cabeza grande al sentarse
const CH = GH2 + TOPE, PW = GW + PAD * 2, PHh = CH + PAD * 2;
const K = 0.9;                                                    // escala: mide lo mismo que el protagonista anterior
const BAJA = 30;                                                  // dibujaAbrahan baja todo 30 px
// marcas del monito (coordenadas ya bajadas) y de la gente, para que una mano «en la barbilla» siga en la barbilla
const MON = { barba: 202, hombro: 236, cadera: 368, pie: 542 };
const GEN = { barba: 146, hombro: 168, cadera: 310, pie: 490 };
const SUELO_MON = 560, CADERA_MON = 386, CADERA_GEN = 322;        // pies al piso de pie; fondo de la cadera al asiento sentado
const BRAZO = 76 + 72, HOMBRO_X = 70, HOMBRO_Y = 206;
const ORIGINAL = { playera: LOOK.playera, playeraLuz: LOOK.playeraLuz, playeraOsc: LOOK.playeraOsc };
const ROPA_TU = '#ece6d8';                                        // la camisa clara del protagonista anterior = su playera negra

const mano = m => typeof m === 'string' ? MANOS[m] : m;
const mezcla = (hex, a, b) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v + (a - v) * b)); return `rgb(${c})`; };

// transformación del monito al lienzo de la gente: y' = Y0 + K * (Y - M0)
const marco = sentado => sentado ? { Y0: CADERA_GEN, M0: CADERA_MON } : { Y0: PIE, M0: SUELO_MON };
const aGente = (f, Y) => f.Y0 + K * (Y - f.M0);
const aMonito = (f, y) => f.M0 + (y - f.Y0) / K;
// altura de una mano de la gente -> misma parte del cuerpo del monito (tramos entre barbilla, hombro, cadera y pie)
function alturaMano(f, gy) {
  const pares = ['barba', 'hombro', 'cadera', 'pie'].map(k => [GEN[k], aGente(f, MON[k])]);
  if (gy <= pares[0][0]) return gy + pares[0][1] - pares[0][0];
  for (let i = 1; i < pares.length; i++) {
    const [a0, b0] = pares[i - 1], [a1, b1] = pares[i];
    if (gy <= a1) return b0 + (gy - a0) / (a1 - a0) * (b1 - b0);
  }
  const [a, b] = pares[pares.length - 1]; return gy + b - a;
}
// mano de la gente [dx, y] -> objetivo del monito {rel: [dx, y sin bajar], real: dónde queda de verdad en el lienzo}
function manoMonito(f, m, lado, rebote) {
  const gx = GX + lado * m[0], gy = alturaMano(f, m[1]);
  const rel = [(gx - GX) / K, aMonito(f, gy) - BAJA];
  const S = [AX + lado * HOMBRO_X, HOMBRO_Y + rebote], T = [AX + rel[0], rel[1] + rebote];
  const dx = T[0] - S[0], dy = T[1] - S[1], d = clamp(Math.hypot(dx, dy), 6, BRAZO - 0.5), a = Math.atan2(dy, dx);
  const H = [S[0] + Math.cos(a) * d, S[1] + Math.sin(a) * d + BAJA];
  return { rel, real: [GX + K * (H[0] - AX), aGente(f, H[1])] };
}

function caraDe(o) {
  const boca = o.boca === 'sonrisa' ? 'sonrisa' : o.boca === 'abierta' ? 'abierta' : o.boca === 'triste' ? 'triste' : 'neutral';
  const ojos = o.ojos === 'cerrados' ? 'cerrado' : (o.boca === 'sonrisa' && o.ojosFelices) ? 'feliz' : 'relajado';
  const triste = o.cejas === 'tristes';
  const cejas = triste ? [-4, -4] : boca === 'sonrisa' ? [-4, -4] : boca === 'abierta' ? [-2, -2] : [0, 0];
  return { ojos, boca, cejas, mira: [0, 1], inclina: triste ? 6 : 0 };
}

// mandil encima de la playera (coordenadas del monito, antes de la cabeza y los antebrazos)
function mandil(color) {
  return (x, oy) => {
    x.save(); x.lineJoin = 'round'; x.strokeStyle = C.tinta;
    x.strokeStyle = color; x.lineWidth = 9; x.beginPath(); x.moveTo(AX - 36, 218 + oy); x.lineTo(AX - 24, 180 + oy); x.moveTo(AX + 36, 218 + oy); x.lineTo(AX + 24, 180 + oy); x.stroke();
    x.fillStyle = color; x.beginPath(); x.roundRect(AX - 46, 214 + oy, 92, 132, [10, 10, 14, 14]); x.fill();
    x.strokeStyle = C.tinta; x.lineWidth = 5; x.stroke();
    x.fillStyle = 'rgba(255,255,255,0.32)'; x.beginPath(); x.roundRect(AX - 26, 270 + oy, 52, 28, 6); x.fill();
    x.restore();
  };
}

function celular(x, [hx, hy], espalda) {
  x.save(); x.lineJoin = 'round'; x.strokeStyle = C.tinta; x.lineWidth = 6;
  if (espalda) { x.fillStyle = '#1d1d22'; x.beginPath(); x.roundRect(hx - 26, hy - 66, 52, 88, 10); x.fill(); x.stroke(); x.restore(); return; }
  x.fillStyle = '#1d1d22'; x.beginPath(); x.roundRect(hx - 30, hy - 74, 60, 100, 10); x.fill(); x.stroke();
  x.fillStyle = '#f7e3c4'; x.beginPath(); x.roundRect(hx - 23, hy - 66, 46, 82, 5); x.fill();
  dibujaConcha(x, hx, hy - 30, 16);
  x.fillStyle = C.rojo; x.beginPath(); x.moveTo(hx - 6, hy + 2); x.lineTo(hx + 8, hy + 9); x.lineTo(hx - 6, hy + 16); x.fill();
  x.restore();
}

// piernas de frente sentado (las mismas de la gente de papel), en jeans y tenis, detrás del cuerpo
function piernasSentado(x, largo) {
  const pie = ASIENTO + largo, rod = ASIENTO + 58, figs = [];   // 12-dic: muslo más ancho y con tapa clara para que se lea sentado
  for (const sg of [-1, 1]) {
    const x0 = GX + (sg < 0 ? -48 : 4);
    figs.push([LOOK.tenis, q => q.roundRect(x0 - 14 + (sg < 0 ? 0 : 6), pie - 24, 60, 26, [14, 14, 8, 8])]);
    figs.push([LOOK.jeans, q => q.roundRect(x0 + 7, rod - 10, 31, pie - rod - 4, 12)]);
    figs.push([LOOK.jeans, q => q.roundRect(x0 - 3, 296, 50, rod - 296 + 12, [10, 10, 22, 22])]);
  }
  x.save(); x.globalCompositeOperation = 'destination-over'; x.lineJoin = 'round';
  for (const [c, f] of figs) { x.beginPath(); f(x); x.fillStyle = c; x.fill(); }
  for (const [, f] of figs) { x.beginPath(); f(x); x.strokeStyle = C.tinta; x.lineWidth = 10; x.stroke(); }
  x.restore();
  x.save(); x.globalCompositeOperation = 'source-atop';
  for (const sg of [-1, 1]) {
    const x0 = GX + (sg < 0 ? -48 : 4);
    x.fillStyle = L_SUELA; x.fillRect(x0 - 13 + (sg < 0 ? 0 : 6), pie - 4, 58, 6);
    x.fillStyle = 'rgba(255,255,255,0.2)'; x.beginPath(); x.roundRect(x0 + 1, ASIENTO - 8, 42, rod - ASIENTO + 2, 12); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(x0 + 8, rod + 4, 29, 20);
    x.strokeStyle = C.tinta; x.lineWidth = 4; x.beginPath(); x.arc(x0 + 22, rod - 2, 18, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke();
  }
  x.restore();
}
const L_SUELA = LOOK.suela;

export function dibujaProtagonista(x, o, largoSentado = 0) {
  const f = marco(!!o.sentado), rebote = (o.respira || 0) / K;
  const d = manoMonito(f, mano(o.der || 'abajo'), 1, rebote), i = manoMonito(f, mano(o.izq || 'abajo'), -1, rebote);
  const ropa = o.ropa && o.ropa !== ROPA_TU ? o.ropa : null;
  if (ropa) Object.assign(LOOK, { playera: ropa, playeraLuz: mezcla(ropa, 255, 0.16), playeraOsc: mezcla(ropa, 0, 0.3) });
  x.save();
  if (o.sentado) { x.beginPath(); x.rect(0, -TOPE, GW, CADERA_GEN + 8 + TOPE); x.clip(); }   // sus piernas de pie no se ven sentado
  x.translate(GX, f.Y0); x.scale(K, K); x.translate(-AX, -f.M0);
  dibujaAbrahan(x, { vista: 'frente', der: d.rel, izq: i.rel, rebote, mira: o.mira || 0, cara: 'neutral', caraExtra: caraDe(o), manoDer: o.manoDer, manoIzq: o.manoIzq, extra: o.mandil ? mandil(o.mandil) : null });
  x.restore();
  Object.assign(LOOK, ORIGINAL);
  if (o.sentado) piernasSentado(x, largoSentado);
  if (o.objDer) celular(x, d.real, o.objDer === 'celularEspalda');
  if (o.objIzq) celular(x, i.real, o.objIzq === 'celularEspalda');
  return { der: d.real, izq: i.real };
}

export function crearAbrahanPersona(padre, look = {}, ancho = 1.0) {
  const w = ancho, h = ancho * PHh / PW, m = planoConAlfa(textura(lienzo(8, 8)), w, h); m.visible = false; padre.add(m);
  const cache = new Map();
  return {
    m, h,
    // y: altura del pie (o del asiento si sentado), igual que la gente de papel
    pon(x, y, z, o = {}, extra = null, claveExtra = '', espejo = false) {
      o = { ...look, ...o };
      const k = JSON.stringify(o) + '|' + claveExtra + (o.sentado ? '|' + y.toFixed(2) : '');
      let t = cache.get(k);
      if (!t) {
        const cv = lienzo(GW, CH), cx = cv.getContext('2d'); cx.translate(0, TOPE);
        const manos = dibujaProtagonista(cx, o, Math.round(y / ancho * PW));
        if (extra) extra(cx, manos);
        t = textura(conBorde(cv, 9)); cache.set(k, t);
      }
      if (m.material.map !== t) { m.material.map = t; m.customDepthMaterial.map = t; m.material.needsUpdate = true; m.customDepthMaterial.needsUpdate = true; }
      const fila = (o.sentado ? ASIENTO : PIE) + TOPE + PAD;
      m.position.set(x, y + (fila / PHh - 0.5) * h, z); m.scale.x = espejo ? -1 : 1; m.visible = true;
    },
    oculta() { m.visible = false; },
  };
}
