# Bienvenida: narrativa-de-marca

Para el agente: preséntale esto a la persona la primera vez, en español, corto y sin tecnicismos. Esta skill no necesita programas: dile que no le falta instalar nada. Termina ofreciendo la prueba corta y luego atiende lo que pidió.

## Qué hace

Te hace preguntas, una por una y con ejemplos, hasta sacar tu narrativa de marca: tu personaje, tu historia de origen, quiénes son tu gente, cómo piensan y a dónde van. No escribe nada por ti: todo sale de tus respuestas. Al final lo guarda en un archivo que Claude Code y Codex pueden leer en cada chat para entender tu marca.

## Pídele así

- «Ayúdame con mi historia de marca»
- «Quiero definir mi personaje y mi historia de origen»
- «Retoma mi narrativa donde me quedé»

## Qué necesita

Nada instalado. Es pura conversación.

## Lo que te va a preguntar (solo la primera vez)

Tu nombre o marca, a quién ayudas y qué resultado logran contigo. Luego te entrevista en seis etapas, una pregunta a la vez y con un ejemplo en cada una: tu personaje, tu historia de origen, quiénes son tu gente, cómo piensan, a dónde van y cómo hablas. Si algo no lo tienes claro, queda como pendiente; nunca se inventa.

Lo que contestas se guarda en `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`): `perfil.md` lo comparten todas las skills de Nomad y `marca.md` es tu narrativa. Se guarda después de cada respuesta, así que si se corta el chat retomas donde te quedaste y no te vuelve a preguntar lo que ya confirmaste.

## Al terminar

Lo que te entrega lo anota en `~/.nbl-skills/avances.md` (Windows: `%USERPROFILE%\.nbl-skills\avances.md`) para que las otras skills de Nomad lo aprovechen sin que se lo vuelvas a explicar. Al final de cada entrega te dice qué sigue y con qué frase pedirlo. Después de esta skill normalmente toca: «Revisa mi perfil de Instagram con mi narrativa de marca» (`optimizador-bio-ig`), con una captura de su perfil.

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sin probar en un chat todavía. |
| Claude Code en Windows | Sin probar. |
| Codex (Mac o Windows) | Sin probar. Te va a pedir permiso para guardar el archivo en tu carpeta de usuario. |
| claude.ai | Sin probar. Ahí no puede guardar en tu computadora: al final te da el archivo completo en el chat para que lo copies. |

## Prueba de 2 minutos

«Empecemos por lo primero: ¿a quién ayudas y qué resultado logran contigo? Con eso te digo en qué etapa de tu narrativa estás.»
