# Animaciones: materiales para construir la skill (en construcción)

**Esta skill todavía no existe y no se puede instalar.** Esta carpeta vive fuera de `plugins/` y no está en
`.claude-plugin/marketplace.json` a propósito. Aquí están los materiales para que el Claude de Eduardo la construya
como plugin nuevo del catálogo. Tarea en Devia OS: `e2ac97ac-ea4a-4400-873f-b0262848efd4` (en «Por aprobar» de
Eduardo).

## El encargo

Construir el plugin `animador` en `plugins/animador/`. Hace videos verticales animados con narración o con texto y
música, en 4 estilos, con el personaje propio de cada persona y la misma calidad que hoy tienen los videos de Abrahán.

## Decisiones de Abrahán (12-dic-2026)

1. **Entran 4 estilos:** papel, pixel art (pixel detallado), el 2D detallado y el 3D de monitos de cubo (bloques). Las
   43 guías de lemo-opuscar NO entran.
2. **Nada de personaje fijo.** La skill hace un onboarding para armar el personaje principal de cada persona y su
   paleta de colores. Cada quien pone su propio personaje.
3. **La música NO va incluida.** La skill le pregunta a la persona la carpeta de su librería de música y trabaja con
   ella. Lo mismo con los efectos. Si la persona no tiene efectos, solo se usan efectos CC0, con su licencia anotada.
4. **Se pasa el trabajo con `editor-dopaminico`**, la skill de edición del catálogo:
   - La animadora le entrega a la editora sus animaciones, para montarlas sobre un video a cámara.
   - La editora le entrega a la animadora la voz limpia, la transcripción con tiempos y el revisor de subtítulos.
   - Se usan los scripts de la editora desde donde esté instalada, sin copiar su código.
5. **Calidad igualita** a la de los videos de Abrahán, con todos los loops de revisión dentro de la skill (ver «Los
   loops de calidad»).

## Lo que se agregó en la llamada de Q&A con la comunidad (12-dic-2026)

6. **Onboarding de clonación de voz en ElevenLabs.** La skill le ayuda a cada persona a clonar su voz, por la API o por
   la web de ElevenLabs, y con esa voz narra los videos. Así, quien solo trae su guion en texto también sale con su
   voz. La clave de ElevenLabs la pone cada quien y nunca se guarda en archivos ni en git.
7. **Más estilos y reglas de cohesión.** Hay que dejar abierta la puerta a sumar estilos, y escribir reglas para que
   cada video se sienta una sola pieza: un mismo estilo de principio a fin, el personaje igual en todas las escenas y
   la narración guiando lo que se ve.
8. **Guion con loops abiertos.** Un animado sin gancho no sirve. La skill revisa el guion antes de animar y pide esta
   estructura:
   - gancho que abre la curiosidad;
   - supergancho que «lee la mente», en texto, en imagen y en sonido;
   - reenganche con un cambio de formato (pizarrón, pantalla partida o una pantalla grabada);
   - cuerpo, sin soltar la respuesta completa al principio: lo mejor se guarda para el final;
   - reenganche final que deja una duda abierta y empuja a seguir la cuenta.

## Datos que pide la skill

**Obligatorios:**
- **Guion o narración.** Puede ser su guion en texto o su narración en audio. Si solo trae guion, el video sale sin
  voz, con texto en pantalla y música.
- **El estilo,** uno de los 4. Si no sabe cuál, se le muestra la demo.
- **Onboarding del personaje:**
  - 1 foto de frente y 1 de perfil, con buena luz.
  - Si no quiere dar fotos: tono de piel, peinado, la ropa que usa siempre y si lleva lentes o barba.
  - El pixel sí necesita foto.
- **La carpeta de su música.**

**Paleta:**
- De 2 a 3 colores más un acento.
- Si ya existe `~/.nbl-skills/marca.md`, se toma de ahí y solo se confirma.

**Opcionales:**
- Su @usuario.
- La palabra clave del CTA.
- La fuente. Por omisión, Inter.
- Un video de referencia para calcar.

**Dónde se guarda:**
- Lo general va en `~/.nbl-skills/perfil.md`.
- Lo propio de la skill va en su archivo dentro de `~/.nbl-skills/`.
- Todo como dice `docs/contrato-de-skills.md`.

## Diseño propuesto (plan de 10 líneas, 12-dic)

1. **Nombre y lugar:** plugin `animador` en `plugins/`, en su propia rama `feat/`. Depende de `bienvenida`, igual
   que la editora.
2. **Estructura:**
   - `SKILL.md` de menos de 500 líneas, con: primer uso, alcance, arranque con «Datos que necesito», revisión del
     entorno, algoritmo con «Sale cuando», lista de control, lo que sigue y mapa del catálogo.
   - `ONBOARDING.md`.
   - `references/`: un archivo por estilo, uno del onboarding del personaje, uno de sonido, uno del traspaso y uno de
     Windows.
3. **Motor:**
   - `motor/` en JS, con un kit común y los 4 estilos.
   - El personaje sale de un `personaje.json`, nunca de un monito fijo.
   - Se renderiza con puppeteer-core y el Chrome, Edge o Brave que la persona ya tenga instalado: no se baja Chromium.
4. **Scripts en Python con sus pruebas:**
   - Momentos a partir de la transcripción.
   - Sonido: música de su carpeta y efectos de su carpeta, o efectos CC0 anotados en `licencias.csv`.
   - Master a -14 LUFS y hoja de cuadros.
   - QA de fondo vivo: ningún tramo quieto de más de 1 s.
   - Revisión de colisiones a 1 cuadro por segundo, con acercamiento a cada contacto.
   - Zona segura.
5. **Onboarding, paso 1 (personaje):**
   - Con las 2 fotos, el agente arma una ficha de rasgos (piel, pelo, peinado, cejas, lentes o barba, ropa). La persona
     la confirma y se convierte en `personaje.json`.
   - Sin fotos, se pregunta dato por dato. El pixel exige foto.
6. **Onboarding, paso 2 (lo demás):** la paleta (si existe `marca.md`, solo se confirma), la carpeta de música, la de
   efectos y los opcionales.
7. **Dónde se guarda y primera prueba:**
   - En `~/.nbl-skills/animador.md` y en `~/.nbl-skills/animador/personaje.json`, con sus fotos.
   - Se guarda después de cada respuesta.
   - Antes del primer clip, se saca una hoja del personaje en el estilo elegido para que la persona dé su sí.
8. **Traspaso de la editora hacia la animadora:**
   - Con narración, le pide a `editor-dopaminico` la voz limpia (DeepFilterNet) y la transcripción con tiempos por
     palabra (Whisper).
   - Corre su `revisar_subtitulos.py` desde donde esté instalada.
   - Si la editora no está instalada, avisa que hace falta y ofrece instalarla.
9. **Traspaso de la animadora hacia la editora:**
   - Cada animación se entrega como `.mov` con fondo transparente (ProRes 4444), más un `.json` con sus tiempos.
   - Se anota en `avances.md` para que la editora la monte sobre el video a cámara.
   - También puede entregar el video completo, ya terminado.
10. **Cierre:**
    - Todos los loops van a la lista de control, con tope de 3 vueltas.
    - QA de 5 compuertas.
    - `scripts/revisar_contrato.py`.
    - Matriz de Mac y Windows: lo que no se pudo correr queda SIN PROBAR.
    - Las pruebas de «Cómo se prueba».

## Tareas fuera del plugin (no se tocaron en esta rama)

- Cambiar el «Alcance» de `editor-dopaminico`. Hoy dice que ninguna skill hace motion graphics puros sin persona a
  cámara; debe mandar al `animador`.
- Agregar al `animador` al mapa del catálogo en todas las skills y en `docs/contrato-de-skills.md` (secciones 0, 6 y 10).
- Que la editora reciba el `.mov` transparente y su `.json` de tiempos, y los monte sobre el video a cámara.

## Los loops de calidad (los que hoy pasan los videos de Abrahán)

Cada uno va a la lista de control de la skill y se repite hasta que pase, con tope de 3 vueltas.

1. **Fondo vivo:** todo el tiempo tiene que estar pasando algo y el fondo tiene vida: animales que caminan, gente
   que pasa, nubes, aviones, luces. Se mide con ffmpeg (`freezedetect`): ningún tramo quieto de más de 1 s.
2. **Cero colisiones:** nadie atraviesa muebles, paredes, objetos ni a otros personajes. Se revisa a 1 cuadro por
   segundo y con un acercamiento en cada contacto (sentarse, caminar detrás de una mesa, cruzarse con alguien).
3. **Extremidades completas y en movimiento:** brazos y piernas completos; al caminar, las piernas alternan.
4. **Zona segura:** lo importante va centrado, cerca de y ≈ 960 en un lienzo de 1080 × 1920, y nada importante debajo
   del 80 % del alto.
5. **Subtítulos:** literales del audio, revisados 3 veces con el revisor de la editora. Nunca tapan a un personaje ni
   un objeto; van bajo la cara de quien habla y en la capa más alta.
6. **Sonido:**
   - Música parecida a la de la referencia, tomada de la librería de la persona.
   - Efectos sincronizados con cada acción.
   - La mezcla se mide: ningún efecto tapa la voz y ninguno queda enterrado.
   - El master sale a -14 LUFS, con un pico de -1 dBTP o menos, medido después del AAC.
7. **Hoja de cuadros:** cada video sale con su hoja a 1 cuadro por segundo, y se revisa antes de entregar.
8. **Un render pesado a la vez,** por la memoria del equipo.

## Qué hay que quitar o resolver antes de publicar la skill

- **Rutas locales:** `render_dia.sh` fija la ruta de Brave en Mac. `sonido_dia.py` y los `sonido.py` apuntan a la
  librería de Abrahán y a canciones con nombre. `transcribir.py` usa una carpeta de su escritorio.
- **La marca de Abrahán:**
  - Su monito: `motor/narrados/personaje/abrahan.js`, `abrahan-3d.js` y `motor/narrados/escena/abrahan-persona.js`.
  - Los rasgos dibujados en `motor/estilos-demo/demo-nomad/2d.js` y en `motor/estilos-demo/2d/muestra.js`.
  - Su @, sus colores y su texto de CTA dentro de las escenas.
  - Se quedan solo como ejemplo de nivel de calidad: nunca como personaje base.
- **Código Prime:** no entra nada. No se subió su guía ni su promo.
- **Lo que falta para que corra:**
  - `npm install` (three 0.160.0 y puppeteer-core).
  - Las fuentes: Inter e IBM Plex Mono, licencia OFL. Se bajan de su sitio oficial.
  - Los archivos de voz (`voz/`), los sprites del pixel (`spr*.png`, `sprite*.png`) y la música no se subieron.
- **Lo que es de esta Mac:** las rutas en las guías de estilo apuntan a carpetas de Abrahán (`PR/`, `MD/`, `EV/`). Son
  la historia de cómo se hizo, no rutas que existan en otra computadora.

## Licencias

- `render.mjs` viene del módulo kinetic-reel (MIT, tuzhechen2005), que a su vez deriva de painted-animation (MIT, John
  Heibel). Sus avisos están en `licencias/` y se conservan en la skill.
- three.js es MIT y puppeteer-core es Apache-2.0: se instalan con npm, con sus avisos.
- HyperFrames (HeyGen) es Apache-2.0, si se usa.
- La música y los efectos no se redistribuyen: son de cada persona, o CC0 con su licencia anotada.

## Cómo se prueba

1. Onboarding con una persona que NO sea Abrahán, con sus datos marcados como prueba. Sale un clip de 15 s en cada
   uno de los 4 estilos, cada uno con su hoja de cuadros.
2. Onboarding con fotos reales de una persona que dé su permiso. Su personaje tiene que quedar al nivel del monito de
   papel aprobado (ver `ejemplos/`).
3. Los 8 loops de calidad pasan en todos los clips.
4. La matriz de compatibilidad (`docs/matriz-de-compatibilidad.md`): Mac y Windows, con Claude Code y con Codex.

## Cuándo está terminada

- `plugins/animador/` existe y `python3 scripts/revisar_contrato.py` pasa.
- La skill tiene: primer uso, alcance, arranque con «Datos que necesito», revisión del entorno, algoritmo con
  «Sale cuando», lista de control, `avances.md` y el mapa del catálogo.
- Hay clips de prueba en los 4 estilos con su hoja de cuadros, y todos los loops pasan.
- No queda nada de Abrahán: ni rutas, ni marca, ni monito base, ni Código Prime.
- El QA de 5 compuertas da APROBADO o CON OBSERVACIONES, con la evidencia de las pruebas.
- La matriz de los 4 casos está anotada. Un caso que no se pudo correr va como SIN PROBAR, nunca como PASA.
- Abrahán la vio y dio su sí. Solo entonces se agrega al marketplace.

## Qué hay en esta carpeta

| Carpeta | Qué es |
|---|---|
| `estilos/` | Las guías de los 4 estilos: `papel.md`, `pixel-detallado.md`, `2d-detallado.md` y `bloques-3d.md`. |
| `motor/narrados/` | El motor de los narrados del 18 al 24 de diciembre: `escena/` (kit de papel, mundo, gente, animales, objetos, voz, subtítulos y 2D caricatura), `personaje/` (el monito de ejemplo y sus hojas de prueba), `demo-nomad/` (el papel de la demo), `render.mjs`, `momentos.mjs` y los scripts de voz, sonido, master y hoja de cuadros. Tal cual, sin reescribir. |
| `motor/estilos-demo/` | El código de la demo de los 4 estilos: `papel/`, `pixel/`, `2d/`, `bloques/`, `comun/` y el montaje de `demo-nomad/`. Tal cual. |
| `ejemplos/` | La hoja de cuadros de la demo de los 4 estilos. Los videos de la demo pesan 2 a 23 MB y no se subieron. |
| `diagnostico.md` | El diagnóstico del 12-dic: cómo trabaja hoy, qué se reusa, qué falta y las preguntas que Abrahán ya contestó. |
| `licencias/` | Los avisos MIT de kinetic-reel y painted-animation. |

**No se subió:**
- fotos de nadie, incluidas las fotos incrustadas en `personaje/foto*.js`;
- sprites ni música, ni efectos;
- voces y transcripciones;
- nada de clientes;
- `node_modules` ni cuadros renderizados;
- copias de respaldo (`*.antes*`, `*v1*`);
- los videos de cada día.
