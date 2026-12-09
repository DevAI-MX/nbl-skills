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
