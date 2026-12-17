// Línea de tiempo común de la muestra de los 4 estilos (11-dic-2026): la MISMA escena en papel, pixel art, 2D y 3D.
// Historia: Abrahán, nervioso en su cuarto, aprieta grabar, se prende el aro de luz, habla a cámara, le llueven
// reacciones y festeja de un salto. Base: las pruebas del 10-dic (papel v3 y bloques), que duraban 9 s;
// aquí se comprime el tramo de nervios para que la muestra dure 7.3 s.
export const DUR = 7.3;
const PUNTOS = [[0, 0], [1.0, 1.0], [2.2, 3.45], [7.3, 9.0]];   // [tiempo real, tiempo de la historia de 9 s]
export function historia(t) {
  for (let i = 1; i < PUNTOS.length; i++) {
    const [a, ha] = PUNTOS[i - 1], [b, hb] = PUNTOS[i];
    if (t <= b) return ha + (hb - ha) * (t - a) / (b - a);
  }
  return PUNTOS[PUNTOS.length - 1][1];
}
// momentos en tiempo REAL (los usan el pixel art, el 2D y el sonido)
export const REAL = { arma: 0.15, persona: 0.95, aprieta: 2.2, prende: 2.29, reacciones: [3.62, 3.95, 4.27, 4.59, 4.91], salto: 5.09 };
// texto en pantalla, igual en los 4 estilos (la palabra roja es el acento de marca)
export const TEXTOS = [
  { linea: 'HOY SÍ GRABO', roja: 'GRABO', ini: 0.85, fin: 2.3 },
  { linea: '¡SE HIZO VIRAL!', roja: 'VIRAL', ini: 4.95, fin: 7.3 },
];
export const textoEn = t => TEXTOS.find(x => t >= x.ini && t < x.fin) || null;
