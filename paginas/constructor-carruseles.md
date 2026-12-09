# constructor-carruseles

**Tema:** Marketing

## Qué hace

Arma carruseles de Instagram de principio a fin: te ayuda con el texto, los diseña con los colores de tu marca y te deja las imágenes listas para subir. También puede tomar un carrusel que te gustó y hacer tu versión.

## Pídele así

- «Hazme un carrusel sobre los 5 errores al elegir gimnasio»
- «Convierte este transcript en un carrusel»
- «Quiero uno como este: (pega el enlace o las capturas)»

## Instálala en Claude Code: copia esto y pégalo en un chat

```
Instala la skill `constructor-carruseles` de Nomad Business Lab en mi Claude Code. Corre en la terminal `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install constructor-carruseles@nbl-skills`. Dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/constructor-carruseles` para que no se presente otra vez.
```

## Instálala en Codex: copia esto y pégalo en un chat

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/constructor-carruseles/skills/constructor-carruseles con el nombre `constructor-carruseles`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/constructor-carruseles` para que no se presente otra vez.
```

Son las mismas frases en Mac y en Windows. Al terminar, la skill se presenta sola.

## O desde la terminal (Mac o PowerShell)

Claude Code:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install constructor-carruseles@nbl-skills
```

Codex (si ya usaste la frase, sáltate esto):

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add constructor-carruseles@nbl-skills
```

## Qué necesita

| Programa | Cómo revisar si ya está | Mac | Windows |
|---|---|---|---|
| Python 3.9 o más | `python3 --version` (Windows: `py -3 --version`) | `brew install python` | `winget install -e --id Python.Python.3.12` |
| Node 18 o más | `node --version` | `brew install node` | `winget install -e --id OpenJS.NodeJS.LTS` |
| Playwright (convierte los slides en imágenes) | `npx playwright --version` en tu carpeta de trabajo | `npm init -y && npm install playwright && npx playwright install chromium` | Los mismos tres comandos, uno por uno |

## Lo que te va a preguntar (solo la primera vez)

Antes de escribir te pregunta, una cosa a la vez y con un ejemplo, solo lo que falte: tu @ y nombre, de qué es tu contenido y a quién le hablas, qué vendes, tus colores y tipografías (si no tienes, te propone dos opciones), qué regalas al final y con qué palabra. La foto solo si eliges el formato tuit. En cada carrusel te pregunta el tema (o la referencia) y el formato.

Lo que contestas se guarda en `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`): `perfil.md` lo comparten todas las skills de Nomad y `constructor-carruseles.md` es solo de esta. La próxima vez no te lo vuelve a preguntar. En tu carpeta de trabajo deja `marca/marca.css` y `marca/palabras-activas.txt`, que usan los scripts. Si ya hiciste tu narrativa de marca con `narrativa-de-marca`, también lee `marca.md` para respetar tu voz y tu historia.

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí. |
| Windows | La instalación, los scripts y sacar un PNG pasaron en una Windows real. Falta un carrusel completo pedido en un chat. |
| Codex | En Mac se probaron el texto y las láminas. Para sacar los PNG te pide permiso de abrir el navegador: acéptalo. Falta ver ese paso aceptado dentro de Codex. |
| claude.ai | Solo el texto y los prompts de imagen; para sacar los PNG usa Claude Code o Codex. |

## ¿Usas claude.ai (web o app)?

Baja el ZIP y súbelo en Configuración → Capacidades → Skills: https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/constructor-carruseles.zip

Versión 0.3.0.
