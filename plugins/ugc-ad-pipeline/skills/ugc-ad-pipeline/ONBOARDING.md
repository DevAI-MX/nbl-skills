# Bienvenida: ugc-ad-pipeline

Para el agente: preséntale esto a la persona la primera vez, en español, corto y sin tecnicismos. Revisa tú con un comando qué programas ya tiene en su sistema (Mac o Windows) y dile solo los que faltan. Ofrece instalarlos y no instales nada sin su sí. Termina ofreciendo la prueba corta y luego atiende lo que pidió.

## Qué hace

Te lleva de una idea a un anuncio vertical con una persona hablando a cámara: brief, guion, voz, persona, video y edición. Te pide el sí antes de cada paso que cuesta.

## Pídele así

- «Quiero un anuncio UGC para mi producto»
- «Hazme el guion de un testimonial de 30 segundos»
- «¿Cuánto me costaría este anuncio con IA?»

## Qué necesita

| Programa | Cómo revisar si ya está | Mac | Windows |
|---|---|---|---|
| ffmpeg (solo para la edición final) | `ffmpeg -version` | `brew install ffmpeg` | `winget install -e --id Gyan.FFmpeg` |

También usa las skills `higgsfield-expert` y `elevenlabs-expert`, y tus cuentas de Higgsfield y ElevenLabs. Generar cuesta créditos. El brief y el guion salen sin nada de eso.

## La primera vez te pregunta

Antes de trabajar te hace unas preguntas, una a la vez y con un ejemplo de respuesta: qué producto u oferta anuncias, a quién se lo vendes, qué promesa sí puedes probar (nada de prometer lo que no se puede comprobar), en qué plataforma va y cuántos créditos quieres gastar. Si ya contestaste tu nicho, avatar u oferta en otra skill, los lee de `~/.nbl-skills/perfil.md` y no te los vuelve a preguntar; lo demás lo guarda en `~/.nbl-skills/ugc-ad-pipeline.md` (Windows: `%USERPROFILE%\.nbl-skills\`). Si algo cambia, dile y lo actualiza.

## Al terminar

Lo que te entrega lo anota en `~/.nbl-skills/avances.md` (Windows: `%USERPROFILE%\.nbl-skills\avances.md`) para que las otras skills de Nomad lo aprovechen sin que se lo vuelvas a explicar. Al final de cada entrega te dice qué sigue y con qué frase pedirlo. Después de esta skill normalmente toca: Subir el anuncio a Ads Manager (ninguna skill del catálogo monta campañas) y, para el siguiente, «Busca anuncios ganadores de mi giro» (`investigador-contenido`).

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Se instala. Falta probar un anuncio completo. |
| Windows | Debería funcionar; todavía no se ha probado en una Windows real. |
| Codex | Debería funcionar; todavía no se ha probado. |
| claude.ai | El brief, el guion y el plan; la edición necesita ffmpeg en tu computadora. |

## Prueba de 2 minutos

«Cuéntame qué vendes y a quién, y te escribo un guion de 30 segundos sin gastar créditos.»
