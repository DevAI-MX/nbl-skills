# Bienvenida: higgsfield-expert

Para el agente: preséntale esto a la persona la primera vez, en español, corto y sin tecnicismos. Revisa tú con un comando qué programas ya tiene en su sistema (Mac o Windows) y dile solo los que faltan. Ofrece instalarlos y no instales nada sin su sí. Termina ofreciendo la prueba corta y luego atiende lo que pidió.

## Qué hace

Te guía para hacer imágenes y videos con IA en Higgsfield sin quemar créditos: qué modelo usar, cómo escribir el prompt y cómo evitar que se vea falso.

## Pídele así

- «¿Qué modelo uso para una foto de producto?»
- «Hazme el prompt para una persona hablando a cámara»
- «Este video se ve falso, ¿qué cambio?»

## Qué necesita

No necesita instalar nada.

Para generar necesitas tu cuenta de Higgsfield, conectada por su MCP oficial o en su página. Generar cuesta créditos: siempre te dice el costo y espera tu sí.

## La primera vez te pregunta

Antes de trabajar te hace unas preguntas, una a la vez y con un ejemplo de respuesta: qué quieres generar (imagen, video o una persona que habla a cámara), en qué formato, cuántos créditos o qué plan tienes (si Higgsfield está conectado lo revisa solo, sin cobrar) y si tienes fotos o referencias propias. Lo que contestas se guarda en `~/.nbl-skills/higgsfield-expert.md` (Windows: `%USERPROFILE%\.nbl-skills\`) para no volver a preguntártelo; si algo cambia, dile y lo actualiza. También revisa si tienes conectado Higgsfield y, si no, te dice cómo conectarlo en Claude Code o en Codex.

## Al terminar

Lo que te entrega lo anota en `~/.nbl-skills/avances.md` (Windows: `%USERPROFILE%\.nbl-skills\avances.md`) para que las otras skills de Nomad lo aprovechen sin que se lo vuelvas a explicar. Al final de cada entrega te dice qué sigue y con qué frase pedirlo. Después de esta skill normalmente toca: «Hazme un anuncio UGC de mi oferta con este personaje» (`ugc-ad-pipeline`) o «Edítame el video con estas tomas» (`editor-dopaminico`).

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí. |
| Windows | Debería funcionar: no usa programas de tu computadora. |
| Codex | Sí como guía, probado en Mac. Para generar, conecta Higgsfield con `codex mcp add higgsfield --url https://mcp.higgsfield.ai/mcp`; esa conexión está sin probar. |
| claude.ai | Sí, como guía; para generar, conecta Higgsfield o usa su página. |

## Prueba de 2 minutos

«Cuéntame qué imagen quieres y te doy el modelo, el prompt y cómo cotizarla, sin generar nada.»
