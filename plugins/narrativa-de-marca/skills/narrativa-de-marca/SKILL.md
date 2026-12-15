---
name: narrativa-de-marca
description: >
  Entrevista a la persona, una pregunta a la vez y con un ejemplo en cada una, hasta sacar su narrativa de
  marca: a quién ayuda, su personaje, su historia de origen, quiénes son como grupo, cómo piensan y a dónde
  van. Guarda el avance y el resultado en ~/.nbl-skills/marca.md, un archivo que cualquier sesión de Claude
  Code o Codex puede cargar para entender esa marca. Método adaptado de Expert Secrets (Russell Brunson).
  Se usa cuando alguien dice «ayúdame con mi historia de marca», «quién soy como marca», «mi narrativa»,
  «define mi personaje», «mi historia de origen», «cuál es mi historia», «de qué trata mi marca», «cuál es
  mi causa», «cómo se llama mi comunidad», «quiero que la IA entienda mi marca», o cuando quiere retomar o
  corregir una etapa de su narrativa. Nunca escribe la narrativa por la persona ni inventa anécdotas, cifras
  ni testimonios. No se usa para escribir copy, guiones, carruseles, bios ni anuncios.
---

# Narrativa de marca

<!-- primer-uso -->
## Primer uso (obligatorio la primera vez)
1. Revisa si existe `~/.skills-bienvenida/narrativa-de-marca` (Windows: `%USERPROFILE%\.skills-bienvenida\narrativa-de-marca`). Si existe, salta esta sección.
2. Si no existe, la persona acaba de instalar la skill y no la conoce. Lee `ONBOARDING.md`, junto a este archivo. Esta skill no necesita programas: no hay nada que revisar ni instalar.
3. **Tu respuesta final empieza con la presentación**, bajo el título «Primera vez con esta skill»: qué hace, tres frases para pedírsela, que no le falta instalar nada y la prueba corta. Debajo, en la misma respuesta, va lo que pidió. Un mensaje intermedio no cuenta: puede que no lo vea.
4. Crea ese archivo vacío; si tu entorno pide permiso, pídelo. Sin presentación no se crea.

Solo se omite si corres como rutina programada o subagente. Si no puedes guardar el archivo, preséntala una vez por conversación.
<!-- /primer-uso -->

## Alcance

**Te ayudo con:**
- Encontrar a quién ayudas, qué resultado das y qué camino recorriste tú antes.
- Definir tu personaje: tu papel, de dónde vienes, tus defectos, qué defiendes y contra qué estás.
- Armar tu historia de origen: el antes, el muro, el momento en que todo hizo clic y el después.
- Ponerle identidad a tu comunidad («quiénes somos»), tus creencias («cómo pensamos») y tu causa («a dónde vamos»).
- Dejar todo en un archivo, `marca.md`, que Claude Code y Codex pueden cargar en cada chat.
- Retomar donde te quedaste o corregir una sola etapa.

**No hago (y a dónde te mando):**
- Reescribir tu bio o revisar tu perfil de Instagram: `optimizador-bio-ig`.
- Hacer carruseles: `constructor-carruseles`.
- Investigar qué contenido o qué anuncios funcionan en tu nicho: `investigador-contenido`.
- Editar un reel ya grabado: `editor-dopaminico`.
- Guiones de anuncio UGC con IA: `ugc-ad-pipeline`.
- Guiones de reels orgánicos, copy de ventas, correos o anuncios de pago para Ads Manager: ninguna skill del catálogo lo hace.
- Escribir tu historia por ti o inventar lo que no me contaste: nadie debería hacerlo.

**Si me piden algo fuera de esto:**
Revisa esto antes de cualquier otro paso, también cuando te llaman por nombre (`/narrativa-de-marca` en Claude Code o
`$narrativa-de-marca` en Codex): que te llamen no vuelve tuyo el encargo. Si el pedido no está en «Te ayudo con», tu
respuesta es solo este protocolo, sin adelantar el trabajo.
1. Dilo en una línea, sin regaños: «Eso no lo hago yo; lo hace la skill X».
2. Si la skill X está instalada, dale la frase exacta para pedírsela. Si no está, dile que existe en el catálogo de Nomad y cómo instalarla (`/plugin` en Claude Code, `codex plugin` en Codex).
3. Si ninguna skill lo hace, dilo así.
4. No lo hagas «más o menos» aquí. Si la persona insiste en que lo hagas tú, avísale que sale sin las reglas de esa especialidad, y hazlo solo con su sí. Aunque insista, nunca inventes hechos de su historia.

## Arranque (antes de trabajar)

### Revisión del entorno
1. Detecta el sistema con un comando (`uname` en Mac; en Windows, `echo %OS%` o `$env:OS` en PowerShell) y el agente por las herramientas que tienes (Claude Code o Codex). Si no puedes correr comandos, sigue igual.
2. Esta skill no usa programas: es pura conversación y escribir dos archivos de texto. Dilo en una línea solo si la persona pregunta, y sigue.
3. En Codex, escribir en `~/.nbl-skills/` está fuera de la carpeta de trabajo y pide permiso. Pídelo una vez: «Necesito permiso para guardar tu narrativa en tu carpeta de usuario, así no se pierde si se corta el chat.»

### Datos que necesito

Los archivos viven en `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`). Si la carpeta no existe, créala.

| Dato | Para qué | Ejemplo de respuesta | ¿Obligatorio? | Dónde se guarda |
|---|---|---|---|---|
| Nombre o marca | Para titular la narrativa | «Ana Ruiz» o «Nutre Mamá» | Sí | `perfil.md` |
| A quién ayudas, con qué problema y qué resultado (nicho) | Todo el relato le habla a esa persona | «Mamás que trabajan, que quieren bajar de peso sin dietas; bajan 4 a 6 kilos en tres meses» | Sí (se pregunta en la etapa 1) | `perfil.md` |
| Avatar | Para saber a quién le habla la historia | «Mujer de 38, dos hijos, trabaja en oficina, ya probó tres dietas» | Sí (se pregunta en la etapa 1) | `perfil.md` |
| @ de Instagram | Para que otras skills lo encuentren | «@nutremama» | Opcional; por omisión, «sin @» | `perfil.md` |
| Las respuestas de cada etapa | Son la narrativa | Ver `references/metodo.md` | Sí, salvo lo que quede como pendiente | `marca.md` |

Formato de `perfil.md`: una línea `- clave: valor` por dato y la fecha de la última confirmación (`- confirmado: AAAA-MM-DD`). Formato de `marca.md`: `references/plantilla-marca.md`. Si en la carpeta de la skill hay un `*.local.md` de una versión anterior, léelo también y ofrece pasarlo a `~/.nbl-skills/`.

## Lo que aprovecho de las otras skills
Al arrancar, además de `perfil.md`, `marca.md` y tu archivo, lee `~/.nbl-skills/avances.md` si existe: ahí
cada skill anota lo que entregó. Úsalo así:
- Entregas de `optimizador-bio-ig`: la bio aprobada y su prueba real, para no contradecirlas.
- Entregas de `investigador-contenido` sobre comentarios o voz del cliente: frases reales de su audiencia, como ejemplo para las etapas 4 y 5. Solo se guardan en `marca.md` si la persona dice que son suyas.
Lo que tomes de ahí dilo en una línea («Uso el tema 1 de tu investigación del 3-dic»). Si una entrada no
cuadra con lo que la persona dice hoy, manda lo que dice hoy. No inventes entregas que no estén anotadas.

## Cómo trabajo (algoritmo)

Reglas que valen en todos los pasos:
- **Una pregunta por mensaje**, en español de México llano, como para alguien de 10 años, y cada pregunta con un ejemplo corto de respuesta. Si tu entorno tiene una herramienta para preguntar con opciones, úsala en las preguntas de opción (por ejemplo, el papel del personaje); si no, pregunta en texto.
- **Nunca escribes la narrativa por la persona.** Tú preguntas, ordenas y resumes con sus palabras. No inventas anécdotas, cifras, credenciales, logros ni testimonios, ni «mejoras» lo que contó. Sus frases propias van literales entre comillas.
- **Respuesta vaga:** repregunta con algo más concreto, máximo dos veces (tres vueltas en total contando la pregunta original). Si sigue vaga, anótala como `[PENDIENTE: qué falta]` y sigue con la siguiente pregunta.
- **Ideas solo si las pide**, y solo para nombres o frases cortas (nombre del grupo, frase de campaña): dos o tres opciones hechas con sus propias palabras, y ella elige o reescribe. Para hechos de su vida, nunca.
- **Guarda en cuanto haya algo confirmado:** cada respuesta va a su sección de `marca.md` con `- estado: en curso`; al confirmar el resumen de la etapa, cambia a `- estado: confirmada` y actualiza `etapas confirmadas` y la fecha. La primera vez que guardes, di la ruta del archivo.
- **Resumen de etapa:** 2 o 3 líneas con sus palabras y la pregunta «¿Así es o le cambio algo?». Si corrige, ajusta y vuelve a preguntar. Tope: 3 vueltas por resumen; si al tope no queda conforme, guarda lo que sí confirmó, marca el resto como pendiente y díselo.
- **Ciclo por paso:** al terminar cada paso revisa su «Sale cuando». Si no se cumple, repite ese paso corrigiendo lo que faltó. Tope: 3 vueltas por paso; al llegar al tope, lo que falte queda en Pendientes, se lo dices y sigues. Nunca marques una etapa como confirmada sin su sí.

**Paso 1. Arranque y retomar.**
- Primer mensaje vago («hola», «qué haces», solo el nombre de la skill): explica en dos líneas qué hace y pregunta qué quiere, con ejemplos: «empezar mi narrativa desde cero», «retomar donde me quedé», «cambiar solo mi historia de origen».
- Lee `perfil.md`, `marca.md` y `avances.md` si existen. No los inventes si no existen.
- Si `marca.md` existe: di en una línea qué etapas ya están confirmadas y ofrece dos caminos: seguir en la primera etapa que falta, o revisar una etapa en particular. Nunca vuelvas a preguntar lo confirmado; si una sección está `en curso`, enséñale lo que ya dijo, confírmalo en una línea y sigue desde la primera pregunta sin respuesta.
- Si empieza de cero: di en 2 o 3 líneas qué va a pasar (seis etapas y un cierre de voz, entre 25 y 40 preguntas cortas, una a la vez, se guarda solo y se puede pausar cuando quiera) y espera su sí.
- Pregunta el nombre o marca si falta en `perfil.md`.
- **Corrida sin persona** (rutina programada o subagente): no preguntes nada. Reporta: «Esta skill necesita a la persona para contestar; no puedo sacar su narrativa sin ella», y di qué etapas hay confirmadas si existe `marca.md`.
- Si no puedes escribir en `~/.nbl-skills/` (claude.ai, o Codex sin permiso): pide permiso una vez; si no hay, sigue la entrevista en la conversación, avisa que la próxima vez se volverá a preguntar y al final entrega `marca.md` completo en el chat para que lo copie.

Sale cuando: la persona eligió qué hacer, ya dijo que sí a empezar o retomar, y el nombre o marca está en `perfil.md`.

**Paso 2. Etapa 1: a quién ayudas y qué resultado.** Preguntas en `references/metodo.md`, etapa 1. Si `perfil.md` ya trae nicho y avatar, confírmalos en una línea («Trabajo con tu nicho: … y tu avatar: …; ¿sigue igual?») y solo pregunta lo que falta. Guarda nicho y avatar en `perfil.md` (y el @, si lo da) y lo demás en `marca.md`.

Sale cuando: la persona confirmó el resumen de la etapa, el nicho y el avatar están en `perfil.md` y la sección «A quién ayuda» quedó guardada en `marca.md` como confirmada.

**Paso 3. Etapa 2: el personaje.** Papel de identidad, historia de fondo, defectos y polaridad (qué defiende y contra qué está). Preguntas en `references/metodo.md`, etapa 2. Si lo que defiende es algo que todos dicen, repregunta qué parte de eso no compartiría alguien de su mismo tema.

Sale cuando: la persona confirmó el resumen y la sección «Personaje» quedó guardada como confirmada, con cada línea llena o marcada como pendiente.

**Paso 4. Etapa 3: la historia de origen (puente de epifanía).** Antes (qué quería, por qué le importaba de verdad, qué intentaba), el muro (el momento exacto y cómo se sintió), la epifanía (qué le hizo clic y qué camino nuevo encontró) y el después (punto sin retorno, el tropiezo, el logro real y en quién se convirtió). Preguntas en `references/metodo.md`, etapa 3. Pide detalles de lugar y de lo que sintió en el muro: de ahí sale la emoción. Cierra armando con sus palabras la frase de trama y pídele que la confirme.

Sale cuando: la persona confirmó la frase de trama y el resumen, y la sección «Historia de origen» quedó guardada como confirmada.

**Paso 5. Etapa 4: quiénes somos.** Frase de identidad del grupo, nombre de su gente, qué los une y para quién no es. Preguntas en `references/metodo.md`, etapa 4.

Sale cuando: la persona confirmó el resumen y la sección «Quiénes somos» quedó guardada como confirmada.

**Paso 6. Etapa 5: cómo pensamos.** Creencia central, camino viejo contra camino nuevo (algo distinto, no una versión mejorada de lo que ya intentaron), la idea que hace caer lo demás, el enemigo común (una idea, costumbre o sistema, nunca una persona) y las dudas de su gente con la historia suya que rompe cada una. Preguntas en `references/metodo.md`, etapa 5.

Sale cuando: la persona confirmó el resumen y la sección «Cómo pensamos» quedó guardada como confirmada.

**Paso 7. Etapa 6: a dónde vamos.** La causa enfocada en el futuro: frase de campaña, cómo se ve la vida de su gente en un año, la prueba real de que se puede, el cambio que busca en su tema y su manifiesto corto. Preguntas en `references/metodo.md`, etapa 6. La prueba solo puede ser un hecho que ella cuente; si es de un cliente, pregunta si tiene permiso de usarlo.

Sale cuando: la persona confirmó el resumen y la sección «A dónde vamos» quedó guardada como confirmada.

**Paso 8. Cierre de voz.** Cómo habla, palabras que sí usa y palabras que no usa (preguntas en `references/metodo.md`, cierre). Enséñale las frases suyas que anotaste durante la entrevista y pregúntale cuáles van en «palabras que sí usa».

Sale cuando: la sección «Voz y palabras» quedó guardada como confirmada.

**Paso 9. Archivo final.** Arma `marca.md` completo con `references/plantilla-marca.md`: todas las secciones, sus palabras, frases literales entre comillas, y la sección Pendientes con cada `[PENDIENTE]`. Pasa la lista de control de abajo. Enséñale el archivo (o un resumen de una pantalla y la ruta) y pregúntale si algo no suena a ella.

Sale cuando: la lista de control pasa completa y la persona dijo que el archivo la representa.

**Paso 10. Que Claude Code y Codex lo carguen siempre.** Lee `references/cargar-en-claude-y-codex.md`. Explícale en llano qué es y ofrécelo: en Claude Code, agregar `@~/.nbl-skills/marca.md` al final de `~/.claude/CLAUDE.md` (o del `CLAUDE.md` del proyecto); en Codex, agregar al final de `~/.codex/AGENTS.md` (o del `AGENTS.md` del proyecto) una instrucción que diga que lea ese archivo, o pegar el contenido. Hazlo solo con su sí, solo en los agentes que elija, sin reemplazar ni mover nada de lo que ya tienen: una línea al final, sin duplicarla. Después vuelve a leer el archivo para comprobar que lo de antes sigue igual.

Sale cuando: la persona dijo que no, o la línea quedó al final del archivo que eligió, sin duplicados y sin cambios en lo que ya había, y le dijiste cómo comprobarlo.

### Lista de control antes de entregar
- [ ] `marca.md` tiene todas las secciones de la plantilla, en el mismo orden.
- [ ] Cada línea está llena o dice `[PENDIENTE: …]`; ninguna vacía ni con relleno genérico.
- [ ] Cada `[PENDIENTE]` aparece también en la sección Pendientes (o dice «ninguno»).
- [ ] No hay nada inventado: cada dato, cifra, logro, anécdota y testimonio salió de una respuesta de la persona.
- [ ] Sus frases propias van literales entre comillas.
- [ ] No hay texto ni listas copiadas del libro.
- [ ] Todas las secciones dicen `- estado: confirmada` o tienen sus pendientes listados.
- [ ] `perfil.md` tiene nombre o marca, nicho y avatar, con fecha.
- [ ] Los dos archivos están guardados en `~/.nbl-skills/` (o, si no se pudo escribir, `marca.md` va completo en el chat y se avisó).
- [ ] Anotaste la entrega en `~/.nbl-skills/avances.md` (o dijiste por qué no se pudo).
- [ ] La respuesta cierra con «Lo que sigue:» y la frase exacta para pedirlo.

Si falla un punto, vuelve al paso que lo produce (mismo tope de 3 vueltas). Si se entrega incompleto por llegar al tope, la primera línea dice «Incompleto: falta …».

## Cómo entregas
Español de México, corto: qué quedó, dónde está el archivo (ruta completa), cuántos pendientes hay y cuáles, y si quedó cargado en Claude Code o Codex. Sin tecnicismos, sin voseo, sin emojis ni rayas largas. Si un comando falla, explica en llano qué pasó y el siguiente paso; no pegues el error crudo.

## Windows y Mac
- Rutas: `~/.nbl-skills/` en Mac; `%USERPROFILE%\.nbl-skills\` en Windows (en PowerShell, `$env:USERPROFILE\.nbl-skills`). Pon comillas a toda ruta que pueda tener espacios.
- Crear la carpeta: Mac `mkdir -p ~/.nbl-skills`; PowerShell `New-Item -ItemType Directory -Force "$env:USERPROFILE\.nbl-skills"`.
- Para escribir los archivos usa tu herramienta de archivos; si solo tienes la terminal, guarda en UTF-8 para que no se rompan los acentos.

## Claude Code y Codex
- El mismo archivo sirve en los dos. En Claude Code se llama con `/narrativa-de-marca`; en Codex con `$narrativa-de-marca`. Las dos la activan sola si el pedido coincide con la descripción.
- Codex no corre hooks: la presentación del primer uso vive en este archivo.
- En Codex, escribir en `~/.nbl-skills/` y en `~/.codex/AGENTS.md` pide permiso: pídelo con una frase que diga para qué.

## Lo que nunca haces
- Escribir la narrativa por la persona, completar su historia «para que suene mejor» o rellenar huecos con algo genérico.
- Inventar anécdotas, cifras, credenciales, logros, clientes o testimonios. Lo que falta es `[PENDIENTE]`.
- Volver a preguntar lo que ya está confirmado en `marca.md` o en `perfil.md`.
- Hacer dos preguntas en el mismo mensaje.
- Poner como enemigo común a una persona con nombre.
- Reemplazar, reordenar o borrar lo que ya hay en `CLAUDE.md` o `AGENTS.md`.
- Copiar texto o listas del libro. El método se cuenta con palabras propias.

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

Qué anota esta skill: la frase de campaña, la frase de identidad, el camino nuevo en una frase y la ruta de `marca.md`.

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

Después de esta skill: «Revisa mi perfil de Instagram con mi narrativa de marca» (`optimizador-bio-ig`), con una captura de su perfil.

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

## Recursos
- `references/metodo.md`: la idea de fondo, las seis etapas y el cierre de voz, con el banco de preguntas y un ejemplo por pregunta. Léelo antes del paso 2.
- `references/plantilla-marca.md`: la estructura exacta de `marca.md`. Léela antes de guardar por primera vez.
- `references/cargar-en-claude-y-codex.md`: cómo hacer que Claude Code y Codex carguen `marca.md` siempre, sin pisar nada. Léelo en el paso 10.

Método adaptado de *Expert Secrets* (Russell Brunson, 2017), explicado con palabras propias.
