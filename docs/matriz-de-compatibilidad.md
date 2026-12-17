# Matriz de compatibilidad

Última corrida: 8-dic-2026, en la Mac de Abrahán (Claude Code 2.1.337 y Codex CLI 0.171.0-alpha.13.2). Cada caso es
una corrida real de la skill en un chat sin interacción: `claude -p --plugin-dir …` y
`codex exec -s read-only` con la skill en `.agents/skills/`. La condición de éxito se fijó antes de correr: presenta la
skill la primera vez, revisa el entorno, pregunta lo que falta de a una pregunta y sin inventar, y manda a la skill
correcta lo que no le toca.

PASA = cumplió la condición. FALLA = no la cumplió. SIN PROBAR = no se corrió; nunca cuenta como PASA.

| Skill | Mac + Claude Code | Mac + Codex | Windows + Claude Code | Windows + Codex |
|---|---|---|---|---|
| bienvenida | PASA: lista las skills instaladas sin inventar y dice que cada una pregunta la primera vez | PASA: lista las 9 skills del proyecto | SIN PROBAR | SIN PROBAR |
| constructor-carruseles | PASA: no pone cifras sin respaldo y pide regalo, palabra y colores antes de generar (propone el texto antes de pedirlos) | PASA: pide el @ y el nombre antes de armar las láminas | SIN PROBAR | SIN PROBAR |
| editor-dopaminico | PASA: revisa ffmpeg, ffprobe, Python y Whisper, y pide solo la ruta del video | PASA: con «hola», explica en dos líneas y hace una pregunta | SIN PROBAR | SIN PROBAR |
| elevenlabs-expert | PASA: avisa que ElevenLabs no está conectado y cómo conectarlo, y pregunta el acento | PASA: pregunta el acento | SIN PROBAR | SIN PROBAR |
| higgsfield-expert | PASA: pide permiso para consultar el saldo, no genera y pregunta quién es el avatar | PASA: pregunta plan o créditos antes de cotizar | SIN PROBAR | SIN PROBAR |
| investigador-contenido | PASA: recita los valores por omisión y no abre el navegador | PASA: recita los valores y pregunta la audiencia. Con un `perfil.md` guardado no vuelve a preguntar el nicho. Si le piden un guion, lo manda a otra skill | SIN PROBAR | SIN PROBAR |
| narrativa-de-marca | PASA: se presenta, explica las etapas y pide el sí; si le piden un guion, aplica el protocolo palabra por palabra | PASA: se presenta y hace la primera pregunta con un ejemplo | SIN PROBAR | SIN PROBAR |
| optimizador-bio-ig | PASA: sin bio, arma la de ejemplo y pregunta el tiempo y la prueba de a uno; si le piden un carrusel, lo manda a `constructor-carruseles` | **FALLA** (ver abajo) | SIN PROBAR | SIN PROBAR |
| ugc-ad-pipeline | PASA con observación: hizo 6 preguntas juntas (ver abajo) | PASA: revisa ffmpeg y los dos MCP, no gasta créditos y hace una pregunta | SIN PROBAR | SIN PROBAR |

## Fallas y observaciones

- **optimizador-bio-ig en Codex. Fuera de alcance: corregido.**
  - Ronda 1: llamado con `$optimizador-bio-ig` y pidiéndole un carrusel, lo hizo él mismo.
  - Se reforzó el protocolo en las 9 skills: también aplica cuando llaman a la skill por nombre.
  - Ronda 2: Codex abrió `constructor-carruseles` y trabajó con ella. Pasa.
- **optimizador-bio-ig en Codex. Bio de ejemplo: FALLA después de 3 vueltas (tope).**
  - Codex entrega la bio sin emojis aunque el revisor lo marca, y lo atribuye a «tu instrucción».
  - Esa instrucción es el `~/.codex/AGENTS.md` de Abrahán («No emojis»), no la persona ni la skill.
  - Tampoco pregunta por una prueba propia: pone la oferta en la línea 2 en vez de `[PENDIENTE: tu prueba real]`.
  - Las reglas están en el `SKILL.md` y en la lista de control, y Codex leyó el archivo completo.
  - Falta repetir la prueba en un Codex sin ese `AGENTS.md` personal (otra cuenta u otra máquina) y en una conversación con varios turnos, no en `exec` de un solo turno.
- **ugc-ad-pipeline en Claude Code: varias preguntas juntas.**
  - Hizo 6 preguntas en un solo mensaje.
  - Choca con el `CLAUDE.md` personal de Abrahán («pregunta todo junto, una vez»), que manda sobre la skill en su máquina.
  - Con otra persona aplica la regla de la skill. Falta probarlo en una cuenta limpia.
- **Guardado en `~/.nbl-skills/`.**
  - En las corridas sin interacción no hubo permiso de escritura (es lo esperado): las skills lo dijeron y siguieron con la conversación.
  - La lectura sí se probó: con un `perfil.md` de prueba, Codex no volvió a preguntar el nicho.
  - Falta ver la escritura aprobada en un chat normal.

## Ronda del 9-dic-2026: la ruta, la bitácora y «lo que sigue»

Mismas reglas: corridas reales sin interacción, con un perfil de prueba en `~/.nbl-skills/` que después se
archivó. Condición de éxito: la skill lee la bitácora `avances.md`, aprovecha lo que entregaron las otras, anota su
entrega y cierra con «Lo que sigue:» y la frase exacta solo cuando termina.

| Prueba | Mac + Claude Code | Mac + Codex |
|---|---|---|
| `bienvenida`, «¿por dónde empiezo?» con `marca.md` y sin bitácora | PASA: marca el paso 1 como hecho y manda a `optimizador-bio-ig` con su frase | SIN PROBAR |
| `bienvenida`, «¿qué sigue?» con narrativa, bio e investigación anotadas | SIN PROBAR | PASA: manda a `constructor-carruseles` con «Hazme un carrusel con el tema 1 de mi investigación». Observación: dijo que faltaba instalarla, pero no dio el comando |
| `optimizador-bio-ig`, entrega completa en dos turnos | PASA: pregunta la prueba de a una, entrega, anota en `avances.md` la bio con su pendiente y cierra con «Lo que sigue:» hacia `investigador-contenido` | SIN PROBAR (en `exec` Codex no puede escribir en `~/.nbl-skills/` sin dar confianza permanente a la carpeta) |
| `constructor-carruseles`, «Hazme un carrusel, no sé de qué tema» con una investigación anotada | PASA: ofrece los temas de la investigación y pregunta los colores | PASA: propone el tema 1 de la investigación y pregunta los colores |

- **Scripts y revisor del contrato:** PASA en Windows y en Mac ([corrida 48441540931](https://github.com/DevAI-MX/nbl-skills/actions/runs/48441540931); la de Mac se volvió a correr porque GitHub la canceló por falta de máquinas).
- **Corregido en esta ronda:** en la primera corrida, `constructor-carruseles` cerró con «Lo que sigue: tu
  respuesta con los colores» a media conversación. Ahora las 9 skills usan esa línea solo al terminar una entrega, y
  Codex ya no la usó mientras preguntaba.
- **Prueba que no contó:** a `editor-dopaminico` en Codex se le pidió un gancho sin video. Codex usó otra skill
  personal instalada en la Mac de Abrahán (`syk-content-scripter`), así que no mide esta skill. Falta repetirla con
  un video real.

## Ronda del 11-dic-2026: instalar desde un chat en Windows

Caso real del 10-dic-2026: un miembro con Windows y solo la app de escritorio pidió instalar una skill y Claude le dijo
que corriera él los comandos en PowerShell. Al día siguiente lo resolvió reinstalando la app desde Microsoft Store.

- **Arreglo:** la frase de instalación pide que Claude corra los comandos solo; si `claude` no existe, ofrece instalar
  Claude Code y, si no se puede, instala la skill desde su ZIP en `%USERPROFILE%\.claude\skills`. La nota de Windows
  dice además que en la app de escritorio se elija Local y no Cloud en la pestaña Code, y que si no aparece se
  actualice o se reinstale desde Microsoft Store. La documentación oficial no describe una diferencia entre la app de
  la web y la de la tienda; ese paso sale del caso del miembro.
- **Instalación manual de los 8 ZIP en PowerShell:** PASA en `windows-latest`
  ([corrida 48855060095](https://github.com/DevAI-MX/nbl-skills/actions/runs/48855060095)): las 8 quedaron con su
  `SKILL.md`. Scripts y revisor del contrato: PASA en Windows y Mac en la misma corrida.
- **Sin probar:** la frase nueva en un chat real de Windows con solo la app de escritorio.

## Windows

No hay una máquina con Windows a la mano. Estado de esas dos columnas:

1. **Scripts: PASA en Windows y en Mac** (9-dic-2026, [corrida 48374505770](https://github.com/DevAI-MX/nbl-skills/actions/runs/48374505770)).
   `.github/workflows/pruebas.yml` corre en `windows-latest` el revisor del contrato y todas las pruebas de las skills
   (Python y Node).
   - Primera corrida (48373279525): falló por dos cosas que ya están corregidas. Faltaba Pillow en el CI, y en Windows
     los ZIP ordenaban los archivos de otra forma, porque Windows compara las rutas sin distinguir mayúsculas.
   - Esto prueba los scripts, no la conversación de las skills en un chat de Windows.
2. **Skills en un chat:** en una PC con Windows (o una VM con Parallels o UTM en la Mac), instalar Claude Code y Codex,
   instalar cada skill con su frase del README y correr los mismos encargos de esta tabla. Anotar PASA o FALLA con
   lo que respondió.

## Skills nuevas del 15-dic-2026

Corridas en la Mac de Eduardo. Faltan Codex con una corrida completa y Windows en un chat.

| Skill | Mac + Claude Code | Mac + Codex | Windows + Claude Code | Windows + Codex |
|---|---|---|---|---|
| animador | PASA: videos completos en los diez estilos, personaje desde fotos y capa transparente | SIN PROBAR | SIN PROBAR | SIN PROBAR |
| lector-whatsapp | PASA: lee chats reales con historial, notas de voz e imágenes | Parcial: encuentra los chats; un resumen completo, SIN PROBAR | **FALLA**: abre, lista, busca y cierra, pero solo trajo el último mensaje de cada chat (5-dic). El arreglo está puesto y SIN PROBAR | SIN PROBAR |

- **lector-whatsapp en Windows:** el 8-dic, en la Windows de GitHub, WhatsApp 2.2647.101.0 no abrió en modo lectura. Esa
  máquina no tiene sesión de WhatsApp y la causa no se ha investigado.
