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

Si falta un programa, te digo para qué sirve y el comando para tu sistema; con tu sí lo instalo y lo vuelvo a revisar (hasta 3 intentos). Si decides no instalarlo, te digo qué partes no van a funcionar y seguimos con lo demás.

## Antes de editar te pregunto (una cosa a la vez)

- Tu nicho: a quién ayudas, con qué problema y qué resultado. Sirve para elegir música y b-roll.
- Qué quieres con el video (editarlo completo, solo quitar silencios, revisarlo) y dónde está el archivo.
- El formato de edición. Si no sabes, te propongo dos o tres.
- Si lleva música y de dónde la sacas (tu librería con licencia o sin música).
- Opcional: a qué red va (Instagram por omisión), dónde te entrego el video (una carpeta `listos` junto al crudo por omisión), tus fuentes y colores.

Lo que contestas se guarda en `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`): tu nicho en `perfil.md`, que comparten todas las skills, y lo de edición en `editor-dopaminico.md`. La próxima vez no te lo vuelvo a preguntar; si algo cambia, dímelo y lo actualizo.

## Al terminar

Lo que te entrega lo anota en `~/.nbl-skills/avances.md` (Windows: `%USERPROFILE%\.nbl-skills\avances.md`) para que las otras skills de Nomad lo aprovechen sin que se lo vuelvas a explicar. Al final de cada entrega te dice qué sigue y con qué frase pedirlo. Después de esta skill normalmente toca: «Convierte este reel en un carrusel» (`constructor-carruseles`) o «Edítame el siguiente video».

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Cortes y revisión sí, probados con un video real. Falta probar una edición completa con música y subtítulos. |
| Windows | La instalación, los scripts y cortar un video de muestra pasaron en una Windows real. Falta una edición completa pedida en un chat. Transcribir tarda más sin tarjeta de video. |
| Codex | Sí, probado en Mac con un corte de silencios y su revisión. |
| claude.ai | No: necesita tus videos y ffmpeg en tu computadora. |

## Prueba de 2 minutos

«Pásame un clip de 20 a 30 segundos y te devuelvo el mismo sin silencios, con cuánto duraba y cuánto dura ahora.»
