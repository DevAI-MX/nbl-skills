// Tiempos de la voz para las escenas narradas. Los datos salen de voz/<dia>.js: estimados (estimar.py) mientras no
// llega el audio, y los reales de whisper (transcribir.py) después. Las escenas nunca usan segundos fijos: piden el
// momento de una frase del guion con cue('toman la pluma'), así se reacomodan solas cuando cambia el audio.

const normal = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]/g, '').trim();

export function crearVoz(datos) {
  const palabras = datos.palabras.map(p => ({ ...p, n: normal(p.w) }));
  const buscar = (frase, vez = 1) => {
    const objetivo = normal(frase).split(/\s+/);
    for (let largo = objetivo.length; largo >= 1; largo--) {
      let visto = 0;
      for (let i = 0; i + largo <= palabras.length; i++) {
        let ok = true;
        for (let k = 0; k < largo; k++) if (palabras[i + k].n !== objetivo[k]) { ok = false; break; }
        if (ok && ++visto === vez) {
          if (largo < objetivo.length) (window.CUES_PARCIALES ||= []).push(`«${frase}» solo empata «${objetivo.slice(0, largo).join(' ')}»`);
          return { i, largo };
        }
      }
    }
    throw new Error(`frase no encontrada en la voz: «${frase}»`);
  };
  const cue = (frase, vez = 1) => palabras[buscar(frase, vez).i].a;
  const fin = (frase, vez = 1) => { const { i, largo } = buscar(frase, vez); return palabras[Math.min(palabras.length - 1, i + largo - 1)].b; };
  // ¿está sonando alguna palabra en t? (para mover la boca de quien habla)
  const habla = t => { for (const p of palabras) { if (t < p.a - 0.02) return 0; if (t <= p.b) return 1; } return 0; };
  return { estimado: !!datos.estimado, dur: datos.dur, palabras, cue, fin, habla, ultima: palabras[palabras.length - 1].b };
}

// Renglones de subtítulo: grupos cortos que se cortan en la puntuación (como la referencia: 2 renglones como máximo).
export function grupos(palabras, maxLetras = 24, maxPalabras = 5) {
  const out = []; let g = [];
  const cierra = () => { if (g.length) out.push(g); g = []; };
  for (const p of palabras) {
    const letras = g.reduce((s, q) => s + q.w.length + 1, 0) + p.w.length;
    if (g.length && (letras > maxLetras || g.length >= maxPalabras)) cierra();
    g.push(p);
    if (/[.?!:]$/.test(p.w) || (/[,;]$/.test(p.w) && g.length >= 2)) cierra();
  }
  cierra();
  return out.map(ps => ({ a: ps[0].a, b: ps[ps.length - 1].b, ps }));
}

// Sin punto final en los subtítulos (regla de Abrahán); el resto de la puntuación se respeta.
export const limpiaSub = w => w.replace(/[«»"]/g, '').replace(/\.$/, '').replace(/\[PALABRA\]/g, 'PALABRA');
