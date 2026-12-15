# Bienvenida: animador

Para el agente: preséntale esto a la persona la primera vez, en español, corto y sin tecnicismos. Corre `node scripts/animador.mjs entorno` y dile solo lo que falta. Ofrece instalarlo y no instales nada sin su sí. Enséñale `assets/muestrario.jpg` (el mismo personaje de ejemplo en los diez estilos), ofrece la prueba corta y luego atiende lo que pidió.

## Qué hace

Convierte una idea, un guion o tu voz en un video animado vertical, con un personaje que es tuyo y con tus colores. Se dibuja en tu computadora: no gasta créditos. Tú eliges entre diez estilos viendo a tu personaje en cada uno.

## Pídele así

- «Crea mi personaje con esta foto» (o «quiero ser un ajolote con bata»)
- «Hazme un video animado de esta idea: deja de cobrar barato»
- «Enséñame mi personaje en todos los estilos»

## Qué necesita

| Programa | Cómo revisar si ya está | Mac | Windows |
|---|---|---|---|
| Node 22 o más | `node --version` | `brew install node` | `winget install -e --id OpenJS.NodeJS.LTS` |
| ffmpeg (junta imagen y sonido) | `ffmpeg -version` | `brew install ffmpeg` | `winget install -e --id Gyan.FFmpeg` |
| Chrome, Edge o Brave | Que esté instalado; no se abre ninguna ventana | `brew install --cask google-chrome` | Edge ya viene con Windows |
| Whisper (solo si el video lleva tu voz) | `node scripts/animador.mjs entorno --voz grabada` | `python3 -m pip install --user mlx-whisper` (chip de Apple) | `py -3 -m pip install -U openai-whisper` |
| Cuenta de ElevenLabs (solo si quieres tu voz clonada) | Es tu cuenta y tu plan; se puede usar la skill sin ella | Opcional | Opcional |

## Lo que te va a preguntar (solo la primera vez)

Una cosa a la vez, con ejemplo, y guarda cada respuesta en ese momento:

1. **¿A quién le hablas?** «Gente que vende postres desde su casa.»
2. **¿Cómo es tu personaje?** Tres caminos: mandas una o dos fotos, lo describes («pelo chino, lentes redondos, overol azul») o mandas dibujos que te gustan. De los dibujos se toma la energía y los colores; nunca se copia un personaje de alguien más.
3. **¿Le cambiamos algo?** Ves una hoja con tu personaje en nueve poses y la ajustas hasta que digas que sí.
4. **¿Cuáles son tus colores, tu @ y tu logo?** Si no tienes colores, te propone tres para elegir. El logo es opcional.
5. **¿Con voz o sin voz?** Te grabas con el celular, va con texto y música, o usas tu voz de ElevenLabs.
6. **¿Qué estilo?** Ves a tu personaje en los diez y eliges.

En cada video solo te pregunta la idea y el estilo. Lo que contestas se guarda en `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`): `perfil.md` lo comparten todas las skills de Nomad; `animador.md` y la carpeta `animador/` (personaje, colores, logo) son solo de esta. Tus fotos no se suben a ningún lado ni se guardan ahí.

## Sobre la voz clonada

Es opcional y la pagas tú en tu cuenta de ElevenLabs. Antes de generar, la skill te dice cuántos caracteres gasta y espera tu sí. Tu llave la pones tú en tu computadora; nunca la pegues en el chat.

## Al terminar

Lo que te entrega lo anota en `~/.nbl-skills/avances.md` para que las otras skills de Nomad lo aprovechen. Después normalmente toca: «Convierte este video en un carrusel» (`constructor-carruseles`) o «Pon esta animación sobre mi video» (`editor-dopaminico`).

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí: videos completos en los diez estilos, personaje desde fotos y animación encima de un video grabado. |
| Windows | SIN PROBAR. Está escrita para correr igual, pero todavía nadie hizo un video en una Windows. |
| Codex | SIN PROBAR. Va a pedir permiso para abrir el navegador. |
| Voz de ElevenLabs | SIN PROBAR con una cuenta real. La voz grabada sí está probada. |
| claude.ai | No: necesita tu computadora para dibujar. |

## Prueba de 2 minutos

«Crea un personaje de prueba y enséñamelo en los diez estilos.»
