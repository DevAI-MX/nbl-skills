// Lee la carpeta de un video (guion.json y lo que la acompañe), revisa que todo tenga sentido y lo deja listo para el motor.
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { ACCIONES } from '../motor/poses.js';
import { OPCIONES } from '../motor/personaje.js';
import { arma } from '../motor/guion.js';

export const casa = () => join(homedir(), '.nbl-skills', 'animador');
export const ESTILOS = ['papel', 'pixel', 'detallado', 'bloques', 'interfaz', 'dialogo', 'pizarron', 'luz', 'caricatura', 'objetos'];
export const LUGARES = ['cuarto', 'oficina', 'cafe', 'tienda', 'calle', 'azotea', 'rayos'];
export const HORAS = ['dia', 'tarde', 'noche'];
export const PLANOS = ['general', 'medio', 'cerca'];
export const MUESTRAS = ['icono', 'celular', 'chat', 'lista', 'contador', 'barras', 'nota', 'tabla'];
export const MUSICAS = ['alegre', 'tranquila', 'tension', 'inspira', 'juego', 'misterio'];

export class Falla extends Error {}
export function leerJson(ruta) {
  if (!existsSync(ruta)) throw new Falla(`No encontré el archivo ${ruta}.`);
  const b = readFileSync(ruta), s = (b[0] === 0xff && b[1] === 0xfe ? b.toString('utf16le') : b.toString('utf8')).replace(/^﻿/, '');
  try { return JSON.parse(s); } catch (e) { throw new Falla(`${ruta} tiene un error de escritura: ${e.message}`); }
}
const color = c => /^#[0-9a-f]{6}$/i.test(c);

export function revisaPersonaje(p, de = 'personaje') {
  const f = [], una = (campo, v, l) => { if (v !== undefined && !l.includes(v)) f.push(`${de}: ${campo} «${v}» no existe. Opciones: ${l.filter(Boolean).join(', ')}.`); };
  if (!p?.nombre) f.push(`${de}: falta el nombre.`); if (!p) return f;
  for (const c of ['tipo', 'especie', 'objeto', 'peinado', 'barba', 'lentes', 'accesorio', 'ojos']) una(c, p[c], OPCIONES[c]);
  una('ropa.prenda', p.ropa?.prenda, OPCIONES.prenda); una('ropa.detalle', p.ropa?.detalle, OPCIONES.detalle);
  for (const [c, v] of Object.entries({ piel: p.piel, pelo: p.pelo, color_ojos: p.color_ojos, pantalon: p.pantalon, zapatos: p.zapatos, color_accesorio: p.color_accesorio, 'ropa.color': p.ropa?.color, 'ropa.color2': p.ropa?.color2 })) if (v !== undefined && !color(v)) f.push(`${de}: ${c} debe ser un color como #3f7cc4, no «${v}».`);
  for (const [c, v] of Object.entries(p.proporciones || {})) if (!(v >= 0.7 && v <= 1.4)) f.push(`${de}: proporciones.${c} va de 0.7 a 1.4, no «${v}».`);
  return f;
}
export function revisaMarca(m) {
  const f = []; if (!m) return f;
  if (m.acento && !color(m.acento)) f.push(`marca: el color principal debe ser como #f2a71b, no «${m.acento}».`);
  if (m.arroba && !/^@[\w.]{1,30}$/.test(m.arroba)) f.push(`marca: el usuario «${m.arroba}» debe empezar con @ y no llevar espacios.`);
  return f;
}
export function revisaGuion(g) {
  const f = [], una = (d, campo, v, l) => { if (v !== undefined && !l.includes(v)) f.push(`${d}: ${campo} «${v}» no existe. Opciones: ${l.join(', ')}.`); };
  if (!ESTILOS.includes(g.estilo)) f.push(`guion: el estilo «${g.estilo}» no existe. Opciones: ${ESTILOS.join(', ')}.`);
  if (!Array.isArray(g.escenas) || !g.escenas.length) { f.push('guion: no tiene escenas.'); return f; }
  if (g.musica && typeof g.musica === 'string' && !MUSICAS.includes(g.musica) && g.musica !== 'no') { if (!/\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(g.musica)) f.push(`guion: la música «${g.musica}» no existe. Opciones: ${MUSICAS.join(', ')}, no, o un archivo tuyo.`); else if (!g.musica_licencia) f.push('guion: si usas un archivo de música, escribe en musica_licencia de dónde salió y con qué permiso.'); }
  g.escenas.forEach((e, i) => {
    const d = `escena ${i + 1}`; una(d, 'acción', e.accion, ACCIONES); una(d, 'acción', e.luego, ACCIONES); una(d, 'acción', e.con_accion, ACCIONES); una(d, 'lugar', e.lugar, LUGARES); una(d, 'hora', e.hora, HORAS); una(d, 'plano', e.plano, PLANOS); una(d, 'muestra', e.muestra?.tipo, MUESTRAS);
    if (e.texto && String(e.texto).split(/\s+/).length > 9) f.push(`${d}: el letrero tiene ${String(e.texto).split(/\s+/).length} palabras; máximo 9, o no se alcanza a leer.`);
    if (e.texto && e.dur && e.dur < 0.35 + String(e.texto).split(/\s+/).length * 0.24) f.push(`${d}: dura ${e.dur} s y el letrero no se alcanza a leer. Sube la duración o acorta el texto.`);
    if (e.dur && e.dur > 6 && !e.luego && !e.muestra && !e.fisica && !e.pila) f.push(`${d}: ${e.dur} s con lo mismo en pantalla es mucho. Pártela en dos, o agrega «luego» o «muestra».`);
    if (e.con && !(g.estilo === 'interfaz' || g.estilo === 'objetos') && e.muestra) f.push(`${d}: dos personajes y un objeto en pantalla no caben. Deja uno de los dos.`);
    const m = e.muestra, pide = { lista: ['puntos'], barras: ['datos'], tabla: ['filas', 'columnas'], chat: ['mensajes'], nota: ['texto'] }[m?.tipo] || []; for (const k of pide) if (!m[k]?.length) f.push(`${d}: la muestra «${m.tipo}» necesita «${k}».`);
    if (m?.datos?.some?.(q => !Number.isFinite(Array.isArray(q) ? q[1] : q.valor))) f.push(`${d}: cada barra lleva nombre y número, por ejemplo ["Enero", 12].`);
    if (e.con && typeof e.con === 'object') f.push(...revisaPersonaje(e.con, `${d}, segundo personaje`));
    if (g.estilo === 'dialogo' && !e.con && !g.amigo) f.push(`${d}: el estilo diálogo necesita un segundo personaje («con» o «amigo»).`);
  });
  return f;
}

// Devuelve { carpeta, salida, datos, audio } o lanza Falla con todo lo que hay que corregir, en español llano.
export function cargar(ruta) {
  const abs = resolve(ruta), archivo = existsSync(abs) && statSync(abs).isDirectory() ? join(abs, 'guion.json') : abs, carpeta = dirname(archivo), g = leerJson(archivo);
  const pieza = (v, propio, general) => { if (v && typeof v === 'object') return v; if (v) return leerJson(join(carpeta, v)); for (const q of [join(carpeta, propio), join(casa(), general)]) if (existsSync(q)) return leerJson(q); return null; };
  const personaje = pieza(g.personaje, 'personaje.json', 'personaje.json'), marca = pieza(g.marca, 'marca.json', 'marca.json') || {}, amigo = g.amigo ? pieza(g.amigo, 'amigo.json', 'amigo.json') : null;
  const vozJson = g.voz?.palabras || (existsSync(join(carpeta, 'voz.json')) ? 'voz.json' : null), voz = vozJson ? leerJson(join(carpeta, vozJson)) : null, audio = g.voz?.audio || ['voz.wav', 'voz.mp3', 'voz.m4a'].find(n => existsSync(join(carpeta, n)));
  const fallas = [...revisaGuion(g), ...(personaje ? revisaPersonaje(personaje) : ['Falta el personaje: créalo primero (personaje.json).']), ...(amigo ? revisaPersonaje(amigo, 'amigo') : []), ...revisaMarca(marca)];
  if (voz && !audio) fallas.push('Hay tiempos de la voz (voz.json) pero no está el audio (voz.mp3 o voz.wav).'); if (audio && !voz) fallas.push('Está el audio de la voz pero faltan sus tiempos: corre «animador.mjs voz escuchar» primero.');
  // logo y letra: si viven en la carpeta general se sirven desde ahí con ruta segura dentro del proyecto
  const copia = []; for (const k of ['logo', 'letra']) if (marca[k]) { const q = isAbsolute(marca[k]) ? marca[k] : [join(carpeta, marca[k]), join(casa(), marca[k])].find(existsSync); if (!q || !existsSync(q)) fallas.push(`marca: no encontré el archivo de ${k} «${marca[k]}».`); else copia.push([k, q]); }
  if (g.extra) { const q = resolve(carpeta, g.extra); if (relative(carpeta, q).startsWith('..' + sep) || !existsSync(q)) fallas.push(`No encontré ${g.extra} dentro de la carpeta del video.`); }
  if (/\.\w{3,4}$/.test(g.musica || '') && !existsSync(resolve(carpeta, g.musica))) fallas.push(`No encontré la música ${g.musica}.`);
  let L = null; if (!fallas.length) try { L = arma(g, voz); } catch (e) { fallas.push(e.message); }
  if (fallas.length) throw new Falla('Hay que corregir esto antes de seguir:\n- ' + fallas.join('\n- '));
  const salida = join(carpeta, 'salida'); mkdirSync(salida, { recursive: true });
  return { carpeta, salida, archivos: Object.fromEntries(copia), audio: audio && join(carpeta, audio), datos: { guion: g, personaje, marca: { ...marca, ...Object.fromEntries(copia.map(([k, q]) => [k, `/marca/${k}${extname(q)}`])) }, voz, amigo, extra: g.extra }, dur: L.dur, conVoz: L.conVoz };
}
