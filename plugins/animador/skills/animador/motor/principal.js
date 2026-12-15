// Punto de entrada: lee window.DATOS (lo pone el render) y deja listas window.cuadro(t) y window.revisa(t).
import { arma, momentos, CAJAS, limpiaCajas } from './guion.js';
import { completa, dibujaPersonaje, alEstilo } from './personaje.js';
import { pose } from './poses.js';
import { CAMARA } from './objetos.js';
import { W, H, oscuro, claro, brillo } from './nucleo.js';

const out = document.getElementById('salida'), x = out.getContext('2d'), D = window.DATOS;
const deMarca = r => r.startsWith('/') ? r : '/proyecto/' + r;
const LETRAS_BASE = ['900 40px Inter', '700 40px Inter', '500 40px Inter', '40px "Patrick Hand"', '400 40px Silkscreen', '700 40px Silkscreen', '40px "Lilita One"', '600 40px "IBM Plex Mono"', 'italic 40px "Instrument Serif"'];
for (const f of LETRAS_BASE) await document.fonts.load(f, 'áñ¿A');

if (D.modo === 'hoja') { const { hojaPersonaje } = await import('./hoja.js'); window.DUR = 1; window.cuadro = async (t, a, b) => { await hojaPersonaje(x, D, t); return out.toDataURL(a, b); }; window.LISTO = true; }
else {
  const marca = { acento: '#f2a71b', ...D.marca }; marca.acentoTexto = brillo(marca.acento) > 0.6 ? oscuro(marca.acento, 0.34) : marca.acento;
  if (marca.letra) { const f = new FontFace('Marca', `url(${deMarca(marca.letra)})`); await f.load(); document.fonts.add(f); }
  if (marca.logo) { const i = new Image(); i.src = deMarca(marca.logo); await i.decode(); marca.logoImg = i; }
  // un color oscuro se pierde sobre fondo negro: en esos estilos se aclara lo justo
  if (['luz', 'objetos'].includes(D.guion.estilo)) for (let k = 0; k < 8 && brillo(marca.acento) < 0.46; k++) marca.acento = claro(marca.acento, 0.12);
  marca.acentoVivo = marca.acento; for (let k = 0; k < 8 && brillo(marca.acentoVivo) < 0.46; k++) marca.acentoVivo = claro(marca.acentoVivo, 0.12);
  const L = arma(D.guion, D.voz), ctx = { marca, L, personaje: alEstilo(completa(D.personaje), D.guion.estilo), amigo: D.amigo && alEstilo(completa(D.amigo), D.guion.estilo), guion: D.guion }, E = D.guion.estilo;
  const mods = { detallado: ['mundo.js', m => m.crearMundo(ctx, 'detallado')], caricatura: ['mundo.js', m => m.crearMundo(ctx, 'caricatura')], pixel: ['mundo.js', m => m.crearPixel(ctx)], papel: ['papel.js', m => m.crear(ctx)], bloques: ['bloques.js', m => m.crear(ctx)], dialogo: ['bloques.js', m => m.crear(ctx)], pizarron: ['pizarron.js', m => m.crear(ctx)], luz: ['luz.js', m => m.crear(ctx)], objetos: ['objetos3.js', m => m.crear(ctx)], interfaz: ['interfaz.js', m => m.crear(ctx)] };
  if (!mods[E]) throw new Error(`No existe el estilo «${E}». Los que hay: ${Object.keys(mods).join(', ')}.`);
  const estilo = await mods[E][1](await import('./estilos/' + mods[E][0]));
  if (E !== 'luz') CAMARA.dibuja = (p, t) => { p.x.save(); p.x.translate(0, 470); p.x.scale(0.62, 0.62); dibujaPersonaje(p, ctx.personaje, pose('habla', t, { semilla: 2 })); p.x.restore(); };
  const extra = D.extra ? await import('/proyecto/' + D.extra) : null;
  const pinta = t => {
    limpiaCajas(); x.reset(); estilo.pinta(x, t, D.opciones || {});
    if (extra?.dibuja) extra.dibuja(x, t, { L, marca, personaje: ctx.personaje });
    if (marca.arroba && !D.opciones?.sinTexto) { x.save(); x.font = "700 30px Inter"; x.textAlign = 'center'; const claro = ['pizarron', 'interfaz'].includes(E), yA = E === 'objetos' ? 296 : 1540; x.lineWidth = 6; x.lineJoin = 'round'; x.strokeStyle = claro ? 'rgba(255,255,255,0.7)' : 'rgba(14,11,22,0.55)'; x.strokeText(marca.arroba, W / 2, yA); x.fillStyle = claro ? '#5d5966' : '#ffffff'; x.globalAlpha = 0.9; x.fillText(marca.arroba, W / 2, yA); x.restore(); }
    if (marca.logoImg && !D.opciones?.sinTexto) { const i = marca.logoImg, k = Math.min(150 / i.width, 80 / i.height); x.drawImage(i, 70, 330, i.width * k, i.height * k); }
  };
  window.DUR = L.dur; window.MOMENTOS = momentos(L, (D.guion.sonidos || []).map(s => [s.t, s.tipo])); window.ESCENAS = L.escenas.map(e => ({ ini: e.ini, fin: e.fin, texto: e.texto || '' })); window.SUBS = L.subs;
  window.cuadro = (t, tipo, q) => { pinta(t); return out.toDataURL(tipo, q); };
  window.revisa = t => { pinta(t); return CAJAS.map(c => ({ ...c })); };
  if (!window.SIN_VENTANA) { const t0 = performance.now(); (function va() { pinta(((performance.now() - t0) / 1000) % L.dur); requestAnimationFrame(va); })(); }
  window.LISTO = true;
}
