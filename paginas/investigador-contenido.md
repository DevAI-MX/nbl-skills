# investigador-contenido

**Tema:** Investigación

## Qué hace

Investiga con datos reales qué funciona en Instagram y en la Biblioteca de anuncios de Meta: los reels más virales de tu tema, qué publica tu competencia, qué dice la gente en los comentarios y qué anuncios llevan más tiempo activos. Nunca inventa cifras.

## Pídele así

- «Investígame los 20 reels más virales de nutrición»
- «Audita la cuenta de @ejemplo»
- «Busca anuncios ganadores de clínicas dentales»

## Instálala en Claude Code: copia esto y pégalo en un chat

```
Instala la skill `investigador-contenido` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install investigador-contenido@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/investigador-contenido.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `investigador-contenido/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/investigador-contenido` para que no se presente otra vez.
```

## Instálala en Codex: copia esto y pégalo en un chat

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/investigador-contenido/skills/investigador-contenido con el nombre `investigador-contenido`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/investigador-contenido` para que no se presente otra vez.
```

Son las mismas frases en Mac y en Windows. Al terminar, la skill se presenta sola.

## O desde la terminal (Mac o PowerShell)

En Windows, si PowerShell no reconoce `claude`, instala Claude Code con `irm https://claude.ai/install.ps1 | iex`, cierra y abre PowerShell y vuelve a pegar la línea. Si usas la app de escritorio de Claude y la skill no se instala en tu computadora, revisa que en la pestaña Code esté elegido Local y no Cloud en el selector de entorno; si no aparece Local, actualiza la app o reinstálala desde Microsoft Store.

Claude Code:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install investigador-contenido@nbl-skills
```

Codex (si ya usaste la frase, sáltate esto):

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add investigador-contenido@nbl-skills
```

## Qué necesita

| Programa | Cómo revisar si ya está | Mac | Windows |
|---|---|---|---|
| Chrome o Brave | Que esté instalado | `brew install --cask google-chrome` | `winget install -e --id Google.Chrome` |
| Node 22 o más | `node --version` | `brew install node` | `winget install -e --id OpenJS.NodeJS.LTS` |
| Python 3.9 o más | `python3 --version` (Windows: `py -3 --version`) | `brew install python` | `winget install -e --id Python.Python.3.12` |
| ffmpeg | `ffmpeg -version` | `brew install ffmpeg` | `winget install -e --id Gyan.FFmpeg` |
| Whisper (solo para sacar guiones de videos) | `python3 -c "import mlx_whisper"` (Windows: `py -3 -c "import faster_whisper"`) | `python3 -m pip install --user mlx-whisper` | `py -3 -m pip install faster-whisper` |

Para Instagram necesitas una **cuenta secundaria**, nunca la principal: la abres tú una vez en un navegador aparte y tú escribes la contraseña. ffmpeg y Whisper solo hacen falta para los guiones.

## Antes de empezar te pregunta lo que necesita

La primera vez revisa qué programas tienes (solo los de lo que pediste) y te pregunta, **una cosa a la vez**, lo que falta para tu encargo: tu nicho y tu avatar, tu país, qué quieres investigar, si tienes una cuenta secundaria de Instagram y qué navegador usas. No adivina nada.

Para buscar virales ya trae sus reglas: solo Instagram, últimos 3 meses, 50 reels (25 en inglés, 15 en portugués y 10 en español), máximo 3 por cuenta. Te las dice y te pregunta una sola vez si quieres cambiar algo.

Lo que contestas se guarda en tu computadora, en `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`), para no volver a preguntártelo. Si algo cambia, dile y lo actualiza.

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | El navegador aislado y los scripts sí, probados. Falta una investigación completa instalada desde cero. |
| Windows | La instalación, los scripts y el navegador aislado pasaron en una Windows real. Falta una investigación completa pedida en un chat. |
| Codex | En Mac se probaron la revisión de programas y el plan de búsqueda; falta una investigación completa. Te va a pedir permiso para usar internet y abrir el navegador. |
| claude.ai | No: necesita un navegador en tu computadora. |

## ¿Usas claude.ai (web o app)?

Baja el ZIP y súbelo en Configuración → Capacidades → Skills: https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/investigador-contenido.zip

Versión 0.3.0.
