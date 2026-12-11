# editor-dopaminico

**Tema:** Video y anuncios con IA

## Qué hace

Edita videos verticales (reels, TikTok, anuncios a cámara) para que no los pasen de largo: quita silencios y respiraciones, pone subtítulos exactos, mezcla la música y revisa el resultado con medidas antes de entregarlo.

## Pídele así

- «Edita este video y quítale los silencios»
- «Ponle subtítulos a este reel»
- «Revisa este video antes de publicarlo»

## Instálala en Claude Code: copia esto y pégalo en un chat

```
Instala la skill `editor-dopaminico` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install editor-dopaminico@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/editor-dopaminico.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `editor-dopaminico/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/editor-dopaminico` para que no se presente otra vez.
```

## Instálala en Codex: copia esto y pégalo en un chat

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/editor-dopaminico/skills/editor-dopaminico con el nombre `editor-dopaminico`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/editor-dopaminico` para que no se presente otra vez.
```

Son las mismas frases en Mac y en Windows. Al terminar, la skill se presenta sola.

## O desde la terminal (Mac o PowerShell)

En Windows, si PowerShell no reconoce `claude`, instala Claude Code con `irm https://claude.ai/install.ps1 | iex`, cierra y abre PowerShell y vuelve a pegar la línea. Si usas la app de escritorio de Claude y la skill no se instala en tu computadora, revisa que en la pestaña Code esté elegido Local y no Cloud en el selector de entorno; si no aparece Local, actualiza la app o reinstálala desde Microsoft Store.

Claude Code:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install editor-dopaminico@nbl-skills
```

Codex (si ya usaste la frase, sáltate esto):

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add editor-dopaminico@nbl-skills
```

## Qué necesita

| Programa | Cómo revisar si ya está | Mac | Windows |
|---|---|---|---|
| ffmpeg | `ffmpeg -version` | `brew install ffmpeg` | `winget install -e --id Gyan.FFmpeg` |
| Python 3.9 o más | `python3 --version` (Windows: `py -3 --version`) | `brew install python` | `winget install -e --id Python.Python.3.12` |
| numpy | `python3 -c "import numpy"` (Windows: `py -3 -c "import numpy"`) | `python3 -m pip install --user numpy` | `py -3 -m pip install --user numpy` |
| Whisper (transcribe la voz) | `mlx_whisper --help` o `whisper --help` | `python3 -m pip install --user mlx-whisper` (chip de Apple) | `py -3 -m pip install -U openai-whisper` |

La música y los efectos los pones tú, con licencia. Los gráficos animados necesitan un motor aparte (HyperFrames) o un editor como CapCut.

Si falta un programa, la skill te dice para qué sirve y el comando para tu sistema; con tu sí lo instala y lo vuelve a revisar (hasta 3 intentos). Si decides no instalarlo, te dice qué partes no van a funcionar y sigue con lo demás.

## Lo que te pregunta antes de editar (una cosa a la vez)

- Tu nicho: a quién ayudas, con qué problema y qué resultado.
- Qué quieres con el video (editarlo completo, solo quitar silencios, revisarlo) y dónde está el archivo.
- El formato de edición. Si no sabes, te propone dos o tres.
- Si lleva música y de dónde la sacas (tu librería con licencia o sin música).
- Opcional: a qué red va (Instagram por omisión), dónde te entrega el video, tus fuentes y colores.

Lo que contestas se guarda en `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`): tu nicho en `perfil.md`, que comparten todas las skills, y lo de edición en `editor-dopaminico.md`. No te lo vuelve a preguntar. Si usabas un `*.local.md` de una versión anterior, lo sigue leyendo y te ofrece pasarlo.

## Lo que no hace

No escribe guiones ni ganchos, no enseña a grabarse, no genera voz ni video con IA (para eso están `elevenlabs-expert` y `higgsfield-expert`) y no publica: te entrega el archivo y tú decides.

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Cortes y revisión sí, probados con un video real. Falta probar una edición completa con música y subtítulos. |
| Windows | La instalación, los scripts y cortar un video de muestra pasaron en una Windows real. Falta una edición completa pedida en un chat. Transcribir tarda más sin tarjeta de video. |
| Codex | Sí, probado en Mac con un corte de silencios y su revisión. |
| claude.ai | No: necesita tus videos y ffmpeg en tu computadora. |

## ¿Usas claude.ai (web o app)?

Baja el ZIP y súbelo en Configuración → Capacidades → Skills: https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/editor-dopaminico.zip

Versión 0.3.0.
