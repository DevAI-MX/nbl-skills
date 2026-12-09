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

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Se instala. Falta probar un anuncio completo. |
| Windows | Debería funcionar; todavía no se ha probado en una Windows real. |
| Codex | Debería funcionar; todavía no se ha probado. |
| claude.ai | El brief, el guion y el plan; la edición necesita ffmpeg en tu computadora. |

## Prueba de 2 minutos

«Cuéntame qué vendes y a quién, y te escribo un guion de 30 segundos sin gastar créditos.»
