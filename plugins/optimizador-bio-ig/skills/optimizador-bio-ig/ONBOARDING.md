# Bienvenida: optimizador-bio-ig

Para el agente: preséntale esto a la persona la primera vez, en español, corto y sin tecnicismos. Revisa tú con un comando qué programas ya tiene en su sistema (Mac o Windows) y dile solo los que faltan. Ofrece instalarlos y no instales nada sin su sí. Termina ofreciendo la prueba corta y luego atiende lo que pidió.

## Qué hace

Revisa tu perfil de Instagram como lo ve un cliente nuevo: califica foto, nombre, bio, enlace, destacadas y publicaciones, y te escribe una bio nueva lista para pegar.

## Pídele así

- «Revisa mi perfil (con una captura)»
- «Reescribe mi bio»
- «¿Por qué tengo vistas y nadie me escribe?»

## Qué necesita

| Programa | Cómo revisar si ya está | Mac | Windows |
|---|---|---|---|
| Python 3.9 o más | `python3 --version` (Windows: `py -3 --version`) | `brew install python` | `winget install -e --id Python.Python.3.12` |

Python solo se usa para el revisor automático de la bio. Sin él, las reglas se revisan a mano.

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí. |
| Windows | La instalación y el revisor de la bio pasaron en una Windows real. Falta usarla en un chat. |
| Codex | Sí, probado en Mac. |
| claude.ai | Sí; si no puede correr el revisor, lo hace a mano y te lo dice. |

## Prueba de 2 minutos

«Pega tu bio actual o una captura de tu perfil y te digo las 3 cosas que cambiaría hoy.»
