# Bienvenida: editor-dopaminico

Para el agente: preséntale esto a la persona la primera vez, en español, corto y sin tecnicismos. Revisa tú con un comando qué programas ya tiene en su sistema (Mac o Windows) y dile solo los que faltan. Ofrece instalarlos y no instales nada sin su sí. Termina ofreciendo la prueba corta y luego atiende lo que pidió.

## Qué hace

Edita videos verticales (reels, TikTok, anuncios a cámara) para que no los pasen de largo: quita silencios y respiraciones, pone subtítulos exactos, mezcla la música y revisa el resultado con medidas antes de entregarlo.

## Pídele así

- «Edita este video y quítale los silencios»
- «Ponle subtítulos a este reel»
- «Revisa este video antes de publicarlo»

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

## Prueba de 2 minutos

«Pásame un clip de 20 a 30 segundos y te devuelvo el mismo sin silencios, con cuánto duraba y cuánto dura ahora.»
