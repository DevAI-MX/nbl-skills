# Bienvenida: constructor-carruseles

Para el agente: preséntale esto a la persona la primera vez, en español, corto y sin tecnicismos. Revisa tú con un comando qué programas ya tiene en su sistema (Mac o Windows) y dile solo los que faltan. Ofrece instalarlos y no instales nada sin su sí. Termina ofreciendo la prueba corta y luego atiende lo que pidió.

## Qué hace

Arma carruseles de Instagram de principio a fin: te ayuda con el texto, los diseña con los colores de tu marca y te deja las imágenes listas para subir. También puede tomar un carrusel que te gustó y hacer tu versión.

## Pídele así

- «Hazme un carrusel sobre los 5 errores al elegir gimnasio»
- «Convierte este transcript en un carrusel»
- «Quiero uno como este: (pega el enlace o las capturas)»

## Qué necesita

| Programa | Cómo revisar si ya está | Mac | Windows |
|---|---|---|---|
| Python 3.9 o más | `python3 --version` (Windows: `py -3 --version`) | `brew install python` | `winget install -e --id Python.Python.3.12` |
| Node 18 o más | `node --version` | `brew install node` | `winget install -e --id OpenJS.NodeJS.LTS` |
| Playwright (convierte los slides en imágenes) | `npx playwright --version` en tu carpeta de trabajo | `npm init -y && npm install playwright && npx playwright install chromium` | Los mismos tres comandos, uno por uno |

## Lo que te va a preguntar (solo la primera vez)

Antes de escribir te pregunta, una cosa a la vez y con un ejemplo, solo lo que falte: tu @ y nombre, de qué es tu contenido y a quién le hablas, qué vendes, tus colores y tipografías (si no tienes, te propone dos opciones), qué regalas al final y con qué palabra. La foto solo si eliges el formato tuit. En cada carrusel te pregunta el tema (o la referencia) y el formato.

Lo que contestas se guarda en `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`): `perfil.md` lo comparten todas las skills de Nomad y `constructor-carruseles.md` es solo de esta. La próxima vez no te lo vuelve a preguntar. En tu carpeta de trabajo deja `marca/marca.css` y `marca/palabras-activas.txt`, que usan los scripts. Si ya hiciste tu narrativa de marca con `narrativa-de-marca`, también lee `marca.md` para respetar tu voz y tu historia.

## Al terminar

Lo que te entrega lo anota en `~/.nbl-skills/avances.md` (Windows: `%USERPROFILE%\.nbl-skills\avances.md`) para que las otras skills de Nomad lo aprovechen sin que se lo vuelvas a explicar. Al final de cada entrega te dice qué sigue y con qué frase pedirlo. Después de esta skill normalmente toca: «Edítame un reel sobre el mismo tema» (`editor-dopaminico`) o «Hazme el siguiente carrusel con el tema 2 de mi investigación».

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí. |
| Windows | La instalación, los scripts y sacar un PNG pasaron en una Windows real. Falta un carrusel completo pedido en un chat. |
| Codex | En Mac se probaron el texto y las láminas. Para sacar los PNG te pide permiso de abrir el navegador: acéptalo. Falta ver ese paso aceptado dentro de Codex. |
| claude.ai | Solo el texto y los prompts de imagen; para sacar los PNG usa Claude Code o Codex. |

## Prueba de 2 minutos

«Dime un tema de tu negocio y te enseño tres portadas escritas, sin diseñar nada todavía.»
