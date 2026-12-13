// Hoja del personaje: cómo se ve haciendo varias cosas, para que la persona dé su sí antes del primer video.
import { Tinta, Volumen, Pixel, Plumon } from './pintores.js';
import { dibujaPersonaje, completa } from './personaje.js';
import { pose } from './poses.js';
import { W, H, lienzo, claro, contraste, acomoda, LETRAS } from './nucleo.js';
export async function hojaPersonaje(x, d, t = 0.6) {
  const marca = { acento: '#f2a71b', ...d.marca }, j = completa(d.personaje || {}), A = marca.acento; x.fillStyle = '#f3efe6'; x.fillRect(0, 0, W, H); x.fillStyle = A; x.fillRect(0, 0, W, 190); x.fillStyle = contraste(A); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 76px Inter'; x.fillText(j.nombre, W / 2, 98);
  const P = { papel: Tinta, caricatura: Tinta, detallado: Volumen, pixel: Pixel, pizarron: Plumon }[d.estilo] || Tinta, p = new P(x, marca), L = d.lista || ['quieto', 'saluda', 'habla', 'duda', 'preocupado', 'idea', 'celular', 'escribe', 'celebra'], N = { quieto: 'tranquilo', senala: 'señala', preocupado: 'preocupado', idea: 'tiene una idea', celular: 've el celular' };
  L.forEach((q, i) => { const j2 = typeof q === 'string' ? [j, q] : [completa(q[0]), q[1]], c = i % 3, f = Math.floor(i / 3), X = 190 + c * 350, Y = 700 + f * 560; x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(X - 165, Y - 470, 330, 530, 34); x.fill(); x.save(); x.translate(X, Y - 46); x.scale(0.42, 0.42); p.t = t + i * 0.23; dibujaPersonaje(p, j2[0], pose(j2[1], t + i * 0.23, { semilla: i })); x.restore(); x.fillStyle = '#5d5966'; x.font = '700 26px Inter'; x.textAlign = 'center'; x.fillText(N[j2[1]] || j2[1], X, Y + 30); });
}
