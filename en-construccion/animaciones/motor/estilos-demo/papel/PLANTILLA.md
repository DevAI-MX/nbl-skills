# Plantilla del estilo «Papel» (aprobado el 10-dic-2026)

Recortes 2D con borde blanco, canto gris y grano, montados como libro pop-up en una escena 3D (three.js). Abrahán lo
aprobó («se ve como Paper Mario, es hermoso, ese estilo se tiene que quedar») y pidió personajes más pulidos, sin
muñecos deformes ni cosas encimadas. Esta carpeta es esa versión pulida, lista para copiar.

## Qué hay

| Archivo | Para qué |
|---|---|
| `escena/papel-kit.js` | Lo reusable: papel (`conBorde`), recortes con bisagra (`recorte`, `levantar`), mesa y hoja, luces, cámara suave (`moverCamara`), tarjetas de reacción, composición final (enfoque, brillo, viñeta). |
| `escena/personaje.js` | El personaje pulido: proporción chibi, brazos con cinemática inversa (la mano va a un punto y el codo se acomoda: el brazo nunca se estira), un solo contorno por grupo (sin costuras), la pose nerviosa rasca la nuca por DETRÁS de la cabeza (la mano nunca tapa la cara). `LOOKS` cambia colores; `BRAZOS` son las poses de mano. |
| `escena/utileria.js` | Decorados: pared con ventana de noche, planta, tapete, tripié con aro de luz. |
| `demo/` | La historia de prueba (coach nervioso → graba → reacciones → festeja). Es el ejemplo a copiar. |
| `sonido.py`, `master.py` | Efectos en el cuadro exacto (tiempos de `demo/escena.js`) y master a -14 LUFS medido después del AAC. |
| `qa_cartas.mjs` | Revisión automática: ninguna tarjeta se encima con otra ni se sale del margen, cuadro por cuadro. |

## Cómo hacer una animación nueva

1. Copiar `demo/` a una carpeta nueva dentro de este proyecto (o copiar el proyecto entero y archivar la demo).
2. En `escena.js`: cambiar `T` (tiempos de la historia), `GUION_POSES` (poses por segundo), las piezas del montaje y
   `CAMARA`. Las poses de mano disponibles están en `BRAZOS` (abajo, nuca, panza, boton, gesto, gesto2, arriba);
   una pose nueva es solo un punto de mano.
3. Mirar antes de renderizar todo (Brave, nunca descargar Chromium):
   `node render.mjs --chrome="/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" --page=demo/index.html --sheet=1,3,5,7 --cols=4 --w=300 --out=out/check/hoja.jpg`
   y `--strip=a:b` para ver cada cuadro de un movimiento.
4. `node qa_cartas.mjs "$PWD/demo/index.html"` tiene que dar 0 y 0.
5. Render: `--frames --workers=2`, luego `--encode --out=out/<nombre>.mp4`; `python3 sonido.py <nombre>` y
   `python3 master.py <nombre>`. Un render pesado a la vez.

## Reglas que ya se pagaron (no repetir)

- Brazos hechos de cápsulas separadas = costuras y brazos que se estiran. Usar siempre `personaje.js`.
- La mano en la boca para «nervioso» tapa la cara. Nervioso = rascar la nuca por detrás + gota de sudor + temblor.
- Las poses se mezclan girando la mano alrededor del hombro, no en línea recta (en línea recta el codo se dobla raro).
- Tarjetas: se llenan de izquierda a derecha, sin rebote de lado; las de la izquierda suben y luego se abren, las de la
  derecha se abren y luego suben. Así no se cruzan.
- Primer y último cuadro sin etiquetas de prueba.

## v3 (10-dic-2026): diorama 3D
`escena/diorama.js` pone el FONDO en geometría 3D de papel y cartón: piso de tablones, paredes con tapiz y lambrín, ventana con marco que sobresale, repisa con libros, maceta con hojas dobladas que se mecen, tapete y tripié con aro que se ilumina. El personaje sigue siendo 2D de papel, con reverso liso, sombra de contacto y una vuelta de papel al saltar. Demo: `demo/` de esta carpeta (`10dic-papel-v3`). Sonido: `python3 sonido.py papel_v3` agrega el giro de papel.
v3.1 (regla de Abrahán, 10-dic): solo el fondo va en 3D (paredes, piso, ventana, estantería, cuadro). La planta, el tripié, el tapete, lo que el personaje agarre y los iconos van de papel recortado (`utileria.js`). `planta3D`, `tapete3D` y `tripie3D` siguen en diorama.js pero no se usan.
