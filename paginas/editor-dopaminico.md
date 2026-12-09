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
Instala la skill `editor-dopaminico` de Nomad Business Lab en mi Claude Code. Corre en la terminal `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install editor-dopaminico@nbl-skills`. Dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/editor-dopaminico` para que no se presente otra vez.
```

## Instálala en Codex: copia esto y pégalo en un chat

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/editor-dopaminico/skills/editor-dopaminico con el nombre `editor-dopaminico`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/editor-dopaminico` para que no se presente otra vez.
```

Son las mismas frases en Mac y en Windows. Al terminar, la skill se presenta sola.

## O desde la terminal (Mac o PowerShell)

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

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Cortes y revisión sí, probados con un video real. Falta probar una edición completa con música y subtítulos. |
| Windows | La instalación, los scripts y cortar un video de muestra pasaron en una Windows real. Falta una edición completa pedida en un chat. Transcribir tarda más sin tarjeta de video. |
| Codex | Sí, probado en Mac con un corte de silencios y su revisión. |
| claude.ai | No: necesita tus videos y ffmpeg en tu computadora. |

## ¿Usas claude.ai (web o app)?

Baja el ZIP y súbelo en Configuración → Capacidades → Skills: https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/editor-dopaminico.zip

Versión 0.2.1.
