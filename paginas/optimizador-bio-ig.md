# optimizador-bio-ig

**Tema:** Marketing

## Qué hace

Revisa tu perfil de Instagram como lo ve un cliente nuevo: califica foto, nombre, bio, enlace, destacadas y publicaciones. Siempre te deja una bio de ejemplo armada con tus palabras y lista para pegar, aunque todavía no tengas bio; si ya tienes una, también te la reescribe y te enseña las dos.

## Pídele así

- «Revisa mi perfil (con una captura)»
- «Reescribe mi bio»
- «¿Por qué tengo vistas y nadie me escribe?»

## Instálala en Claude Code: copia esto y pégalo en un chat

```
Instala la skill `optimizador-bio-ig` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install optimizador-bio-ig@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/optimizador-bio-ig.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `optimizador-bio-ig/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/optimizador-bio-ig` para que no se presente otra vez.
```

## Instálala en Codex: copia esto y pégalo en un chat

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/optimizador-bio-ig/skills/optimizador-bio-ig con el nombre `optimizador-bio-ig`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/optimizador-bio-ig` para que no se presente otra vez.
```

Son las mismas frases en Mac y en Windows. Al terminar, la skill se presenta sola.

## O desde la terminal (Mac o PowerShell)

En Windows, si PowerShell no reconoce `claude`, instala Claude Code con `irm https://claude.ai/install.ps1 | iex`, cierra y abre PowerShell y vuelve a pegar la línea. Si usas la app de escritorio de Claude y la skill no se instala en tu computadora, revisa que en la pestaña Code esté elegido Local y no Cloud en el selector de entorno; si no aparece Local, actualiza la app o reinstálala desde Microsoft Store.

Claude Code:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install optimizador-bio-ig@nbl-skills
```

Codex (si ya usaste la frase, sáltate esto):

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add optimizador-bio-ig@nbl-skills
```

## Qué necesita

| Programa | Cómo revisar si ya está | Mac | Windows |
|---|---|---|---|
| Python 3.9 o más | `python3 --version` (Windows: `py -3 --version`) | `brew install python` | `winget install -e --id Python.Python.3.12` |

Python solo se usa para el revisor automático de la bio. Sin él, las reglas se revisan a mano.

## Lo que te va a preguntar (solo la primera vez)

Antes de revisar te pide una captura de tu perfil o tu bio pegada (si todavía no tienes bio, basta con decirlo). Con eso propone lo que ve y te pregunta, una cosa a la vez, solo lo que falte: a quién ayudas y en cuánto tiempo, qué vendes, qué prueba real tienes (si no tienes, lo dices; nunca se inventa) y a dónde quieres llevar a quien entra.

Lo que contestas se guarda en `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`): `perfil.md` lo comparten todas las skills de Nomad y `optimizador-bio-ig.md` es solo de esta. La próxima vez no te lo vuelve a preguntar. Si ya hiciste tu narrativa de marca con `narrativa-de-marca`, también lee `marca.md` para respetar tu voz.

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí. |
| Windows | La instalación y el revisor de la bio pasaron en una Windows real. Falta usarla en un chat. |
| Codex | Sí, probado en Mac. |
| claude.ai | Sí; si no puede correr el revisor, lo hace a mano y te lo dice. |

## ¿Usas claude.ai (web o app)?

Baja el ZIP y súbelo en Configuración → Capacidades → Skills: https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/optimizador-bio-ig.zip

Versión 0.3.0.
