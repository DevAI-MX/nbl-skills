# Bienvenida: elevenlabs-expert

Para el agente: preséntale esto a la persona la primera vez, en español, corto y sin tecnicismos. Revisa tú con un comando qué programas ya tiene en su sistema (Mac o Windows) y dile solo los que faltan. Ofrece instalarlos y no instales nada sin su sí. Termina ofreciendo la prueba corta y luego atiende lo que pidió.

## Qué hace

Te ayuda a sacar locuciones en español que suenen humanas con ElevenLabs: qué voz, qué modelo, cómo escribir el guion y qué licencia necesitas, sin gastar créditos de más.

## Pídele así

- «Necesito una voz mexicana para este anuncio»
- «Esta voz suena robótica, arréglala»
- «¿Puedo usar esto en un anuncio pagado?»

## Qué necesita

No necesita instalar nada.

Para generar audio necesitas tu cuenta de ElevenLabs. Se puede conectar por su MCP oficial o usar su página. Generar cuesta créditos: siempre te pregunta antes.

## La primera vez te pregunta

Antes de trabajar te hace unas preguntas, una a la vez y con un ejemplo de respuesta: para qué es la voz (anuncio, reel o curso), en qué idioma y acento, si clonas tu voz o usas una de la biblioteca, y qué plan de ElevenLabs tienes (el gratis no sirve para anuncios). Lo que contestas se guarda en `~/.nbl-skills/elevenlabs-expert.md` (Windows: `%USERPROFILE%\.nbl-skills\`) para no volver a preguntártelo; si algo cambia, dile y lo actualiza. También revisa si tienes conectado ElevenLabs y, si no, te dice cómo conectarlo en Claude Code o en Codex.

## Al terminar

Lo que te entrega lo anota en `~/.nbl-skills/avances.md` (Windows: `%USERPROFILE%\.nbl-skills\avances.md`) para que las otras skills de Nomad lo aprovechen sin que se lo vuelvas a explicar. Al final de cada entrega te dice qué sigue y con qué frase pedirlo. Después de esta skill normalmente toca: «Hazme un anuncio UGC de mi oferta con esta voz» (`ugc-ad-pipeline`) o «Edítame el video con esta voz» (`editor-dopaminico`).

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí. |
| Windows | Debería funcionar: no usa programas de tu computadora. |
| Codex | Sí como guía, probado en Mac. Para generar, conecta ElevenLabs con `codex mcp add elevenlabs --url https://api.elevenlabs.io/v1/mcp`; esa conexión está sin probar. |
| claude.ai | Sí, como guía; para generar, conecta ElevenLabs o usa su página. |

## Prueba de 2 minutos

«Pégame un guion de 3 o 4 líneas y te lo devuelvo escrito para que la voz suene natural, sin gastar créditos.»
