#!/usr/bin/env node
// Programa principal de la skill. Uso: node animador.mjs <orden> [carpeta del video] [opciones]. «node animador.mjs ayuda» las lista.
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { casa, cargar, leerJson, Falla, ESTILOS, LUGARES, HORAS, PLANOS, MUESTRAS, MUSICAS, revisaPersonaje, revisaMarca } from './proyecto.mjs';
import { pinta, cuadros, hojaPersonaje, hojaDeCuadros, junta, revisaCajas, revisaVideo } from './video.mjs';
import { bandaSonora, EFECTOS } from './sonido.mjs';

const [, , orden = 'ayuda', ...resto] = process.argv, op = {}, sueltos = [];
for (let i = 0; i < resto.length; i++) if (resto[i].startsWith('--')) { const k = resto[i].slice(2), v = resto[i + 1]; if (v !== undefined && !v.startsWith('--')) { op[k] = v; i++; } else op[k] = true; } else sueltos.push(resto[i]);
const di = console.log, tabla = filas => { for (const [a, b, ok] of filas) di(`${ok ? 'PASA ' : 'FALLA'}  ${a}: ${b}`); return filas.every(f => f[2]); };
const subsDe = subs => subs.map(g => ({ text: g.pal.map(p => p.p).join(' '), start: g.ini, end: g.fin }));

const ORDENES = {
  async entorno() { const { entorno } = await import('./entorno.mjs'); const f = await entorno({ voz: op.voz }); for (const q of f) di(`${q.ok ? 'LISTO' : q.opcional ? 'FALTA (opcional)' : 'FALTA'}  ${q.nombre}: ${q.ok ? q.detalle : q.para + ' ' + q.arreglo}`); return f.every(q => q.ok || q.opcional); },
  // animador.mjs personaje <personaje.json> [--marca marca.json] [--estilo papel] [--guardar]: hoja con el personaje en nueve poses
  async personaje() {
    const ruta = resolve(sueltos[0] || join(casa(), 'personaje.json')), p = leerJson(ruta), m = op.marca ? leerJson(resolve(op.marca)) : existsSync(join(casa(), 'marca.json')) ? leerJson(join(casa(), 'marca.json')) : {}, f = [...revisaPersonaje(p), ...revisaMarca(m)]; if (f.length) throw new Falla(f.join('\n'));
    const sal = resolve(op.salida || join(dirname(ruta), 'personaje.jpg')); await hojaPersonaje({ personaje: p, marca: { acento: m.acento || '#f2a71b' }, estilo: op.estilo }, sal); di(`Hoja del personaje: ${sal}`);
    if (op.guardar) { mkdirSync(casa(), { recursive: true }); const d = join(casa(), 'personaje.json'); if (existsSync(d) && resolve(d) !== ruta) { const r = join(casa(), `personaje-anterior-${new Date().toISOString().replace(/\D/g, '').slice(0, 14)}.json`); copyFileSync(d, r); di(`El personaje que tenías quedó guardado en ${r}`); } if (resolve(d) !== ruta) copyFileSync(ruta, d); di(`Guardado en ${d}`); }
  },
  // animador.mjs marca <marca.json> [--guardar]: revisa colores, usuario, logo y letra, y los deja fijos
  async marca() {
    const ruta = resolve(sueltos[0] || join(casa(), 'marca.json')), m = leerJson(ruta), f = revisaMarca(m); for (const k of ['logo', 'letra']) if (m[k]) { const q = resolve(dirname(ruta), m[k]); if (!existsSync(q)) f.push(`No encontré el archivo de ${k}: ${q}`); else if (!(k === 'logo' ? ['.png', '.jpg', '.jpeg', '.svg', '.webp'] : ['.ttf', '.otf', '.woff2']).includes(extname(q).toLowerCase())) f.push(`El archivo de ${k} debe ser ${k === 'logo' ? 'una imagen (PNG con fondo transparente es lo mejor)' : 'una letra .ttf, .otf o .woff2'}.`); } if (f.length) throw new Falla(f.join('\n'));
    if (op.guardar) { mkdirSync(casa(), { recursive: true }); const n = { ...m }; for (const k of ['logo', 'letra']) if (m[k]) { const q = resolve(dirname(ruta), m[k]), d = join(casa(), k + extname(q).toLowerCase()); if (q !== d) copyFileSync(q, d); n[k] = basename(d); } writeFileSync(join(casa(), 'marca.json'), JSON.stringify(n, null, 1)); di(`Marca guardada en ${join(casa(), 'marca.json')}`); } else di('La marca está bien escrita.');
  },
  // animador.mjs muestrario <personaje.json>: el mismo personaje en todos los estilos, en una sola imagen
  async muestrario() {
    const { muestrario } = await import('./muestrario.mjs'), p = leerJson(resolve(sueltos[0] || join(casa(), 'personaje.json'))), m = op.marca ? leerJson(resolve(op.marca)) : existsSync(join(casa(), 'marca.json')) ? leerJson(join(casa(), 'marca.json')) : {}, f = revisaPersonaje(p); if (f.length) throw new Falla(f.join('\n'));
    const sal = resolve(op.salida || 'muestrario.jpg'); await muestrario(p, { acento: m.acento, arroba: m.arroba }, sal); di(`Muestrario: ${sal}`);
  },
  async revisar() { const P = cargar(sueltos[0] || '.'), f = await revisaCajas(P); di(f.length ? 'Hay que acomodar esto:\n- ' + f.join('\n- ') : `Todo cabe y nada se encima. El video dura ${P.dur.toFixed(1)} s.`); return !f.length; },
  // animador.mjs cuadros <carpeta> --en 1,3.5,6
  async cuadros() { const P = cargar(sueltos[0] || '.'), T = op.en ? String(op.en).split(',').map(Number) : P.datos.guion.escenas.map((e, i, l) => l.slice(0, i).reduce((s, q) => s + (q.dur ?? 3), 0) + (e.dur ?? 3) * 0.7), sal = resolve(op.salida || join(P.salida, 'cuadros.jpg')); await cuadros(P, T, sal); di(`Cuadros: ${sal}`); },
  // animador.mjs video <carpeta> [--rapido]: pinta, pone sonido, revisa y deja la hoja de cuadros
  async video() {
    const P = cargar(sueltos[0] || '.'), n = op.nombre || basename(P.carpeta), mudo = join(P.salida, '.mudo.mp4'), son = join(P.salida, '.sonido.m4a'), sal = join(P.salida, `${n}${op.rapido ? '-borrador' : ''}.mp4`);
    try {
      const I = await pinta(P, mudo, { rapido: op.rapido, avisa: di }), s = bandaSonora({ momentos: I.momentos, dur: I.dur, estilo: P.datos.guion.estilo, guion: P.datos.guion, audio: P.audio, carpeta: P.carpeta, salida: son }); junta(mudo, son, sal); hojaDeCuadros(sal, join(P.salida, `${n}-hoja.jpg`), I.dur);
      if (I.subs.length) writeFileSync(join(P.salida, `${n}-subtitulos.json`), JSON.stringify(subsDe(I.subs), null, 1)); writeFileSync(join(P.salida, `${n}-tiempos.json`), JSON.stringify({ dur: I.dur, escenas: I.escenas, sonidos: I.momentos }, null, 1));
      di(`Video: ${sal}\nHoja de cuadros: ${join(P.salida, `${n}-hoja.jpg`)}\nMúsica: ${s.musica}`); const ok = tabla([...revisaVideo(sal, I.dur).filter(f => !op.rapido || !f[0].startsWith('Tamaño')), ['Nada encimado ni fuera de la zona segura', I.cajas.length ? I.cajas.join('; ') : 'limpio', !I.cajas.length]]); return ok;
    } finally { for (const f of [mudo, son]) rmSync(f, { force: true }); }
  },
  // animador.mjs capa <carpeta> [--desde 2 --hasta 5] [--con-texto]: el personaje con fondo transparente, para ponerlo sobre un video grabado
  async capa() {
    const P = cargar(sueltos[0] || '.'), desde = +(op.desde || 0), hasta = +(op.hasta || P.dur), sal = resolve(op.salida || join(P.salida, `${op.nombre || basename(P.carpeta)}-capa.mov`)), I = await pinta(P, sal, { desde, hasta, capa: op['con-texto'] ? 'con-texto' : 'sin-texto', avisa: di });
    writeFileSync(sal.replace(/\.mov$/, '') + '.json', JSON.stringify({ archivo: basename(sal), dur: +(hasta - desde).toFixed(3), fps: 30, ancho: 1080, alto: 1920, transparente: true, escenas: I.escenas, sonidos: I.momentos.filter(m => m.t >= desde && m.t < hasta).map(m => ({ t: +(m.t - desde).toFixed(3), tipo: m.tipo })) }, null, 1)); di(`Capa transparente: ${sal} (${(statSync(sal).size / 1e6).toFixed(0)} MB)`);
  },
  async voz() { const { voz } = await import('./voz.mjs'); return voz(sueltos, op, di); },
  async editora() { const { editora } = await import('./entorno.mjs'); const r = editora(); di(r ? `editor-dopaminico está en ${r}` : 'No encontré editor-dopaminico instalada.'); return !!r; },
  async opciones() { const { ACCIONES } = await import('../motor/poses.js'), { OPCIONES } = await import('../motor/personaje.js'), { ICONOS } = await import('../motor/objetos.js'); di(JSON.stringify({ estilos: ESTILOS, acciones: ACCIONES, lugares: LUGARES, horas: HORAS, planos: PLANOS, muestras: MUESTRAS, iconos: Object.keys(ICONOS), musica: MUSICAS, sonidos: Object.keys(EFECTOS), personaje: OPCIONES }, null, 1)); },
  async ayuda() { di('Órdenes:\n  entorno                      revisa qué programas faltan\n  personaje <archivo.json>     hoja del personaje (--guardar lo deja fijo)\n  marca <archivo.json>         revisa colores, usuario y logo (--guardar los deja fijos)\n  muestrario <archivo.json>    tu personaje en todos los estilos\n  opciones                     todo lo que se puede poner en el guion\n  revisar <carpeta>            busca choques y textos fuera de lugar, sin pintar\n  cuadros <carpeta> --en 1,4   imágenes sueltas del video\n  video <carpeta>              video terminado (--rapido: borrador chico)\n  capa <carpeta>               personaje con fondo transparente\n  voz escuchar|estimar|generar voz grabada o de ElevenLabs\n  editora                      dónde está editor-dopaminico'); },
};
try { if (!ORDENES[orden]) throw new Falla(`No conozco la orden «${orden}». Prueba «ayuda».`); const r = await ORDENES[orden](); process.exitCode = r === false ? 1 : 0; }
catch (e) { console.error(e instanceof Falla || process.env.ANIMADOR_DETALLE === undefined ? `No se pudo: ${e.message}` : e); process.exitCode = 1; }
