// Objetos, iconos e insertos. Todos se dibujan con el pintor del estilo. Unidades: las del lienzo donde se pidan.
import { TAU, limita, suave, tramo, pop, claro, oscuro, azar, mezcla, sale, contraste } from './nucleo.js';
const S = { sin: true, liso: true, lleno: true };

// iconos centrados en (0,0), caben en un cuadro de 200
export const ICONOS = {
  corazon(p, c) { p.fig(q => { q.moveTo(0, 78); q.bezierCurveTo(-130, -8, -84, -108, 0, -50); q.bezierCurveTo(84, -108, 130, -8, 0, 78); }, c, { caja: [-96, -80, 192, 160], redondo: true, acento: true }); },
  mensaje(p, c) { p.fig(q => { q.moveTo(-60, 40); q.lineTo(-74, 86); q.lineTo(-14, 52); q.lineTo(64, 52); q.quadraticCurveTo(92, 52, 92, 24); q.lineTo(92, -44); q.quadraticCurveTo(92, -72, 64, -72); q.lineTo(-64, -72); q.quadraticCurveTo(-92, -72, -92, -44); q.lineTo(-92, 20); q.quadraticCurveTo(-92, 40, -60, 40); }, c, { caja: [-92, -72, 184, 150], acento: true }); [-42, 0, 42].forEach(d => p.cir(d, -10, 13, p.fondo ? p.claro : contraste(c), S)); },
  seguidor(p, c) { p.cir(-16, -38, 40, c, { acento: true }); p.fig(q => { q.moveTo(-92, 76); q.quadraticCurveTo(-88, 10, -16, 10); q.quadraticCurveTo(56, 10, 60, 76); q.closePath(); }, c, { caja: [-92, 10, 152, 66], acento: true }); p.lin([[76, -52], [76, 4]], p.tinta || oscuro(c, 0.4), 16); p.lin([[48, -24], [104, -24]], p.tinta || oscuro(c, 0.4), 16); },
  foco(p, c) { p.rr(-28, 44, 56, 44, 10, '#9aa3ad', {}); p.fig(q => { q.moveTo(-30, 44); q.bezierCurveTo(-34, 14, -70, 2, -70, -36); q.bezierCurveTo(-70, -116, 70, -116, 70, -36); q.bezierCurveTo(70, 2, 34, 14, 30, 44); q.closePath(); }, c, { caja: [-70, -96, 140, 140], redondo: true, acento: true }); p.lin([[-18, 40], [-22, -10], [0, 8], [22, -10], [18, 40]], p.fondo ? p.claro : oscuro(c, 0.45), 8); },
  moneda(p, c) { p.cir(0, 0, 84, c, { acento: true }); p.lin(q => q.arc(0, 0, 64, 0, TAU), oscuro(c, 0.25), 8, { acento: true }); p.txt('$', 0, 4, 100, p.fondo ? p.claro : oscuro(c, 0.5), { peso: 900 }); },
  billete(p, c) { p.rr(-96, -52, 192, 104, 12, '#5fae6c', { acento: true }); p.cir(0, 0, 32, claro('#5fae6c', 0.4), { fino: true }); p.txt('$', 0, 3, 46, p.fondo ? p.claro : '#2d6b3b', { peso: 900 }); },
  reloj(p, c) { p.cir(0, 0, 88, '#fbf8f0', {}); const m = p.t * 2.2; for (let i = 0; i < 12; i += 3) p.cir(Math.cos(i / 12 * TAU) * 66, Math.sin(i / 12 * TAU) * 66, 7, '#2b2833', S); p.lin([[0, 0], [Math.sin(m / 6) * 38, -Math.cos(m / 6) * 38]], p.tinta || '#2b2833', 13); p.lin([[0, 0], [Math.sin(m) * 60, -Math.cos(m) * 60]], c, 9, { acento: true }); },
  calendario(p, c) { p.rr(-84, -76, 168, 162, 18, '#fbf8f0'); p.rr(-84, -76, 168, 46, 16, c, { acento: true }); for (let i = 0; i < 12; i++) p.rr(-66 + (i % 4) * 36, -14 + Math.floor(i / 4) * 32, 24, 20, 5, i < Math.floor(p.t * 4) % 13 ? c : '#d8d3c8', { ...S, acento: i < Math.floor(p.t * 4) % 13 }); },
  caja(p, c) { p.rr(-84, -50, 168, 130, 8, '#cf9c62'); p.pol([[-84, -50], [84, -50], [100, -84], [-100, -84]], '#e0b47e'); p.rr(-18, -50, 36, 46, 0, c, { fino: true, liso: true, acento: true }); },
  carrito(p, c) { p.lin([[-100, -70], [-70, -70], [-42, 34], [66, 34]], p.tinta || '#2b2833', 12); p.pol([[-62, -48], [92, -48], [70, 14], [-46, 14]], c, { acento: true }); p.cir(-28, 64, 18, '#4a4652'); p.cir(52, 64, 18, '#4a4652'); },
  engrane(p, c) { const g = p.t * 0.9; p.fig(q => { for (let i = 0; i < 32; i++) { const a = i / 32 * TAU + g, r = (i % 4 < 2) ? 90 : 68; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); }, c, { caja: [-90, -90, 180, 180], redondo: true, acento: true }); p.cir(0, 0, 30, '#fbf8f0', { fino: true }); },
  cohete(p, c) { const f = 1 + 0.25 * Math.sin(p.t * 30); p.fig(q => { q.moveTo(-24, 52); q.quadraticCurveTo(0, 52 + 70 * f, 24, 52); q.closePath(); }, '#ff9f2e', { caja: [-24, 52, 48, 60], fino: true }); for (const s of [-1, 1]) p.pol([[s * 30, 10], [s * 72, 62], [s * 28, 52]], c, { acento: true }); p.fig(q => { q.moveTo(0, -100); q.bezierCurveTo(58, -50, 48, 20, 30, 56); q.lineTo(-30, 56); q.bezierCurveTo(-48, 20, -58, -50, 0, -100); }, '#f4f1ea', { caja: [-48, -100, 96, 156] }); p.cir(0, -22, 19, '#5bb4e8', { fino: true }); },
  correo(p, c) { p.rr(-92, -62, 184, 124, 14, '#fbf8f0'); p.lin([[-86, -54], [0, 18], [86, -54]], c, 11, { acento: true }); },
  estrella(p, c) { p.pol(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 42 : 94; return [Math.cos(a) * r, Math.sin(a) * r]; }), c, { redondo: true, acento: true }); },
  palomita(p, c) { p.cir(0, 0, 88, '#3fae62', {}); p.lin([[-40, 2], [-10, 34], [44, -30]], '#ffffff', 24); },
  tache(p, c) { p.cir(0, 0, 88, '#e0483e', {}); p.lin([[-32, -32], [32, 32]], '#ffffff', 24); p.lin([[32, -32], [-32, 32]], '#ffffff', 24); },
  alerta(p, c) { p.pol([[0, -88], [96, 78], [-96, 78]], '#f2b930', { acento: true }); p.lin([[0, -30], [0, 26]], p.tinta || '#2b2833', 18); p.cir(0, 54, 10, p.tinta || '#2b2833', S); },
  lupa(p, c) { p.lin([[46, 46], [90, 90]], p.tinta || '#2b2833', 26); p.cir(-12, -12, 70, '#d9eef9', {}); p.lin(q => q.arc(-12, -12, 70, 0, TAU), c, 16, { acento: true }); p.lin([[-44, -24], [-24, -46]], '#ffffff', 11); },
  grafica(p, c) { [40, 74, 112, 156].forEach((h, i) => p.rr(-88 + i * 46, 80 - h, 34, h, 6, i === 3 ? c : claro(c, 0.35), { acento: i === 3 })); },
  candado(p, c) { p.lin(q => { q.moveTo(-42, -6); q.lineTo(-42, -40); q.arc(0, -40, 42, Math.PI, 0); q.lineTo(42, -6); }, '#8d95a0', 20); p.rr(-70, -10, 140, 100, 16, c, { acento: true }); p.cir(0, 34, 15, p.tinta || '#2b2833', S); },
  telefono(p, c) { p.rr(-52, -96, 104, 192, 22, '#24222c'); p.rr(-42, -78, 84, 148, 10, c, { ...S, acento: true }); },
  tienda(p, c) { p.rr(-84, -20, 168, 106, 4, '#f4ead8'); p.rr(-30, 18, 52, 68, 4, '#7a5238', { fino: true }); for (let i = 0; i < 5; i++) p.fig(q => { const a = -100 + i * 40; q.moveTo(a, -76); q.lineTo(a + 40, -76); q.lineTo(a + 40, -22); q.arc(a + 20, -22, 20, 0, Math.PI); q.closePath(); }, i % 2 ? '#fbf8f0' : c, { caja: [-100 + i * 40, -76, 40, 74], fino: true, acento: !(i % 2) }); },
};
export function icono(p, n, x, y, tam, c, giro = 0) { const k = p.x; k.save(); k.translate(x, y); if (giro) k.rotate(giro); k.scale(tam / 200, tam / 200); (ICONOS[n] || ICONOS.estrella)(p, c); k.restore(); }

// ---------- insertos ----------
// Cada uno se dibuja centrado en (0,0). medidas(tipo) dice cuánto ocupa. t = segundos desde que entró la escena.
// el chat se encoge si trae pocos mensajes, para no dejar la tarjeta vacía
export const tam = m => m.tipo === 'chat' ? [560, Math.min(700, 250 + (m.mensajes?.length || 1) * 130)] : TAM[m.tipo] || TAM.icono;
export const TAM = { celular: [440, 800], lista: [560, 620], contador: [560, 360], barras: [560, 520], nota: [520, 420], icono: [360, 360], chat: [560, 700], tabla: [640, 560] };
const num = v => Math.round(v).toLocaleString('en-US');
export const formatea = (m, v) => `${m.antes || ''}${m.decimales ? v.toFixed(m.decimales) : num(v)}${m.despues || ''}`;

export function muestra(p, m, t, marca) {
  const A = marca.acento, f = DIB[m.tipo] || DIB.icono; f(p, m, t, A, marca);
}
const burbuja = (p, x, y, w, h, c, mio) => p.rr(mio ? x - w : x, y, w, h, 26, c, { fino: true, acento: mio });
const parte = (p, s, tam, ancho) => { const o = ['']; for (const w of String(s).split(' ')) { const j = (o.at(-1) + ' ' + w).trim(); if (o.at(-1) && p.mide(j, tam) > ancho) o.push(w); else o[o.length - 1] = j; } return o; };
function mensajes(p, lista, t, A, ancho, alto, tam = 36) {
  // se acomodan de arriba hacia abajo y suben cuando ya no caben
  const x = p.x, alts = lista.map(q => parte(p, q.texto, tam, ancho * 0.84 - 50)), tot = []; let y = 0;
  lista.forEach((q, i) => { const h = alts[i].length * tam * 1.2 + 34; tot.push([y, h]); y += h + 20; });
  const en = lista.map((q, i) => q.en ?? 0.35 + i * 0.95); let sube = 0; lista.forEach((q, i) => { const pasa = Math.max(0, tot[i][0] + tot[i][1] - alto); sube = mezcla(sube, Math.max(sube, pasa), suave(tramo(t, en[i] - 0.1, en[i] + 0.2))); });
  x.save(); x.beginPath(); x.rect(-ancho / 2 - 4, -alto / 2, ancho + 8, alto + 6); x.clip(); x.translate(0, -alto / 2 - sube);
  lista.forEach((q, i) => {
    const d = t - en[i], mio = q.de === 'yo'; if (d < 0) { if (d > -0.5 && !mio) { burbuja(p, -ancho / 2 + 6, tot[i][0] + 4, 104, 54, '#e9e6df'); [0, 1, 2].forEach(k => p.cir(-ancho / 2 + 32 + k * 26, tot[i][0] + 31 - Math.max(0, Math.sin(t * 9 - k)) * 8, 8, '#8d8a94', S)); } return; }
    const w = Math.min(ancho * 0.84, Math.max(...alts[i].map(s => p.mide(s, tam))) + 46), k = pop(d), X = mio ? ancho / 2 - 6 : -ancho / 2 + 6;
    x.save(); x.translate(X, tot[i][0] + tot[i][1]); x.scale(k, k); x.translate(-X, -tot[i][0] - tot[i][1]); burbuja(p, X, tot[i][0], w, tot[i][1], mio ? A : '#f1eee7', mio);
    alts[i].forEach((s, l) => p.txt(s, (mio ? X - w : X) + 22, tot[i][0] + 17 + tam * 0.6 + l * tam * 1.2, tam, mio ? (p.fondo ? A : contraste(p.hachura ? '#fff' : A)) : '#24222c', { a: 'left', peso: 700 })); x.restore();
  });
  x.restore();
}
// quién sale en la pantalla cuando el celular está grabando; lo pone principal.js
export const CAMARA = { dibuja: null };
const DIB = {
  icono(p, m, t, A) { const k = 1 + 0.04 * Math.sin(t * 4); icono(p, m.icono || 'estrella', 0, 0, 340 * k, m.color || A, Math.sin(t * 2.2) * 0.06); },
  celular(p, m, t, A) {
    const w = 440, h = 800, x = p.x; p.rr(-w / 2, -h / 2, w, h, 60, '#23212b', {}); p.rr(-w / 2 + 20, -h / 2 + 22, w - 40, h - 44, 44, '#faf8f3', { sin: true, liso: true, sinRaya: true }); p.rr(-60, -h / 2 + 36, 120, 26, 13, '#23212b', S);
    if (m.mensajes) { p.txt(m.titulo || 'Cliente', 0, -h / 2 + 106, 34, '#24222c', { max: 340 }); p.lin([[-180, -h / 2 + 138], [180, -h / 2 + 138]], '#dcd8ce', 4); x.save(); x.translate(0, 70); mensajes(p, m.mensajes, t, A, 372, 590, 31); x.restore(); return; }
    if (m.estado === 'grabar') { p.rr(-176, -316, 352, 520, 24, claro(A, 0.55), { sin: true, liso: true, sinRaya: true }); if (CAMARA.dibuja) { x.save(); x.beginPath(); x.roundRect(-176, -316, 352, 520, 24); x.clip(); CAMARA.dibuja(p, t); x.restore(); } else { p.cir(0, -90, 74, '#8a5a3b', { fino: true }); p.rr(-100, -10, 200, 214, 60, '#4d5a78', { fino: true }); } const on = Math.floor(t * 2.4) % 2; p.cir(-140, -280, 15, on ? '#ff3b30' : '#f7b3ae', S); p.txt('REC', -80, -278, 34, '#24222c', { peso: 900 }); p.cir(0, 290, 54, '#ffffff', { fino: true }); p.cir(0, 290, 34 + on * 4, '#ff3b30', S); return; }
    if (m.estado === 'publicar') {
      const sube = tramo(t, 1.0, 2.1), listo = t > 2.15; p.rr(-176, -316, 352, 440, 24, claro(A, 0.45), { sin: true, liso: true, sinRaya: true }); icono(p, listo ? 'palomita' : 'estrella', 0, -100, 200 * (listo ? pop(t - 2.15) : 1), A);
      if (t < 1.0) { const k = t > 0.8 ? 0.92 : 1; p.rr(-150 * k, 180, 300 * k, 108, 54, A, { acento: true }); p.txt(m.boton || 'PUBLICAR', 0, 236, 46 * k, contraste(A), { peso: 900, max: 250 }); }
      else if (!listo) { p.txt('SUBIENDO', 0, 190, 42, '#24222c', { peso: 900 }); p.rr(-160, 240, 320, 34, 17, '#ddd8cd', { fino: true, sinRaya: true }); p.rr(-160, 240, Math.max(34, 320 * sube), 34, 17, '#3fae62', S); }
      else p.txt('¡LISTO!', 0, 226, 64, p.fondo ? A : '#2c8a4a', { peso: 900 }); return;
    }
    if (m.estado === 'pago') { const k = pop(t - 0.5); icono(p, 'palomita', 0, -150, 230 * k, A); p.txt(m.titulo || 'Pago recibido', 0, 20, 42, '#24222c', { max: 350 }); p.txt(formatea({ antes: '$', ...m }, (m.valor ?? 1500) * sale(tramo(t, 0.5, 1.5))), 0, 120, 78, '#24222c', { peso: 900, max: 350 }); return; }
    icono(p, m.icono || 'corazon', 0, -60, 260 * (1 + 0.05 * Math.sin(t * 5)), A); if (m.titulo) p.txt(m.titulo, 0, 190, 44, '#24222c', { max: 340, peso: 900 });
  },
  chat(p, m, t, A) { const h = tam(m)[1], y = -h / 2; p.rr(-280, y, 560, h, 44, '#ffffff', { sinRaya: true }); p.cir(-212, y + 64, 34, A, { acento: true, fino: true }); p.txt(m.titulo || 'Cliente', -160, y + 64, 38, '#24222c', { a: 'left', max: 380 }); p.lin([[-256, y + 114], [256, y + 114]], '#e2ddd2', 4); p.x.save(); p.x.translate(0, 56); mensajes(p, m.mensajes || [], t, A, 510, h - 150, 38); p.x.restore(); },
  lista(p, m, t, A) {
    const n = m.puntos.length, h = 150 + n * 118, en = i => 0.45 + i * (m.ritmo || 0.75); p.rr(-280, -h / 2, 560, h, 40, '#ffffff', { sinRaya: true }); p.txt(m.titulo || '', 0, -h / 2 + 74, 50, '#24222c', { peso: 900, max: 490 });
    m.puntos.forEach((s, i) => { const k = pop(t - en(i)), y = -h / 2 + 176 + i * 118; if (k <= 0) return; const no = /^(no|x):/i.test(s), tx = s.replace(/^(no|x|si|sí):\s*/i, ''); p.x.save(); p.x.translate(-220, y); p.x.scale(k, k); icono(p, no ? 'tache' : 'palomita', 0, 0, 76, A); p.x.restore(); const L = parte(p, tx, 39, 400); L.slice(0, 2).forEach((l, q) => p.txt(l, -164, y + (q - (Math.min(L.length, 2) - 1) / 2) * 42, 39, '#24222c', { a: 'left', max: 410, peso: 700 })); });
  },
  contador(p, m, t, A) { const v = mezcla(m.de || 0, m.a ?? 100, sale(tramo(t, 0.35, m.tarda || 2.2))); p.rr(-280, -180, 560, 360, 40, '#ffffff', { sinRaya: true }); p.txt(m.titulo || '', 0, -104, 40, '#5d5966', { max: 490, peso: 700 }); p.txt(formatea(m, v), 0, 14, 138, p.fondo ? A : oscuro(A, p.hachura ? 0.25 : 0.12), { peso: 900, max: 480 }); p.rr(-220, 110, 440, 22, 11, '#e8e3d8', { sin: true, liso: true }); p.rr(-220, 110, Math.max(22, 440 * sale(tramo(t, 0.35, m.tarda || 2.2))), 22, 11, A, { ...S, acento: true }); },
  barras(p, m, t, A) {
    const D = m.datos.map(d => Array.isArray(d) ? { nombre: d[0], valor: d[1] } : d), max = Math.max(...D.map(d => d.valor)), w = 560, H = 270; p.rr(-280, -260, w, 520, 40, '#ffffff', { sinRaya: true }); p.txt(m.titulo || '', 0, -204, 42, '#24222c', { peso: 900, max: 490 });
    const a = 470 / D.length; D.forEach((d, i) => { const k = sale(tramo(t, 0.4 + i * 0.28, 1.2 + i * 0.28)), h = Math.max(10, H * d.valor / max * k), x = -235 + i * a, ult = i === D.length - 1; p.rr(x + 10, 160 - h, a - 20, h, 12, ult ? A : '#b9b5c2', { acento: ult, fino: true }); p.txt(formatea(m, d.valor * k), x + a / 2, 160 - h - 30, 34, '#24222c', { peso: 900, max: a }); p.txt(d.nombre, x + a / 2, 204, 30, '#5d5966', { max: a - 6, peso: 700 }); });
  },
  nota(p, m, t, A) { const L = parte(p, m.texto || '', 54, 440), k = tramo(t, 0.3, 0.3 + Math.min(String(m.texto).length * 0.035, (m.dura || 9) * 0.6)), tot = String(m.texto).length; p.rr(-260, -210, 520, 420, 14, '#ffe88a', {}); p.rr(-70, -240, 140, 54, 4, '#f4efe0', { fino: true }); let v = Math.floor(tot * k); L.forEach((l, i) => { const s = l.slice(0, Math.max(0, v)); v -= l.length + 1; p.txt(s, -220, (i - (L.length - 1) / 2) * 70, 54, '#2b2833', { a: 'left', peso: 700 }); }); },
  tabla(p, m, t, A) { const F = m.filas, h = 130 + F.length * 104; p.rr(-320, -h / 2, 640, h, 34, '#ffffff', { sinRaya: true }); p.txt(m.columnas[0], -165, -h / 2 + 62, 40, '#c9443a', { peso: 900, max: 270 }); p.txt(m.columnas[1], 160, -h / 2 + 62, 40, '#2c8a4a', { peso: 900, max: 270 }); p.lin([[0, -h / 2 + 30], [0, h / 2 - 30]], '#ddd8cd', 5); F.forEach((f, i) => { const y = -h / 2 + 166 + i * 104, a = 0.4 + i * 0.9; if (t > a) p.txt(f[0], -165, y, 36, '#5d5966', { max: 280, peso: 700 }); if (t > a + 0.4) p.txt(f[1], 160, y, 38, '#24222c', { max: 280, peso: 900 }); }); },
};
