# Contrato de las skills propias del catálogo

Este documento fija lo que toda skill propia de Nomad Business Lab cumple. Se aplica a: `animador`, `bienvenida`,
`constructor-carruseles`, `editor-dopaminico`, `elevenlabs-expert`, `higgsfield-expert`,
`investigador-contenido`, `lector-whatsapp`, `narrativa-de-marca`, `optimizador-bio-ig` y `ugc-ad-pipeline`. Las skills de terceros
(GSAP, impeccable y las demás) no se tocan: se instalan tal cual desde su repositorio.

Antes de publicar una skill nueva o un cambio, corre `python3 scripts/revisar_contrato.py` (Windows:
`py -3 scripts/revisar_contrato.py`). Si falla, la skill no cumple el contrato.

## 0. La descripción decide si la skill se activa

La `description` del frontmatter es lo único que el agente lee antes de elegir una skill. Va en tercera persona
(se inyecta en las instrucciones del agente): primero qué hace, luego «Se usa cuando…» con frases reales que la
persona diría, y al final «No se usa para…» con lo que hace otra skill. Máximo 1,024 caracteres; lo importante al
inicio, porque Claude Code corta el listado. El `name` es igual al nombre de la carpeta. El cuerpo del `SKILL.md`
queda en menos de 500 líneas y el detalle va en `references/`, a un solo nivel de profundidad.

## 1. Cada skill dice qué hace y qué no

Justo después de «Primer uso», cada `SKILL.md` lleva la sección `## Alcance` con tres partes:

- **Te ayudo con:** lo que sí hace, en frases que la persona reconoce.
- **No hago (y a dónde te mando):** cada cosa que no hace va con el nombre de la skill que sí la hace, o con
  «ninguna skill del catálogo lo hace» si es el caso.
- **Si me piden algo fuera de esto:** el protocolo fijo de abajo.

### Protocolo fuera de alcance

Se revisa antes de cualquier otro paso, también cuando a la skill la llaman por nombre (`/nombre` o
`$nombre`): que la llamen no vuelve suyo el encargo. Si el pedido no está en «Te ayudo con», la respuesta es
solo el protocolo, sin adelantar el trabajo. (En la prueba del 8-dic, Codex llamado con `$optimizador-bio-ig`
hizo un carrusel completo en vez de mandar a `constructor-carruseles`.)

1. Dilo en una línea, sin regaños: «Eso no lo hago yo; lo hace la skill X».
2. Si la skill X está instalada, dale la frase exacta para pedírsela. Si no está, dile que existe en el catálogo
   de Nomad y cómo instalarla (`/plugin` en Claude Code, `codex plugin` en Codex).
3. Si ninguna skill lo hace, dilo así.
4. No lo hagas «más o menos» dentro de esta skill. Si la persona insiste en que lo hagas tú, avísale que sale
   sin las reglas de esa especialidad, y hazlo solo con su sí.

Cada skill copia el mapa del catálogo (sección 6), porque se instalan por separado y no pueden leerse entre sí.

## 2. Arranque obligatorio: preguntar antes de trabajar

Cada `SKILL.md` lleva la sección `## Arranque (antes de trabajar)` con la lista **«Datos que necesito»**:
cada dato con su motivo, un ejemplo de respuesta y si es obligatorio u opcional (con su valor por omisión).

### Dónde se guarda lo que la persona contesta

Carpeta: `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`). Fuera de la carpeta de la skill a
propósito: la carpeta de la skill se reemplaza en cada actualización y se perdería todo.

| Archivo | Qué guarda | Quién lo escribe |
|---|---|---|
| `perfil.md` | Lo que sirve a todas las skills: nombre o marca, @ de Instagram, nicho (a quién ayudas, con qué problema, qué resultado), avatar, país, oferta y a dónde lleva el CTA | Cualquier skill, la primera que lo pregunte |
| `marca.md` | Narrativa de marca: personaje, historia, quiénes somos, cómo pensamos, a dónde vamos | Solo `narrativa-de-marca` |
| `avances.md` | La bitácora de entregas: qué entregó cada skill, dónde quedó y qué pueden reusar las demás (sección 10) | Cada skill al entregar, agregando al final |
| `<skill>.md` | Lo que solo esa skill usa (por ejemplo, idiomas y cuota de investigación, colores del carrusel) | Esa skill |

Formato: Markdown con una línea por dato, `- clave: valor (confirmado AAAA-MM-DD)`. Claves comunes de
`perfil.md`, iguales en todas las skills: `nombre`, `instagram`, `nicho`, `avatar`, `pais`, `oferta`, `cta`. Si una
línea ya dice lo mismo con otro nombre, se usa esa y no se duplica. Cuando la persona trabaja para un cliente, sus
datos van en el archivo de la skill bajo un título `## Cliente @usuario`, sin tocar el `perfil.md` de la persona. Si la carpeta de la skill tiene un `*.local.md` de una versión anterior, se lee también y se ofrece
pasarlo a `~/.nbl-skills/`.

### El orden del arranque

1. Lee los archivos que existan: `perfil.md`, `marca.md`, `avances.md` y el de la skill. No los inventes si no existen.
2. Compara con «Datos que necesito».
3. **Si ya está todo:** di en una línea con qué vas a trabajar («Trabajo con tu nicho: … y tu avatar: …») y
   sigue. No vuelvas a preguntar lo que ya está guardado.
4. **Si falta algo obligatorio:** pregúntalo, **una pregunta a la vez**, con un ejemplo de respuesta. No
   empieces el trabajo hasta tenerlo. Si tu entorno tiene una herramienta para hacer preguntas con opciones,
   úsala; si no, pregunta en texto.
5. **Nunca adivines ni rellenes.** Puedes proponer («por tu bio parece que ayudas a nutriólogas; ¿es así?»),
   pero solo se guarda lo que la persona confirma.
6. Guarda después de cada respuesta confirmada, no al final: si la conversación se corta, no se pierde.
   La primera vez que guardes, di la ruta del archivo.
7. Si la persona dice que algo cambió, actualiza esa línea y su fecha.
8. **Corrida sin persona** (rutina programada o subagente): no preguntes. Si falta un dato obligatorio, para y
   reporta cuál falta.
9. Si no puedes escribir en esa carpeta (claude.ai, o Codex sin permiso), pide permiso una vez; si no hay,
   trabaja con las respuestas en la conversación y avisa que la próxima vez se volverán a preguntar.

## 3. A prueba de quien no sabe nada

- Si el primer mensaje es vago («hola», «qué haces», solo el nombre de la skill), explica en dos líneas qué
  hace y haz **una** pregunta para saber qué quiere, con dos o tres ejemplos de respuesta.
- Antes de un trabajo largo o que gaste créditos, repite en 2 o 3 líneas lo que entendiste y espera el sí.
- Nunca supongas que sabe usar la terminal. Si falta un programa, dile cuál, para qué sirve y ofrece
  instalarlo; sin su sí no instalas nada.
- Si un comando falla, explica en español llano qué pasó y cuál es el siguiente paso. No pegues el error
  crudo como respuesta.
- Habla en español de México, sin tecnicismos, sin voseo, sin emojis ni rayas largas.

## 4. Windows y Mac

- Revisa primero en qué sistema estás, con un comando.
- Python: `python3` en Mac; `py -3` en Windows (si no existe, `python`). Pon `PYTHONUTF8=1` antes de correr
  scripts en Windows para que los acentos no se rompan (PowerShell: `$env:PYTHONUTF8=1`).
- Rutas: `~/…` en Mac; `%USERPROFILE%\…` en Windows. Pon comillas a toda ruta que pueda tener espacios.
  Dentro de los scripts, rutas con `pathlib` o `path`, nunca armadas a mano con `/` o `\`.
- La lógica va en scripts de Python o Node, que corren igual en los dos sistemas. Bash solo para lo que ya
  existe y está probado en Git Bash.
- La terminal no es la misma en todos lados: Claude Code en Windows usa Git Bash si está instalado y PowerShell
  si no; Codex en Windows usa PowerShell. Cuando des un comando para Windows, que funcione en PowerShell (sin
  `&&` encadenados ni `export`).
- En los archivos de la skill, las rutas internas van con diagonal normal (`scripts/build.py`), también para
  Windows. Los scripts abren todo archivo de texto con `encoding="utf-8"`.
- Instalación: `brew` en Mac, `winget` en Windows, siempre con el sí de la persona.

## 5. Claude Code y Codex

- El mismo `SKILL.md` sirve en los dos. No nombres herramientas que solo existen en uno (por ejemplo una
  herramienta de preguntas o de subagentes) sin decir qué hacer si no está.
- Codex no corre hooks: la presentación y el arranque viven en el `SKILL.md`, no en un hook.
- Codex corre en una caja de arena: escribir en `~/.nbl-skills/` (fuera de la carpeta de trabajo), usar
  internet o abrir un navegador le pide permiso; en una carpeta sin git ni siquiera puede escribir en la carpeta
  de trabajo. Pídelo con una frase que explique para qué.
- En Claude Code se llama con `/nombre-de-la-skill`; en Codex con `$nombre-de-la-skill`. Las dos la activan
  sola si el pedido coincide con su descripción.

## 7. Las instrucciones son un algoritmo con ciclos

La skill nunca se salta un paso. Cada `SKILL.md` lleva la sección `## Cómo trabajo (algoritmo)`:

1. **Pasos numerados en orden fijo.** Cada paso termina con una línea `Sale cuando:` y una condición que se puede
   revisar, por ejemplo «hay 50 reels que cumplen el criterio» o «perfil.md tiene nicho, avatar y país».
2. **Ciclo por paso.** Al terminar un paso, revisa su condición. Si no se cumple, repite ese paso corrigiendo lo
   que faltó. **Tope: 3 vueltas por paso.** Si llegas al tope, para y dile a la persona qué falta y por qué.
   Nunca sigas como si estuviera cumplido.
3. **Lista de control final** (`### Lista de control antes de entregar`): casillas que se revisan una por una
   antes de entregar. Si falla una, vuelve al paso que la produce (con el mismo tope). Mientras falte un punto, no
   se entrega como terminado. Si se entrega incompleto porque se llegó al tope, se dice en la primera línea:
   «Incompleto: falta …».
4. El arranque es el paso 1 de este algoritmo: no avanza mientras falte un dato obligatorio.

## 8. Revisión del entorno al arrancar

Dentro del arranque, antes de pedir datos, va `### Revisión del entorno`:

1. Detecta el sistema (Mac o Windows) y el agente (Claude Code o Codex) con un comando o por las
   herramientas que tienes.
2. Revisa con un comando cada programa que la skill necesita para el encargo (solo los de ese encargo).
3. Si falta uno: di cuál, para qué sirve y el comando para instalarlo en ese sistema. Con el sí de la persona,
   instálalo y **vuelve a revisarlo**. Repite hasta que pase, con tope de 3 intentos por programa. Si la persona
   no quiere instalarlo o se llega al tope, di qué partes de la skill no van a funcionar y sigue solo con lo que
   sí funciona.
4. Una skill que no usa programas (solo conversación) lo dice en una línea y sigue.

## 9. Matriz de compatibilidad

Una skill se da por terminada cuando pasa los 4 casos: Mac con Claude Code, Mac con Codex, Windows con Claude
Code y Windows con Codex. En cada caso se corre de verdad: instalación, arranque y un encargo corto de prueba,
con una condición de éxito escrita antes de correr. Si un caso falla, se corrige y se vuelve a correr la matriz
completa (tope: 3 vueltas). Un caso que no se pudo correr se marca **SIN PROBAR**, nunca PASA. El resultado
vive en `docs/matriz-de-compatibilidad.md`. Las pruebas de scripts corren solas en Windows y Mac en cada envío
(`.github/workflows/pruebas.yml`), pero eso no reemplaza correr la skill en un chat.

Fuentes revisadas el 8-dic-2026: buenas prácticas de skills de Anthropic
(platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices), skills y memoria de Claude Code
(code.claude.com/docs/en/skills y /memory), la especificación abierta (agentskills.io/specification), skills,
plugins, AGENTS.md y aprobaciones de Codex (learn.chatgpt.com/docs) y el uso de Python en Windows
(docs.python.org/3/using/windows.html).

## 10. La ruta, lo que se aprovecha y lo que sigue

Para que hasta quien no sabe nada sepa qué hacer después, cada `SKILL.md` lleva dos secciones más:

- **`## Lo que aprovecho de las otras skills`** (antes del algoritmo): al arrancar lee `~/.nbl-skills/avances.md` y
  dice qué entregas de otras skills usa y para qué (por ejemplo, el carrusel ofrece como tema los ganchos que ya
  ganaron en la investigación). Lo que toma lo dice en una línea; si choca con lo que la persona dice hoy, manda lo
  de hoy.
- **`## Al entregar: lo que sigue`** (antes del mapa): agrega una entrada a `avances.md` con fecha, skill, qué se
  entregó, ruta del archivo y lo que otras pueden reusar (nunca borra entradas anteriores), copia la tabla
  «La ruta del catálogo» y cierra cada entrega con una sola línea «Lo que sigue: … Pídelo así: «…»». Esa línea va solo al terminar una entrega; mientras la skill pregunta, termina con su pregunta.
- La lista de control lleva dos casillas: la entrega quedó anotada y la respuesta cierra con «Lo que sigue:».
- `bienvenida` no anota entregas: lee la bitácora y responde «por dónde empiezo» y «qué sigue».

La ruta: 1 `narrativa-de-marca`, 2 `optimizador-bio-ig`, 3 `investigador-contenido`, 4 `constructor-carruseles`,
5 `editor-dopaminico` y, como extra, `ugc-ad-pipeline` con `elevenlabs-expert` y `higgsfield-expert`. Lo que sigue
es el primer paso del 1 al 3 que falte; con esos hechos, lo que la skill dice en «Después de esta skill». La ruta
recomienda, no obliga: si la persona pide otra cosa, se hace lo que pidió.

## 6. Mapa del catálogo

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
