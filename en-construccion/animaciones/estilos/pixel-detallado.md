# Pixel art detallado (anuncio / gancho de reel), propio

> Ganchos de reel y anuncios en pixel art de juego indie moderno: el creador hecho sprite, mundos con cielos tramados, letreros que cuentan la historia, cifras que suben y subtítulos en fuente pixel palabra por palabra. Una escena por idea, saltos de mundo rápidos y la voz manda.
> Referencia medida (11-dic-2026): reel de @naza.gamero `https://www.instagram.com/p/DgxQmBMMWd_/`. Copia local y cuadros: `4-video/editor-de-video/projects/pixel-art/refs/`. Se toma la gramática, no los dibujos.
> Prueba propia: `4-video/editor-de-video/projects/pixel-art/prueba/` (mundo 100 % código + sprite de Abrahán).

## 1. Qué es y qué no es

- **Es:** un gancho de 6 a 10 s en pixel art de alta densidad, encima de una voz en off. El protagonista es el creador mismo, en sprite. Después del gancho, el reel corta a cámara (en la referencia, a los 9.3 s).
- **No es** el RPG de 16 bits de `pixel-rpg.md`: no hay cajas de diálogo, menús ni paleta indexada estricta. Tampoco lleva CRT, scanlines ni grano.

## 2. Lo que se midió en la referencia (cuadro por cuadro)

| Aspecto | Medida |
|---|---|
| Duración del pixel art | 0 a 9.3 s de un anuncio de 71 s; luego corta a cámara |
| Rejilla | lienzo nativo de **unos 120×213 px escalado ×9** (bloques de 9 px). La rejilla no es perfecta y la compresión la ensucia un poco |
| Color | cientos de tonos por compresión, pero el arte lee como unos 30 o 40 colores: cielo en 5 o 6 bandas con **tramado ordenado tipo ajedrez**, carretera con ruido de 2 o 3 grises y arena con puntos |
| Personaje | unos 40×64 px nativos, retrato fiel del creador: lentes, audífonos, barba, chamarra. Contorno oscuro y 3 a 4 tonos por material con luz cálida lateral. Va de pie en 3/4 señalando; el señalar apunta al letrero y al texto |
| Animación del personaje | casi quieto: **parpadeos** (a los 1.5 y 3.6 s), boca y cabeza con microgestos. El sprite no camina. En la escena 2 va **montado en un cohete** que entra con su propia estela |
| Mundo 1 (0 a 4.3 s) | carretera en el desierto al atardecer: sol con halo tramado, mesas, cactus y **letrero-calendario** que cambia de página (AÑO 2 → AÑO 3). Lleva un **caracol** en la carretera con cifras que suben (20K → 150K), que dice "lento" sin palabras. Las rayas de la carretera avanzan hacia cámara |
| Transición (4.3 a 5.3 s) | el cohete arranca y la cámara **sube en vertical** con líneas de velocidad, del atardecer al espacio. Lleva un whoosh |
| Mundo 2 (5.3 a 9.3 s) | espacio: estrellas, planeta con anillo, luna. **Ventana de UI retro** («WEBINAR EN VIVO» en barra naranja) con el retrato pixel de la creadora; luego una cifra que cuenta de 206K a 296K, barras que crecen y la etiqueta «1 EVENTO» |
| Texto | fuente pixel propia en mayúsculas, blanca con contorno negro grueso y la **cifra o palabra clave en naranja**. Entra **palabra por palabra** con la voz, debajo del personaje; cada frase nueva limpia la anterior |
| Sonido | la voz manda, la música va abajo y hay whoosh en la transición. Los efectos son pocos |

## 3. Cómo se hace ese nivel en la práctica (fuentes)

- **Tiempos:** los idles de pixel art van de 4 a 12 fps. Una respiración es 1 px arriba y abajo en 2 cuadros lentos (200 a 400 ms). El parpadeo es un solo cuadro con los ojos cerrados cada pocos segundos. El pelo y la ropa se atrasan 1 px respecto del cuerpo. Fuentes: [SLYNYRD Pixelblog 8](https://slynyrd.com/blog/2018/8/19/pixelblog-8-intro-to-animation), [tutorial de idle en itch.io](https://itch.io/blog/559673/pixel-art-idle-cycle-animation-tutorial), [Sprite-AI: cómo animar pixel art](https://www.sprite-ai.art/guides/how-to-animate-pixel-art), [¿cuántos cuadros necesita un sprite?](https://dev.to/nitin_808a59e08de0d0385ab/how-many-frames-does-a-sprite-animation-need-24k9).
- **Aseprite** es la herramienta de los artistas: capas y cels enlazados (los ojos en su capa para parpadear aparte), etiquetas por animación y duración por cuadro. Doc: [animación en Aseprite](https://mintlify.com/aseprite/aseprite/concepts/animation).
- **Generado contra hecho a mano:** con Nano Banana y modelos parecidos se arman hojas de sprites manteniendo el personaje si se ancla una imagen de referencia. Los cuadros sueltos se ven bien, pero el movimiento sale irregular. Además hay que revisar la rejilla, la transparencia y la paleta en un editor de pixeles. Fuentes: [hojas de sprites con Nano Banana (Rosebud)](https://rosebud.ai/blog/how-to-create-a-sprite-sheet-with-ai-using-google-gemini-and-nano-banana-easy-guide), [prueba real en Unity (DEV)](https://dev.to/kenjidev9662/practical-workflow-for-ai-pixel-art-gemini-2d-animation-experiment-21le), [consistencia con Gemini (Google codelab)](https://codelabs.developers.google.com/gemini-consistent-imagery-notebook), [aviso de CapCut sobre limpiar la rejilla](https://www.capcut.com/features/nano-banana-2-5-pixel-art).
- **Escalar sin perder nitidez:** siempre a un **múltiplo entero** con vecino más cercano (`scale=iw*8:ih*8:flags=neighbor`). Con proporciones no enteras los pixeles salen de tamaños distintos. Fuentes: [integer scaling](https://tanalin.com/en/articles/integer-scaling/), [escalador de ffmpeg](https://ffmpeg.org/ffmpeg-scaler.html), [algoritmos de escalado de pixel art](https://en.wikipedia.org/wiki/Pixel-art_scaling_algorithms).
- **Hipótesis, no dato:** por lo irregular de su rejilla y los microgestos fuera de rejilla, la referencia parece imagen generada con IA y animada encima (parallax, capas, cifras), no cuadro por cuadro en Aseprite. No está confirmado.

## 4. Nuestra receta (qué hace el código y qué se genera)

| Parte | Cómo | Por qué |
|---|---|---|
| Lienzo | **135×240 nativo ×8 = 1080×1920 exacto**, un búfer `ImageData` presentado con `imageSmoothingEnabled=false` | sale más fino que la referencia (×9) y el escalado es entero |
| Cielo, sol, nubes, mesas, suelo, carretera, letreros, estrellas, planetas, UI retro, cifras, partículas | **código** (`prueba/pixel.js` + `escena.js`): bandas con Bayer 4×4, borde iluminado del lado del sol, estratos, ruido con semilla y perspectiva por filas | determinista, editable y sin costo. Cualquier palabra o cifra del guion se cambia en segundos |
| Fuente | **fuente pixel propia 5×7** en `pixel.js`, con acentos y Ñ, contorno de 8 vecinos y sombra de 1 px | nada ajeno; los acentos del español salen bien |
| Personaje con la cara de Abrahán | **Codex** (imagen generada a partir de `maestra.png` y `hoja-real.jpg`, fondo magenta), luego **ajuste a la rejilla**: detectar el bloque, muestrear el centro de cada bloque y reducir la paleta. Una segunda imagen con los ojos cerrados da el parpadeo | a mano en código no llega al parecido. Nunca Higgsfield. Nano Banana 3 es la alternativa si Codex no da el parecido |
| Animación del personaje | **código**: respiración de 1 px a ~1.6 Hz, parpadeo de 0.12 s cada 2 o 3 s y salto de 1 px al entrar. El sprite anima a 12 fps y la cámara y las partículas a 30 | así lo hace la referencia: el personaje casi quieto y el mundo vivo |
| Poses extra (señalar, sobre el cohete, festejar) | una imagen Codex por pose, con el mismo ajuste a rejilla | cada pose nueva cuesta una generación; se piden juntas |

## 5. Reglas del estilo

1. Todo vive en la rejilla: nada se dibuja fuera del búfer nativo, ni siquiera el texto. Las posiciones son enteras.
2. Degradados solo con tramado ordenado. Nunca con alfa ni desenfoque. **Excepción (11-dic):** en el piso y en todo lo que rodea a un personaje, la luz y la sombra van en tonos PLANOS (bandas o elipses de un solo tono), nunca tramadas: la trama de puntos alrededor del sprite hace que se vea semitransparente (le pasó al señor y al perro del café). El tramado se queda en cielos, halos lejanos y follaje.
3. La luz viene de un lado fijo por escena, con borde claro de ese lado en todo: mesas, postes, cactus y personaje.
4. Una idea por mundo y de 2 a 3 mundos por gancho. El cambio de mundo se hace con un movimiento de cámara vertical u horizontal y líneas de velocidad, nunca con un fundido.
5. Las cifras y las palabras clave van **en el mundo** (letrero, contador, ventana de UI) **y** en el subtítulo, en naranja. En la marca personal el acento es **rojo** (`#e5352b`), no naranja.
6. El subtítulo va palabra por palabra con la voz, en la fuente pixel, centrado y debajo del personaje, sin pasar de y≈1500 px de la zona segura.
7. El personaje casi no se mueve: lo vivo son los parpadeos, la respiración y lo que pasa alrededor (rayas, polvo, pájaros, rodadora, cifras).
10. **Pose según la acción (11-dic, Abrahán: «no sé por qué está apuntando al frente siempre»).** Cada escena usa la pose de lo que hace: caminar con los brazos sueltos, empujar la puerta, estirar las manos para recibir, sostener la taza, grabarse con el celular, escribir en la laptop, festejar. Solo señala si la escena lo pide, y nunca repite la misma pose fija en dos escenas seguidas.
11. **Ningún elemento del fondo cruza por encima de un personaje.** Lo de la capa del frente (copas de árbol, hidrantes, hojas) vive arriba de las cabezas o abajo de los pies.
8. Nada inventado: las cifras salen del guion. Si falta una, va `[PENDIENTE]` en el letrero.
9. Sonido: la voz arriba; chiptune original sintetizado abajo (la Librería no trae chiptune); un blip de 8 bits por palabra o por cifra; whoosh en el cambio de mundo; ambiente (viento o espacio) muy bajo. Master a -14 LUFS, pico ≤ -1 dBTP.

## 6. Lista de control antes de entregar

- [ ] La hoja de cuadros a 1:1 muestra bloques de 8 px exactos, sin pixeles intermedios ni borrosos.
- [ ] El personaje se reconoce como Abrahán: raya al centro con fleco de cortina, sin barba y complexión atlética, delgado-fuerte (no fisicoculturista: hombros, brazos y pecho normales).
- [ ] Cada escena tiene su pose y ninguna pose fija se repite en dos escenas seguidas.
- [ ] Ningún personaje se ve semitransparente: sin trama de puntos a su alrededor ni líneas del fondo cruzándolo.
- [ ] El fondo está al nivel del café aprobado (sección 6c).
- [ ] Cielo y halos con tramado y no degradados lisos.
- [ ] Cada palabra del subtítulo coincide con la voz; las tildes y la Ñ se dibujan.
- [ ] Ninguna cifra inventada.
- [ ] Hay vida en cada momento: algo se mueve en cada segundo.
- [ ] Audio medido después del AAC.

## 6b. Segundo mundo hecho (11-dic-2026): el cuarto de grabación

Muestra de los 4 estilos: `4-video/editor-de-video/projects/4-estilos/pixel/muestra.js` (7.3 s). Cuarto de noche en 135×240: tapiz de rayas con sombra tramada en las esquinas, ventana con estrellas que titilan, luna y ciudad con ventanas que se prenden, repisa con libros y cuadro con círculo rojo, planta en maceta roja que se mece a 2 fps, piso de tablones, tapete rojo, tripié con aro de luz y celular. Las piezas caen a su lugar en pasos enteros; Abrahán cae y tiembla de nervios con gota de sudor; al prender el aro entra una luz cálida TRAMADA (Bayer, nunca alfa) que aclara lo cercano y el lado derecho del sprite; tarjetas de reacción pixel (corazón, comentario, seguidor) salen del celular; festeja con un sprite de brazos arriba, salto y confeti pixel. Texto común en dos renglones a escala 2 (el ancho de 135 px no da para uno). La tilde es diagonal de 2 pixeles (un solo punto se lee como «İ»).
- Sprites de Codex ajustados a la rejilla: `spr.png` (37×61, señalando, 3/4), `spr_festeja.png` (36×62, brazos arriba), `spr_ojos.png` (parpadeo hecho en código: los pixeles de los ojos con el tono de párpado).
- Sonido: chiptune original + efectos de 8 bits sintetizados (caída de piezas, aterrizaje, botón, arpegio del aro, moneda por reacción, fanfarria del salto). `projects/4-estilos/comun/sonido.py pixel`.

## 6c. Nivel de fondo aprobado (11-dic-2026, Abrahán: «así me gusta más, bien»)

El café de `4-video/editor-de-video/projects/pixel-art/prueba2/escena.js` es el piso de calidad para todo fondo pixel. Lo que lo hace:
- **Tres capas con parallax** (`enCapa(dx, f)`): fondo lento (cielo, ciudad lejana, vista por la ventana), media a la velocidad de la cámara (muros, barra, repisas) y frente más rápida (hojas, macetas), que nunca cruza a los personajes.
- **Materiales con 3 a 4 tonos y desgaste:** ladrillo con tono por pieza, canto de luz arriba y piezas gastadas; yeso con manchas; madera con vetas; losetas con tono por pieza y junta oscura.
- **Objetos que cuentan el lugar**, cada uno con su luz y su sombra: frascos de grano, bolsas, tazas de colores en repisa, pizarra del menú legible, máquina de café con vapor, foquitos, plantas colgantes, mesita con taza humeante.
- **Vida en todo momento:** vapor, foquitos que titilan, plantas que se mecen, coches y gente por la ventana, reflejo que cruza el vidrio.
- **Luz plana junto a los personajes** (regla 2): charcos de luz como elipses de un tono y sombras de contacto en franjas.
Aplicado igual en la calle de día (azoteas con tinaco y antena, cable con pajaritos, ventanas con jardinera, cortina, minisplit, gato, tiendita con cortina a medio subir, toldo, vitrina con su interior, caballete, palomas que vuelan cuando él se acerca, copa de árbol e hidrante al frente), en la noche con lluvia (azoteas con antena que parpadea, ventanas con cortina y tele, neón con resplandor plano, vitrina surtida, balcón con barandal y macetas, farol con cono plano, aro de luz en tripié, reflejos en rayitas sobre el piso mojado) y en el cuarto (librero, reloj con segundero, cuadro rojo, foquitos, ventana con cortinas y gotas, escritorio alto con laptop, tapete y perrito).

## 6d. Personaje Abrahán v2 (11-dic-2026)

- Abrahán: «mi personaje está como muy mamado. Sí estoy fuerte, pero te pasaste». La complexión es atlética y delgado-fuerte: hombros 2 bloques más angostos, brazos 1 bloque más delgados, pecho plano y cuello normal. Cara, pelo, ropa y paleta, iguales.
- Sprites en `pixel-art/prueba2/`: `pose_pie`, `pose_puerta`, `pose_recibe`, `pose_taza`, `pose_graba`, `pose_escribe`, `pose_festeja` (todas en 3/4 a la derecha, 61 px de alto) y `camina0..3` (perfil). Órdenes de Codex en `prueba2/codex/orden_P1.txt` y `orden_W2.txt`, con el sprite viejo ×22 y dos fotos reales adjuntos. El parpadeo sale de `ojos.js` (pixeles de los ojos con el tono de piel). Los sprites viejos (musculosos y señalando) quedaron en `prueba2/archivo_sprites_v1/`.

## 7. Qué falta para igualar la referencia (pendiente)

- Más poses del personaje: ya están las 7 de la sección 6d. Faltan nervioso (mano en la nuca), hablando a cámara, sobre el cohete y de espaldas: una generación de Codex por pose. A 37×61 el parecido es «regular» (dicho por el agente de Codex): para más parecido, sprite más grande (~48×80) en tomas cercanas.
- El segundo mundo (espacio con ventana de UI y contador) todavía no está en la prueba; todo es código, así que se arma igual que el desierto.

## Reglas de Abrahán del 12-dic-2026 (a fuego, todos los animados)
- **Fondo vivo todo el tiempo:** mientras se narra, siempre está pasando algo. El escenario cambia, los personajes secundarios hacen su vida (caminan, platican, reaccionan, voltean, toman café, pasean al perro) y los elementos se mueven (cortinas, árboles, coches, vapor, luces, nubes, pájaros, pantallas). Ninguna toma se queda quieta con solo el protagonista; si una toma dura más de 1 s, algo del fondo se mueve.
- **Sin atravesones:** ningún personaje atraviesa muebles, mesas, paredes, objetos ni a otros personajes. Las rutas para caminar van por espacio libre (se marcan antes de animar). Al sentarse, la cadera queda sobre el asiento y las piernas delante de él; al agarrar algo, la mano queda en la superficie del objeto, nunca metida dentro. El orden de capas respeta quién está delante y quién detrás (lo de adelante en el piso, más abajo en pantalla, se dibuja encima).
- **Loop de colisiones:** se suma al loop de personajes. Hoja de un cuadro por segundo más un zoom en cada momento de contacto (sentarse, agarrar, pasar junto a un mueble o a otra persona, cruces entre personajes). Si algo atraviesa o una toma queda quieta, se corrige y se repite.
