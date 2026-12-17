# Papel (libro pop-up) — biblia de estilo (propia)

> Recortes de papel 2D con borde blanco, canto gris y grano, parados dentro de un diorama 3D de papel y cartón, como un libro pop-up. Aprobado por Abrahán el 10-dic-2026 («se ve como Paper Mario, es hermoso, ese estilo se tiene que quedar»). Es el estilo 1 de los 4 fijos de su marca (11-dic-2026).
> Motor y plantilla: `4-video/editor-de-video/projects/10dic-papel-v3/` (`PLANTILLA.md`). Muestra con Abrahán: `projects/4-estilos/papel/muestra/` (7.3 s, la escena común de los 4 estilos).

## 1. Qué es y qué no es

- Es un mundo de papel que se arma frente a la cámara: cada pieza se levanta con bisagra, el personaje cae y queda de pie, la luz es suave de estudio.
- **Solo el fondo es 3D** (paredes, piso, ventana, repisa, cuadro). La utilería, los iconos, las tarjetas y los personajes son **recortes de papel planos** (regla de Abrahán del 10-dic). `planta3D`, `tapete3D` y `tripie3D` existen en `diorama.js` pero no se usan.
- No es 3D de plastilina, no es stop motion con fotos, no es vector plano: si no se ve el borde blanco y el canto del papel, no es este estilo.

## 2. Paleta

| Uso | Color |
|---|---|
| Acento de marca (tarjetas, tapete, palabra clave) | rojo `#e5352b` / `#e8333a` |
| Papel y bordes | blanco hueso `#f4f1ea`, canto `#cfc9bd` |
| Ropa de Abrahán | camiseta negra `#24242a` con sombra `#17171b` |
| Fondo | tapiz y madera cálidos; noche azul tras la ventana |

Un solo acento. Nada de dorado, morado ni neón.

## 3. Abrahán como personaje (base)

- `escena/personaje.js` con `LOOKS.abrahan` (en `projects/4-estilos/papel/`): proporción chibi, piel `#ebb892` con sombra `#d89c74`, pelo negro `#17120f` con **raya al centro y fleco de cortina** hasta las cejas (`dibujaPeloRaya`), **sin barba ni bigote**, camiseta negra de cuello redondo con mangas cortas (brazo de piel), pantalón oscuro, tenis blancos.
- Brazos con cinemática inversa de 2 huesos: la mano va a un punto y el codo se acomoda; el brazo nunca se estira. Poses = puntos de mano (`BRAZOS`: abajo, nuca, panza, boton, gesto, gesto2, arriba).
- Nervioso = rasca la nuca por DETRÁS de la cabeza + gota de sudor + temblor. Nunca la mano en la boca.

## 4. Tipo de mundo

Dioramas interiores o exteriores chicos, de una sola habitación o rincón: cuarto de noche con ventana, escritorio, set de grabación. Cabe en un libro abierto. Profundidad corta, cámara cerca.

## 5. Cómo se mueve

- Armado de apertura: cada pieza se levanta con su bisagra en 0.25 s, escalonadas (0.15, 0.45, 0.7 s); el personaje cae al final con un rebote corto.
- Cámara suave (`moverCamara`): empuje lento, nada de giros rápidos.
- Tarjetas de reacción de papel que salen del celular y se acomodan de izquierda a derecha sin cruzarse (`qa_cartas.mjs` tiene que dar 0 y 0).
- Festejo: salto con una vuelta de papel en el aire.
- Texto en pantalla: caja de papel blanco con Inter Black, la palabra clave en rojo, leve rotación.

## 6. Música y efectos

- Música juguetona de la Librería, baja: **Jaunty Gumption** (la del papel aprobado).
- Efectos: hoja de papel (`02-sfx/papel/paper-flick.wav`) en cada pieza que se levanta, al aterrizar y en la vuelta del salto; clic al apretar grabar; zumbido sintetizado del aro + campanita; pop por tarjeta; brillo en el festejo.
- Master -14 LUFS, pico ≤ -1 dBTP medido después del AAC (`comun/master.py`).

## 7. Herramienta

three.js (diorama) + canvas 2D (recortes) en una página con `renderAt(t)`; render cuadro por cuadro con `render.mjs` y Brave. Todo es código: no se genera ninguna imagen. Sonido con `projects/4-estilos/comun/sonido.py papel`.

## 8. Lista de control

- [ ] Se ve el borde blanco y el canto de cada recorte.
- [ ] Solo el fondo es 3D; lo demás es papel plano.
- [ ] Abrahán: raya al centro, fleco de cortina, sin barba, camiseta negra.
- [ ] Ninguna tarjeta se encima ni sale del margen.
- [ ] Texto completo de la escena, palabra clave en rojo, dentro de la zona segura.
- [ ] Audio medido después del AAC.

## 9. Reglas de Abrahán del 11-dic-2026 (a fuego)

- **Entornos que cambian:** el escenario cambia según lo que dice la narración (calle, negocio, casa, oficina, taller...), nunca un solo cuarto fijo con tarjetas u objetos que solo aparecen. Ejemplo aprobado para replicar: `projects/18-24dic-animados/sabado19/escena.js` (5 entornos, cortes con barrido).
- **Detalle:** elementos al nivel del fondo de café del pixel art (fachadas con ventanas, cortinas, macetas, libros con lomos, ventanas vivas con día y noche).
- **Diagramar acciones:** personajes haciendo cosas, causa y efecto, procesos que se ven pasar.
- **Loop de personajes antes de entregar:** hoja de al menos un cuadro por segundo; cada personaje con cabeza, torso, dos brazos y dos piernas completos y bien proporcionados, sin cortes ni deformaciones, y moviéndose (caminar, gesticular, agarrar cosas). Si uno falla, se corrige y se repite el loop hasta que todos pasen. Sentados también llevan las dos piernas (`dosPiernas` en caricatura.js, `piernasSentado` en las escenas de papel).
- **Subtítulos:** estilo del editor a cámara, capa más alta, nunca encima de personajes, caras u objetos importantes, dentro de la zona segura (cámara a ~5 m: pies en y≈1215, subtítulos en y 1340).
- **Música:** vetadas going-quietly, bossa-for-the-boss, piano_rosalita y jazz-comedy-retro. Aprobada: paris. Instrumental con esa vibra, sin repetir la misma pista en días seguidos.
- **Módulo compartido:** `projects/18-24dic-animados/escena/papel-mundo.js` (cuarto, ventanaViva, escritorio, pantallaChat, calleFondo, robot «IA», montarTomas, crearEncima). Martes 22 y jueves 24 v3 lo usan; el sábado tiene su copia propia.
- **Sentado al escritorio:** mesa a 0.6 y asiento a 0.5 (`escritorio()` ya viene así). Con asiento a 0.66 las espinillas salen largas y parece que está parado. Sillón: asiento a 0.4.
- **Insertos (chat, libreta, calendario, celular):** flotan a un lado del personaje, nunca detrás de los títulos (zona y 300-500) ni cortados por el borde; texto del chat a 42-46 px del lienzo para que se lea en el celular.

## 10. La vara aprobada (12-dic-2026)

Abrahán vio los 7 animados del 18 al 24 (`projects/18-24dic-animados/`, entregados en `~/Desktop/Videos Listos/`): «está bastante bien lo que hiciste, las animaciones están excelentes, me gustan mucho». Esa versión es el mínimo para todo animado de papel que siga:
- Escenarios que cambian con la narración (sábado 19: 5 entornos; martes 22: oficina, calle y parque; jueves 24: estudio, terraza y cocina).
- Personajes haciendo acciones visibles (escribir, firmar, caminar, entregar, sentarse), con causa y efecto.
- Loop de personajes pasado (sección 9) antes de entregar.
- Mezcla medida: -14 LUFS, música bajo la voz entre -18 y -20 dB, efectos sin enterrar ni tapar (`sonido_dia.py --medir`).

**Abrahán como personaje (12-dic):** el monito dibujado a mano con código (`personaje-v1-rechazado-12dic/`) fue RECHAZADO: «horrible, ni se parece a mí». El pelo de casco u hongo y la cara genérica de caricatura no se parecen a él. No se usa ni se pule. Camino vigente: el Diseñador de imágenes genera propuestas desde sus fotos reales, Abrahán elige una, y esa hoja se arma por piezas (cabeza, torso, brazos, piernas) como recortes de papel animables. La cara sale de la imagen elegida, nunca de un dibujo hecho de memoria con formas simples.
**Cambio de rumbo (12-dic, más tarde):** las 3 propuestas con imagen generada quedaron peor («muy detalladas»). Abrahán prefiere el monito de papel plano y simple, pero más parecido a él. Base vigente: `projects/18-24dic-animados/personaje/abrahan.js` (v2). Su pelo tiene raya al centro con copete, frente libre en arco, mechones que tocan la punta de las cejas, terminan en puntas a media oreja y dejan ver la oreja. Sus ojos son óvalos negros con ceja recta y gruesa, como los de la demás gente de papel. Nunca casco ni hongo, ni de frente ni de perfil. La v1 queda archivada en `personaje-v1-rechazado-12dic/`.

## Reglas de Abrahán del 12-dic-2026 (a fuego, todos los animados)
- **Fondo vivo todo el tiempo:** mientras se narra, siempre está pasando algo. El escenario cambia, los personajes secundarios hacen su vida (caminan, platican, reaccionan, voltean, toman café, pasean al perro) y los elementos se mueven (cortinas, árboles, coches, vapor, luces, nubes, pájaros, pantallas). Ninguna toma se queda quieta con solo el protagonista; si una toma dura más de 1 s, algo del fondo se mueve.
- **Sin atravesones:** ningún personaje atraviesa muebles, mesas, paredes, objetos ni a otros personajes. Las rutas para caminar van por espacio libre (se marcan antes de animar). Al sentarse, la cadera queda sobre el asiento y las piernas delante de él; al agarrar algo, la mano queda en la superficie del objeto, nunca metida dentro. El orden de capas respeta quién está delante y quién detrás (lo de adelante en el piso, más abajo en pantalla, se dibuja encima).
- **Loop de colisiones:** se suma al loop de personajes. Hoja de un cuadro por segundo más un zoom en cada momento de contacto (sentarse, agarrar, pasar junto a un mueble o a otra persona, cruces entre personajes). Si algo atraviesa o una toma queda quieta, se corrige y se repite.
