import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agrupa, arma, buscaFrase, momentos, palabrasDeVoz } from '../../motor/guion.js';

const di = (s, paso = 0.3) => s.split(' ').map((p, i) => ({ p, ini: i * paso, fin: i * paso + 0.25 }));
test('la voz mueve las escenas: cada una empieza cuando se dice su frase', () => {
  const voz = { palabras: di('Hola soy Ana y vendo pan. Hoy te cuento cómo empecé') }, L = arma({ escenas: [{ cuando: 'hola' }, { cuando: 'Hoy te cuento' }] }, voz);
  assert.equal(L.escenas[0].ini, 0); assert.ok(Math.abs(L.escenas[1].ini - (1.8 - 0.08)) < 1e-9); assert.equal(L.escenas[0].fin, L.escenas[1].ini); assert.ok(L.dur > 3);
});
test('una frase que no está en la voz se avisa', () => assert.throws(() => arma({ escenas: [{ cuando: 'adiós' }] }, { palabras: di('hola a todos') }), /no está en la voz/));
test('encuentra la frase sin importar acentos, mayúsculas ni signos', () => assert.equal(buscaFrase(di('¿Cuánto cuesta esto?'), 'CUANTO cuesta'), 0));
test('los subtítulos dicen todas las palabras, en orden, sin repetir y sin terminar en conector', () => {
  const s = 'Un día sumé todo lo que gastaba en cada pastel, y resultó que estaba perdiendo dinero de la tienda de mi mamá', g = agrupa(di(s));
  assert.equal(g.flatMap(q => q.pal.map(w => w.p)).join(' '), s); for (let i = 1; i < g.length; i++) assert.ok(g[i].ini >= g[i - 1].fin - 1e-9);
  for (const q of g.slice(0, -1)) if (q.pal.length > 1) assert.doesNotMatch(q.pal.at(-1).p, /^(de|la|que|lo|en|y|mi)$/); for (const q of g) assert.ok(q.pal.length <= 5);
});
test('acepta los formatos de Whisper, de ElevenLabs ya convertido y de la editora', () => {
  for (const v of [{ segments: [{ words: [{ word: ' hola', start: 1, end: 2 }] }] }, { palabras: [{ p: 'hola', ini: 1, fin: 2 }] }, [['hola', 1, 2]]]) assert.deepEqual(palabrasDeVoz(v), [{ p: 'hola', ini: 1, fin: 2 }]);
});
test('cada sonido cae dentro del video y en orden', () => { const L = arma({ escenas: [{ dur: 3, texto: 'a', muestra: { tipo: 'lista', puntos: ['a', 'no: b'] } }, { dur: 3, accion: 'celebra', reacciones: true }, { dur: 3, fisica: { forma: 'canasta' } }, { dur: 2, pila: { cuantos: 5 } }] }), M = momentos(L); assert.ok(M.length > 20); M.forEach((m, i) => { assert.ok(m.t >= 0 && m.t < L.dur); if (i) assert.ok(m.t >= M[i - 1].t); }); assert.ok(M.some(m => m.tipo === 'mal')); });
test('«hasta que un cliente» no deja «hasta» solo en pantalla', () => { const g = agrupa(di('Probé 14 recetas hasta que un cliente regresó solo por la salsa')).map(q => q.pal.map(w => w.p).join(' ')); assert.ok(!g.includes('hasta'), g.join(' | ')); });
