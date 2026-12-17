// El mismo personaje en todos los estilos, en una sola imagen, para que la persona elija viendo y no adivinando.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrir, aBuffer } from './navegador.mjs';
import { ffmpeg } from './sonido.mjs';

const lista = { tipo: 'lista', titulo: 'Mi plan', puntos: ['Una idea', 'Un video', 'Hoy mismo'], ritmo: 0.3 };
export const NOMBRES = { papel: '1. Papel', pixel: '2. Pixel', detallado: '3. Dibujo detallado', bloques: '4. Bloques 3D', interfaz: '5. Interfaz', dialogo: '6. Diálogo 3D', pizarron: '7. Pizarrón', luz: '8. Monigote de luz', caricatura: '9. Caricatura', objetos: '10. Objetos que cuentan' };
export const ESCENA = {
  papel: { lugar: 'cuarto', hora: 'noche', accion: 'saluda' }, pixel: { lugar: 'azotea', hora: 'tarde', accion: 'celebra' }, detallado: { lugar: 'cafe', hora: 'dia', accion: 'habla' }, bloques: { lugar: 'tienda', hora: 'dia', accion: 'saluda' }, interfaz: { accion: 'saluda', muestra: lista },
  dialogo: { lugar: 'azotea', hora: 'tarde', con: 'amigo', plano: 'general', accion: 'habla', habla: 'yo' }, pizarron: { accion: 'idea' }, luz: { accion: 'saluda' }, caricatura: { lugar: 'rayos', accion: 'celebra' }, objetos: { fisica: { forma: 'canasta', cuantos: 34, entran: 3, etiquetas: ['intentos', 'logros'] } },
};
export async function muestrario(personaje, marca, salida) {
  const d = mkdtempSync(join(tmpdir(), 'animador-m-'));
  try {
    let i = 0; for (const [estilo, e] of Object.entries(ESCENA)) { const nav = await abrir({ guion: { estilo, escenas: [{ dur: 4, texto: NOMBRES[estilo], clave: NOMBRES[estilo].split(' ').slice(1).join(' '), ...e }] }, personaje, marca: { acento: marca.acento || '#f2a71b' } }); try { writeFileSync(join(d, `${i++}.jpg`), aBuffer(await nav.evalua(`window.cuadro(2.45,"image/jpeg",0.92)`))); if (nav.errores.length) throw new Error(`${estilo}: ${nav.errores[0]}`); } finally { await nav.cerrar(); } }
    ffmpeg(['-v', 'error', '-y', '-framerate', '1', '-i', join(d, '%d.jpg'), '-vf', 'scale=400:-2,tile=5x2:padding=10:color=0x222222', '-frames:v', '1', '-q:v', '3', salida]);
  } finally { rmSync(d, { recursive: true, force: true }); }
}
