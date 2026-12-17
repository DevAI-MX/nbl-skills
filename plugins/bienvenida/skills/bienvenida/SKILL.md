---
name: bienvenida
description: Presenta las skills del catálogo de Nomad que la persona tiene instaladas, explica para qué sirve cada una y cómo pedírsela, vuelve a dar la bienvenida de una skill y enseña lo que las skills guardaron de ella en ~/.nbl-skills/. Se instala sola con cualquier skill de este catálogo y presenta cada skill nueva la primera vez. Se usa cuando la persona dice «qué skills tengo», «para qué sirve cada una», «cómo se usa la skill que acabo de instalar», «qué puedo hacer con esto», «enséñame mis skills», «preséntame la skill X otra vez», «vuelve a darme la bienvenida», «qué tienes guardado de mí», «por dónde empiezo» o «qué sigue». No se usa para hacer el trabajo de las otras skills (carruseles, edición, voz, imagen, anuncios, investigación): para eso se usa la skill que corresponde.
---

# Bienvenida de las skills

Viene sola con cualquier skill de este catálogo. En Claude Code, al abrir un chat, revisa qué skills nuevas hay y te
pide presentarlas. En Codex y en claude.ai no corre nada solo: cada skill se presenta la primera vez que se usa (la
sección «Primer uso» de su `SKILL.md`).

## Primer uso (obligatorio la primera vez)
1. Revisa si existe `~/.skills-bienvenida/bienvenida` (Windows: `%USERPROFILE%\.skills-bienvenida\bienvenida`). Si existe, salta esta sección. En Claude Code lo crea solo el aviso que corre al abrir el chat.
2. Si no existe (Codex o claude.ai, donde no corre ese aviso), tu respuesta final empieza con el título «Primera vez con estas skills»: en dos líneas qué hace esta skill, tres frases para pedírsela («enséñame mis skills», «por dónde empiezo», «qué tienes guardado de mí») y que cada skill le pregunta lo que necesita la primera vez y lo guarda para no volver a preguntarlo. Debajo, en la misma respuesta, va lo que pidió, y al final «Lo que sigue:» con el primer paso pendiente de la ruta.
3. Crea ese archivo vacío; si tu entorno pide permiso, pídelo. Sin presentación no se crea.

Solo se omite si corres como rutina programada o subagente. Si no puedes guardar el archivo, preséntala una vez por conversación.

## Alcance

**Te ayudo con:**
- Ver qué skills del catálogo tienes instaladas y para qué sirve cada una.
- Presentarte otra vez una skill o todas.
- Ver, corregir o borrar lo que las skills guardaron de ti en `~/.nbl-skills/`.
- Saber cómo instalar más skills y cómo recibir las mejoras.
- Decirte por dónde empezar y qué te toca después, según lo que ya hiciste con las otras skills.

**No hago (y a dónde te mando):**
- El trabajo de cada skill. Para eso, usa la skill que corresponde según el «Mapa del catálogo» de abajo.
- Escribir anuncios de pago para Ads Manager, montar campañas, hacer páginas web o programar publicaciones: ninguna skill del catálogo lo hace.

**Si me piden algo fuera de esto:**
Revisa esto antes de cualquier otro paso, también cuando te llaman por nombre (`/bienvenida` en Claude Code o
`$bienvenida` en Codex): que te llamen no vuelve tuyo el encargo. Si el pedido no está en «Te ayudo con», tu
respuesta es solo este protocolo, sin adelantar el trabajo.
1. Dilo en una línea, sin regaños: «Eso no lo hago yo; lo hace la skill X».
2. Si la skill X está instalada, dale la frase exacta para pedírsela. Si no está, dile que existe en el catálogo de Nomad y cómo instalarla (`/plugin` en Claude Code, `codex plugin` en Codex).
3. Si ninguna skill lo hace, dilo así.
4. No lo hagas «más o menos» dentro de esta skill. Si la persona insiste en que lo hagas tú, avísale que sale sin las reglas de esa especialidad, y hazlo solo con su sí.

## Arranque (antes de trabajar)

### Revisión del entorno
1. Detecta el sistema (Mac o Windows) y el agente (Claude Code o Codex) con un comando o por las herramientas que tienes: de eso depende dónde buscar las skills.
2. Esta skill no usa programas: dilo en una línea y sigue.

### Datos que necesito
Ninguno. Esta skill no pregunta nicho ni datos de la persona.

### Lo que guardan las demás skills
Cada skill pregunta lo que necesita la primera vez, una pregunta a la vez, y lo guarda en `~/.nbl-skills/` (Windows:
`%USERPROFILE%\.nbl-skills\`) para no volver a preguntarlo:
- `perfil.md`: lo que sirve a todas (nombre o marca, @ de Instagram, nicho, avatar, país, oferta).
- `marca.md`: la narrativa de marca, que escribe `narrativa-de-marca`.
- `avances.md`: la bitácora de lo que cada skill entregó (fecha, qué, dónde quedó y qué pueden reusar las demás).
- `<nombre-de-la-skill>.md`: lo que solo usa esa skill.

Si la persona quiere verlo, lee esos archivos y enséñaselos tal cual; si quiere abrir la carpeta: `open ~/.nbl-skills`
en Mac, `explorer "$env:USERPROFILE\.nbl-skills"` en Windows (PowerShell). Si quiere corregir un dato, cambia solo esa
línea y su fecha. Borrar un archivo o la carpeta solo con su sí y diciéndole antes qué se pierde: las skills le volverán
a preguntar esos datos. Si no puedes escribir ahí (claude.ai, o Codex sin permiso), pide permiso una vez.

## Lo que aprovecho de las otras skills
Al arrancar, además de `perfil.md`, `marca.md` y tu archivo, lee `~/.nbl-skills/avances.md` si existe: ahí
cada skill anota lo que entregó. Úsalo así:
- `marca.md` y `avances.md`: para saber en qué paso de la ruta va la persona y qué le toca.
Lo que tomes de ahí dilo en una línea («Uso el tema 1 de tu investigación del 3-dic»). Si una entrada no
cuadra con lo que la persona dice hoy, manda lo que dice hoy. No inventes entregas que no estén anotadas.

## Cómo trabajo (algoritmo)
Al terminar cada paso revisa su «Sale cuando:». Si no se cumple, repite ese paso corrigiendo lo que faltó. **Tope: 3
vueltas por paso.** Si llegas al tope, dile a la persona qué falta y por qué.

1. **Arranque.** Revisión del entorno y qué pidió: ver sus skills, volver a ver una bienvenida, ver lo guardado,
   instalar más o saber por dónde empezar y qué sigue. Si su mensaje es vago, explica en dos líneas qué haces y haz
   **una** pregunta con ejemplos.
   Sale cuando: sabes el sistema, el agente y cuál de esas cinco cosas quiere.
2. **Buscar sus skills**, según dónde estés:
   - **Claude Code:** `~/.claude/plugins/installed_plugins.json` (Windows: `%USERPROFILE%\.claude\plugins\installed_plugins.json`).
     Las de este catálogo terminan en `@skill-vault` o `@nbl-skills`; su carpeta es `installPath`.
   - **Codex:** `~/.codex/plugins/cache/skill-vault/`, `~/.codex/plugins/cache/nbl-skills/`, `~/.codex/skills/` y `~/.agents/skills/`.
   Para cada una, lee su `ONBOARDING.md` si existe; si no, su `SKILL.md`. No inventes skills que no estén ahí.
   Sale cuando: tienes la lista de las que están instaladas, leída de esos lugares (o sabes que no hay ninguna).
3. **Presentar** cada una así, corto y sin tecnicismos:
   - qué hace, en 2 o 3 líneas;
   - tres frases de ejemplo para usarla;
   - qué programas necesita; revisa con un comando si ya los tiene y ofrece instalar lo que falte, solo con su sí;
   - que la primera vez le va a preguntar lo que necesita (su nicho, qué quiere producir y los datos de su trabajo), una
     pregunta a la vez, y lo guarda en `~/.nbl-skills/` para no volver a preguntarlo;
   - una prueba de 2 minutos con algo suyo.
   Sale cuando: cada skill instalada tiene sus tres frases y la oferta de prueba.
4. **Dónde va en la ruta.** Lee `marca.md` y `avances.md` (si existen) y compáralos con «La ruta del catálogo» de
   abajo. Dile en una línea qué pasos ya hizo («Ya tienes tu narrativa y tu bio») y cuál sigue, con la skill y la
   frase exacta para pedirla. Si la skill que sigue no está instalada, dile cómo instalarla. Si pidió «por dónde
   empiezo» o «qué sigue», este paso es toda la respuesta.
   Sale cuando: la respuesta cierra con «Lo que sigue:», un solo paso y su frase.

### Lista de control antes de entregar
Si falla una, vuelve al paso que la produce. Si llegaste al tope, la primera línea dice «Incompleto: falta …».
- [ ] Solo presentaste skills que están instaladas de verdad.
- [ ] Dijiste que cada skill pregunta lo que necesita la primera vez y dónde lo guarda.
- [ ] No instalaste ni borraste nada sin su sí.
- [ ] La respuesta cierra con «Lo que sigue:», el paso de la ruta que toca y la frase exacta para pedirlo.

## Volver a ver la bienvenida

Cada skill ya presentada deja un archivo vacío con su nombre en `~/.skills-bienvenida/` (Windows:
`%USERPROFILE%\.skills-bienvenida\`). Si la persona quiere que una se le presente otra vez, quita solo ese archivo y
que abra un chat nuevo. No borres la carpeta entera sin su sí: volvería a presentarle todas.

## Más skills y actualizaciones

- **Claude Code:** `/plugin` → Discover para ver más; `/plugin` → Marketplaces → el catálogo → actualización automática.
- **Codex:** `codex plugin list` para ver más; `codex plugin marketplace upgrade` para traer las mejoras.

## Al entregar: lo que sigue
### La bitácora `avances.md`
Las demás skills anotan ahí lo que entregan, con este formato:

```
## AAAA-MM-DD · <nombre-de-la-skill> · <qué se entregó, en pocas palabras>
- archivo: <ruta completa de lo entregado, o «en el chat»>
- para las demás: <lo que otra skill puede reusar, en 1 a 5 líneas>
```

Qué anota esta skill: nada, porque no entrega trabajo propio; no escribe en `avances.md`.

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

Después de esta skill: el primer paso pendiente de la ruta. Si ya hizo los pasos 1 a 3: «Hazme un carrusel con el tema 1 de mi investigación» (`constructor-carruseles`).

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
