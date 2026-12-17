// Convierte guion.json (y la voz, si hay) en una línea de tiempo: cuándo empieza cada escena, qué se lee y qué suena.
import { W, H, FOCAL, limita, mezcla, suave, tramo, limpia, acomoda, sale, pop, LETRAS } from './nucleo.js';

export function palabrasDeVoz(voz) {
  if (!voz) return [];
  if (Array.isArray(voz)) return voz.map(([p, ini, fin]) => ({ p: String(p).trim(), ini: +ini, fin: +fin }));
  const l = voz.palabras || (voz.segments || voz.segmentos || []).flatMap(s => s.words || s.palabras || []);
  return l.map(w => ({ p: String(w.p ?? w.word ?? w.palabra ?? '').trim(), ini: +(w.ini ?? w.start ?? w.inicio), fin: +(w.fin ?? w.end) })).filter(w => w.p && Number.isFinite(w.ini));
}
export function buscaFrase(pal, frase, desde = 0) {
  const f = String(frase).split(/\s+/).map(limpia).filter(Boolean);
  for (let i = desde; i <= pal.length - f.length; i++) if (f.every((w, k) => limpia(pal[i + k].p) === w)) return i;
  return -1;
}
const UNEN = new Set('de del la el los las un una unos unas lo al a en con por para sin sobre entre hacia hasta desde que y e o u ni pero como cuando si porque su sus mi mis tu tus se te me le'.split(' '));
export function agrupa(pal, max = 3, letras = 17) {
  const g = []; let a = [];
  const cierra = () => { if (a.length) g.push(a); a = []; };
  pal.forEach((w, i) => { const largo = a.reduce((s, q) => s + q.p.length + 1, 0) + w.p.length; if (a.length && (a.length >= max || largo > letras || w.ini - a.at(-1).fin > 0.35 || /[.!?…,;:]$/.test(a.at(-1).p))) cierra(); a.push(w); });
  cierra();
  // un renglón no termina en «de», «que», «la»…: esa palabra pasa al siguiente si se dice de corrido
  for (let i = 0; i < g.length - 1; i++) while (g[i].length > 1 && UNEN.has(limpia(g[i].at(-1).p)) && !/[.!?…,;:]$/.test(g[i].at(-1).p) && g[i + 1][0].ini - g[i].at(-1).fin <= 0.35) g[i + 1].unshift(g[i].pop());
  for (let i = 0; i < g.length - 1; i++) if (g[i].length === 1 && UNEN.has(limpia(g[i][0].p)) && g[i + 1][0].ini - g[i][0].fin <= 0.35) { g[i + 1].unshift(g[i][0]); g.splice(i--, 1); }
  // si quedó largo se parte cerca de la mitad, donde tampoco termine en conector
  for (let i = 0; i < g.length; i++) if (g[i].length > max + 1) { const m = g[i].length / 2, c = g[i].map((w, k) => k + 1).filter(k => k < g[i].length && !UNEN.has(limpia(g[i][k - 1].p))).sort((a, b) => Math.abs(a - m) - Math.abs(b - m))[0]; if (c) g.splice(i + 1, 0, g[i].splice(c)); }
  return g.map((q, i) => ({ pal: q, ini: q[0].ini, fin: Math.min(g[i + 1]?.[0].ini ?? 1e9, q.at(-1).fin + 0.45) }));
}
export function arma(guion, voz) {
  const pal = palabrasDeVoz(voz), esc = guion.escenas; if (!esc?.length) throw new Error('El guion no tiene escenas.');
  let t = 0, i0 = 0; const E = [];
  esc.forEach((e, i) => {
    if (pal.length && e.cuando) { const k = buscaFrase(pal, e.cuando, i0); if (k < 0) throw new Error(`La frase «${e.cuando}» de la escena ${i + 1} no está en la voz (o está antes que la escena anterior).`); i0 = k; t = i === 0 ? 0 : Math.max(0, pal[k].ini - 0.08); if (E.length) E.at(-1).fin = t; }
    E.push({ ...e, i, ini: t, ...(e.muestra?.tipo === 'nota' ? { muestra: { dura: e.dur ?? 3, ...e.muestra } } : {}) }); t += e.dur ?? 3; E.at(-1).fin = t;
  });
  const dur = guion.dur ?? (pal.length ? Math.max(pal.at(-1).fin + 0.7, E.at(-1).ini + 1) : t); E.at(-1).fin = dur;
  E.at(-1).ultima = true;
  E.forEach((e, i) => { if (e.fin - e.ini < 0.4) throw new Error(`La escena ${i + 1} dura menos de 0.4 s.`); });
  return { escenas: E, dur, subs: guion.subtitulos === false ? [] : agrupa(pal), conVoz: pal.length > 0 };
}
export const escenaEn = (L, t) => L.escenas.findLast(e => t >= e.ini - 1e-6) || L.escenas[0];

// ---------- encuadre común ----------
export const ACTOR_Z = -0.45;
const PLANOS = { general: [640, 1330], medio: [815, 1360], cerca: [1010, 1500] };
export function encuadre(e, t, conSubs) {
  const [s0, pies] = conSubs && e.plano === 'cerca' ? [900, 1385] : PLANOS[e.plano || (e.con ? 'general' : 'medio')], k = limita((t - e.ini) / (e.fin - e.ini)), s = s0 * mezcla(0.965, 1.035, k), lado = e.i % 2 ? 1 : -1;
  return { x: mezcla(0.05, -0.05, k) * lado, y: (pies - H / 2) / s, z: ACTOR_Z + FOCAL / s, s, pies };
}
// dónde se para cada quien. Si hay inserto, el personaje se hace a un lado.
export function lugaresActores(e) { if (e.con) return [-0.33, 0.35]; return [e.muestra ? -0.27 : 0]; }
export function actorX(e, t, x) { const d = t - e.ini; return e.accion === 'entra' ? mezcla(x - 1.15, x, suave(tramo(d, 0, 1.25))) : x; }
export function accionEn(e, t) { const d = t - e.ini; if (e.accion === 'entra') return d < 1.25 ? 'entra' : e.luego || 'habla'; if (e.luego && d > (e.cambia ?? (e.fin - e.ini) * 0.55)) return e.luego; return e.accion || 'habla'; }
export const INSERTO = { x: 792, y: 936, w: 410, h: 680 };

// ---------- cajas para la revisión automática ----------
export const CAJAS = []; export const limpiaCajas = () => { CAJAS.length = 0; }; export const anota = (tipo, x, y, w, h, id = '') => CAJAS.push({ tipo, x, y, w, h, id });

// cada cuánto cae una bola en las escenas con física: lo usan el dibujo y el sonido
export const ritmoFisica = e => e.fisica.ritmo || Math.min(0.09, ((e.fin - e.ini) * 0.62) / Math.min(e.fisica.cuantos || 40, 120));

// ---------- momentos que suenan ----------
export function momentos(L, extra = []) {
  const M = [];
  L.escenas.forEach((e, i) => {
    if (i) M.push([e.ini, 'cambio']); if (e.texto && !L.conVoz) M.push([e.ini + 0.2, 'texto']);
    const m = e.muestra, d = e.ini; if (m) { M.push([d + 0.25, 'aparece']); const lim = e.fin - 0.1; const pon = (t, k) => { if (t < lim) M.push([t, k]); };
      if (m.tipo === 'lista') m.puntos.forEach((p, k) => pon(d + 0.45 + k * (m.ritmo || 0.75), /^(no|x):/i.test(p) ? 'mal' : 'bien'));
      if (m.tipo === 'contador') pon(d + 0.4, 'cuenta'); if (m.tipo === 'barras') m.datos.forEach((_, k) => pon(d + 0.4 + k * 0.28, 'sube'));
      if (m.mensajes) m.mensajes.forEach((q, k) => pon(d + (q.en ?? 0.35 + k * 0.95), q.de === 'yo' ? 'manda' : 'recibe'));
      if (m.estado === 'publicar') { pon(d + 0.85, 'clic'); pon(d + 2.15, 'logro'); } if (m.estado === 'pago') pon(d + 0.6, 'moneda'); if (m.estado === 'grabar') pon(d + 0.5, 'clic'); if (m.tipo === 'nota') pon(d + 0.3, 'teclea'); if (m.tipo === 'tabla') m.filas.forEach((_, k) => { pon(d + 0.4 + k * 0.9, 'mal'); pon(d + 0.8 + k * 0.9, 'bien'); }); }
    if (e.fisica) { const n = Math.min(e.fisica.cuantos || 40, 120), c = ritmoFisica(e), b = e.fisica.entran ?? 3, canasta = e.fisica.forma === 'canasta'; let u = -1; for (let k = 0; k < n; k++) { const q = d + 0.15 + k * c + (canasta ? 1.15 : 0.5); if (q - u > 0.15 && q < e.fin - 0.1) { M.push([q, 'rebote']); u = q; } } if (canasta) for (let k = 0; k < b; k++) { const q = d + 0.15 + Math.floor((k + 0.7) * n / b) * c + 0.95; if (q < e.fin - 0.1) M.push([q, 'encesta']); } }
    if (e.pila) for (let k = 0; k < (e.pila.cuantos || 12); k++) { const q = d + 0.44 + k * (e.pila.ritmo || 0.13); if (q < e.fin - 0.1) M.push([q, 'apila']); }
    if (['celebra'].includes(e.accion) || e.luego === 'celebra') M.push([e.ini + (e.accion === 'celebra' ? 0.15 : (e.cambia ?? (e.fin - e.ini) * 0.55)), 'logro']);
    if (e.accion === 'idea') M.push([e.ini + 0.3, 'idea']); if (e.accion === 'preocupado') M.push([e.ini + 0.15, 'susto']); if (e.reacciones) for (let k = 0; k < 6; k++) M.push([e.ini + 0.45 + k * 0.24, 'burbuja']);
  });
  return [...M, ...extra].filter(m => m[0] < L.dur - 0.05).sort((a, b) => a[0] - b[0]).map(([t, tipo]) => ({ t: +t.toFixed(3), tipo }));
}

// ---------- letrero de la escena y subtítulos ----------
const claves = e => new Set((Array.isArray(e.clave) ? e.clave : e.clave ? [e.clave] : []).flatMap(s => String(s).split(/\s+/)).map(limpia));
export const ESTILO_TEXTO = {
  papel: { letra: LETRAS.base, peso: 900, tam: 86, caja: '#fbf8f0', color: '#1b1720', gira: -0.022, radio: 14, sombra: true, mayus: true },
  detallado: { letra: LETRAS.base, peso: 900, tam: 86, color: '#ffffff', caja: 'rgba(18,15,30,0.86)', radio: 60, pastilla: true, mayus: true },
  caricatura: { letra: LETRAS.gorda, peso: 400, tam: 112, color: '#ffffff', contorno: '#1b1720', ancho: 26, mayus: true },
  bloques: { letra: LETRAS.base, peso: 900, tam: 94, color: '#ffffff', contorno: 'rgba(20,16,34,0.92)', ancho: 18, pastilla: true, mayus: true },
  pizarron: { letra: LETRAS.mano, peso: 400, tam: 124, color: '#23252b', subraya: true },
  luz: { letra: LETRAS.base, peso: 700, tam: 72, color: '#fffdf6', brilla: true },
  objetos: { letra: LETRAS.base, peso: 700, tam: 76, color: '#f3f5fb', seleccion: true },
  interfaz: { letra: LETRAS.base, peso: 900, tam: 92, color: '#16151c', cursiva: true },
};
const oscuroAcento = a => { const n = parseInt(a.slice(1), 16), l = 0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255); return l > 150 ? '#17151c' : '#ffffff'; };
export function letrero(x, e, t, estilo, marca, { y = 436, ancho = 920 } = {}) {
  if (!e.texto) return; const o = { ...ESTILO_TEXTO[estilo] }, d = t - e.ini - 0.15, dS = e.fin - t; if (marca.letra && o.letra === LETRAS.base) o.letra = `'Marca', ${LETRAS.base}`; if (d < 0) return;
  const K = claves(e), pal = (o.mayus ? String(e.texto).toUpperCase() : String(e.texto)).split(/\s+/), a = acomoda(x, pal, o.letra, o.peso, o.tam, ancho - 80, e.texto.length > 34 ? 3 : 2, o.contorno ? 1.75 : 1.15), lh = a.s * 1.22, hT = a.lin.length * lh, wT = Math.max(...a.lin.map(l => l.w)), es = pop(d);
  const y0 = y - hT / 2; anota('texto', W / 2 - wT / 2 - (o.caja ? 40 : 0), y0 - (o.caja ? 18 : 0), wT + (o.caja ? 80 : 0), hT + (o.caja ? 36 : 0), 'letrero');
  x.save(); x.globalAlpha = e.ultima ? 1 : limita(dS / 0.12); x.textAlign = 'left'; x.textBaseline = 'middle'; x.translate(W / 2, y); if (o.gira) x.rotate(o.gira * (e.i % 2 ? -1 : 1));
  if (o.caja) { x.save(); x.globalAlpha *= limita((d - 0.04) / 0.12); x.scale(0.7 + 0.3 * es, 0.7 + 0.3 * es); x.beginPath(); x.roundRect(-wT / 2 - 40, -hT / 2 - 18, wT + 80, hT + 36, Math.min(o.radio, hT / 2 + 18)); if (o.sombra) { x.shadowColor = 'rgba(20,10,30,0.45)'; x.shadowBlur = 22; x.shadowOffsetY = 12; } x.fillStyle = o.caja; x.fill(); x.restore(); }
  let n = 0; x.font = `${o.peso} ${a.s}px ${o.letra}`;
  a.lin.forEach((l, r) => l.pal.forEach((w, i) => {
    const k = Math.min(1.07, pop(d - n++ * 0.05)); if (k <= 0) return; const cl = K.has(limpia(w.p)), X = -l.w / 2 + w.x, Y = -hT / 2 + lh * (r + 0.5) + a.s * 0.03; x.save(); x.translate(X + w.w / 2, Y); x.scale(k, k); x.translate(-w.w / 2, 0);
    if (cl && o.pastilla) { x.fillStyle = marca.acento; x.beginPath(); x.roundRect(-13, -a.s * 0.55, w.w + 26, a.s * 1.06, 18); x.fill(); x.fillStyle = oscuroAcento(marca.acento); x.fillText(w.p, 0, 0); x.restore(); return; }
    if (cl && o.seleccion && !(i && K.has(limpia(l.pal[i - 1].p)))) { let z = i; while (l.pal[z + 1] && K.has(limpia(l.pal[z + 1].p))) z++; const w0 = w; { const w = { w: l.pal[z].x + l.pal[z].w - w0.x }; x.strokeStyle = marca.acento; x.lineWidth = 4; x.fillStyle = marca.acento + '2e'; x.fillRect(-10, -a.s * 0.6, w.w + 20, a.s * 1.18); x.strokeRect(-10, -a.s * 0.6, w.w + 20, a.s * 1.18); x.fillStyle = marca.acento; for (const [p, q] of [[-10, -0.6], [w.w + 10, -0.6], [-10, 0.58], [w.w + 10, 0.58]]) x.fillRect(p - 7, q * a.s - 7, 14, 14); } }
    if (o.contorno) { x.lineJoin = 'round'; x.strokeStyle = o.contorno; x.lineWidth = o.ancho; x.strokeText(w.p, 0, 0); }
    if (o.brilla) { x.shadowColor = cl ? marca.acento : 'rgba(255,253,246,0.55)'; x.shadowBlur = cl ? 34 : 18; }
    x.fillStyle = cl ? (o.caja === '#fbf8f0' || estilo === 'interfaz' ? marca.acentoTexto : marca.acentoVivo || marca.acento) : o.color;
    if (cl && o.cursiva) { const f = `italic 400 ${a.s * 1.16}px ${LETRAS.fina}`; x.font = f; const q = x.measureText(w.p).width; x.save(); x.scale(Math.min(1, w.w / q), 1); x.fillText(w.p, 0, 0); x.restore(); x.font = `${o.peso} ${a.s}px ${o.letra}`; } else x.fillText(w.p, 0, 0);
    if (cl && o.subraya) { const u = sale(tramo(d, 0.35 + n * 0.07, 0.7 + n * 0.07)); x.strokeStyle = marca.acentoTexto; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, a.s * 0.52); x.quadraticCurveTo(w.w * 0.5 * u, a.s * 0.60, w.w * u, a.s * 0.50); x.stroke(); }
    x.restore();
  }));
  x.restore();
}
export function subtitulo(x, L, t, estilo, marca, { y = 1456 } = {}) {
  const g = L.subs.find(q => t >= q.ini - 0.03 && t < q.fin); if (!g) return; const oscuro = ['luz', 'objetos'].includes(estilo), claroFondo = ['pizarron', 'interfaz'].includes(estilo), K = new Set((L.escenas.flatMap(e => e.clave || [])).flatMap(s => String(s).split(/\s+/)).map(limpia));
  const fam = marca.letra ? `'Marca', ${LETRAS.base}` : LETRAS.base, a = acomoda(x, g.pal.map(q => q.p.replace(/[.,;:]$/, '')), fam, 900, 72, 900, 1), w = a.lin[0].w; anota('sub', W / 2 - w / 2, y - a.s * 0.6, w, a.s * 1.2, 'subtítulo');
  x.save(); x.font = `900 ${a.s}px ${fam}`; x.textBaseline = 'middle'; x.textAlign = 'left'; x.lineJoin = 'round';
  a.lin[0].pal.forEach((q, i) => { const ya = t >= g.pal[i].ini - 0.04, cl = K.has(limpia(q.p)), X = W / 2 - w / 2 + q.x; x.globalAlpha = ya ? 1 : claroFondo || oscuro ? 0.32 : 0.0; if (!claroFondo) { x.strokeStyle = 'rgba(14,11,22,0.94)'; x.lineWidth = 15; x.strokeText(q.p, X, y); } x.fillStyle = cl ? (claroFondo ? marca.acentoTexto : marca.acentoVivo || marca.acento) : claroFondo ? '#16151c' : '#ffffff'; x.fillText(q.p, X, y); });
  x.restore();
}
