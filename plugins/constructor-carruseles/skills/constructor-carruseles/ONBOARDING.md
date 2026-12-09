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

La primera vez también te pregunta por tu marca (colores, tipografías, a quién le hablas) y lo guarda en `marca/` para no volver a preguntar.

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí. |
| Windows | La instalación, los scripts y sacar un PNG pasaron en una Windows real. Falta un carrusel completo pedido en un chat. |
| Codex | En Mac se probaron el texto y las láminas. Para sacar los PNG te pide permiso de abrir el navegador: acéptalo. Falta ver ese paso aceptado dentro de Codex. |
| claude.ai | Solo el texto y los prompts de imagen; para sacar los PNG usa Claude Code o Codex. |

## Prueba de 2 minutos

«Dime un tema de tu negocio y te enseño tres portadas escritas, sin diseñar nada todavía.»
