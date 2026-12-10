# Bienvenida: investigador-contenido

Para el agente: preséntale esto a la persona la primera vez, en español, corto y sin tecnicismos. Revisa tú con un comando qué programas ya tiene en su sistema (Mac o Windows) y dile solo los que faltan. Ofrece instalarlos y no instales nada sin su sí. Termina ofreciendo la prueba corta y luego atiende lo que pidió.

## Qué hace

Investiga con datos reales qué funciona en Instagram y en la Biblioteca de anuncios de Meta: los reels más virales de tu tema, qué publica tu competencia, qué dice la gente en los comentarios y qué anuncios llevan más tiempo activos. Nunca inventa cifras.

## Pídele así

- «Investígame los 20 reels más virales de nutrición»
- «Audita la cuenta de @ejemplo»
- «Busca anuncios ganadores de clínicas dentales»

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

## Al terminar

Lo que te entrega lo anota en `~/.nbl-skills/avances.md` (Windows: `%USERPROFILE%\.nbl-skills\avances.md`) para que las otras skills de Nomad lo aprovechen sin que se lo vuelvas a explicar. Al final de cada entrega te dice qué sigue y con qué frase pedirlo. Después de esta skill normalmente toca: «Hazme un carrusel con el tema 1 de mi investigación» (`constructor-carruseles`) o «Edítame este video con el gancho 2 de mi investigación» (`editor-dopaminico`).

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | El navegador aislado y los scripts sí, probados. Falta una investigación completa instalada desde cero. |
| Windows | La instalación, los scripts y el navegador aislado pasaron en una Windows real. Falta una investigación completa pedida en un chat. |
| Codex | En Mac se probaron la revisión de programas y el plan de búsqueda; falta una investigación completa. Te va a pedir permiso para usar internet y abrir el navegador. |
| claude.ai | No: necesita un navegador en tu computadora. |

## Prueba de 2 minutos

«Dime tu tema y tu país y te propongo las búsquedas y los criterios antes de abrir nada.»
