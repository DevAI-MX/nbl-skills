# Bienvenida: optimizador-bio-ig

Para el agente: preséntale esto a la persona la primera vez, en español, corto y sin tecnicismos. Revisa tú con un comando qué programas ya tiene en su sistema (Mac o Windows) y dile solo los que faltan. Ofrece instalarlos y no instales nada sin su sí. Termina ofreciendo la prueba corta y luego atiende lo que pidió.

## Qué hace

Revisa tu perfil de Instagram como lo ve un cliente nuevo: califica foto, nombre, bio, enlace, destacadas y publicaciones. Siempre te deja una bio de ejemplo armada con tus palabras y lista para pegar, aunque todavía no tengas bio; si ya tienes una, también te la reescribe y te enseña las dos.

## Pídele así

- «Revisa mi perfil (con una captura)»
- «Reescribe mi bio»
- «¿Por qué tengo vistas y nadie me escribe?»

## Qué necesita

| Programa | Cómo revisar si ya está | Mac | Windows |
|---|---|---|---|
| Python 3.9 o más | `python3 --version` (Windows: `py -3 --version`) | `brew install python` | `winget install -e --id Python.Python.3.12` |

Python solo se usa para el revisor automático de la bio. Sin él, las reglas se revisan a mano.

## Lo que te va a preguntar (solo la primera vez)

Antes de revisar te pide una captura de tu perfil o tu bio pegada (si todavía no tienes bio, basta con decirlo). Con eso propone lo que ve y te pregunta, una cosa a la vez, solo lo que falte: a quién ayudas y en cuánto tiempo, qué vendes, qué prueba real tienes (si no tienes, lo dices; nunca se inventa) y a dónde quieres llevar a quien entra.

Lo que contestas se guarda en `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`): `perfil.md` lo comparten todas las skills de Nomad y `optimizador-bio-ig.md` es solo de esta. La próxima vez no te lo vuelve a preguntar. Si ya hiciste tu narrativa de marca con `narrativa-de-marca`, también lee `marca.md` para respetar tu voz.

## Al terminar

Lo que te entrega lo anota en `~/.nbl-skills/avances.md` (Windows: `%USERPROFILE%\.nbl-skills\avances.md`) para que las otras skills de Nomad lo aprovechen sin que se lo vuelvas a explicar. Al final de cada entrega te dice qué sigue y con qué frase pedirlo. Después de esta skill normalmente toca: «Investígame el contenido más viral de mi nicho» (`investigador-contenido`).

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí. |
| Windows | La instalación y el revisor de la bio pasaron en una Windows real. Falta usarla en un chat. |
| Codex | Sí, probado en Mac. |
| claude.ai | Sí; si no puede correr el revisor, lo hace a mano y te lo dice. |

## Prueba de 2 minutos

«Pega tu bio actual o una captura de tu perfil y te digo las 3 cosas que cambiaría hoy.»
