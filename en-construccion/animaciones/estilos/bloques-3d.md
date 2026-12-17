# 3D de bloques — biblia de estilo (propia)

> Personajes y mundos hechos de bloques 3D redondeados, con luz de estudio cálida y sombras suaves, como juguete de vinil o videojuego de bloques. Abrahán aprobó el personaje de bloques el 10-dic-2026 (la voz de la Mac de esa prueba se rechazó; el estilo no). Es el estilo 4 («3D puro») de los 4 fijos de su marca (11-dic-2026): personaje y mundo completos en 3D.
> Motor: `4-video/editor-de-video/projects/10dic-bloques-prueba/`. Muestra con Abrahán: `projects/4-estilos/bloques/muestra.html` (7.3 s, la escena común de los 4 estilos).

## 1. Qué es y qué no es

- Todo es geometría 3D real: personaje, cuarto, muebles, tripié, tarjetas. Cajas con esquinas redondeadas (`RoundedBoxGeometry`), materiales mate con un poco de brillo, sombras proyectadas.
- La cara va pintada en un lienzo sobre el bloque de la cabeza (ojos, cejas, boca, chapetas): así cambia de expresión sin modelar.
- No es 3D realista, no es plastilina, no es low-poly de triángulos. Ojo: el 2D detallado anota que Abrahán rechazó una prueba 3D anterior «por verse pobre»; lo que sí aprobó fue ESTE acabado de bloques con luz cuidada. Si se ve plano o vacío, no pasa.

## 2. Paleta

| Uso | Color |
|---|---|
| Acento (tapete, tarjetas, cuadro, palabra clave) | rojo `#e5352b` |
| Paredes y piso | hueso cálido y madera media |
| Abrahán | camiseta negra, piel cálida media, pelo negro, tenis blancos `#f4f1ea` con suela `#bdb6a8` |
| Exterior | noche con ciudad iluminada tras la ventana |

## 3. Abrahán como personaje (base)

En `escena/muestra.js` (copia de `projects/4-estilos/bloques/`):
- Cuerpo: bloque de camiseta negra `[0.48, 0.4, 0.28]` con cuello de piel.
- Pelo: bloque de volumen arriba y **dos bloques de fleco por lado** abiertos desde la raya al centro (`[0.22, 0.11, 0.05]` y `[0.09, 0.11, 0.05]`), patillas. Sin remolino.
- Cara sin barba ni bigote. Boca sintética que habla mientras graba.
- Brazos: manga corta negra + brazo y antebrazo de piel. Tenis blancos.

## 4. Tipo de mundo

Cuartos y escenarios completos en 3D (el cuarto de grabación, un escritorio, una calle chica), con profundidad real: la cámara puede girar alrededor y acercarse sin que se rompa nada. Próximo nivel: mundos más grandes (ciudad de bloques, escenario con público) armados con los mismos bloques.

## 5. Cómo se mueve

- Las piezas caen a su lugar al inicio con rebote corto; el personaje aterriza con un golpe y se asienta.
- Animación de juguete: poses claras, rebote moderado, parpadeos y respiración. Nada de deformar los bloques.
- Cámara: empuje lento y un giro corto alrededor del personaje en el momento clave; temblor solo en el aterrizaje.
- Texto: Inter Black blanco con contorno negro, la palabra clave en caja roja redondeada.

## 6. Música y efectos

- Música juguetona de la Librería: **George Street Shuffle** (Kevin MacLeod, la de los bloques aprobados).
- Efectos: whoosh corto y pop al armar, golpe grave al aterrizar, clic al grabar, zumbido del aro + campanita, pop por tarjeta, brillo al festejar.
- Master -14 LUFS, pico ≤ -1 dBTP después del AAC. Voz: nunca la de la Mac (rechazada).

## 7. Herramienta

three.js en el navegador (render con `render.mjs` y Brave, WebGL por Metal). Todo es código; no se genera ninguna imagen. Sonido con `projects/4-estilos/comun/sonido.py bloques`.

## 8. Lista de control

- [ ] Se lee como juguete de bloques con luz cuidada, no como 3D vacío.
- [ ] Abrahán: raya al centro con fleco, sin barba, camiseta negra, tenis blancos.
- [ ] Sombras de contacto en todo lo que toca el piso.
- [ ] Texto completo de la escena, palabra clave en rojo, en la zona segura.
- [ ] Audio medido después del AAC.

## Reglas de Abrahán del 12-dic-2026 (a fuego, todos los animados)
- **Fondo vivo todo el tiempo:** mientras se narra, siempre está pasando algo. El escenario cambia, los personajes secundarios hacen su vida (caminan, platican, reaccionan, voltean, toman café, pasean al perro) y los elementos se mueven (cortinas, árboles, coches, vapor, luces, nubes, pájaros, pantallas). Ninguna toma se queda quieta con solo el protagonista; si una toma dura más de 1 s, algo del fondo se mueve.
- **Sin atravesones:** ningún personaje atraviesa muebles, mesas, paredes, objetos ni a otros personajes. Las rutas para caminar van por espacio libre (se marcan antes de animar). Al sentarse, la cadera queda sobre el asiento y las piernas delante de él; al agarrar algo, la mano queda en la superficie del objeto, nunca metida dentro. El orden de capas respeta quién está delante y quién detrás (lo de adelante en el piso, más abajo en pantalla, se dibuja encima).
- **Loop de colisiones:** se suma al loop de personajes. Hoja de un cuadro por segundo más un zoom en cada momento de contacto (sentarse, agarrar, pasar junto a un mueble o a otra persona, cruces entre personajes). Si algo atraviesa o una toma queda quieta, se corrige y se repite.
