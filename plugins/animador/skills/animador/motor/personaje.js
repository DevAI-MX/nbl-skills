// El personaje sale SIEMPRE de personaje.json. Aquí no hay ningún personaje fijo: hay piezas que se combinan.
// Se dibuja en milímetros: (0,0) entre los pies, hacia arriba es negativo, y mide cerca de 1000.
import { TAU, limita, claro, oscuro, tinte, azar, contraste, brillo } from './nucleo.js';

export const OPCIONES = {
  tipo: ['persona', 'animal', 'robot', 'objeto'],
  especie: ['gato', 'perro', 'zorro', 'oso', 'conejo', 'ajolote', 'buho'],
  objeto: ['taza', 'foco', 'libro', 'maceta', 'moneda', 'caja', 'nube'],
  peinado: ['corto', 'copete', 'lado', 'puntas', 'rizado', 'afro', 'largo', 'ondulado', 'bob', 'chongo', 'coleta', 'trenzas', 'rapado', 'calvo', 'cortina'],
  prenda: ['playera', 'sudadera', 'camisa', 'saco', 'overol', 'vestido', 'bata'],
  barba: ['', 'completa', 'candado', 'bigote'], lentes: ['', 'redondos', 'cuadrados', 'sol'],
  accesorio: ['', 'gorra', 'gorro', 'sombrero', 'audifonos', 'moño', 'bufanda', 'diadema'],
  ojos: ['punto', 'grandes', 'rasgo'], detalle: ['', 'franja', 'estrella', 'corazon', 'rayo', 'inicial', 'sol'],
};
export const BASE = {
  nombre: 'Personaje', tipo: 'persona', especie: 'gato', objeto: 'taza', proporciones: { cabeza: 1, ancho: 1, piernas: 1 },
  piel: '#d99a6c', pelo: '#2a1c18', peinado: 'corto', barba: '', lentes: '', pecas: false, ojos: 'punto', color_ojos: '#3a2a22',
  ropa: { prenda: 'playera', color: '#3f7cc4', color2: '#f4efe4', detalle: '' }, pantalon: '#2f3550', zapatos: '#f4efe4', accesorio: '', color_accesorio: '#e0a33a',
};
// Cada estilo acomoda al mismo personaje a su manera: proporciones y ojos. No cambia colores ni rasgos.
const MOLDES = {
  caricatura: { cabeza: 1.24, piernas: 0.76, ancho: 1.08, ojos: 'grandes' },
  pixel: { cabeza: 1.3, piernas: 0.7, ancho: 1.1 },
  detallado: { cabeza: 0.86, piernas: 1.22, ancho: 0.94 },
  papel: { cabeza: 1.1, piernas: 0.9 },
  pizarron: { cabeza: 1.12, piernas: 0.88 },
  interfaz: { cabeza: 1.16, piernas: 0.86 },
};
export function alEstilo(j, estilo) {
  const m = MOLDES[estilo]; if (!m || !j) return j;
  const q = j.proporciones, r = (a, b) => Math.min(1.7, Math.max(0.6, a * (b || 1)));
  return { ...j, ojos: m.ojos && j.ojos === 'punto' && j.tipo !== 'objeto' ? m.ojos : j.ojos, proporciones: { cabeza: r(q.cabeza, m.cabeza), piernas: r(q.piernas, m.piernas), ancho: r(q.ancho, m.ancho) } };
}
export const completa = p => ({ ...BASE, ...p, proporciones: { ...BASE.proporciones, ...(p.proporciones || {}) }, ropa: { ...BASE.ropa, ...(p.ropa || {}) } });

// Gente de fondo: distinta según la semilla, para que el mundo no se repita.
export function gente(i) {
  const e = (l, k) => l[Math.floor(azar(i * 7.7 + k) * l.length)];
  const v = e(['playera', 'sudadera', 'camisa', 'vestido', 'saco'], 6);
  return completa({ piel: e(['#f1c7a1', '#e0a47c', '#c98a5e', '#8d5a3b', '#f5d2b5', '#6b4430'], 1), pelo: e(['#2a1c18', '#5a3a22', '#8a5a34', '#b9b2a8', '#14110f', '#a8482a'], 2), peinado: e(OPCIONES.peinado, 3), barba: v === 'vestido' ? '' : e(['', '', '', 'completa', 'bigote'], 4), lentes: e(['', '', '', 'redondos'], 5),
    ropa: { prenda: v, color: e(['#3f7cc4', '#e8a33a', '#5aa06a', '#c4564f', '#7b5ea7', '#2f8f8f', '#d9739b', '#6d6a64'], 7), color2: '#f4efe4' }, pantalon: e(['#34343b', '#3f4f6e', '#6b5a48', '#4d3a5c'], 8), zapatos: e(['#f4efe4', '#2b2b30', '#a3483a'], 9), proporciones: { cabeza: 0.92 + azar(i) * 0.14, ancho: 0.9 + azar(i + 1) * 0.22, piernas: 0.95 + azar(i + 2) * 0.2 } });
}

export function medidas(p) {
  const q = p.proporciones, obj = p.tipo === 'objeto';
  const L = (obj ? 170 : 258) * q.piernas, T = obj ? 0 : 268, rx = 178 * q.cabeza, ry = 176 * q.cabeza, a = q.ancho;
  const cy = -(L + T + ry - 34);
  return { L, T, rx, ry, a, cy, hombroX: obj ? 205 * a : 106 * a, hombroY: obj ? -(L + 235) : -(L + T - 52), alto: L + T + ry * 2 - 34, objAlto: 520 * q.cabeza, objAncho: 400 * a };
}

// ---------- brazos: la mano va a un punto y el codo se acomoda; el brazo nunca se estira ----------
const L1 = 128, L2 = 122;
export function brazo(S, mano, lado) {
  const M = [S[0] + lado * mano[0], S[1] + mano[1]], dx = M[0] - S[0], dy = M[1] - S[1], d = limita(Math.hypot(dx, dy), 34, L1 + L2 - 2), base = Math.atan2(dy, dx);
  const a = Math.acos(limita((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const cod = [base + a, base - a].map(g => [S[0] + Math.cos(g) * L1, S[1] + Math.sin(g) * L1]);
  const E = mano[0] < -40 && mano[1] < 40 ? (cod[0][1] > cod[1][1] ? cod[0] : cod[1]) : lado * cod[0][0] >= lado * cod[1][0] ? cod[0] : cod[1];   // mano a la barbilla: codo abajo
  return { S, E, H: [S[0] + Math.cos(base) * d, S[1] + Math.sin(base) * d] };
}

function dibujaBrazo(p, j, b, lado, ps) {
  const c = j.ropa.color, animal = j.tipo === 'animal', piel = j.tipo === 'robot' ? j.pelo : j.piel;
  const corta = j.tipo === 'objeto' || animal && j.sinRopa || ['playera', 'overol', 'vestido'].includes(j.ropa.prenda), w = j.tipo === 'objeto' ? 30 : 62;
  if (j.tipo === 'objeto') p.miembro([b.S, b.E, b.H], oscuro(j.piel, 0.35), w);
  else if (corta) { p.miembro([b.S, b.E, b.H], piel, w - 8); const k = 0.62; p.miembro([b.S, [b.S[0] + (b.E[0] - b.S[0]) * k, b.S[1] + (b.E[1] - b.S[1]) * k]], j.ropa.prenda === 'overol' ? j.ropa.color2 : c, w + 4); }
  else { p.miembro([b.S, b.E, b.H], j.ropa.prenda === 'bata' ? j.ropa.color : c, w); }
  const [hx, hy] = b.H;
  if (ps.dedo && lado > 0) { const an = Math.atan2(b.H[1] - b.E[1], b.H[0] - b.E[0]); p.miembro([[hx, hy], [hx + Math.cos(an) * 46, hy + Math.sin(an) * 46]], piel, 18); }
  p.cir(hx, hy, j.tipo === 'objeto' ? 30 : 34, j.tipo === 'objeto' ? '#fbf8f0' : piel, { fino: true });
}

function piernas(p, j, m, ps) {
  const dos = ps.piernas || [{ x: 0, y: 0 }, { x: 0, y: 0 }], sep = (j.tipo === 'objeto' ? 70 : 54) * m.a, obj = j.tipo === 'objeto', col = obj ? oscuro(j.piel, 0.35) : j.ropa.prenda === 'vestido' ? j.piel : j.tipo === 'robot' ? j.pelo : j.pantalon;
  [-1, 1].forEach((s, i) => {
    const d = dos[i], px = s * sep + (ps.sueltas ? s * Math.abs(d.x) : d.x), py = -d.y, hx = s * sep * 0.82, hy = -m.L;
    const rod = [(hx + px) / 2 + (ps.piernas && !ps.sueltas ? 16 * (ps.mira >= 0 ? 1 : -1) : s * 4), (hy + py - 24) / 2];
    p.miembro([[hx, hy + 12], rod, [px, py - 40]], col, obj ? 30 : j.ropa.prenda === 'vestido' ? 52 : 76);
    const dir = ps.piernas && !ps.sueltas ? (ps.mira >= 0 ? 1 : -1) * 20 : s * 12;
    p.fig(q => { q.moveTo(px + dir - 58, py); q.quadraticCurveTo(px + dir - 62, py - 58, px + dir - 6, py - 58); q.quadraticCurveTo(px + dir + 62, py - 56, px + dir + 62, py); q.closePath(); }, j.zapatos, { caja: [px + dir - 60, py - 58, 122, 58], fino: true });
  });
}

function torso(p, j, m, ps) {
  const top = -(m.L + m.T), bot = -m.L + 22, w = 128 * m.a, c = j.ropa.color, c2 = j.ropa.color2, P = j.ropa.prenda, y = ps.respira || 0;
  if (P === 'sudadera') p.eli(0, top + 18, 112 * m.a, 48, oscuro(c, 0.18), {});
  const forma = q => {
    q.moveTo(-w + 6, top + 92); q.bezierCurveTo(-w + 8, top + 22, -w + 52, top, -42, top - 2 - y * 0.4); q.lineTo(42, top - 2 - y * 0.4); q.bezierCurveTo(w - 52, top, w - 8, top + 22, w - 6, top + 92);
    if (P === 'vestido') { q.quadraticCurveTo(w - 22, top + 170, w + 46, bot + 96); q.quadraticCurveTo(0, bot + 122, -w - 46, bot + 96); q.quadraticCurveTo(-w + 22, top + 170, -w + 6, top + 92); }
    else if (P === 'bata') { q.lineTo(w + 10, bot + 92); q.quadraticCurveTo(0, bot + 104, -w - 10, bot + 92); }
    else { q.lineTo(w - 10, bot - 4); q.quadraticCurveTo(0, bot + 16, -w + 10, bot - 4); }
    q.closePath();
  };
  const caja = [-w, top, w * 2, bot - top + (P === 'vestido' || P === 'bata' ? 96 : 12)];
  const robot = j.tipo === 'robot';
  const f = p.fig(forma, robot ? j.piel : P === 'overol' ? c2 : c, { caja });
  const x = p.x; x.save(); x.clip(f);
  const sin = { sin: true, liso: true };
  if (robot) { p.rr(-62, top + 78, 124, 92, 18, oscuro(j.piel, 0.5), { fino: true, caja: [-62, top + 78, 124, 92] }); [0, 1, 2].forEach(i => p.cir(-32 + i * 32, top + 124, 10, i === Math.floor((p.t * 3) % 3) ? j.ropa.color : claro(j.piel, 0.4), sin)); }
  else if (P === 'saco') { p.pol([[-46, top - 8], [46, top - 8], [0, top + 150]], c2, { sin: true }); p.pol([[-16, top + 24], [16, top + 24], [22, top + 120], [0, top + 146], [-22, top + 120]], j.color_accesorio, { sin: true, liso: true, acento: true }); p.lin([[-50, top - 8], [0, top + 152], [0, bot]], oscuro(c, 0.45), 8); p.lin([[50, top - 8], [0, top + 152]], oscuro(c, 0.45), 8); p.cir(16, top + 196, 8, c2, sin); }
  else if (P === 'bata') { p.pol([[-40, top - 8], [40, top - 8], [0, top + 130]], c2, { sin: true }); p.lin([[0, top + 126], [0, bot + 110]], oscuro(c, 0.28), 7); p.rr(34, top + 106, 62, 46, 8, claro(c, 0.1), { fino: true }); p.lin([[52, top + 92], [52, top + 122]], j.color_accesorio, 9, { acento: true }); }
  else if (P === 'camisa') { p.lin([[0, top + 26], [0, bot + 10]], oscuro(c, 0.3), 6); [70, 120, 170].forEach(d => p.cir(0, top + d, 7, c2, sin)); p.rr(34, top + 96, 56, 52, 8, claro(c, 0.08), { fino: true, liso: true }); }
  else if (P === 'sudadera') { p.lin([[-22, top + 34], [-26, top + 112]], c2, 8); p.lin([[22, top + 34], [26, top + 104]], c2, 8); p.fig(q => { q.moveTo(-74, bot - 20); q.lineTo(-58, bot - 92); q.lineTo(58, bot - 92); q.lineTo(74, bot - 20); q.closePath(); }, oscuro(c, 0.12), { fino: true }); }
  else if (P === 'overol') { p.rr(-82 * m.a, top + 92, 164 * m.a, 240, 16, c, { caja: [-82 * m.a, top + 92, 164 * m.a, 240] }); p.lin([[-66 * m.a, top - 6], [-62 * m.a, top + 102]], c, 24); p.lin([[66 * m.a, top - 6], [62 * m.a, top + 102]], c, 24); [-62, 62].forEach(d => p.cir(d * m.a, top + 112, 11, j.color_accesorio, sin)); p.rr(-40, top + 132, 80, 56, 10, claro(c, 0.14), { fino: true }); }
  if (!robot && j.ropa.detalle) detalle(p, j, top, w);
  x.restore();
  // cuello
  if (!robot && ['playera', 'vestido', 'sudadera', 'overol'].includes(P)) { const cc = P === 'overol' ? c2 : c; p.fig(q => { q.ellipse(0, top + 4, 50, 22, 0, 0, Math.PI); q.closePath(); }, j.tipo === 'animal' ? j.piel : oscuro(j.piel, 0.08), { sin: true, liso: true }); p.lin(q => q.ellipse(0, top + 4, 52, 24, 0, 0.1, Math.PI - 0.1), oscuro(cc, 0.22), 9); }
  if (P === 'camisa' && !robot) for (const s of [-1, 1]) p.pol([[s * 6, top + 30], [s * 62, top + 22], [s * 52, top - 20], [s * 20, top - 10]], claro(c, 0.25), { fino: true, liso: true });
}
// Sol de rayos finos, de -1 a 1: lo usan la playera en 2D y la de los muñecos 3D.
export const SOL = Array.from({ length: 36 }, (_, i) => { const a = i * Math.PI / 18 - Math.PI / 2, r = i % 2 ? 0.56 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; });
function detalle(p, j, top, w) {
  const d = j.ropa.detalle, c = j.ropa.color2, o = { sin: true, liso: true, lleno: true, acento: true }, y = top + 138;
  if (d === 'franja') p.rr(-w - 10, y - 26, w * 2 + 20, 46, 0, c, o);
  else if (d === 'corazon') p.fig(q => { q.moveTo(0, y + 34); q.bezierCurveTo(-62, y - 8, -34, y - 52, 0, y - 22); q.bezierCurveTo(34, y - 52, 62, y - 8, 0, y + 34); }, c, o);
  else if (d === 'estrella') p.pol(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 18 : 42; return [Math.cos(a) * r, y + Math.sin(a) * r]; }), c, o);
  else if (d === 'rayo') p.pol([[10, y - 48], [-32, y + 8], [-4, y + 8], [-12, y + 46], [32, y - 12], [4, y - 12]], c, o);
  else if (d === 'sol') p.pol(SOL.map(([a, b]) => [a * 54, y + b * 42]), c, o);
  else if (d === 'inicial') p.txt((j.nombre || 'A')[0].toUpperCase(), 0, y, 92, c, { peso: 900 });
}

// ---------- cabeza ----------
function cara(p, j, m, ps, { cx = 0, cy, rx, ry, alto = 1 }) {
  const mx = (ps.mira || 0) * rx * 0.16, ey = cy + ry * 0.12, ex = rx * 0.40, T = p.tinta && !(p.fondo) ? p.tinta : '#1d1820', linea = p.fondo ? p.claro : T, sin = { sin: true, liso: true, lleno: true };
  const my = ps.ojos === 'abajo' ? 8 : ps.ojos === 'arriba' ? -10 : 0, obscuro = j.oscuroCara;
  if (!p.fondo) for (const s of [-1, 1]) p.eli(cx + s * rx * 0.60 + mx, cy + ry * 0.42, rx * 0.15, ry * 0.085, p.sinRubor ? tinte(j.piel, '#e05a5a', 0.3) : 'rgba(235,84,84,0.30)', sin);
  if (j.pecas) for (const s of [-1, 1]) [[0, 0], [16, 10], [-14, 12]].forEach(([a, b]) => p.cir(cx + s * rx * 0.52 + a + mx, cy + ry * 0.36 + b, 4.5, oscuro(j.piel, 0.35), sin));
  for (const s of [-1, 1]) {
    const X = cx + s * ex + mx, o = ps.ojos, r = rx / 178;
    if (o === 'cerrados') p.lin(q => q.ellipse(X, ey - 2, 20 * r, 8 * r, 0, 0.1, Math.PI - 0.1), linea, 9 * r);
    else if (o === 'felices') p.lin(q => q.ellipse(X, ey + 8 * r, 22 * r, 22 * r, 0, Math.PI * 1.08, Math.PI * 1.92), linea, 11 * r);
    else if (j.ojos === 'grandes') {
      p.eli(X, ey, 30 * r, (o === 'medios' ? 20 : 36) * r, '#ffffff', { fino: true, liso: true, lleno: false }); p.eli(X + mx * 0.5, ey + 4 + my, 17 * r, 21 * r, j.color_ojos, sin); p.eli(X + mx * 0.5, ey + 5 + my, 9 * r, 12 * r, '#100c12', sin); p.cir(X + mx * 0.5 - 6 * r, ey - 5 + my, 5.5 * r, '#fff', sin);
      if (j.pestanas) p.lin([[X + s * 22 * r, ey - 30 * r], [X + s * 40 * r, ey - 42 * r]], linea, 7 * r);
    } else if (j.ojos === 'rasgo') { p.eli(X, ey + my, 24 * r, 13 * r, linea, sin); if (!p.fondo) p.cir(X - 6 * r, ey - 4 + my, 4.5 * r, '#fff', sin); }
    else { p.eli(X, ey + my, 15 * r, (o === 'medios' ? 13 : 25) * r, linea, sin); if (!p.fondo) p.cir(X - 5 * r, ey - 10 * r + my, 5.5 * r, '#fff', sin); if (j.pestanas) p.lin([[X + s * 10 * r, ey - 20 * r], [X + s * 28 * r, ey - 34 * r]], linea, 7 * r); }
    if (o === 'medios' && !p.fondo) p.lin([[X - 24 * r, ey - 14 * r], [X + 24 * r, ey - 14 * r]], linea, 9 * r);
    // cejas
    const C = ps.cejas, by = ey - 60 * r - (C === 'arriba' ? 16 : 0) - (C === 'duda' && s > 0 ? 20 : 0), [d1, d2] = C === 'tristes' ? [14, -12] : C === 'duda' ? (s > 0 ? [4, -4] : [-3, 6]) : [6, 0];   // afuera, adentro
    p.lin([[X + s * 27 * r, by + d1], [X - s * 25 * r, by + d2]], p.fondo ? linea : j.tipo === 'persona' ? oscuro(j.pelo, 0.25) : linea, 13 * r);
  }
  if (j.tipo === 'persona') p.lin(q => { q.moveTo(cx + mx * 1.3 - 4, ey + 34); q.quadraticCurveTo(cx + mx * 1.3 + 16, ey + 46, cx + mx * 1.3 - 4, ey + 50); }, p.fondo ? linea : oscuro(j.piel, 0.34), 8);
  boca(p, j, ps.boca, cx + mx, cy + ry * (j.tipo === 'animal' ? 0.60 : 0.56), rx / 178, linea);
}
function boca(p, j, tipo, x, y, r, linea) {
  const dentro = '#6b1d24', sin = { sin: true, liso: true, lleno: true };
  const hueco = (a, b, w, h) => { const f = p.fig(q => { q.moveTo(x - w, y + a); q.quadraticCurveTo(x, y + b, x + w, y + a); q.bezierCurveTo(x + w * 0.9, y + h, x - w * 0.9, y + h, x - w, y + a); q.closePath(); }, p.fondo || dentro, { fino: true, liso: true }); if (p.fondo) return; const k = p.x; k.save(); k.clip(f); p.eli(x, y + h * 0.86, w * 0.62, h * 0.34, '#e8696b', sin); p.x.fillStyle = '#fff'; k.fillRect(x - w * 0.72, y - 6, w * 1.44, h * 0.2 + 6); k.restore(); };
  if (tipo === 'risa') hueco(-8, -2, 48 * r, 58 * r);
  else if (tipo === 'abierta') hueco(-2, -4, 34 * r, 44 * r);
  else if (tipo === 'media') hueco(0, -2, 28 * r, 24 * r);
  else if (tipo === 'o') p.eli(x, y + 10 * r, 15 * r, 19 * r, p.fondo || dentro, { fino: true, liso: true });
  else if (tipo === 'triste') p.lin(q => { q.moveTo(x - 28 * r, y + 18 * r); q.quadraticCurveTo(x, y - 10 * r, x + 28 * r, y + 18 * r); }, linea, 10 * r);
  else if (tipo === 'chueca') p.lin(q => { q.moveTo(x - 26 * r, y + 10 * r); q.quadraticCurveTo(x, y - 2, x + 26 * r, y - 4 * r); }, linea, 10 * r);
  else if (tipo === 'sonrisa') p.lin(q => { q.moveTo(x - 32 * r, y - 4 * r); q.quadraticCurveTo(x, y + 28 * r, x + 32 * r, y - 4 * r); }, linea, 10 * r);
  else p.lin(q => { q.moveTo(x - 20 * r, y + 4 * r); q.quadraticCurveTo(x, y + 10 * r, x + 20 * r, y + 4 * r); }, linea, 10 * r);
}

const rizos = (p, cx, cy, rx, ry, a0, a1, n, r, c) => { const l = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; l.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } p.fig(q => l.forEach(([x, y]) => { q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); }), c, { caja: [cx - rx - r, cy - ry - r, (rx + r) * 2, (ry + r) * 2], redondo: true }); return l; };

function peloAtras(p, j, m) {
  const { rx, ry, cy } = m, c = oscuro(j.pelo, 0.14), k = j.peinado, vuela = Math.sin(p.t * 1.7) * 6;
  if (k === 'largo') p.fig(q => { q.moveTo(-rx - 10, cy - 10); q.bezierCurveTo(-rx - 46, cy + ry, -rx - 20 + vuela, cy + ry * 1.7, -rx + 34 + vuela, cy + ry * 1.82); q.lineTo(rx - 34 + vuela, cy + ry * 1.82); q.bezierCurveTo(rx + 20 + vuela, cy + ry * 1.7, rx + 46, cy + ry, rx + 10, cy - 10); q.closePath(); }, c, { caja: [-rx - 40, cy, rx * 2 + 80, ry * 1.8] });
  if (k === 'ondulado') { rizos(p, 0, cy + ry * 0.55, rx + 8, ry * 1.0, -0.35, Math.PI + 0.35, 9, 58, c); }
  if (k === 'bob') p.rr(-rx - 22, cy - ry * 0.5, rx * 2 + 44, ry * 1.5, 70, c, {});
  if (k === 'afro') p.eli(0, cy - ry * 0.32, rx * 1.46, ry * 1.34, j.pelo);
  if (k === 'chongo') p.cir(0, cy - ry - 38, 62, j.pelo);
  if (k === 'coleta') p.fig(q => { q.moveTo(rx * 0.5, cy - ry * 0.7); q.bezierCurveTo(rx * 1.7 + vuela, cy - ry * 0.8, rx * 1.6 + vuela * 2, cy + ry * 0.6, rx * 1.25 + vuela * 2, cy + ry); q.bezierCurveTo(rx * 1.2, cy + ry * 0.3, rx * 1.1, cy, rx * 0.6, cy - ry * 0.2); q.closePath(); }, j.pelo, { caja: [rx * 0.5, cy - ry, rx, ry * 2] });
  if (k === 'trenzas') for (const s of [-1, 1]) [0, 1, 2, 3].forEach(i => p.eli(s * (rx + 6 + i * 4) + vuela * i * 0.4, cy + ry * 0.45 + i * 54, 32 - i * 3, 36, j.pelo));
}
function peloFrente(p, j, m) {
  const { rx, ry, cy } = m, c = j.pelo, k = j.peinado, caja = [-rx - 14, cy - ry - 40, rx * 2 + 28, ry * 1.2];
  const gorro = (f, o = {}) => p.fig(f, c, { caja, ...o });
  if (k === 'calvo') return;
  if (k === 'rapado') return gorro(q => { q.ellipse(0, cy, rx + 4, ry + 5, 0, Math.PI * 1.04, Math.PI * 1.96); q.bezierCurveTo(rx * 0.8, cy - ry * 0.62, -rx * 0.8, cy - ry * 0.62, -rx - 2, cy - ry * 0.12); q.closePath(); });
  if (k === 'afro') return gorro(q => { q.moveTo(-rx - 6, cy - 6); q.bezierCurveTo(-rx - 10, cy - ry * 1.5, rx + 10, cy - ry * 1.5, rx + 6, cy - 6); q.bezierCurveTo(rx * 0.8, cy - ry * 0.62, -rx * 0.8, cy - ry * 0.62, -rx - 6, cy - 6); q.closePath(); }, { sin: !p.fondo, liso: true });
  if (k === 'rizado') { rizos(p, 0, cy - ry * 0.10, rx * 0.92, ry * 0.94, Math.PI * 1.0, TAU, 8, 50, c); p.fig(q => q.ellipse(0, cy - ry * 0.56, rx * 0.82, ry * 0.40, 0, 0, TAU), c, { sin: true, liso: !p.raya, caja: [-rx, cy - ry, rx * 2, ry] }); if (!p.fondo) for (let i = 0; i < 6; i++) p.lin(q => q.arc(-rx * 0.7 + i * rx * 0.28, cy - ry * (0.74 + 0.1 * Math.sin(i * 2)), 20, 0.3, 3.6), claro(c, 0.2), 7); return; }
  if (k === 'puntas') return gorro(q => { q.moveTo(-rx - 8, cy + 8); const n = 7; for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI, a2 = Math.PI + ((i + 0.5) / n) * Math.PI; q.lineTo(Math.cos(a) * (rx + 4), cy + Math.sin(a) * (ry + 2)); if (i < n) q.lineTo(Math.cos(a2) * (rx + 46) + 12, cy + Math.sin(a2) * (ry + 52)); } q.lineTo(rx + 8, cy + 8); q.lineTo(rx * 0.72, cy - ry * 0.36); q.lineTo(rx * 0.42, cy - ry * 0.16); q.lineTo(rx * 0.16, cy - ry * 0.44); q.lineTo(-rx * 0.16, cy - ry * 0.18); q.lineTo(-rx * 0.46, cy - ry * 0.44); q.lineTo(-rx * 0.74, cy - ry * 0.2); q.closePath(); });
  if (k === 'cortina') {   // partido en medio: volumen arriba, dos mechones que se abren hacia los lados y puntas a la altura de la oreja
    const lado = (q, s) => { q.bezierCurveTo(s * rx * 0.52, cy - ry * 1.52, s * rx * 1.22, cy - ry * 1.34, s * rx * 1.15, cy - ry * 0.44); q.bezierCurveTo(s * rx * 1.12, cy - ry * 0.18, s * rx * 1.15, cy - ry * 0.02, s * rx * 1.25, cy + ry * 0.07);
      q.bezierCurveTo(s * rx * 1.04, cy + ry * 0.09, s * rx * 0.92, cy - ry * 0.02, s * rx * 0.88, cy - ry * 0.24); q.bezierCurveTo(s * rx * 0.80, cy - ry * 0.56, s * rx * 0.40, cy - ry * 0.64, s * rx * 0.07, cy - ry * 0.88); q.lineTo(0, cy - ry * 0.82); };
    gorro(q => { q.moveTo(0, cy - ry * 1.14); lado(q, 1); q.lineTo(0, cy - ry * 1.14); lado(q, -1); q.closePath(); }, { caja: [-rx * 1.25, cy - ry * 1.45, rx * 2.5, ry * 1.55] });
    if (!p.fondo) { p.lin([[0, cy - ry * 1.12], [0, cy - ry * 0.86]], oscuro(c, 0.4), 7); for (const s of [-1, 1]) { p.lin(q => { q.moveTo(s * rx * 0.16, cy - ry * 1.04); q.bezierCurveTo(s * rx * 0.66, cy - ry * 1.08, s * rx * 1.0, cy - ry * 0.78, s * rx * 1.02, cy - ry * 0.26); }, claro(c, 0.22), 9); p.lin(q => { q.moveTo(s * rx * 0.30, cy - ry * 0.86); q.quadraticCurveTo(s * rx * 0.78, cy - ry * 0.78, s * rx * 0.96, cy - ry * 0.40); }, oscuro(c, 0.35), 6); } }
    return;
  }
  const casco = (frente, extra = 30) => gorro(q => { q.moveTo(-rx - 8, cy + 14); q.bezierCurveTo(-rx - 26, cy - ry * 1.46 - extra, rx + 26, cy - ry * 1.46 - extra, rx + 8, cy + 14); frente(q); q.closePath(); });
  if (k === 'lado') casco(q => { q.quadraticCurveTo(rx * 0.86, cy - ry * 0.34, rx * 0.46, cy - ry * 0.50); q.quadraticCurveTo(-rx * 0.2, cy - ry * 0.30, -rx * 0.74, cy - ry * 0.06); q.quadraticCurveTo(-rx * 0.94, cy - ry * 0.1, -rx - 8, cy + 14); }, 40);
  else if (k === 'copete') { casco(q => { q.quadraticCurveTo(rx * 0.9, cy - ry * 0.4, rx * 0.6, cy - ry * 0.56); q.quadraticCurveTo(0, cy - ry * 0.70, -rx * 0.6, cy - ry * 0.56); q.quadraticCurveTo(-rx * 0.9, cy - ry * 0.4, -rx - 8, cy + 14); }, 24); p.fig(q => { q.moveTo(-rx * 0.66, cy - ry * 0.62); q.bezierCurveTo(-rx * 0.8, cy - ry * 1.42, rx * 0.5, cy - ry * 1.56, rx * 0.8, cy - ry * 1.02); q.bezierCurveTo(rx * 0.62, cy - ry * 0.6, 0, cy - ry * 0.56, -rx * 0.66, cy - ry * 0.62); }, c, { caja: [-rx * 0.7, cy - ry * 1.5, rx * 1.5, ry] }); if (!p.fondo) p.lin(q => { q.moveTo(-rx * 0.36, cy - ry * 0.80); q.quadraticCurveTo(0, cy - ry * 1.18, rx * 0.5, cy - ry * 1.06); }, claro(c, 0.2), 9); }
  else if (['largo', 'ondulado', 'bob', 'trenzas'].includes(k)) { casco(q => { q.bezierCurveTo(rx * 0.98, cy - ry * 0.30, rx * 0.5, cy - ry * 0.56, rx * 0.06, cy - ry * 0.80); q.bezierCurveTo(-rx * 0.4, cy - ry * 0.56, -rx * 0.98, cy - ry * 0.30, -rx - 8, cy + 14); }, 34); if (!p.fondo) p.lin([[rx * 0.06, cy - ry * 1.1], [rx * 0.06, cy - ry * 0.82]], oscuro(c, 0.4), 7); }
  else if (['chongo', 'coleta'].includes(k)) casco(q => { q.bezierCurveTo(rx * 0.94, cy - ry * 0.40, rx * 0.5, cy - ry * 0.66, 0, cy - ry * 0.64); q.bezierCurveTo(-rx * 0.5, cy - ry * 0.66, -rx * 0.94, cy - ry * 0.40, -rx - 8, cy + 14); }, 26);
  else casco(q => { q.lineTo(rx * 0.84, cy - ry * 0.30); q.lineTo(rx * 0.5, cy - ry * 0.44); q.lineTo(rx * 0.14, cy - ry * 0.34); q.lineTo(-rx * 0.2, cy - ry * 0.46); q.lineTo(-rx * 0.56, cy - ry * 0.32); q.lineTo(-rx * 0.84, cy - ry * 0.34); }, 32);
  if (!p.fondo && k !== 'copete') p.lin(q => q.ellipse(-rx * 0.1, cy - ry * 0.34, rx * 0.78, ry * 0.72, 0, Math.PI * 1.22, Math.PI * 1.5), claro(c, 0.22), 10);
}
function barba(p, j, m) {
  const { rx, ry, cy } = m, c = j.pelo;
  if (j.barba === 'completa') p.fig(q => { q.moveTo(-rx - 1, cy + ry * 0.12); q.bezierCurveTo(-rx, cy + ry * 1.24, rx, cy + ry * 1.24, rx + 1, cy + ry * 0.12); q.bezierCurveTo(rx * 0.8, cy + ry * 0.46, rx * 0.5, cy + ry * 0.34, 0, cy + ry * 0.36); q.bezierCurveTo(-rx * 0.5, cy + ry * 0.34, -rx * 0.8, cy + ry * 0.46, -rx - 1, cy + ry * 0.12); }, c, { caja: [-rx, cy, rx * 2, ry * 1.2] });
  if (j.barba === 'candado') p.fig(q => { q.ellipse(0, cy + ry * 0.66, rx * 0.36, ry * 0.30, 0, 0, TAU); }, c, { sin: true, liso: true });
  if (j.barba === 'bigote' || j.barba === 'candado') p.fig(q => { q.moveTo(0, cy + ry * 0.38); q.bezierCurveTo(rx * 0.2, cy + ry * 0.28, rx * 0.42, cy + ry * 0.4, rx * 0.5, cy + ry * 0.54); q.bezierCurveTo(rx * 0.3, cy + ry * 0.54, rx * 0.1, cy + ry * 0.56, 0, cy + ry * 0.46); q.bezierCurveTo(-rx * 0.1, cy + ry * 0.56, -rx * 0.3, cy + ry * 0.54, -rx * 0.5, cy + ry * 0.54); q.bezierCurveTo(-rx * 0.42, cy + ry * 0.4, -rx * 0.2, cy + ry * 0.28, 0, cy + ry * 0.38); }, c, { fino: true, liso: true });
}
function encimaCabeza(p, j, m, ps) {
  const { rx, ry, cy } = m, c = j.color_accesorio, mx = (ps.mira || 0) * rx * 0.16, ey = cy + ry * 0.12;
  if (j.lentes) { const col = p.fondo ? p.claro : '#22202a', sol = j.lentes === 'sol'; for (const s of [-1, 1]) { const X = s * rx * 0.40 + mx; const f = q => j.lentes === 'redondos' ? q.arc(X, ey, 46, 0, TAU) : q.roundRect(X - 48, ey - 36, 96, 74, 18); if (sol) p.fig(f, '#1b1a22', { fino: true, liso: true, lleno: !p.fondo }); else { if (!p.fondo && !p.sinVidrio) p.fig(f, 'rgba(255,255,255,0.22)', { sin: true, liso: true, lleno: true, fondo: 'rgba(255,255,255,0)' }); p.lin(f, col, 10); } } p.lin([[mx - rx * 0.40 + 46, ey], [mx + rx * 0.40 - 46, ey]], col, 10); }
  const a = j.accesorio;
  if (a === 'gorra') { p.fig(q => { q.moveTo(-rx - 10, cy - ry * 0.30); q.bezierCurveTo(-rx - 4, cy - ry * 1.5, rx + 4, cy - ry * 1.5, rx + 10, cy - ry * 0.30); q.quadraticCurveTo(0, cy - ry * 0.56, -rx - 10, cy - ry * 0.30); }, c, { caja: [-rx, cy - ry * 1.3, rx * 2, ry], acento: true }); p.fig(q => { q.moveTo(-rx * 0.9, cy - ry * 0.38); q.quadraticCurveTo(0, cy - ry * 0.66, rx * 0.9, cy - ry * 0.38); q.quadraticCurveTo(rx * 0.8, cy - ry * 0.12, 0, cy - ry * 0.2); q.quadraticCurveTo(-rx * 0.8, cy - ry * 0.12, -rx * 0.9, cy - ry * 0.38); }, oscuro(c, 0.18), { caja: [-rx, cy - ry * 0.6, rx * 2, ry * 0.5], acento: true }); p.cir(0, cy - ry * 1.16, 12, oscuro(c, 0.2), { fino: true }); }
  if (a === 'gorro') { p.fig(q => { q.moveTo(-rx - 8, cy - ry * 0.34); q.bezierCurveTo(-rx - 4, cy - ry * 1.62, rx + 4, cy - ry * 1.62, rx + 8, cy - ry * 0.34); q.closePath(); }, c, { caja: [-rx, cy - ry * 1.4, rx * 2, ry], acento: true }); p.rr(-rx - 16, cy - ry * 0.56, rx * 2 + 32, 66, 30, claro(c, 0.14), { acento: true }); p.cir(0, cy - ry * 1.36, 40, claro(c, 0.5), {}); }
  if (a === 'sombrero') { p.fig(q => { q.moveTo(-rx * 0.72, cy - ry * 0.5); q.bezierCurveTo(-rx * 0.66, cy - ry * 1.52, rx * 0.66, cy - ry * 1.52, rx * 0.72, cy - ry * 0.5); q.closePath(); }, c, { caja: [-rx * 0.7, cy - ry * 1.4, rx * 1.4, ry], acento: true }); p.eli(0, cy - ry * 0.54, rx * 1.42, 36, c, { acento: true }); p.lin([[-rx * 0.70, cy - ry * 0.72], [rx * 0.70, cy - ry * 0.72]], oscuro(c, 0.45), 18); }
  if (a === 'audifonos') { p.lin(q => q.ellipse(0, cy - 8, rx + 22, ry + 24, 0, Math.PI * 1.04, Math.PI * 1.96), c, 26, { acento: true }); for (const s of [-1, 1]) p.rr(s * (rx + 16) - 32, cy - 40, 64, 112, 30, c, { acento: true }); }
  if (a === 'moño') { const y = cy - ry * 0.98, X = rx * 0.34; for (const s of [-1, 1]) p.fig(q => { q.moveTo(X, y); q.bezierCurveTo(X + s * 40, y - 62, X + s * 96, y - 50, X + s * 90, y); q.bezierCurveTo(X + s * 96, y + 46, X + s * 40, y + 56, X, y); }, c, { caja: [X + (s < 0 ? -96 : 0), y - 60, 96, 116], acento: true }); p.cir(X, y, 22, oscuro(c, 0.15), { acento: true }); }
  if (a === 'diadema') p.lin(q => q.ellipse(0, cy, rx + 8, ry + 10, 0, Math.PI * 1.1, Math.PI * 1.9), c, 28, { acento: true });
}

function cabezaAnimal(p, j, m, ps) {
  const { rx, ry, cy } = m, c = j.piel, c2 = j.pelo, e = j.especie, dentro = tinte(c, '#f2a0a0', 0.5), mv = Math.sin(p.t * 3.1) * 4;
  const oreja = (s, pts, d) => { p.pol(pts.map(([a, b]) => [s * a, cy + b + (s > 0 ? mv : -mv) * 0.5]), c, {}); p.pol(d.map(([a, b]) => [s * a, cy + b + (s > 0 ? mv : -mv) * 0.5]), dentro, { sin: true, liso: true }); };
  for (const s of [-1, 1]) {
    if (e === 'gato' || e === 'zorro') oreja(s, [[rx * 0.94, -ry * 0.3], [rx * 0.96, -ry * (e === 'zorro' ? 1.62 : 1.44)], [rx * 0.22, -ry * 0.86]], [[rx * 0.78, -ry * 0.62], [rx * 0.84, -ry * 1.22], [rx * 0.42, -ry * 0.88]]);
    if (e === 'oso') { p.cir(s * rx * 0.74, cy - ry * 0.78, 58, c); p.cir(s * rx * 0.74, cy - ry * 0.78, 30, dentro, { sin: true }); }
    if (e === 'conejo') { p.eli(s * rx * 0.42 + mv * s, cy - ry * 1.52, 48, 140, c, { g: s * 0.12 }); p.eli(s * rx * 0.42 + mv * s, cy - ry * 1.48, 24, 100, dentro, { sin: true, g: s * 0.12 }); }
    if (e === 'ajolote') [-0.5, 0, 0.5].forEach((a, i) => { const L = 108, x1 = s * rx * 0.94, y1 = cy - 6 + a * 80, x2 = x1 + s * Math.cos(a) * L, y2 = y1 + Math.sin(a) * L - 24 + mv * (i - 1); p.miembro([[x1, y1], [x2, y2]], c2, 34); });
    if (e === 'buho') p.pol([[s * rx * 0.3, cy - ry * 0.8], [s * rx * 0.86, cy - ry * 1.36], [s * rx * 0.9, cy - ry * 0.4]], c2);
  }
  p.eli(0, cy, rx * 1.02, ry, c);
  if (e === 'perro') for (const s of [-1, 1]) p.fig(q => { q.moveTo(s * rx * 0.60, cy - ry * 0.86); q.bezierCurveTo(s * rx * 1.5, cy - ry * 0.9, s * rx * 1.44 + mv * s, cy + ry * 0.5, s * rx * 1.06, cy + ry * 0.48); q.bezierCurveTo(s * rx * 0.84, cy + ry * 0.2, s * rx * 0.9, cy - ry * 0.4, s * rx * 0.60, cy - ry * 0.86); }, c2, { caja: [s > 0 ? rx * 0.6 : -rx * 1.4, cy - ry * 0.9, rx * 0.8, ry * 1.4] });
  const mx = (ps.mira || 0) * rx * 0.16, sin = { sin: true, liso: true };
  if (e === 'buho') { for (const s of [-1, 1]) p.cir(s * rx * 0.40 + mx, cy + ry * 0.12, 70, claro(c, 0.55), { fino: true }); }
  else if (e === 'zorro') p.fig(q => { q.moveTo(-rx * 0.98, cy + ry * 0.12); q.quadraticCurveTo(-rx * 0.4, cy + ry * 0.2, mx, cy + ry * 0.34); q.quadraticCurveTo(rx * 0.4, cy + ry * 0.2, rx * 0.98, cy + ry * 0.12); q.bezierCurveTo(rx * 0.9, cy + ry * 0.9, rx * 0.4, cy + ry * 0.99, 0, cy + ry * 0.99); q.bezierCurveTo(-rx * 0.4, cy + ry * 0.99, -rx * 0.9, cy + ry * 0.9, -rx * 0.98, cy + ry * 0.12); }, '#fbf4ea', sin);
  else if (e !== 'ajolote') p.eli(mx, cy + ry * 0.56, rx * 0.44, ry * 0.34, claro(c, 0.55), sin);
  if (e === 'buho') p.pol([[mx - 20, cy + ry * 0.28], [mx + 20, cy + ry * 0.28], [mx, cy + ry * 0.56]], '#eda53c', { fino: true, liso: true });
  else if (e !== 'ajolote') p.fig(q => { q.ellipse(mx, cy + ry * 0.36, 24, 17, 0, 0, TAU); }, e === 'conejo' || e === 'gato' ? '#e0798a' : '#26202a', { ...sin, lleno: true });
  if (e === 'gato') for (const s of [-1, 1]) [0, 1].forEach(i => p.lin([[s * rx * 0.62 + mx, cy + ry * (0.46 + i * 0.12)], [s * rx * 1.16, cy + ry * (0.40 + i * 0.2)]], p.fondo ? p.claro : oscuro(c, 0.4), 6));
}
function robot(p, j, m) {
  const { rx, ry, cy } = m, c = j.piel;
  p.lin([[0, cy - ry], [0, cy - ry - 62]], oscuro(c, 0.3), 14); p.cir(0, cy - ry - 74, 24, j.ropa.color, { acento: true });
  for (const s of [-1, 1]) p.rr(s * (rx + 8) - 20, cy - 34, 40, 84, 14, j.pelo);
  p.rr(-rx, cy - ry, rx * 2, ry * 1.94, 70, c); p.rr(-rx * 0.80, cy - ry * 0.56, rx * 1.6, ry * 1.32, 48, claro(c, 0.45), { fino: true });
}
function objeto(p, j, m) {
  const c = j.piel, c2 = j.pelo, w = m.objAncho, h = m.objAlto, b = -m.L + 8, o = j.objeto, sin = { sin: true, liso: true };
  let cy = b - h * 0.5, rx = 150, ry = 150;
  if (o === 'taza') { p.lin(q => q.ellipse(w * 0.5, b - h * 0.46, 74, 92, 0, -1.5, 1.5), c, 46); p.fig(q => { q.moveTo(-w / 2, b - h * 0.86); q.lineTo(w / 2, b - h * 0.86); q.bezierCurveTo(w * 0.5, b - 30, w * 0.36, b, w * 0.26, b); q.lineTo(-w * 0.26, b); q.bezierCurveTo(-w * 0.36, b, -w * 0.5, b - 30, -w / 2, b - h * 0.86); }, c, { caja: [-w / 2, b - h * 0.86, w, h * 0.86] }); p.eli(0, b - h * 0.86, w / 2, 48, claro(c, 0.3)); p.eli(0, b - h * 0.85, w * 0.42, 34, c2, sin); for (const d of [-60, 0, 60]) p.lin(q => { for (let i = 0; i <= 10; i++) { const yy = b - h * 0.92 - i * 15, xx = d + Math.sin(i * 0.7 + p.t * 4 + d) * 14; i ? q.lineTo(xx, yy) : q.moveTo(xx, yy); } }, p.fondo ? p.claro : 'rgba(255,255,255,0.75)', 13); cy = b - h * 0.44; }
  else if (o === 'foco') { p.rr(-74, b - 96, 148, 96, 20, '#9aa3ad'); [-64, -34].forEach(d => p.lin([[-74, b + d], [74, b + d]], '#6c757f', 9)); p.fig(q => { q.moveTo(-84, b - 92); q.bezierCurveTo(-100, b - 190, -w * 0.56, b - h * 0.48, -w * 0.5, b - h * 0.7); q.bezierCurveTo(-w * 0.46, b - h * 1.14, w * 0.46, b - h * 1.14, w * 0.5, b - h * 0.7); q.bezierCurveTo(w * 0.56, b - h * 0.48, 100, b - 190, 84, b - 92); q.closePath(); }, c, { caja: [-w / 2, b - h, w, h], redondo: true, acento: true }); for (let i = 0; i < 7; i++) { const a = Math.PI * (1.1 + i * 0.133), k = 1 + 0.06 * Math.sin(p.t * 6 + i); p.lin([[Math.cos(a) * w * 0.62 * k, b - h * 0.64 + Math.sin(a) * w * 0.62 * k], [Math.cos(a) * w * 0.74 * k, b - h * 0.64 + Math.sin(a) * w * 0.74 * k]], j.color_accesorio, 14, { acento: true }); } cy = b - h * 0.66; }
  else if (o === 'libro') { p.rr(-w / 2 + 16, b - h * 0.94, w, h * 0.94, 16, '#fbf6ea'); p.rr(-w / 2 - 14, b - h * 0.96, w, h * 0.96, 22, c); p.rr(-w / 2 - 14, b - h * 0.96, 54, h * 0.96, 16, oscuro(c, 0.2), { liso: true }); p.rr(-w * 0.26, b - h * 0.88, w * 0.6, 40, 12, j.color_accesorio, { fino: true, liso: true, acento: true }); cy = b - h * 0.46; }
  else if (o === 'maceta') { const mv = Math.sin(p.t * 2) * 8; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.42, L = 250 - Math.abs(i - 2) * 26; p.fig(q => { q.moveTo(0, b - h * 0.62); q.quadraticCurveTo(Math.cos(a - 0.25) * L * 0.6, b - h * 0.62 + Math.sin(a - 0.25) * L * 0.6, Math.cos(a) * L + mv, b - h * 0.62 + Math.sin(a) * L); q.quadraticCurveTo(Math.cos(a + 0.25) * L * 0.6, b - h * 0.62 + Math.sin(a + 0.25) * L * 0.6, 0, b - h * 0.62); }, i % 2 ? c2 : claro(c2, 0.16), { caja: [-L, b - h * 0.62 - L, L * 2, L] }); } p.fig(q => { q.moveTo(-w * 0.44, b - h * 0.6); q.lineTo(w * 0.44, b - h * 0.6); q.lineTo(w * 0.32, b); q.lineTo(-w * 0.32, b); q.closePath(); }, c, { caja: [-w * 0.44, b - h * 0.6, w * 0.88, h * 0.6] }); p.rr(-w * 0.5, b - h * 0.72, w, h * 0.15, 18, claro(c, 0.1)); cy = b - h * 0.32; rx = 132; ry = 124; }
  else if (o === 'moneda') { p.cir(16, b - h * 0.5, h * 0.48, oscuro(c, 0.3)); p.cir(-6, b - h * 0.5, h * 0.48, c); p.lin(q => q.arc(-6, b - h * 0.5, h * 0.39, 0, TAU), oscuro(c, 0.22), 13); }
  else if (o === 'nube') { p.fig(q => { for (const [a, d, r] of [[-130, 130, 104], [130, 130, 104], [-70, 260, 130], [84, 250, 122], [0, 130, 130]]) { q.moveTo(a + r, b - d); q.arc(a, b - d, r, 0, TAU); } }, c, { caja: [-230, b - 390, 460, 390], redondo: true }); p.fig(q => { for (const [a, d, r] of [[-130, 130, 98], [130, 130, 98], [-70, 260, 124], [84, 250, 116], [0, 130, 124]]) { q.moveTo(a + r, b - d); q.arc(a, b - d, r, 0, TAU); } }, c, { sin: true, liso: true }); cy = b - 190; }
  else { p.rr(-w / 2, b - h * 0.8, w, h * 0.8, 14, c); p.pol([[-w / 2, b - h * 0.8], [w / 2, b - h * 0.8], [w * 0.6, b - h * 0.94], [-w * 0.6, b - h * 0.94]], claro(c, 0.2)); p.rr(-38, b - h * 0.8, 76, h * 0.2, 0, j.color_accesorio, { fino: true, liso: true, acento: true }); cy = b - h * 0.38; }
  return { cy, rx, ry };
}

export function objetoEnMano(p, tipo, der, izq, j) {
  const cx = (der[0] + izq[0]) / 2, cy = (der[1] + izq[1]) / 2;
  if (tipo === 'celular') { p.rr(cx - 44, cy - 92, 88, 150, 18, '#23222b', { caja: [cx - 44, cy - 92, 88, 150] }); p.cir(cx - 22, cy - 68, 10, '#5b6170', { sin: true }); p.cir(cx, cy - 10, 14, p.marca.acento, { sin: true, acento: true, lleno: true, liso: true }); }
  if (tipo === 'laptop') { p.rr(cx - 136, cy - 128, 272, 162, 16, '#9aa3b5', { caja: [cx - 136, cy - 128, 272, 162] }); p.cir(cx, cy - 56, 22, p.marca.acento, { sin: true, acento: true, lleno: true, liso: true }); p.rr(cx - 156, cy + 26, 312, 26, 12, '#6d7588', { fino: true }); }
  if (tipo === 'caja') { p.rr(cx - 150, cy - 130, 300, 200, 12, '#cf9c62'); p.rr(cx - 30, cy - 130, 60, 200, 0, p.marca.acento, { fino: true, liso: true, acento: true }); }
}

// Dibuja al personaje completo. ps = pose(); dir: 1 mira a la derecha, -1 a la izquierda.
export function dibujaPersonaje(p, jSinCompletar, ps, o = {}) {
  const j = jSinCompletar.ropa ? jSinCompletar : completa(jSinCompletar), m = medidas(j), x = p.x;
  x.save(); if (!o.sinSombra) p.sombra(0, 2, 170 * m.a * (1 - ps.dy / 400), 30, 0.30 * (1 - ps.dy / 220));
  x.translate(0, -ps.dy); x.rotate((ps.inclina || 0) * 0.6 + (ps.gira || 0));
  const S = s => [s * m.hombroX, m.hombroY - (ps.respira || 0) * 0.5], bd = brazo(S(1), ps.der, 1), bi = brazo(S(-1), ps.izq, -1), obj = j.tipo === 'objeto';
  const cab = () => { x.save(); x.translate(0, m.cy + m.ry); x.rotate((ps.inclina || 0) * 1.4); x.translate(0, -(m.cy + m.ry) - (ps.respira || 0) * 0.6); };
  if (j.tipo === 'persona') { cab(); peloAtras(p, j, m); x.restore(); }
  if (j.tipo === 'animal' && !['oso', 'buho', 'conejo'].includes(j.especie)) { const v = Math.sin(p.t * 4) * 26; p.miembro([[60, -m.L + 4], [190, -m.L - 20 + v * 0.3], [236 + v * 0.4, -m.L - 150 + v]], j.especie === 'ajolote' ? j.piel : j.especie === 'perro' ? j.pelo : j.piel, j.especie === 'zorro' ? 84 : 46); if (j.especie === 'zorro') p.miembro([[232 + v * 0.4, -m.L - 130 + v], [238 + v * 0.4, -m.L - 160 + v]], '#fbf4ea', 64); }
  piernas(p, j, m, ps);
  if (obj) { dibujaBrazo(p, j, bi, -1, ps); dibujaBrazo(p, j, bd, 1, ps); const f = objeto(p, j, m); cara(p, j, m, ps, f); if (j.lentes) encimaCabeza(p, { ...j, accesorio: '' }, { ...m, rx: f.rx, ry: f.ry, cy: f.cy }, ps); if (ps.sostiene) objetoEnMano(p, ps.sostiene, bd.H, bi.H, j); [[bd, 1], [bi, -1]].forEach(([b, l]) => { if (Math.abs(b.H[0]) < m.hombroX) dibujaBrazo(p, j, b, l, ps); }); }
  else {
    const arribaD = ps.der[1] < -60, arribaI = ps.izq[1] < -60;
    if (arribaD && ps.der[0] < 60) dibujaBrazo(p, j, bd, 1, ps); if (arribaI && ps.izq[0] < 60) dibujaBrazo(p, j, bi, -1, ps);
    torso(p, j, m, ps);
    if (j.accesorio === 'bufanda') { p.rr(-112, -(m.L + m.T) - 14, 224, 62, 30, j.color_accesorio, { acento: true }); p.rr(34, -(m.L + m.T) + 20, 58, 150, 16, oscuro(j.color_accesorio, 0.1), { acento: true }); }
    cab();
    if (j.tipo === 'animal') cabezaAnimal(p, j, m, ps);
    else if (j.tipo === 'robot') robot(p, j, m);
    else { for (const s of [-1, 1]) { p.eli(s * (m.rx - 2), m.cy + m.ry * 0.14, 30, 38, j.piel); if (!p.fondo) p.eli(s * (m.rx + 2), m.cy + m.ry * 0.14, 12, 18, oscuro(j.piel, 0.22), { sin: true, liso: true }); } p.eli(0, m.cy, m.rx, m.ry, j.piel); barba(p, j, m); }
    cara(p, j, m, ps, m); if (j.tipo === 'persona') peloFrente(p, j, m); encimaCabeza(p, j, m, ps);
    if (ps.sudor) { const k = (p.t * 1.1) % 1; p.fig(q => { const X = m.rx * 0.86, Y = m.cy - m.ry * 0.3 + k * 70; q.moveTo(X, Y - 34); q.quadraticCurveTo(X + 26, Y + 6, X, Y + 14); q.quadraticCurveTo(X - 26, Y + 6, X, Y - 34); }, '#8fd0ff', { fino: true, liso: true }); }
    x.restore();
    if (ps.sostiene) objetoEnMano(p, ps.sostiene, bd.H, bi.H, j);
    if (!(arribaD && ps.der[0] < 60)) dibujaBrazo(p, j, bd, 1, ps); if (!(arribaI && ps.izq[0] < 60)) dibujaBrazo(p, j, bi, -1, ps);
  }
  x.restore();
  return m;
}

// Solo la cara, centrada en (0, dy): la usan los muñecos 3D y los avatares.
export function dibujaCara(p, j, ps, dy = 0) { cara(p, j, null, ps, { cy: dy, rx: 178, ry: 160 }); }
export const centroCabeza = j => medidas(j).cy;
