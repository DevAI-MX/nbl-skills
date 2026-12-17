# 2D detallado — biblia de estilo (propia, nombre provisional)

> Explicadores verticales hechos con ilustracion vectorial animada por codigo: cada bloque del guion es un mundo dibujado de orilla a orilla (cielo, fondo, objeto heroe, piso), el objeto cuenta literalmente lo que dice la voz, la camara viaja DENTRO de la escena y las escenas casi no se cortan: se transforman por un evento fisico. Encima, solo pastillas cortas y subtitulo karaoke.
> Referencia de OFICIO (no de identidad): la pagina de Facebook **1minutomaslisto** (~4,6 mil seguidores). Analisis completo con vistas, transcripciones y hojas de cuadros: `4-video/canal-youtube/investigacion/referencias/1minutomaslisto/ANALISIS.md` (26-nov-2026) y la revision de movimiento a 8 cuadros/s del 7-dic-2026 (abajo, seccion 0).
> Ya se uso en el canal de Fokko como "estilo vector" (demo `4-video/canal-youtube/videos/demos/vector-petrov/` v1-v3 y el largo 13 en `videos/13-petrov/vector/`); memoria `feedback_fokko_estilo_vector.md`. Prueba con la marca de Abrahan: `4-video/editor-de-video/projects/07dic-prueba-2d-detallado/` (8,6 s).

## 0. Lo medido en la referencia (sus 5 reels con mas vistas)

| Reel | Vistas | Duracion |
|---|---|---|
| Los 5 terremotos que mas vidas se llevaron (ranking del 5 al 1) | 558 mil | 140 s |
| Los primeros 60 segundos de un terremoto (cronometro) | 39 mil | 104 s |
| ¿Y si intentas apagar una IA y no te deja? | 2,8 mil | 70 s |
| 72 horas sin luz | 1,8 mil | 65 s |
| Bosque oscuro (por que el universo esta callado) | 1,6 mil | 65 s |

- La calidad de animacion es IGUAL en los cinco: lo viral lo puso el tema y el formato de conteo (ranking, cronometro); la animacion retiene cuando el tema ya trajo a la gente.
- 720x1280 a 30 cuadros/s. Cortes duros: 6 a 11 en 104-140 s (uno cada 10 a 20 s). Lo demas es una escena viva que cambia.
- Voz tranquila de documental (137 palabras/min), SIN musica: entre frases el audio cae a silencio total. -14,4 LUFS.
- Cuadro a cuadro (puesto 4 del de 558 mil, 32-46 s): entra el mundo nuevo con un corte limpio; la pastilla aparece 0,3 s despues con un desenfoque que se aclara en 2-3 cuadros; a "se vino abajo" el vidrio de la ventana estalla en triangulos que vuelan HACIA la camara, el despertador y el vaso se ladean y caen, una nube de polvo cubre todo el cuadro y de ese polvo sale la escena siguiente (el cuarto en ruinas). La transicion es el evento, no un efecto.

## 1. Esencia, y lo que NO es

- **Un mundo por bloque, no una imagen por frase.** La escena dura de 4 a 20 s y dentro todo se mueve. Llena la pantalla: un objeto chico sobre fondo vacio "se queda muy corto" (rechazo de Abrahan a la v1 de Petrov, 27-nov).
- **El objeto cuenta lo que dice la voz, literal**: "a las 3:42 de la madrugada" = un despertador que marca esa hora; "un golpe seco" = el agua del vaso tiembla. El texto en pantalla es minimo: cifras, lugares, la pastilla de seccion.
- **Objetos con volumen de ilustracion editorial**: degradado de luz a sombra, borde de luz, brillo especular, sombra de contacto, detalle nitido (numeros, estrias, perillas, ventanas). Sin contorno negro.
- **Dibujado con codigo**: formas planas con degradados suaves, patrones generados (ventanas encendidas al azar, puntos que forman continentes), particulas que se mueven todas con la misma ley.
- No es flat de iconos (Lucide, emojis, ilustraciones de banco), no es 3D (Abrahan rechazo la prueba 3D por verse pobre), no es pantalla partida, no es kinetic type: aqui manda la ilustracion, el texto es lo minimo.

## 2. Materiales y render

- **Composicion en dos pisos**: el ESCENARIO de y 0 a ~1190 (en 1080x1920) donde vive el mundo y su objeto heroe, y el PISO de ~1190 hacia abajo (la cubierta de una mesa, el suelo, el agua) donde van los subtitulos. Es la mesa del despertador de la referencia.
- **Capas de profundidad (3 o mas)**: fondo lejano (cielo, edificios lejanos mas apagados), medio (ventana, montanas, cortinas), heroe, y a veces un primer plano desenfocado (solo si se lee como objeto; ver errores).
- **Luz como material**: un haz (de luna, de ventana) en poligono con degradado que respira 0,85-1,0; polvo flotando dentro del haz; halos radiales en lunas, lamparas y pantallas; borde de luz de 2-3 px en el lado que mira a la luz.
- **Texturas de linea** muy tenues (2-4 % de opacidad): papel tapiz, vetas de madera, olas, nieve.
- **Patrones vivos**: ventanas que alguien apaga o prende, estrellas que titilan, LEDs, anillos que pulsan. Siempre con PRNG con semilla (`azar(i)`), nunca `Math.random`.
- **Objeto heroe**: 40 a 60 % del ancho. Se dibuja como el despertador: cuerpo con degradado de volumen, bisel, cara con sombra interior, marcas y numeros nitidos, brillo de cristal en media luna, sombra de contacto difuminada en la mesa.

## 3. Color

- En la referencia cada escena trae su paleta (mar turquesa de dia, cuarto azul de noche, atardecer naranja): asi no se ve monotono.
- **Con la marca de Abrahan (negro, blanco, rojo)** la variacion no sale del tono sino de la LUZ: una escena de noche (negro y grafito, luna blanca, rojo en cortinas y objeto), una de manana (blanco hueso con luz de ventana y laca negra), una de alarma (rojo que inunda). Rojo #e8333a para el objeto que importa y la palabra clave; blanco #f4f4f6; tinta #09090b. Nada de dorado, morado ni azul.
- Con la marca de un cliente: sus colores mandan; las reglas de luz, volumen y capas no cambian.

## 4. Tipografia, pastillas y subtitulos

- **Solo Inter** (marca personal). 800 para pastillas y subtitulos; 900 solo para una cifra grande.
- **Pastillas** arriba, centradas (y 210-370 en 9:16, sin tapar al heroe): capsula oscura translucida (rgba 14,14,17,.86) con borde blanco al 16 %, brillo superior y sombra; texto blanco 56-58 px. La segunda pastilla, mas chica (42 px), roja con brillo rojo, lleva el dato ("SIN PUBLICAR", "MAGNITUD 7,6"). Entran con desenfoque que se aclara + resorte de escala 0,82 a 1 en 0,5 s. La referencia usa letra amarilla dorada: NO se copia.
- **Contadores**: cifra grande en rojo que sube ("+230.000"). Solo con dato real y fuente.
- **Subtitulo karaoke** en el piso, centrado, 1-2 lineas, entre el 72 y el 80 % del alto: las palabras aparecen en su lugar (el renglon ya esta calculado con todas), la que se dice en blanco, las anteriores en blanco al 48 %; entra con un desenfoque de 0,14 s y sube 18 px. **Una sola palabra clave por frase** lleva caja roja con resorte. Nunca dejar una palabra huerfana en la segunda linea: partir en dos frases.

## 5. Calidad de movimiento

- **Nada quieto**: siempre hay polvo, olas, estrellas, ventanas, cortinas que se mecen, anillos. El segundero salta cada segundo con un rebote chico.
- **Algo nuevo cada 2-3 s sin cortar**: una pastilla, un contador, un anillo que pulsa, una etiqueta ("100 KM", "TU CIUDAD").
- **Eventos fisicos con su reaccion**: el despertador suena (vibra a ~23 Hz, el martillo golpea, salen ondas de cada campana, el agua del vaso hace olas), el vidrio estalla, la ladera baja y levanta polvo. Cada evento tiene causa y efecto visibles en otro objeto.
- **Resortes de forma cerrada** con rebase minimo; entradas con desenfoque que se aclara, no con fundido.
- **Motion blur real** solo donde hay velocidad: acumular submuestras en medio cuadro (obturador de 180 grados). En un clavado de camara hacen falta ~28 submuestras en los cuadros mas rapidos; con 5 se ven los numeros repetidos en escalones (ver FALLOS.md, 1-oct).

## 6. Gramatica de camara

| Movimiento | Que expresa | Sirve para |
|---|---|---|
| Empuje lento hacia el heroe (1,00 a 1,06 en el bloque, espacio log) | atencion, tension que sube | toda escena de lectura |
| Paneo/viaje dentro del mismo mundo (del mar a debajo del agua, al mapa, a la ciudad) | contar sin cortar | explicar un proceso por pasos |
| **Clavado dentro de un objeto** (zoom log acelerado hasta que una superficie lisa llena el cuadro) | "entramos a la idea" | pasar de un mundo al siguiente por continuidad |
| Salida desde ese color (el mundo nuevo arranca a 1,6x y se abre a su encuadre con salida suave) | llegar a otro lugar sin corte | el mundo siguiente |
| Temblor que decae | impacto | terremoto, golpe, alarma |
| Evento que tapa el cuadro (polvo, agua, humo, vidrio hacia la camara) | catastrofe, cambio brusco | transicion dramatica |

Reglas: apuntar el clavado a una zona LISA del objeto (no a numeros ni manecillas), para que el cuadro lleno sea de un solo color; el mundo nuevo empieza con ese color encima y lo despeja en 0,4 s. Corte duro solo entre bloques grandes.

## 7. Paleta sonora

- Voz protagonista, tranquila; SIN musica (como la referencia). Si el formato de Abrahan pide musica, va muy baja y con ducking; probarlo contra la version sin musica.
- Efectos pocos y en el cuadro exacto: tic del segundero, timbre del despertador (sintetizado: parciales 2350/3720/5110/6870 Hz golpeados 23 veces por segundo), whoosh largo colocado por su PICO en el clavado, pop suave en cada pastilla, clic en la palabra clave, clic + ping al apretar un boton. Nada de risers.
- Master -14 LUFS, pico bajo -1 dBTP medido despues del AAC.

## 8. Movimientos nativos

- **El reloj que marca la hora dicha.** *Para:* "a las 3:07", "en 6 minutos", "el primer segundo".
- **El objeto testigo**: un vaso, una lampara, una taza que reacciona al evento. *Para:* un golpe, una noticia, una alarma.
- **Ranking con casillas "?"** que se llenan del 5 al 1 (el formato del reel de 558 mil). *Para:* los 5 errores, las 5 herramientas, los 5 casos.
- **Cronometro en pastillas** ("SEGUNDO 0", "SEGUNDO 17", "MINUTO 1"). *Para:* lo que pasa en los primeros 60 s de algo.
- **El clavado**: de la caratula a la manana, de la pantalla del celular a la app, del ojo al cerebro.
- **Anillos de onda** que salen del punto que importa (epicentro, boton de grabar, notificacion).
- **La grafica de remate**: dos barras que prueban la frase final con una sola imagen.
- **Cierre que vuelve al inicio**: el ultimo cuadro es el primero para que el reel se repita sin que se note.

## 9. Errores del medio (ya pagados)

- **Objeto chico en fondo vacio** se ve pobre: llenar de orilla a orilla (v1 de Petrov, 27-nov).
- **Personaje en silueta negra** no funciona; el heroe necesita volumen y detalle (v2 de Petrov).
- **Un primer plano desenfocado con una franja roja** se lee como una raya o un error, no como taza: si no se reconoce desenfocado, se quita (prueba 7-dic).
- **Clavar la camara en el centro del reloj** deja manecillas negras gigantes y el salto a la escena siguiente se nota; apuntar a la zona lisa (prueba 7-dic, se cayo primero en el "10").
- **Motion blur con pocas submuestras** = copias en escalon; subirlas solo en los cuadros rapidos.
- **Pastillas que chocan** con la interfaz del objeto (el contador del celular): bajar el heroe o subir las pastillas antes de renderizar.
- **Palabra huerfana** en el subtitulo ("Solo / una."): partir la frase.
- Las ventanas al azar y las estrellas tienen que salir del PRNG con semilla, o cada cuadro cambia (parpadeo).

## 10. Motor

Lienzo 2D en Brave, todo funcion pura del tiempo: `projects/07dic-prueba-2d-detallado/escena/escena.js` (camara log con clavado, cuarto de noche: ventana con ciudad generada, cortinas, haz de luna con polvo, vaso con agua que ondula, despertador completo; manana: luz de ventana, laca negra con reflejo, celular con visor, boton que se transforma y anillos; pastillas; subtitulo karaoke; desenfoque de movimiento por submuestras). Render: `node render.mjs --chrome="<Brave>" --page=escena/index.html --clip --out=out/video.mp4` (`--sheet`, `--strip` para revisar); sonido: `python3 sonido.py`; mezcla final con ffmpeg (`-c:v copy -c:a aac`). Para escenas SVG con GSAP dentro de HyperFrames, las ayudas de Fokko (polvo, rayos, cordillera, pino, ventanas, globoDePuntos, bokeh, escritorio, sombraContacto) estan en `4-video/canal-youtube/videos/demos/vector-petrov/escenas-v2.js` y `escenas-v3*.js`.

## 11. Espacio de variacion

Tu decides el tema, los mundos, su luz, el objeto que cuenta cada frase, el formato (ranking, cronometro, antes y despues) y la duracion (la referencia gana entre 100 y 140 s; los de 65-85 s se quedaron en 1-3 mil vistas).

- Estructuras: un **ranking del 5 al 1** con la tabla de "?"; **los primeros 60 segundos** de algo contados con pastillas de tiempo; **un dia en la vida** del avatar (3:07 a. m., 9:00, 20:00), un mundo por hora.
- Aperturas: el objeto testigo en silencio y el evento en el segundo 1; una paradoja con la cifra que la prueba; el clavado desde un objeto cotidiano.
- Cierres: la grafica de remate; volver al primer cuadro (bucle); la pregunta personal para comentarios con el mundo del inicio de fondo.

## 12. Abrahán como personaje y el nivel subido (11-dic-2026, estilo 3 de los 4 fijos)

Abrahán quiere 4 estilos fijos (papel, pixel art, 2D detallado y 3D de bloques). En el 2D detallado ahora SÍ hay personaje: Abrahán como protagonista ilustrado, con las mismas reglas de volumen del heroe (nada de silueta negra, que ya falló en Petrov). Muestra: `4-video/editor-de-video/projects/4-estilos/2d/muestra.js` (7.3 s, la escena común: graba nervioso en su cuarto, prende el aro, le llueven reacciones y festeja).

- **Personaje base**: cabeza ancha con mandíbula redondeada, piel cálida media en 3 tonos (`#f3c7a2`, `#e2a77f`, `#b97a55`) con degradado radial; **pelo negro con raya al centro y fleco de cortina** que baja casi a las cejas (dos mechones por lado sobre la frente); cejas rectas y pobladas; ojos café oscuro con párpado relajado; nariz recta de punta redondeada; **sin barba ni bigote**; camiseta negra de cuello redondo y manga corta; jeans azul oscuro; tenis blancos. Sin contorno negro.
- **Cuerpo**: torso de hombros anchos con degradado y luz de borde de las dos fuentes (fría de luna a la izquierda, cálida del aro a la derecha); brazos de cápsula con cinemática inversa de 2 huesos y manga corta; poses = puntos de mano (abajo, nuca, panza, boton, gesto, gesto2, arriba), mezcla con curva suave de 0.26 s.
- **Expresiones** (cambian con la pose): nervioso (cejas de preocupación con la punta interior arriba, boca en zigzag, gota de sudor que baja, temblor), neutra, habla (boca que abre y cierra con dos senos), feliz, grita (ojos cerrados en arco, boca abierta).
- **La luz cuenta la historia**: el cuarto empieza azul de luna; al prender el aro entra una alberca de luz cálida con halo, polvo en la luz y borde cálido en pelo, cara, brazo y torso. El tono azul baja cuando el aro se prende.
- **Mundo**: cuarto de noche lleno de orilla a orilla (ventana con ciudad generada y luna, cortinas rojas que se mecen, repisa con libros, cuadro con círculo rojo, planta en maceta roja, piso de madera con haz de luna, tapete rojo), tripié con aro de luz y celular como objeto heroe.
- **Movimiento**: el cuarto se enciende desde negro en 0.6 s; Abrahán cae con resorte; cámara con empuje lento, golpe de zoom al apretar grabar y apertura al festejar; temblor que decae solo en el aterrizaje del salto; tarjetas de reacción blancas con icono rojo que salen del celular con desenfoque que se aclara; confeti.
- **Texto**: pastilla oscura con Inter 800 y la palabra clave en caja roja con brillo, entra con resorte de escala y desenfoque (sección 4).
- **Sonido**: Lofi suave de la Librería (cuarto de noche) bajo; barrido de entrada, golpe grave al aterrizar, clic, zumbido del aro + campanita, pop por tarjeta, brillo. `projects/4-estilos/comun/sonido.py 2d`.
- **Herramienta**: canvas 2D en Brave, todo código (sin imágenes generadas), render con `render.mjs --png` y master con `comun/master.py`.
- **Pendiente para subir más**: piezas de ropa y pelo con mechones animados (rebote secundario), manos con dedos para gestos, y movimiento de cámara que viaja entre dos mundos sin corte (el clavado de la sección 6).

## Reglas de Abrahán del 12-dic-2026 (a fuego, todos los animados)
- **Fondo vivo todo el tiempo:** mientras se narra, siempre está pasando algo. El escenario cambia, los personajes secundarios hacen su vida (caminan, platican, reaccionan, voltean, toman café, pasean al perro) y los elementos se mueven (cortinas, árboles, coches, vapor, luces, nubes, pájaros, pantallas). Ninguna toma se queda quieta con solo el protagonista; si una toma dura más de 1 s, algo del fondo se mueve.
- **Sin atravesones:** ningún personaje atraviesa muebles, mesas, paredes, objetos ni a otros personajes. Las rutas para caminar van por espacio libre (se marcan antes de animar). Al sentarse, la cadera queda sobre el asiento y las piernas delante de él; al agarrar algo, la mano queda en la superficie del objeto, nunca metida dentro. El orden de capas respeta quién está delante y quién detrás (lo de adelante en el piso, más abajo en pantalla, se dibuja encima).
- **Loop de colisiones:** se suma al loop de personajes. Hoja de un cuadro por segundo más un zoom en cada momento de contacto (sentarse, agarrar, pasar junto a un mueble o a otra persona, cruces entre personajes). Si algo atraviesa o una toma queda quieta, se corrige y se repite.
