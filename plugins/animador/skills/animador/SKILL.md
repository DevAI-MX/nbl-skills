---
name: animador
description: >
  Hace videos verticales animados (reel, short, TikTok) dibujados 100 % por código, con un personaje propio de cada
  persona y sus colores: papel, pixel, dibujo detallado, bloques 3D, interfaz que se transforma, diálogo 3D, pizarrón,
  monigote de luz, caricatura y objetos que cuentan; con voz o con texto y música, sin gastar créditos de video. Se usa
  cuando alguien pide «hazme un video animado», «crea mi personaje», «una animación de mi idea», «quiero un reel sin
  salir a cámara», «hazlo en pixel», «estilo papel», «como los monitos de cubos», «un video de pizarrón», «dos
  personajes platicando», «pon mi personaje sobre mi video», «cambia el estilo de mi animación» o «enséñame los
  estilos». No se usa para editar un video grabado (editor-dopaminico), generar video o imagen con IA
  (higgsfield-expert), elegir o clonar una voz (elevenlabs-expert) ni hacer carruseles (constructor-carruseles).
---

# Animador: videos animados con tu propio personaje

<!-- primer-uso -->
## Primer uso (obligatorio la primera vez)
1. Revisa si existe `~/.skills-bienvenida/animador` (Windows: `%USERPROFILE%\.skills-bienvenida\animador`). Si existe, salta esta sección.
2. Si no existe, la persona acaba de instalar la skill y no la conoce. Lee `ONBOARDING.md`, junto a este archivo, y revisa con un comando qué programas le faltan.
3. **Tu respuesta final empieza con la presentación**, bajo el título «Primera vez con esta skill»: qué hace, tres frases para pedírsela, qué le falta instalar (o que no le falta nada) y la prueba corta. Enséñale `assets/muestrario.jpg`. Debajo, en la misma respuesta, va lo que pidió. Un mensaje intermedio no cuenta: puede que no lo vea.
4. Crea ese archivo vacío; si tu entorno pide permiso, pídelo. Sin presentación no se crea.

Solo se omite si corres como rutina programada o subagente. Si no puedes guardar el archivo, preséntala una vez por conversación.

## Alcance

**Te ayudo con:**
- Crear tu personaje (persona, animal, robot u objeto) y guardarlo para todos tus videos.
- Hacer un video vertical animado desde una idea, un guion o tu voz grabada, en diez estilos.
- Enseñarte tu personaje en todos los estilos para que elijas viendo.
- Corregir o cambiar de estilo una animación que ya hicimos.
- Sacar tu personaje con fondo transparente para ponerlo sobre un video grabado.

**No hago (y a dónde te mando):**
- Editar un video grabado (cortes, silencios, subtítulos del crudo): `editor-dopaminico`. Yo le paso la animación.
- Generar video o imagen con IA (gente o lugares realistas): `higgsfield-expert`.
- Elegir, diseñar o clonar una voz en ElevenLabs: `elevenlabs-expert`. Aquí solo se usa la voz que ya tengas.
- Un anuncio UGC completo con IA: `ugc-ad-pipeline`.
- Investigar qué funciona en tu nicho: `investigador-contenido`.
- Hacer un carrusel: `constructor-carruseles`.
- Copiar un personaje, mascota, marca o video ajeno: ninguna skill del catálogo lo hace. De una referencia se toma la
  energía, las proporciones y la paleta, no el personaje.
- Publicar o programar el video: ninguna skill del catálogo lo hace. Entrego el archivo y tú decides.

**Si me piden algo fuera de esto:**
Revisa esto antes de cualquier otro paso, también cuando te llaman por nombre (`/animador` en Claude Code o `$animador`
en Codex): que te llamen no vuelve tuyo el encargo. Si el pedido no está en «Te ayudo con», tu respuesta es solo este
protocolo, sin adelantar el trabajo.
1. Dilo en una línea, sin regaños: «Eso no lo hago yo; lo hace la skill X».
2. Si la skill X está instalada, dale la frase exacta para pedírsela. Si no está, dile que existe en el catálogo de
   Nomad y cómo instalarla (`/plugin` en Claude Code, `codex plugin` en Codex).
3. Si ninguna skill lo hace, dilo así.
4. No lo hagas «más o menos» aquí. Si la persona insiste, avísale que sale sin las reglas de esa especialidad, y hazlo
   solo con su sí.

## Arranque (antes de trabajar)

Es el paso 1 de «Cómo trabajo (algoritmo)»: no se pinta nada mientras falte un dato obligatorio.

Si el primer mensaje es vago («hola», «qué haces», solo el nombre de la skill), explica en dos líneas qué hace y haz
**una** pregunta con ejemplos: «¿Qué quieres hacer? Por ejemplo: "crea mi personaje", "hazme un video de esta idea" o
"enséñame los estilos"».

### Revisión del entorno
`SKILL` es la carpeta de este archivo. Todo se maneja con un solo programa, igual en Mac y Windows:

```
node "SKILL/scripts/animador.mjs" entorno
```

- Dice qué está LISTO y qué FALTA, para qué sirve y cómo se instala. Si `node` no responde, lo primero que falta es
  Node 22 o más (tabla en `ONBOARDING.md`).
- Si el video lleva voz grabada, corre `entorno --voz grabada`: ahí Whisper sí es necesario.
- Si falta algo, di cuál, para qué sirve y pide su sí para instalarlo. Instálalo y **vuelve a revisarlo**. **Tope: 3
  intentos por programa.** Sin Node, ffmpeg o navegador no hay video; sin Whisper no hay voz grabada, pero sí texto y
  música.
- En Windows lee antes `references/windows.md`. En Codex, abrir el navegador y escribir en `~/.nbl-skills/` pide
  permiso: pídelo con una frase que diga para qué.

### Datos que necesito

Se piden **de uno en uno**, en este orden, con ejemplo, y se guarda cada respuesta en cuanto la confirma.

| Dato | Para qué | Ejemplo de respuesta | Obligatorio | Dónde se guarda |
|---|---|---|---|---|
| Nombre o marca y @ | Firmar el video | «Nora, @nora.vende» | No; por omisión, sin firma | `perfil.md` (`nombre`, `instagram`) y `marca.json` |
| A quién le hablas | Elegir palabras, lugar y objetos | «Gente que vende postres desde su casa» | Sí | `perfil.md` (`nicho`) |
| Tu personaje | Es quien sale en todos tus videos | «Esta foto mía», «una ajolote con bata», «una taza con piernas», «como la energía de este dibujo» | Sí | `animador/personaje.json` |
| Tus colores | El color que resalta en todo | «Rojo coral #ef5d4a», «los de mi logo» | Sí; si no tiene, propón tres y que elija | `animador/marca.json` |
| Logo y letra | Solo si quiere que salgan | «Este PNG», «no tengo» | No; por omisión, sin logo y con Inter | `animador/marca.json` |
| Voz | Cambia cómo se arma todo el video | «Yo me grabo», «sin voz, con texto y música», «mi voz de ElevenLabs» | Sí | `animador.md` (`voz`) |
| Música | De dónde sale | «Hazla tú», «de mi carpeta», «sin música» | No; por omisión, hecha por código según el estilo | `animador.md` (`musica`) |
| Estilo | Cómo se ve | «El 4», «papel» | Sí, en cada video; se elige viendo el muestrario con SU personaje | `animador.md` (`estilo_favorito`), si lo dice |
| La idea de este video | Es el contenido | «Que dejen de cobrar barato» | Sí, en cada video | No se guarda |

Cómo pasar de fotos, descripción o referencias a `personaje.json`, y qué preguntar: `references/personaje.md`.
**Nunca uses el personaje de los ejemplos como si fuera el de la persona**, ni le entregues uno igual al de otra.

### Dónde se guarda lo que contesta
Carpeta `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`), fuera de la skill para que no se pierda al actualizarla:
- `perfil.md`: lo que comparten todas las skills. `marca.md`: solo se lee (tono, historia, colores).
- `animador.md`: una línea `- clave: valor (confirmado AAAA-MM-DD)` por dato.
- `animador/personaje.json`, `animador/marca.json`, y copia del logo y la letra. Se guardan con
  `animador.mjs personaje <archivo> --guardar` y `animador.mjs marca <archivo> --guardar`, que antes los revisan.
- Si trabaja para un cliente, su personaje y marca van en la carpeta del video de ese cliente (`personaje.json`,
  `marca.json`) y sus datos bajo `## Cliente @usuario` en `animador.md`; no toques los de la persona.

### El orden del arranque
1. Lee los archivos que existan: `perfil.md`, `marca.md`, `avances.md`, `animador.md` y la carpeta `animador/`. No los inventes.
2. Compara con «Datos que necesito». Si ya está todo, di en una línea con qué trabajas («Uso a Nora, coral, sin voz») y sigue.
3. Si falta algo obligatorio, pregúntalo **uno a la vez**, con ejemplo. Si tu entorno tiene una herramienta de preguntas con opciones, úsala; si no, en texto.
4. Nunca adivines. Puedes proponer («por tu perfil parece que vendes postres, ¿es así?»), pero solo se guarda lo que confirma.
5. Guarda después de cada respuesta, no al final. La primera vez di la ruta. Si algo cambió, actualiza esa línea y su fecha.
6. Corrida sin persona (rutina o subagente): no preguntes; si falta un dato obligatorio, para y di cuál.
7. Si no puedes escribir ahí, pide permiso una vez; si no hay, trabaja con lo de la conversación y avisa que se volverá a preguntar.

Habla en español de México, sin tecnicismos, sin voseo, sin emojis ni rayas largas. Si un comando falla, explica qué
pasó y qué sigue; no pegues el error crudo.

## Lo que aprovecho de las otras skills
Lee `~/.nbl-skills/avances.md` y di en una línea qué tomas. Si choca con lo que la persona dice hoy, manda lo de hoy.
- `investigador-contenido`: ganchos y temas que ya ganaron, como idea del video.
- `narrativa-de-marca` (`marca.md`): cómo habla, su historia y sus colores.
- `constructor-carruseles`: sus colores y letra, y un carrusel que funcionó para volverlo video.
- `editor-dopaminico`: la voz limpia y la transcripción de un video, para animar encima (`references/traspaso.md`).
- `elevenlabs-expert`: la voz y el modelo aprobados.

## Cómo trabajo (algoritmo)

Los pasos van en orden. Al terminar cada uno revisa su «Sale cuando»; si no se cumple, repite ese paso. **Tope: 3
vueltas por paso.** Si llegas al tope, para y di qué falta y por qué.

### 1. Arranque
Entorno, datos guardados y lo que falte.
Sale cuando: `entorno` no marca FALTA en nada obligatorio y hay a quién le habla, color y tipo de voz.

### 2. Personaje
Si no hay `personaje.json`, créalo con `references/personaje.md` y enséñale la hoja con nueve poses:
`animador.mjs personaje <archivo> --marca <marca.json>`. Ajusta lo que pida y vuelve a enseñarla.
Sale cuando: la persona vio su hoja, dijo que sí y quedó guardado con `--guardar`.

### 3. Estilo
`animador.mjs muestrario` pinta SU personaje en los diez estilos, en una imagen. Mándasela y recomienda uno o dos según
la idea (`references/estilos.md`). Si quiere ver movimiento, están `assets/muestras/<estilo>.mp4`.
Sale cuando: la persona eligió uno viendo la imagen.

### 4. Guion
Escribe la historia en 4 a 8 escenas: gancho en los primeros 2 segundos, un problema, un cambio, un cierre. Una idea por
escena, y que **lo que se ve cuente lo que se dice** (si dice «me escribieron», se ve el chat). Enséñaselo como tabla
corta: segundo, qué se ve, qué se lee o se oye. Nada inventado: cifras, testimonios y nombres solo si la persona los dio.
Sale cuando: la persona aprobó el guion. No pintes el video final antes.

### 5. Voz (solo si lleva)
Grabada: `animador.mjs voz escuchar <carpeta> --audio <archivo>`. ElevenLabs: `voz estimar`, dile cuántos caracteres
gasta, **espera su sí** y entonces `voz generar`. Detalle en `references/sonido-y-voz.md`.
Sale cuando: leíste las palabras de `voz.json` completas y dicen lo mismo que el audio.

### 6. Armado
Crea la carpeta del video con `guion.json` (`references/guion.md`; hay uno por estilo en `assets/ejemplos/`). Corre
`animador.mjs revisar <carpeta>` y luego `cuadros <carpeta>`, y **mira la imagen**.
Sale cuando: `revisar` dice que nada se encima y cada escena se entiende sin sonido.

### 7. Video
`animador.mjs video <carpeta>` pinta, pone música y efectos, masteriza y revisa. Uno a la vez: usa casi toda la
computadora. Abre la hoja de cuadros y revísala con los ocho puntos de `references/calidad.md`.
Sale cuando: todo dice PASA y la hoja no tiene ningún defecto de la lista.

### 8. Entrega
Da la ruta del video y di qué escuchar: el sonido se midió, pero el gusto lo decide la persona. Si va sobre un video
grabado, entrega la capa (`animador.mjs capa`) y la frase para la editora.
Sale cuando: la persona tiene el archivo, la bitácora está anotada y la respuesta cierra con «Lo que sigue:».

Correcciones: cambia solo lo que pidió en `guion.json`, guarda con otro `--nombre` (no pises la versión anterior) y
repite desde el paso 6.

### Lista de control antes de entregar
- [ ] El personaje es el de la persona, aprobado por ella, y no se parece a un personaje o mascota con dueño (2).
- [ ] Se eligió el estilo viéndolo y el guion se aprobó antes de pintar (3 y 4).
- [ ] Todo texto, cifra y nombre en pantalla es real (4).
- [ ] Los ocho puntos de `references/calidad.md`, uno por uno, mirando la hoja de cuadros (7).
- [ ] Con voz: los subtítulos dicen exactamente lo que se oye, revisados tres veces (5 y 7).
- [ ] El programa dijo PASA en todo: tamaño, nada quieto, sin negro, −14 LUFS, pico −1 dB (7).
- [ ] La música es hecha por código, o de la persona con su permiso anotado en `musica_licencia` (6).
- [ ] No se gastó ningún crédito sin decir cuánto y esperar el sí (5).
- [ ] Lo que no se pudo probar se dijo, no se dio por bueno (8).
- [ ] Anotaste la entrega en `~/.nbl-skills/avances.md` (o dijiste por qué no se pudo).
- [ ] La respuesta cierra con «Lo que sigue:» y la frase exacta para pedirlo.

Si falla una, vuelve al paso entre paréntesis. Si se entrega incompleto por llegar al tope, la primera línea dice
«Incompleto: falta …».

## Reglas duras
- **Todo se dibuja por código.** No uses generadores de imagen o video ni gastes créditos para esta skill.
- **Cada persona, su personaje.** Una referencia da energía, proporciones y paleta. Si pide «igual a este» y el
  personaje tiene dueño, dilo y propón tres cambios que lo vuelvan suyo.
- **Las fotos no salen de su computadora** ni se guardan en la skill. Si es otra persona, pregunta si dio permiso; si es
  menor de edad, hazlo sin que sea reconocible.
- **Las llaves nunca se escriben** en un archivo, en el guion ni en el chat: solo en su variable de entorno.
- **Un video a la vez**, y borra solo lo temporal que tú creaste.
- **No cambies el motor para un video.** Si falta algo, usa `extra.js` en la carpeta del video (`references/guion.md`).

## Recursos
- `references/estilos.md`: los diez estilos, para qué sirve cada uno y qué no hace.
- `references/personaje.md`: de fotos, descripción o referencias al personaje.
- `references/guion.md`: todo lo que se puede poner en `guion.json`. Lista viva: `animador.mjs opciones`.
- `references/sonido-y-voz.md`: música, efectos, grabación y ElevenLabs.
- `references/traspaso.md`: ida y vuelta con `editor-dopaminico`.
- `references/calidad.md`: los ocho puntos de revisión.
- `references/windows.md`: instalación y comandos en PowerShell.
- `references/licencias.md`: de quién es cada pieza incluida.

## Al entregar: lo que sigue
### Anota la entrega
`~/.nbl-skills/avances.md` (Windows: `%USERPROFILE%\.nbl-skills\avances.md`) es la bitácora que comparten
todas las skills. Al entregar, **agrega** una entrada al final; nunca borres ni reescribas las anteriores:

```
## AAAA-MM-DD · animador · <qué se entregó, en pocas palabras>
- archivo: <ruta completa de lo entregado>
- para las demás: <lo que otra skill puede reusar, en 1 a 5 líneas>
```

Si el trabajo es para un cliente, el título lleva «(cliente @usuario)» y las demás skills solo usan esa entrada
cuando trabajen para ese cliente. Si no puedes escribir ahí (claude.ai, o Codex sin permiso), pide permiso una
vez; si no hay, dilo en una línea. Una corrida sin persona también anota su entrada.

Qué anota esta skill: el estilo, el gancho, el personaje, la duración y la ruta del video o de la capa.

### La ruta del catálogo
Las skills se instalan por separado y no pueden leerse entre sí: esta tabla se copia igual en cada una.

| Paso | Para qué | Skill | Está hecho cuando | Pídelo así |
|---|---|---|---|---|
| 1 | Saber quién eres, a quién ayudas y cómo hablas | `narrativa-de-marca` | existe `marca.md` | «Ayúdame a armar mi narrativa de marca» |
| 2 | Que tu perfil diga qué vendes y a quién | `optimizador-bio-ig` | `avances.md` tiene una entrega de `optimizador-bio-ig` | «Revisa mi perfil de Instagram» (con una captura) |
| 3 | Saber con datos qué funciona en tu nicho | `investigador-contenido` | `avances.md` tiene una entrega de `investigador-contenido` | «Investígame el contenido más viral de mi nicho» |
| 4 | Publicar carruseles cada semana | `constructor-carruseles` | se repite | «Hazme un carrusel con el tema 1 de mi investigación» |
| 5 | Publicar reels cada semana | `editor-dopaminico` | se repite | «Edítame este video» (con el archivo) |
| Extra | Anuncios con IA, de la idea al video | `ugc-ad-pipeline` (usa `elevenlabs-expert` y `higgsfield-expert`) | se repite | «Hazme un anuncio UGC de mi oferta» |

Para elegir lo que sigue: el primer paso del 1 al 3 que no esté hecho. Si los tres están hechos, lo que dice
«Después de esta skill» abajo. Si la skill que toca no está instalada, di que existe en el catálogo de Nomad y
cómo instalarla (`/plugin` en Claude Code, `codex plugin` en Codex). No obligues a nadie a seguir la ruta: si
pide otra cosa, se hace lo que pidió.

### Cierra con lo que sigue
Cuando termines una entrega, su última línea es: «Lo que sigue: <qué> con la skill <nombre>. Pídelo así: «<frase>»».
Mientras todavía estás preguntando o falta algo para entregar, no uses «Lo que sigue:»: termina con tu pregunta.
Una sola recomendación, no una lista.

Después de esta skill: «Convierte este video en un carrusel» (`constructor-carruseles`) o «Pon esta animación sobre mi
video» (`editor-dopaminico`).

## Mapa del catálogo

| Si la persona quiere… | Skill |
|---|---|
| Definir su personaje, su historia y su narrativa de marca | `narrativa-de-marca` |
| Revisar su perfil de Instagram o reescribir su bio | `optimizador-bio-ig` |
| Investigar con datos qué funciona en Instagram o en anuncios de Meta | `investigador-contenido` |
| Hacer un carrusel de Instagram | `constructor-carruseles` |
| Editar un reel o un short ya grabado | `editor-dopaminico` |
| Hacer un video animado con su propio personaje | `animador` |
| Generar una voz con IA en ElevenLabs | `elevenlabs-expert` |
| Generar imagen o video con IA en Higgsfield | `higgsfield-expert` |
| Hacer un anuncio UGC completo con IA, de la idea al video | `ugc-ad-pipeline` |
| Leer sus chats de WhatsApp Desktop y sacar pendientes | `lector-whatsapp` |
| Ver qué skills tiene y para qué sirve cada una | `bienvenida` |

Ninguna skill del catálogo escribe anuncios de pago para Ads Manager, monta campañas, hace páginas web ni
programa publicaciones.
