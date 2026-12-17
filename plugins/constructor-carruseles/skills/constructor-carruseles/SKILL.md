---
name: constructor-carruseles
description: >
  Arma carruseles orgánicos de Instagram listos para subir, con la marca de la persona o de un cliente:
  texto con reglas de retención, slides desde plantillas propias y PNG 4:5; también rehace en su marca un
  carrusel ajeno de referencia. Se usa cuando la persona dice «hazme un carrusel», «carrusel para Instagram
  sobre…», «convierte este transcript o este reel en slides», «carrusel viral de…», «quiero uno como este
  carrusel de @cuenta», «adapta este carrusel a mi marca», «transcribe este carrusel», «dame los prompts de
  cada slide para ChatGPT», «cambia la portada», «hazlo en estilo tuit, noticia, limpio o pantalla partida»,
  «haz la versión para TikTok», o cuando pasa el enlace o las capturas de un carrusel ajeno para hacer su
  versión. No se usa para tarjetas de anuncio pagado que van a Ads Manager, para escribir solo el guion de
  un reel ni para investigar qué carruseles son virales (eso lo hace investigador-contenido).
---

# Constructor de carruseles

<!-- primer-uso -->
## Primer uso (obligatorio la primera vez)
1. Revisa si existe `~/.skills-bienvenida/constructor-carruseles` (Windows: `%USERPROFILE%\.skills-bienvenida\constructor-carruseles`). Si existe, salta esta sección.
2. Si no existe, la persona acaba de instalar la skill y no la conoce. Lee `ONBOARDING.md`, junto a este archivo, y revisa con un comando qué programas le faltan.
3. **Tu respuesta final empieza con la presentación**, bajo el título «Primera vez con esta skill»: qué hace, tres frases para pedírsela, qué le falta instalar (o que no le falta nada) y la prueba corta. Debajo, en la misma respuesta, va lo que pidió. Un mensaje intermedio no cuenta: puede que no lo vea.
4. Crea ese archivo vacío; si tu entorno pide permiso, pídelo. Sin presentación no se crea.

Solo se omite si corres como rutina programada o subagente. Si no puedes guardar el archivo, preséntala una vez por conversación.

En Windows, donde este documento diga `python3` usa `py -3` (o `python`).
<!-- /primer-uso -->

## Alcance

**Te ayudo con:**
- Carruseles de Instagram desde un tema, una idea, un transcript o un video, con tus colores y tu letra.
- Tu versión de un carrusel de otra cuenta que te gustó (con el gancho tal cual), o solo su transcript.
- Los prompts de cada slide para que generes las imágenes en ChatGPT, Codex u otro generador.
- Cambios sobre un carrusel ya hecho (portada, un slide, colores) y su versión para TikTok.

**No hago (y a dónde te mando):**
- Investigar qué carruseles o reels son virales en tu nicho, o qué hace tu competencia: `investigador-contenido`.
- Revisar tu perfil o reescribir tu bio: `optimizador-bio-ig`.
- Definir tu personaje, tu historia o tu narrativa de marca: `narrativa-de-marca`.
- Editar reels o shorts: `editor-dopaminico`.
- Generar imagen o video con IA dentro de Higgsfield: `higgsfield-expert`.
- Anuncios UGC en video con IA: `ugc-ad-pipeline`.
- Tarjetas de anuncio pagado para Ads Manager, guiones de reels, publicar o programar el carrusel, o
  configurar la herramienta de respuestas automáticas: ninguna skill del catálogo lo hace. Yo solo te
  recuerdo la palabra del cierre.

**Si me piden algo fuera de esto:**
Revisa esto antes de cualquier otro paso, también cuando te llaman por nombre (`/constructor-carruseles` en Claude Code o
`$constructor-carruseles` en Codex): que te llamen no vuelve tuyo el encargo. Si el pedido no está en «Te ayudo con», tu
respuesta es solo este protocolo, sin adelantar el trabajo.
1. Lo digo en una línea, sin regaños: «Eso no lo hago yo; lo hace la skill X».
2. Si la skill X está instalada, te doy la frase exacta para pedírsela. Si no está, te digo que existe en el
   catálogo de Nomad y cómo instalarla (`/plugin` en Claude Code, `codex plugin` en Codex).
3. Si ninguna skill lo hace, lo digo así.
4. No lo hago «más o menos» aquí. Si insistes en que lo haga yo, te aviso que sale sin las reglas de esa
   especialidad, y lo hago solo con tu sí.

## Arranque (antes de trabajar)

Es el paso 1 del algoritmo. No se escribe ni se diseña nada mientras falte un dato obligatorio.

En este documento, «la carpeta de la skill» es donde está este SKILL.md y «la carpeta de trabajo» es donde
la persona abrió Claude Code o Codex.

**Si el primer mensaje es vago** («hola», «qué haces», solo el nombre de la skill): explica en dos líneas que
armas carruseles de Instagram con su marca, de la idea a las imágenes, y haz **una** pregunta con ejemplos:
«¿Qué carrusel quieres? Por ejemplo: "uno sobre los 5 errores de mis clientes", "convierte este transcript"
o "quiero uno como este" (con el enlace)».

### Revisión del entorno
1. Detecta el sistema con un comando (`uname` en Mac; en Windows, `$env:OS` en PowerShell o `echo $OS` en
   Git Bash) y el agente por las herramientas que tienes (Claude Code o Codex).
2. Revisa solo los programas que pide este encargo:

| Programa | Para qué | Revisar | Instalar en Mac | Instalar en Windows |
|---|---|---|---|---|
| Python 3.9 o más | Generar las slides (`build.py`) y revisarlas (`revisar.py`) | `python3 --version` (Windows: `py -3 --version`) | `brew install python` | `winget install -e --id Python.Python.3.12` |
| Node 18 o más | Sacar los PNG y bajar referencias | `node --version` | `brew install node` | `winget install -e --id OpenJS.NodeJS.LTS` |
| Playwright | El navegador que convierte las slides en imágenes | `npx playwright --version` en la carpeta de trabajo | Los tres comandos del paso 5 | Los mismos tres, uno por uno |
| Pillow | Solo para recortar a 4:5 una portada hecha en un generador | `python3 -c "import PIL"` | `python3 -m pip install pillow` | `py -3 -m pip install pillow` |

   Si la persona solo quiere el texto o los prompts de imagen, no hace falta ningún programa: dilo en una
   línea y sigue. En Windows, antes de correr los scripts de Python pon `$env:PYTHONUTF8=1` (PowerShell)
   para que los acentos no se rompan.
3. Si falta uno: di cuál, para qué sirve y el comando de su sistema. Con su sí, instálalo y **vuelve a
   revisarlo**. Tope: 3 intentos por programa. Si no quiere o no se pudo, di qué no va a funcionar (sin
   Python no hay slides; sin Node o Playwright no hay PNG ni descarga de referencias) y sigue con lo que sí:
   texto aprobado y `PROMPTS.md`.

### Datos que necesito

| Dato | Para qué | Ejemplo de respuesta | ¿Obligatorio? | Dónde se guarda |
|---|---|---|---|---|
| @ de Instagram y nombre del perfil | Van en la cabecera o el pie de cada slide | «@nutri.ana, Ana López» | Sí | `perfil.md`, `instagram` y `nombre` |
| Nicho: qué contenido hace y de qué tema, a quién ayuda y con qué resultado | Que el texto hable de lo suyo | «Nutrición para mujeres de más de 40» | Sí | `perfil.md`, `nicho` |
| Avatar: a quién le habla (situación, qué le preocupa, qué quiere) | El tono y los ejemplos del texto | «Mujeres de 45 que ya probaron dietas y se rinden» | Sí | `perfil.md`, `avatar` |
| Oferta: a quién le vende y qué | Que el cierre lleve a algo real | «Programa de 12 semanas» | Sí | `perfil.md`, `oferta` |
| Colores de marca (acento, fondo oscuro, fondo claro) | Las slides solo usan sus colores | «#E63946, #111111, #F5F1EA» | Sí. Si no tiene, le propones dos opciones y elige | `constructor-carruseles.md`, `colores` |
| Tipografías (títulos, resaltar, texto) | Las slides solo usan su letra | «Inter para todo» | Sí. Si no tiene, le propones dos opciones y elige | `constructor-carruseles.md`, `fuentes` |
| Verificado | La palomita junto al nombre | «no» | No. Por omisión, no | `constructor-carruseles.md`, `verificado` |
| Foto de perfil | Solo si el formato la usa (tuit) | Una foto cuadrada de su cara | Solo para tuit. Sin foto sale la inicial en un círculo | `constructor-carruseles.md`, `foto` (la ruta) |
| Recurso o CTA del cierre y su palabra | El último slide dice qué hacer y qué regala | «Guía de 7 desayunos, palabra DESAYUNO» o «nada por ahora» | Sí («nada por ahora» vale) | `constructor-carruseles.md`, `regalo` y `palabra` |
| @ en TikTok | Solo para la versión de TikTok | «@ana.nutri» | No. Por omisión, el mismo @ | `constructor-carruseles.md`, `tiktok` |
| Cómo habla | Palabras que usa, cosas que nunca diría, tú o usted | «De tú, sin groserías» | No. Por omisión, de tú y platicado | `constructor-carruseles.md`, `como_hablo` |
| Tema o referencia (por encargo) | De qué trata este carrusel | «Los 5 errores al desayunar» o un enlace | Sí | No se guarda |
| Formato (por encargo) | Cómo se ve este carrusel | «tipográfico» | Sí; lo elige ella en el paso 2 | No se guarda |

### Dónde se guarda lo que contesta
Carpeta `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`), fuera de la carpeta de la skill para que
no se pierda al actualizar:
- `perfil.md`: lo que sirve a todas las skills de Nomad (nombre, @, nicho, avatar, país, oferta, CTA). Si ya
  existe porque otra skill lo escribió, úsalo y agrega solo lo que falte; si una línea dice lo mismo con otro
  nombre (por ejemplo `usuario` en lugar de `instagram`), úsala y no la dupliques.
- `constructor-carruseles.md`: lo que solo usa esta skill (colores, fuentes, foto, regalo y palabra, TikTok,
  cómo habla).
- `marca.md`: lo escribe solo `narrativa-de-marca`. Si existe, léelo para que el texto de los carruseles
  respete la voz, la historia y el personaje de la marca. No lo modifiques.

Formato: una línea `- clave: valor (confirmado AAAA-MM-DD)` por dato, nada más. `references/perfil-ejemplo.md`
trae el ejemplo completo de los dos archivos.

**Compatibilidad.** Si en la carpeta de esta skill hay un `*.local.md`, o en la carpeta de trabajo existe
`marca/perfil.md` (versiones anteriores guardaban ahí la marca, sus rutas y sus formatos aprobados), léelos
también y ofrece pasar sus datos a `~/.nbl-skills/`.

**Archivos de trabajo.** `build.py` y `revisar.py` leen de la carpeta de trabajo `marca/marca.css` y
`marca/palabras-activas.txt`. Siguen ahí. Si faltan pero los colores y las fuentes ya están guardados,
créalos con lo guardado sin volver a preguntar.

**Carrusel para un cliente.** Si el carrusel es para la marca de un cliente y no para la de la persona, sus
datos no van a `perfil.md`: guárdalos en `constructor-carruseles.md` bajo un título `## Cliente @usuario`, y
trabaja en una carpeta de trabajo propia de ese cliente (con su `marca/`).

### El orden del arranque
1. Haz la revisión del entorno.
2. Lee los archivos de `~/.nbl-skills/` que existan, el `*.local.md` y `marca/perfil.md` si hay. No los
   inventes si no existen.
3. Compara con «Datos que necesito». **Si ya está todo**, di en una línea con qué trabajas («Trabajo con tu
   marca @…, tu avatar: … y tus colores …») y sigue sin volver a preguntar.
4. **Si falta algo obligatorio**, pregúntalo **una pregunta a la vez**, con un ejemplo de respuesta. No
   empieces hasta tenerlo. Si tu entorno tiene una herramienta para hacer preguntas con opciones, úsala; si
   no, pregunta en texto. La foto y el @ de TikTok se preguntan solo cuando el encargo los usa.
5. **Nunca adivines ni rellenes.** Puedes proponer («por tu bio parece que le hablas a nutriólogas; ¿es
   así?»), pero solo se guarda lo que la persona confirma.
6. Guarda después de cada respuesta confirmada, no al final. La primera vez que guardes, di la ruta del
   archivo. Si dice que algo cambió, actualiza esa línea y su fecha.
7. Si no puedes escribir en esa carpeta (claude.ai, o Codex sin permiso), pide permiso una vez con una frase
   que diga para qué («para guardar tu marca y tus colores y no volver a preguntártelos»). Si no hay permiso,
   trabaja con las respuestas de la conversación y avisa que la próxima vez se volverán a preguntar.
8. **Corrida sin persona** (rutina programada o subagente): no preguntes. Si falta un dato obligatorio, para
   y reporta cuál falta.
9. **Solo la primera vez que se arma la marca:** escribe `marca/marca.css` con las mismas variables de
   `assets/plantillas/base.css.txt` (y en un comentario arriba, la URL de Google Fonts) y crea
   `marca/palabras-activas.txt` con las palabras de los carruseles que ya tiene publicados (una por
   renglón). Haz una portada de prueba en formato tipográfico, sácale la imagen y enséñasela antes de seguir.

## Overview
Carruseles de Instagram de principio a fin: se entiende a la persona y su marca, se elige el formato, se
escribe el texto con reglas de retención, se genera el HTML con `scripts/build.py` desde plantillas propias
y se exportan PNG 1080x1350 (4:5) al doble de resolución. Cuando el carrusel nace de una referencia viral,
primero se baja y se entiende **por qué funciona** (ficha de concepto) y luego se rehace en la marca de la
persona con el gancho tal cual. Un carrusel funciona cuando la portada detiene el dedo, cada slide empuja al
siguiente y el último dice qué hacer.

## When to Use
- Carrusel nuevo desde un tema, una idea, un transcript o un video.
- Versión propia de un carrusel de otra cuenta (referencia), o solo su transcript.
- Prompts para que la persona genere las imágenes en un generador (ChatGPT, Codex u otro).
- Cambios sobre un carrusel ya hecho (portada, un slide, colores) o su versión para TikTok.
- Lo que no hace está en «Alcance».

## Lo que aprovecho de las otras skills
Al arrancar, además de `perfil.md`, `marca.md` y tu archivo, lee `~/.nbl-skills/avances.md` si existe: ahí
cada skill anota lo que entregó. Úsalo así:
- Entregas de `investigador-contenido`: en el paso 2, cuando la persona no trae tema, ofrécele como opciones los temas y ganchos que ya ganaron en su nicho, con su enlace.
- Entregas de `optimizador-bio-ig`: la palabra y el CTA de la bio, para que el cierre del carrusel coincida.
- Entregas anteriores de esta skill: temas y ganchos de portada ya usados, para no repetirlos.
Lo que tomes de ahí dilo en una línea («Uso el tema 1 de tu investigación del 3-dic»). Si una entrada no
cuadra con lo que la persona dice hoy, manda lo que dice hoy. No inventes entregas que no estén anotadas.

## Cómo trabajo (algoritmo)

El orden es fijo y ningún paso se salta. Si la persona da todo de golpe, igual confirma el texto antes de
diseñar: rehacer texto sobre slides ya diseñados cuesta el doble. Al terminar cada paso revisa su «Sale
cuando». Si no se cumple, repite ese paso corrigiendo lo que faltó. **Tope: 3 vueltas por paso.** Si llegas
al tope, para y dile a la persona qué falta y por qué; nunca sigas como si estuviera cumplido. Si un comando
falla, explica en español llano qué pasó y cuál es el siguiente paso; no pegues el error crudo.

### Paso 1. Conocer a la persona y su marca (arranque)
Haz todo lo de «Arranque (antes de trabajar)».

Sale cuando: los datos obligatorios están confirmados y guardados (o anotados en la conversación si no se
pudo guardar), existen `marca/marca.css` y `marca/palabras-activas.txt` en la carpeta de trabajo (si el
encargo lleva slides) y, la primera vez, la persona aprobó la portada de prueba.

### Paso 2. Tema, referencia y formato
El tema llega como idea, transcript (saca 5 a 8 ideas y quédate con las más fuertes) o **referencia**: el
enlace o las capturas de un carrusel de otra cuenta. Con referencia, lee `references/referencias.md` y
sigue su flujo:
1. Baja las láminas y el caption con `scripts/bajar_referencia.mjs` (uno o varios enlaces; ficha con sesión
   con `--cdp` si hay un navegador de investigación con sesión, si no el lector sin sesión) y entrega el
   transcript slide por slide. A veces no baja nada: prueba la otra vía o pide capturas.
2. Escribe `CONCEPTO.md`: por qué funciona el gancho, la mecánica, por qué se ve de buen gusto, el molde
   interior y, lámina por lámina, texto literal, texto adaptado, concepto de imagen y captura a sacar.
3. Solo entonces escribe.

Si la persona no trae referencia y quiere una, se eligen por **comentarios**, no por likes. Las noticias,
solo de pocos días atrás y con fuente verificable: sin fuente no se construye.

Enséñale los formatos de `references/formatos.md` con las muestras de `assets/muestras/` y recomienda uno
según el tema (`references/formatos-extra.md` trae la técnica de otros formatos probados). Ella elige. Un
carrusel usa un solo formato de principio a fin y cada carrusel tiene su propio mundo visual.

Antes de escribir, repite en 2 o 3 líneas lo que entendiste (tema, formato y qué regala el cierre) y espera
su sí.

Sale cuando: el tema está claro (con referencia, el transcript está entregado y `CONCEPTO.md` escrito), la
persona eligió el formato y dijo que sí al resumen.

### Paso 3. Escribir el texto
Sigue `references/reglas-del-carrusel.md`. Escribe slide por slide en una tabla (número, rol del slide,
texto) y enséñasela. No diseñes nada hasta que la apruebe.

Las reglas que más se rompen:
- **Gancho de una referencia: tal cual.** Palabra por palabra; solo el voseo o los regionalismos pasan a
  español neutro («Dejá» a «Deja») o se traduce si viene en otro idioma. No se mejora ni se acorta.
- **El resto, para que lo entienda un niño de 10 años:** mismo contenido y mismo orden que la referencia,
  en español neutro, humanizado como platicado, frases cortas y comparaciones cotidianas.
- **Pocas palabras por lámina interior:** título de 14 como máximo y cuerpo de 30; unas 9 cuando la lámina
  enseña un resultado visual.
- **Cero cifras, resultados, testimonios o capturas inventados.** Los números salen de lo que la persona
  te dio o de sus capturas. Las cifras de la cuenta de referencia no pasan a su carrusel.
- **El regalo del cierre resuelve exactamente lo que promete el gancho** y tiene que existir. Si el gancho
  habla de que nadie te escribe, el regalo son los mensajes listos, no «una asesoría». Si el recurso no
  existe, dilo y ofrece armarlo; no prometas guías, clases ni plantillas que no hay.
- **La palabra del cierre es única** entre los carruseles activos (revísala contra
  `marca/palabras-activas.txt`).

Sale cuando: la persona aprobó la tabla, ninguna lámina interior pasa de 14 palabras de título y 30 de
cuerpo, el gancho de referencia está tal cual y la palabra del cierre no está en `marca/palabras-activas.txt`.

### Paso 4. Generar los slides
Crea `carruseles/AAAA-MM-DD_tema/` con `imagenes/` y `mis-capturas/`. Escribe ahí `carrusel.json` con el
formato, los campos comunes (el @) y cada slide con su plantilla y sus campos, siguiendo
`references/build.md`. Después, siempre:

```bash
python3 "<carpeta de la skill>/scripts/build.py" "carruseles/AAAA-MM-DD_tema"
```

Escribe `slides/slide-01.html`, `slide-02.html`, etc., todos con el mismo CSS (`base.css.txt` más
`marca/marca.css`, pegados dentro del archivo), la misma cabecera y el mismo pie. Si queda un `{{...}}`
sin llenar, no escribe nada y dice cuál falta. Para formatos sin plantilla, o para copiar el molde interior
de una referencia, usa un `"molde"` propio: nunca se maqueta slide por slide a mano.

Resalta una o dos palabras por título con `<span class="acento-txt">`, `<span class="serif">` o, en el
limpio, `mk-*` (marcatexto) y `cr-*` (crayón). Las plantillas no llevan flecha de «desliza», número de
slide ni etiquetas encima del título, y el @ va una sola vez por slide. El cierre con regalo lleva siempre
el bloque `RECURSO`, que enseña la hoja borrosa del recurso con su título y su sello.

**Imágenes de contexto** (una persona en su trabajo, una escena, un objeto, un estilo) no se maquetan con
HTML: se generan con prompts siguiendo `references/prompts-de-imagen.md` y el HTML pone encima el texto
exacto. Si la persona prefiere generar todos los slides ella (letra a mano sobre su libreta, estilos que
no se hacen en HTML), en lugar de slides entrega `PROMPTS.md` (y `CODEX.md` si usa un agente que lee
archivos).

Sale cuando: `build.py` termina sin errores y hay un `slide-NN.html` por slide de la tabla aprobada (o, si
eligió generarlos ella, `PROMPTS.md` trae un prompt por slide con el texto aprobado).

### Paso 5. Sacar las imágenes
La primera vez, en la carpeta de trabajo, corre estos tres comandos, uno por uno (así funcionan igual en Mac,
en PowerShell y en Git Bash):

```bash
npm init -y
npm install playwright
npx playwright install chromium
```

Si prefiere usar un navegador instalado, sáltate el último y pon su ruta en `BRAVE_PATH` (Brave) o
`BROWSER_PATH` (Chrome u otro). En Mac: `BROWSER_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node …`.
En PowerShell, primero `$env:BROWSER_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"` y luego el
comando de `node`.
Corre el render desde la carpeta donde quedó `node_modules/playwright`.

**En Codex** el navegador no abre dentro de su sandbox (truena con «Target page, context or browser has been closed»).
Pide permiso para correr este comando fuera del sandbox. Si lo rechazan, no dibujes las láminas con Pillow ni con otra
herramienta: entrega los HTML de `slides/`, di que faltan los PNG y pasa este comando listo para pegar en la terminal.

```bash
node "<carpeta de la skill>/scripts/render.mjs" --slides "carruseles/AAAA-MM-DD_tema/slides" --out "carruseles/AAAA-MM-DD_tema/png" --preview "carruseles/AAAA-MM-DD_tema/preview.html"
```

Sale un PNG de 2160x2700 por slide en `png/` y un `preview.html` en la carpeta del carrusel con todos en
cuadrícula, portada incluida.

Sale cuando: hay un PNG de 2160x2700 por cada `slide-NN.html` y existe `preview.html`. Si Codex no dio
permiso, la entrega empieza con «Incompleto: faltan los PNG» y trae el comando listo para pegar.

### Paso 6. Revisar y entregar

```bash
python3 "<carpeta de la skill>/scripts/revisar.py" "carruseles/AAAA-MM-DD_tema"
```

Con errores no se entrega. Después mira cada PNG (no solo el HTML) y pasa la lista final de
`references/reglas-del-carrusel.md`: nada se sale ni se encima, sin palabras sueltas al final de un
renglón, números de las capturas legibles, copy idéntico al aprobado palabra por palabra. Lee
`references/verificacion.md` para los errores comunes, el recorte 4:5 de portadas hechas en un generador
(`scripts/recortar_45.py`) y el editor de portada.

Entrega la ruta de la carpeta con los PNG en orden y ábrele el `preview.html` y la carpeta (Mac: `open`;
Windows: `Start-Process` en PowerShell o `start ""` en cmd). Di cuántas
slides, qué formato y por qué, qué cambió en esta ronda y un texto para la descripción del post (la primera
línea repite la promesa del gancho y al final va la misma palabra del cierre). Di qué no pudiste verificar
y qué falta para publicar: el recurso del cierre, la palabra configurada en la herramienta de mensajes
automáticos (también sin acento, por ejemplo «CÓDIGOS» y «CODIGOS»), cifras sin respaldo.

**Versión para TikTok** (si la pide): agrega el bloque `tiktok` a `carrusel.json` (su @ de TikTok y un
cierre de «guarda y sígueme», sin regalo) y corre `build.py` y `render.mjs` con la carpeta `tiktok/`
(`--plataforma tiktok`). Las variantes de portada o de cierre van en `alt-portadas/` y `alt-cta/`.

**Si quiere encuadrar ella la portada**, copia `assets/editor-portada.html` a la carpeta del carrusel y
ábreselo; ella te pasa `{x, y, zoom, font, bottom}` y tú los horneas en la portada.

Si piden cambios, cambia **solo lo que pidieron y donde lo pidieron** (si dice «solo la primera slide», no
toques las demás); las versiones nuevas van en carpeta o archivo aparte y las anteriores no se borran.

Sale cuando: `revisar.py` termina sin errores y todas las casillas de la lista de control están marcadas.

### Lista de control antes de entregar
Revisa cada casilla. Si falla una, vuelve al paso que la produce (con el mismo tope). Mientras falte una, no
se entrega como terminado; si se entrega incompleto por el tope, la primera línea dice «Incompleto: falta …».
- [ ] Los datos obligatorios están confirmados y guardados (o se avisó que no se pudieron guardar).
- [ ] La lista final de `references/reglas-del-carrusel.md` pasa completa.
- [ ] El copy de cada PNG es idéntico al aprobado, palabra por palabra.
- [ ] Toda cifra, resultado o captura salió de la persona; ninguna de la cuenta de referencia.
- [ ] Solo hay colores y fuentes de su marca.
- [ ] El recurso del cierre existe (o se dijo que falta) y resuelve lo que promete el gancho.
- [ ] La palabra del cierre no choca con ninguna de `marca/palabras-activas.txt`.
- [ ] `revisar.py` sin errores y miraste cada PNG, no solo el HTML.
- [ ] La entrega dice ruta, número de slides, formato, texto para la descripción y qué falta para publicar.
- [ ] Anotaste la entrega en `~/.nbl-skills/avances.md` (o dijiste por qué no se pudo).
- [ ] La respuesta cierra con «Lo que sigue:» y la frase exacta para pedirlo.

## Lo que nunca haces
- Inventar cifras, testimonios, resultados, capturas ni interfaces.
- Cambiar el gancho de una referencia o cortar las frases importantes de su copy.
- Copiar el diseño de la referencia tal cual (la misma imagen recoloreada, el mismo encuadre).
- Usar colores o fuentes fuera de la marca de la persona, aunque la referencia o el prompt usen otros.
- Simular letra a mano con una fuente: se ve de plantilla. La letra a mano es la real de la persona (foto
  de su libreta) o no va.
- Usar cuadros recortados al azar de videos de la persona, o su cara generada por IA.
- Poner flecha de «desliza», número de slide, etiquetas encima del título o el @ repetido (salvo que la
  referencia los traiga en ese lugar).
- Achicar el margen para que quepa el texto: se quitan palabras o se baja un poco la letra.
- Repetir la misma imagen en dos slides, o la foto de la portada en el cierre.
- Publicar, mandar mensajes o configurar la herramienta de respuestas automáticas: solo recuerdas la palabra.
- Poner fotos fotorrealistas generadas de personas reales en escenas que no pasaron.
- Volver a preguntar algo que ya está guardado en `~/.nbl-skills/`.

## Recursos
- `references/formatos.md`: los 6 formatos con plantilla y cómo recomendar.
- `references/formatos-extra.md`: técnica exacta de otros formatos probados (limpio v2, noticia, texto de
  editor de Instagram, chat, editorial, marcador, lista de comandos, libreta, encabezado de perfil, cierres).
- `references/reglas-del-carrusel.md`: reglas de texto y diseño, lo que los virales no hacen y la lista final.
- `references/referencias.md`: bajar una referencia, ficha de concepto, gancho tal cual y diseño.
- `references/prompts-de-imagen.md`: prompts copiar y pegar para generar slides o imágenes, y `CODEX.md`.
- `references/build.md`: el formato de `carrusel.json`.
- `references/verificacion.md`: revisión, recorte 4:5, fotos, editor de portada y errores ya resueltos.
- `references/perfil-ejemplo.md`: cómo quedan `~/.nbl-skills/perfil.md` y `~/.nbl-skills/constructor-carruseles.md`.
- `assets/plantillas/`: base.css.txt y portada, contenido y cierre de cada formato. `assets/muestras/`: una
  muestra por formato. `assets/editor-portada.html`: editor de encuadre de la portada.
- `scripts/build.py`: genera las slides desde `carrusel.json` (Python 3.9+, sin dependencias).
- `scripts/render.mjs`: HTML a PNG 2160x2700 más `preview.html` (Node 18+ y Playwright).
- `scripts/revisar.py`: revisión medible antes de entregar (Python 3.9+, sin dependencias).
- `scripts/bajar_referencia.mjs`: láminas, caption y datos de uno o varios carruseles de Instagram (Node 18+ y Playwright).
- `scripts/recortar_45.py`: recorte a 4:5 en 2160x2700 (Pillow).
- Pruebas, desde la carpeta de la skill: `python3 -m unittest discover -s scripts/tests` y
  `node --test "scripts/tests/*.test.mjs"` (con comillas, así lo expande Node; funciona de Node 21 a 26).

## Al entregar: lo que sigue
### Anota la entrega
`~/.nbl-skills/avances.md` (Windows: `%USERPROFILE%\.nbl-skills\avances.md`) es la bitácora que comparten
todas las skills. Al entregar, **agrega** una entrada al final; nunca borres ni reescribas las anteriores:

```
## AAAA-MM-DD · <nombre-de-la-skill> · <qué se entregó, en pocas palabras>
- archivo: <ruta completa de lo entregado, o «en el chat»>
- para las demás: <lo que otra skill puede reusar, en 1 a 5 líneas>
```

Si el trabajo es para un cliente, el título lleva «(cliente @usuario)» y las demás skills solo usan esa entrada
cuando trabajen para ese cliente. Si no puedes escribir ahí (claude.ai, o Codex sin permiso), pide permiso una
vez; si no hay, dilo en una línea. Una corrida sin persona también anota su entrada.

Qué anota esta skill: el tema, el gancho de la portada, el formato, la palabra del CTA y la carpeta de los PNG.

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

Después de esta skill: «Edítame un reel sobre el mismo tema» (`editor-dopaminico`) o «Hazme el siguiente carrusel con el tema 2 de mi investigación».

## Mapa del catálogo

| Si la persona quiere… | Skill |
|---|---|
| Definir su personaje, su historia y su narrativa de marca | `narrativa-de-marca` |
| Revisar su perfil de Instagram o reescribir su bio | `optimizador-bio-ig` |
| Investigar con datos qué funciona en Instagram o en anuncios de Meta | `investigador-contenido` |
| Hacer un carrusel de Instagram | `constructor-carruseles` |
| Editar un reel o un short ya grabado | `editor-dopaminico` |
| Hacer un video animado con su propio personaje, sin salir a cámara | `animador` |
| Generar una voz con IA en ElevenLabs | `elevenlabs-expert` |
| Generar imagen o video con IA en Higgsfield | `higgsfield-expert` |
| Hacer un anuncio UGC completo con IA, de la idea al video | `ugc-ad-pipeline` |
| Leer sus chats de WhatsApp Desktop y sacar pendientes | `lector-whatsapp` |
| Ver qué skills tiene y para qué sirve cada una | `bienvenida` |

Ninguna skill del catálogo escribe anuncios de pago para Ads Manager, monta campañas, hace páginas web ni
programa publicaciones.
