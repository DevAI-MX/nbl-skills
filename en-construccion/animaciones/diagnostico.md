# Skill de animaciones para Nomad: diagnóstico (12-dic-2026)

Lo escribió el Editor de animaciones. Todo sale de leer los archivos de la computadora de Abrahán; lo que no pude comprobar va como [PENDIENTE]. En esta fase no se tocó ninguna skill.

Rutas cortas que uso abajo:
- `MD` = `~/.claude/skills/motion-design/`
- `EV` = `~/Documents/ProyectosClaude/4-video/editor-de-video/`
- `PR` = `EV/projects/`

## La idea en tres líneas

1. Hoy no hay una «skill de animación» que se pueda regalar. Hay una biblioteca de guías de estilo (`MD/estilos/`) más proyectos sueltos en `PR/`, cada uno con su propio código.
2. Cada video lo escribe Claude a mano: un archivo `escena.js` de 300 a 800 líneas por video, a partir de plantillas, con revisiones cuadro por cuadro. El sábado 19, por ejemplo, tiene 798 líneas.
3. Para que otra persona lo use, hay que juntar el motor en una sola carpeta, quitar a Abrahán como personaje fijo, resolver licencias y música, y escribir el arranque con datos como piden las skills del catálogo de Nomad (`docs/contrato-de-skills.md`).

---

## 1. Estilos que tenemos

### 1a. Los estilos con los que ya hicimos videos

Las medidas de «Peso de render» son las que vi en esta sesión al sacar los clips de 13 s de la demo de Nomad, en esta Mac (chip M, 16 GB). Un video de 60 s es unas 4.6 veces más.

**Papel (libro pop-up, tipo Paper Mario)**
- Qué es: personajes y utilería de papel recortado con borde blanco, dentro de un cuarto o una calle en 3D de papel y cartón. Usa three.js.
- Estado: **aprobado**. Lo aprobó el 10-dic («se ve como Paper Mario, es hermoso»). El 12-dic dijo de los animados del 18 al 24 «las animaciones están excelentes». Su monito v2 quedó aprobado el 12-dic.
- Video de muestra:
  - `PR/18-24dic-animados/out/sabado19_final.mp4`, `martes22_final.mp4`, `jueves24_final.mp4` y `viernes18_final.mp4`.
  - Demo: `PR/4-estilos/demo-nomad/out/final/demo-papel.mp4`.
- Peso de render: unos 31 ms por cuadro. Es medio.
- ¿Sirve tal cual para otra persona? No. El protagonista es Abrahán: `escena/abrahan-persona.js` y `personaje/abrahan.js`, con su pelo y su ropa. El motor común (`papel-kit.js`, `papel-mundo.js`, `gente.js`, `papel-animales.js`) sí se reusa.

**Pixel art detallado**
- Qué es: el creador hecho sprite de juego indie, con mundos detallados en código. Lienzo de 135×240 escalado ×8.
- Estado: **en prueba**. El 11-dic dijo «no está mal». Aprobó los personajes y el fondo de la cafetería («así me gusta más»), y pidió más detalle en los demás fondos.
- Video de muestra:
  - `PR/4-estilos/demo-nomad/out/final/demo-pixel.mp4`.
  - `PR/4-estilos/out/pixel_final.mp4`.
  - Referencia medida: `PR/pixel-art/refs/ref-dgxqmbmmwd.mp4`.
- Peso de render: unos 8 ms por cuadro. Es el más ligero.
- ¿Sirve tal cual? No. Los sprites de Abrahán se hicieron con Codex y se ajustaron a la rejilla, una generación por pose (`MD/estilos/pixel-detallado.md` §6). Otra persona necesita sus propios sprites. El mundo sí se reusa.

**2D detallado**
- Qué es: ilustración vectorial con degradados y volumen, dibujada con código, sin contorno negro. La referencia de oficio es la página 1minutomaslisto.
- Estado: **en prueba**. El nombre todavía es provisional (`MD/estilos/2d-detallado.md`). Se usó en el canal de Fokko. En la demo, Abrahán corrigió dos cosas: los fondos quietos y los ojos rasgados.
- Video de muestra:
  - `PR/4-estilos/demo-nomad/out/final/demo-2d.mp4`.
  - `PR/07dic-prueba-2d-detallado/out/final.mp4`.
- Peso de render: unos 29 ms por cuadro. Es medio.
- ¿Sirve tal cual? No. El personaje está dibujado con los rasgos de Abrahán dentro de `demo-nomad/2d.js`.

**3D de bloques**
- Qué es: personaje y mundo de bloques 3D redondeados, con luz de estudio y la cara pintada sobre el bloque.
- Estado: **personaje aprobado** el 10-dic («el personaje 3D está bien»). El estilo completo con mundos y escenas sigue en prueba (`MD/estilos/bloques-3d.md`).
- Video de muestra:
  - `PR/18-24dic-animados/out/miercoles23_final.mp4`.
  - `PR/4-estilos/demo-nomad/out/final/demo-3d.mp4`.
  - `PR/10dic-bloques-prueba/out/bloques_final.mp4`.
- Peso de render: unos 21 ms por cuadro, y más cuando hay muchas sombras. Es medio. Usa la tarjeta de video (WebGL).
- ¿Sirve tal cual? Casi. El personaje es de bloques, así que cambiar pelo, piel y ropa es cambiar colores y tamaños, sin generar imágenes.

**Explicador 2D plano (calcado de una referencia)**
- Qué es: dos personajes planos en una oficina de noche. Se calcó de @bythegenmedia.
- Estado: lo cubre el «excelentes» del 12-dic sobre los animados del 18 al 24. No tiene guía de estilo propia.
- Video de muestra: `PR/18-24dic-animados/out/domingo20_final.mp4`.
- Peso de render: [PENDIENTE].
- ¿Sirve tal cual? No. Está hecho para ese guion y esa referencia.

**Motion de objetos y paneles (calcado de una referencia)**
- Qué es: una barbería oscura con objetos que cuentan la idea. Se calcó de @fvayas.
- Estado: igual que el anterior, lo cubre el «excelentes» del 12-dic. No tiene guía de estilo propia.
- Video de muestra: `PR/18-24dic-animados/out/lunes21_final.mp4`.
- Peso de render: [PENDIENTE].
- ¿Sirve tal cual? No. Está hecho para ese guion.

**Pruebas del 10-dic que quedaron sin decisión: «papel RPG», «libreta» y «miniatura»**
- Qué son: variantes de papel y 3D que se hicieron antes de fijar los 4 estilos.
- Estado: [PENDIENTE]. No encontré en la memoria si Abrahán las aprobó o las descartó.
- Video de muestra:
  - `PR/10dic-papel-rpg/out/papel_rpg_v2_final.mp4`.
  - `PR/10dic-estilos-3d/out/libreta_final.mp4` y `miniatura_final.mp4`.
- Peso de render: [PENDIENTE].
- ¿Sirve tal cual? [PENDIENTE].

### 1b. Las demás guías de estilo de `MD/estilos/`

Hay 51 guías («biblias») más el índice `ESTILOS.md`. 43 vienen de lemo-opuscar (licencia MIT, `MD/referencias/lemo-LICENSE`) y 8 son propias.

**Las 8 propias:**
- **papel, pixel-detallado, 2d-detallado y bloques-3d:** las de arriba.
- **codigo-prime:** fue aprobada en su promo del 29-sep. El proyecto está muerto: no se regala.
- **linea-minima** (estilo Dan Koe): tiene librería en `EV/motion/minimal/` y serie de ejemplo en `EV/serie-minimal/`. Estado [PENDIENTE].
- **limpio-blanco** (pantalla partida sobre blanco): tiene librería en `EV/motion/limpio/` y ejemplo en `EV/edits/split-blanco-ia/`. Estado [PENDIENTE].
- **editorial-capas:** el nombre es provisional. Se estudió en `PR/08dic-estilo-capas/`. Estado [PENDIENTE].

**Las 43 de lemo-opuscar:** hd-2d, pixel-rpg, art-deco, ascii-crt, backrooms, blueprint, brick-toy, cel-anime-80s, crayon-book, dark-keynote, dataviz, engraving, game-show, glass-product, halftone-dossier, hologram-hud, impasto, ink-wash, iso-infographic, living-screencast, lowpoly-island, microgame, midcentury-toon, one-line, paper-lantern, paper-popup, papercut-red, pictogram-motion, risograph, rubber-hose, scifi-toon, shadow-puppet, silent-film, silkscreen-poster, spy-titles, stained-glass, swiss-motion, tilt-shift, ukiyoe, urban-sketch, watercolor, whiteboard y woodcut.
- **Estado:** sin probar. No hay ningún proyecto en `PR/` que use hd-2d ni pixel-rpg. La única mención está en una copia archivada de la guía de pixel-detallado, que aclara que no es el RPG de `pixel-rpg.md`.
- **Están en inglés:** son descripciones de cómo se ve cada estilo, no motores. Para usar una hay que escribir el código desde cero.
- **Peso de render:** depende de cada una. [PENDIENTE] hasta probarlas.
- **¿Sirven para otra persona tal cual?** Como texto de referencia sí, porque la licencia MIT lo permite si se conserva el aviso. Como estilo listo para producir, no.

---

## 2. Cómo trabaja hoy, paso a paso

El ejemplo es el flujo de los narrados del 18 al 24 (`PR/18-24dic-animados/`), que es el más completo. Cada paso trae la herramienta que usa y su ruta.

**1. Guion**
- Sale de la célula de copy como texto plano: `guiones/<dia>.txt`.
- Se escribe un estimado de tiempos para empezar las escenas antes de tener el audio: `estimar.py` (21 letras por segundo), que deja `voz/<dia>.js` con `estimado: true`.

**2. Narración**
- Abrahán graba una toma larga con todos los días: `narraciones-19-24dic.mp4`.
- `transcribir_todo.py` la transcribe completa con mlx-whisper large-v3-turbo, con tiempos por palabra.
- `partir.py` la corta por día:
  - De cada frase usa la última toma buena, según rangos revisados a mano.
  - Recorta los silencios de más de 0.2 s a 0.12 s.
  - Pasa los tiempos de la transcripción completa a cada día.
- Para un audio suelto hay otro camino: `transcribir.py <dia> <audio>`.

**3. Limpieza de voz**
- `limpiar_dias.py` llama a `limpiar_voz()` de `PR/10dic-lote/comun.py`.
- Usa DeepFilterNet3 (con `uvx`, Python 3.11 y torch 2.0.1) más el filtro `highpass 75 Hz, lowpass 15 kHz`, y nada más. Es regla de Abrahán del 11-dic.

**4. Escenas**
- Claude escribe `<dia>/escena.js` a mano. Cada momento se amarra a una frase de la voz con `cue('frase')`, y si la frase no empata entera el render se detiene.
- Usa el motor común de `escena/`:
  - `papel-kit.js` y `papel-mundo.js`: mundos.
  - `gente.js`: personas genéricas.
  - `papel-animales.js`: gato, perro y aves, nuevo del 12-dic.
  - `papel-objetos.js`.
  - `voz.js` y `subs-camara.js`.
- Antes de escribir se lee la guía del estilo (`MD/estilos/<estilo>.md`).

**5. Personaje**
- Papel: `personaje/abrahan.js` (v2 aprobado) y `escena/abrahan-persona.js`, con brazos de cinemática inversa y poses. Los secundarios salen de `gente.js`.
- Pixel: sprites de Codex ajustados a la rejilla (`PR/pixel-art/prueba2/`).
- 2D: el dibujo va dentro de cada escena.
- 3D: bloques en `escena/demo.js` y `muestra.js`.

**6. Subtítulos**
- `subs-camara.js` los pinta dentro del cuadro, en la capa más alta.
- Usa Inter SemiBold de 69 px con contorno de 4.8 px, en grupos de 1 a 2 palabras, literales del audio.
- Van al centro (y 1100) y se suben o bajan por tramos para no tapar caras, siempre dentro de y 260 a 1400.

**7. Render**
- `render.mjs` abre la página en Chrome sin ventana (aquí Brave, con `CHROME_PATH`) y saca cuadro por cuadro a 30 fps. Usa puppeteer-core 25.11 y three 0.160.
- `render_dia.sh` encadena todo:
  1. `momentos.mjs` (lee los momentos de cada efecto).
  2. Los cuadros.
  3. El MP4 con ffmpeg (libx264, crf 16).
  4. El sonido.
  5. El master.

**8. Sonido y música**
- `sonido_dia.py`:
  - La voz manda.
  - La música va baja y se agacha cuando él habla.
  - Cada momento de la escena lleva su efecto, en la palabra exacta.
- La música y los efectos salen de `~/Documents/Libreria Edicion/` (catálogos en `_catalogos/musica.csv` y `sfx.csv`). Si falta un efecto, se baja con `motion/openverse.py`, solo CC0.

**9. Master**
- `master.py` deja todo a -14 LUFS con pico de -1 dBTP o menos, medido después del AAC.
- La demo usa `EV/motion/entregar.py`.

**10. Revisión (QA)**
- Herramientas:
  - `render.mjs --sheet` (hoja de cuadros), `--strip` (todos los cuadros de un tramo), `--crop` y `--crop-at` (zoom fijo en un punto del mundo).
  - `hoja_video.sh` para el video ya hecho.
- Loops que se pasan:
  - **Extremidades:** al menos 1 cuadro por segundo, cada personaje con cabeza, torso, dos brazos y dos piernas, y en movimiento. Regla del 11-dic.
  - **Colisiones:** zoom en cada contacto. Regla del 12-dic.
  - **Movimiento constante:** fondo vivo, nunca una toma quieta. Regla del 12-dic.
  - **Zona segura:** lo importante va centrado en y≈960, entre y 420 y 1500.
  - **Subtítulos:** que no tapen nada y vayan en la capa más alta.
  - **Mezcla:** cada efecto, medido contra la música en su punto más fuerte: entre -10 y +3 dB, o entre -12 y -3 dB en estilos sutiles (`motion/escuchar.py`, según la skill motion-design).
- Las reglas están en la memoria (`personajes-loop-extremidades.md`, `subtitulos-animados.md`, `imagenes-centradas-zona-segura.md`, `animados-musica-y-sfx.md`) y al final de cada guía de estilo.

**11. Entrega**
- El MP4 final queda en `out/<dia>_final.mp4` y la hoja de cuadros junto a él.
- Se avisa al Master Chief. Publicar lo hace solo «7. Publicación».

**Lo que hoy no es automático:**
- Las escenas las escribe Claude, video por video.
- Los rangos de las tomas buenas se revisaron a mano (`partir.py`).
- La elección de música es criterio de Abrahán.
- Las revisiones se hacen mirando hojas.

**Ojo con el motor:** los animados del 18 al 24 y la demo no usan HyperFrames. Usan el render propio `render.mjs`, que viene del módulo kinetic-reel (MIT). HyperFrames solo se usa en la ruta de promos de `motion-design` (`EV/motion/`).

---

## 3. Cómo trabajará junto con otras skills

**content-scripter y syk-guionista (guiones)**
- Recibe: el guion en texto plano, que es lo que lee `estimar.py`.
- Entrega: nada.
- Lo que falta:
  - Ninguna de las dos está en el catálogo de Nomad: son agentes de Abrahán en `~/.claude/agents/`.
  - syk-guionista escribe con voz rioplatense (`sistema-de-contenido-syk`), y el contenido de Nomad va en español de México.
  - Hace falta definir un formato de guion para animado: frases cortas, y por frase, qué pasa en pantalla.

**narrativa-de-marca (`~/.nbl-skills/marca.md`)**
- Recibe: personaje, voz y a quién ayuda, para el tono y los ejemplos de las escenas.
- Entrega: nada; según el contrato, solo esa skill escribe `marca.md`.
- Lo que falta:
  - Leerlo en el arranque.
  - En esta Mac no existe `~/.nbl-skills/`, así que el formato no lo probé aquí; lo saqué de `plantilla-marca.md`.

**editor-dopaminico**
- Recibe:
  - La receta de limpieza de voz.
  - Los cortes de silencio (`scripts/cortes.py`).
  - La transcripción con Whisper (mlx en Mac, `openai-whisper` en Windows, según su `references/windows.md`).
  - La revisión de subtítulos (`scripts/revisar_subtitulos.py`).
  - El QA del master (`scripts/qa_master.py`).
- Entrega: no le entrega nada. Su alcance dice que los motion graphics puros sin persona a cámara no los hace ninguna skill del catálogo, así que la de animación llena ese hueco.
- Lo que falta:
  - Decidir si la animación llama a sus scripts o trae su copia.
  - Su receta de subtítulos para el estilo dopamínico pide «sin contorno» y la de animados usa contorno de 4.8 px: hay que elegir.

**hyperframes**
- Recibe: solo si se decide usarlo como motor de las promos.
- Entrega: nada.
- Lo que falta:
  - Hoy los 4 estilos no lo usan.
  - Es de HeyGen, licencia Apache-2.0 (versión 0.7.110 en la caché de npm): se puede usar y redistribuir con su aviso.
  - Pedirlo como requisito suma instalación sin necesidad.

**media-use**
- Recibe: podría dar música, efectos y voz.
- Entrega: nada.
- Lo que falta:
  - Su camino gratis pide instalar y entrar con la CLI `heygen` (con OAuth); sin ella cobra créditos de API (`references/setup-providers.md`).
  - Para regalar la skill no conviene que dependa de una cuenta de HeyGen.

**descargar-video**
- Recibe: el video de referencia para calcar un animado, como el de @bythegenmedia.
- Entrega: nada.
- Lo que falta:
  - Es skill de Abrahán, no del catálogo.
  - El catálogo no tiene una equivalente, así que «calcar una referencia» quedaría fuera.

**bienvenida (convenciones del catálogo)**
- Recibe: la nueva skill tiene que cumplir el contrato:
  - `## Primer uso`, `## Alcance` con el protocolo fuera de alcance, y `## Arranque` con «Datos que necesito».
  - `### Revisión del entorno`.
  - `## Cómo trabajo (algoritmo)` con «Sale cuando:» y tope de 3 vueltas.
  - Lista de control.
  - `avances.md`, «Lo que sigue» y el mapa del catálogo.
  - Pasar la matriz de Mac y Windows con Claude Code y Codex.
- Entrega: una entrada en `avances.md` por cada video entregado.
- Lo que falta: todo esto está por escribir.

---

## 4. Datos que necesita de la persona

Se guardan en `~/.nbl-skills/` como dice el contrato. Lo que sirve a todas las skills va en `perfil.md` (`nombre`, `instagram`, `nicho`, `avatar`, `cta`). Lo propio de la animación va en un archivo nuevo de la skill.

### Obligatorios

**1. Qué va a contar: su guion en texto, o su narración en audio**
- Si falta: no hay video. Con guion y sin audio, el video sale sin voz, solo con texto y música (eso hizo la demo de Nomad).
- No se ofrece voz de la computadora: Abrahán la rechazó («espantosa»).

**2. Estilo elegido, uno de los aprobados: papel, pixel, 2D o bloques**
- Si falta: se le muestra la demo de los 4 (`demo-4-estilos.mp4`) y se le pregunta. No se elige por él.

**3. Formato**
- 9:16 vertical para reel es lo único que existe hoy.
- Si falta: se usa 9:16 y se le avisa.

**4. Su personaje**
- Fotos de frente y de perfil con buena luz, más tono de piel, peinado y ropa de siempre.
- Si falta, depende del estilo:
  - Bloques y papel: se puede armar con colores y una descripción, pero sin parecido.
  - Pixel: necesita al menos una foto para la generación de sprites.
  - El parecido fue la queja número uno de Abrahán («ni se parece a mí»).

### Opcionales

**5. @usuario**
- Si falta: el video sale sin firma.

**6. Colores de marca**
- Si faltan: paleta neutra del estilo, con un solo acento.

**7. Fuente**
- Si falta: Inter, que tiene licencia libre.

**8. Música**
- Si falta: se usa música libre de derechos que traiga la skill o que la persona tenga. [PENDIENTE] cuál: ver la parte 5.

**9. Palabra clave del CTA**
- Si falta: sin cierre con «comenta…».

**10. Video de referencia para calcar**
- Si falta: se arma desde el estilo.

**11. Duración objetivo**
- Si falta: la que dé el audio. Sin audio, de 40 a 60 s.

---

## 5. Qué hay que quitar o resolver para regalarla

**Rutas locales**
- Todo apunta a `~/Documents/ProyectosClaude/4-video/editor-de-video/` y a `~/Documents/Libreria Edicion/`.
- `limpiar_dias.py` importa `../10dic-lote/comun.py`.
- `render_dia.sh` fija la ruta de Brave en Mac.
- `momentos.mjs` lanza Chrome con `--use-angle=metal`, que es solo de Mac.

**La marca de Abrahán**
- Él es el personaje base en las 4 guías: «Abrahán como personaje (base)».
- Su monito vive en `personaje/abrahan.js` y `escena/abrahan-persona.js`, y los sprites de pixel tienen su cara.
- La paleta negro, blanco y rojo está escrita como regla.
- La `SKILL.md` de motion-design habla de él y de sus carpetas.

**Código Prime**
- `codigo-prime.md` y la promo de referencia se quitan: el proyecto está muerto.

**HyperFrames**
- Licencia Apache-2.0 (HeyGen, `github.com/heygen-com/hyperframes`), visto en el `package.json` de la caché de npm.
- No estorba, pero los 4 estilos no lo necesitan.

**media-use**
- Su camino gratis pide cuenta de HeyGen; con clave de API cobra.
- No conviene como dependencia obligatoria.

**Las guías de lemo-opuscar**
- MIT, de LemoLab, 2026 (`MD/referencias/lemo-LICENSE`): se pueden incluir conservando el aviso.
- Lo mismo con Howseen (`howseen-LICENSE`) y los módulos kinetic-reel y painted-animation, que traen su `LICENSE`.

**La música de la librería**
- Es lo más delicado. En `musica.csv`, 320 de 567 pistas vienen del curso AvatarHype, incluida «paris», la que usa la demo.
- Otras 45 vienen del material de un cliente. El origen de las 173 «libreria» no dice licencia.
- No hay permiso escrito de redistribuirlas: [PENDIENTE]. Mientras tanto, la skill no puede incluir pistas. O trae unas pocas libres de derechos con su licencia, o le pide su música a la persona.

**Los efectos de sonido**
- En `sfx.csv`, 264 son «libreria», 58 de AvatarHype, 2 del material de un cliente y 1 de Openverse (CC0).
- Solo el de Openverse tiene licencia anotada (`licencias-openverse.csv`). Mismo problema que la música.

**Generación de imágenes**
- Los sprites de pixel necesitan Codex (cuenta de ChatGPT) o Gemini. Otra persona necesita una de esas cuentas, o el pixel queda fuera.

**Computadora: lo que medí en esta Mac**
- Node v26.3, ffmpeg 8.1, Mac M de 16 GB, Brave como Chrome.
- puppeteer-core 25.11 y three 0.160 se instalan por proyecto con npm.

**Computadora: Windows**
- `render.mjs` ya busca Chrome en las rutas de Windows. Corre en Windows: [PENDIENTE], no probado.
- mlx-whisper no existe en Windows; ahí va `openai-whisper`, según la skill editor-dopaminico.
- DeepFilterNet pide `uvx` y torch: en Windows, [PENDIENTE].

**RAM**
- Regla de aquí: máximo 6 GB por chat y un proceso pesado a la vez, con whisper turbo.
- Para una persona con 8 GB: [PENDIENTE] medir.

**Tiempo y tokens**
- Un video de 60 s es escribir unas 300 a 800 líneas de escena más varias vueltas de revisión con imágenes.
- Con un modelo chico o un plan corto puede no alcanzar: [PENDIENTE] medir con alguien de Nomad.

---

## 6. Preguntas que solo Abrahán puede contestar

1. ¿Qué estilos entran en la versión para Nomad: solo papel, que es el único aprobado entero, o también pixel, 2D y bloques aunque sigan en prueba?
2. ¿Las 43 guías de lemo-opuscar se regalan como «estilos extra sin probar», o se dejan fuera para no prometer lo que no está hecho?
3. ¿La persona trae su propio guion y su narración, o la skill también escribe el guion? Si lo escribe, ¿con qué método, sabiendo que el de SYK es rioplatense?
4. ¿Con qué música sale la skill? ¿Tienes permiso para regalar pistas del curso AvatarHype, o compramos o elegimos un paquete libre de derechos?
5. ¿Pedimos a cada persona su foto para hacer su monito con parecido, aunque eso exija una cuenta de Codex o Gemini en pixel, o se entrega un personaje genérico que ella personaliza con colores?

---

## Revisión del documento (loop)

Repasé cada regla del encargo contra el texto:
1. Las 6 partes están: sí.
2. En la parte 1 está cada estilo con qué es, estado, muestra, peso y si sirve tal cual. Lo que no pude ver va como [PENDIENTE]: sí.
3. Las rutas de muestra existen; las comprobé con `find` el 12-dic: sí.
4. En la parte 2 cada paso trae herramienta y ruta: sí.
5. La parte 3 cubre las 7 skills que se pidieron: sí.
6. La parte 4 es una lista cerrada, con obligatorios y opcionales, y dice qué pasa si falta cada dato: sí.
7. La parte 5 cubre rutas, marca, Código Prime, HyperFrames, media-use, lemo, música y computadora: sí.
8. La parte 6 tiene 5 preguntas: sí.
9. No hay cifras inventadas. Las medidas de render son de esta sesión y los conteos salen de los CSV: sí.
10. No se tocó ninguna skill: sí.
11. Español de México, sin emojis ni rayas largas: sí.
