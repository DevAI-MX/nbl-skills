# narrativa-de-marca

**Tema:** Marketing

## Qué hace

Te hace preguntas, una por una y con ejemplos, hasta sacar tu narrativa de marca: tu personaje, tu historia de origen, quiénes son tu gente, cómo piensan y a dónde van. No escribe nada por ti: todo sale de tus respuestas. Al final lo guarda en un archivo que Claude Code y Codex pueden leer en cada chat para entender tu marca.

## Pídele así

- «Ayúdame con mi historia de marca»
- «Quiero definir mi personaje y mi historia de origen»
- «Retoma mi narrativa donde me quedé»

## Instálala en Claude Code: copia esto y pégalo en un chat

```
Instala la skill `narrativa-de-marca` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install narrativa-de-marca@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/narrativa-de-marca.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `narrativa-de-marca/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/narrativa-de-marca` para que no se presente otra vez.
```

## Instálala en Codex: copia esto y pégalo en un chat

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/narrativa-de-marca/skills/narrativa-de-marca con el nombre `narrativa-de-marca`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/narrativa-de-marca` para que no se presente otra vez.
```

Son las mismas frases en Mac y en Windows. Al terminar, la skill se presenta sola.

## O desde la terminal (Mac o PowerShell)

En Windows, si PowerShell no reconoce `claude`, instala Claude Code con `irm https://claude.ai/install.ps1 | iex`, cierra y abre PowerShell y vuelve a pegar la línea. Si usas la app de escritorio de Claude y la skill no se instala en tu computadora, revisa que en la pestaña Code esté elegido Local y no Cloud en el selector de entorno; si no aparece Local, actualiza la app o reinstálala desde Microsoft Store.

Claude Code:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install narrativa-de-marca@nbl-skills
```

Codex (si ya usaste la frase, sáltate esto):

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add narrativa-de-marca@nbl-skills
```

## Qué necesita

Nada instalado. Es pura conversación.

## Lo que te va a preguntar (solo la primera vez)

Tu nombre o marca, a quién ayudas y qué resultado logran contigo. Luego te entrevista en seis etapas, una pregunta a la vez y con un ejemplo en cada una: tu personaje, tu historia de origen, quiénes son tu gente, cómo piensan, a dónde van y cómo hablas. Si algo no lo tienes claro, queda como pendiente; nunca se inventa.

Lo que contestas se guarda en `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`): `perfil.md` lo comparten todas las skills de Nomad y `marca.md` es tu narrativa. Se guarda después de cada respuesta, así que si se corta el chat retomas donde te quedaste y no te vuelve a preguntar lo que ya confirmaste.

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sin probar en un chat todavía. |
| Claude Code en Windows | Sin probar. |
| Codex (Mac o Windows) | Sin probar. Te va a pedir permiso para guardar el archivo en tu carpeta de usuario. |
| claude.ai | Sin probar. Ahí no puede guardar en tu computadora: al final te da el archivo completo en el chat para que lo copies. |

## ¿Usas claude.ai (web o app)?

Baja el ZIP y súbelo en Configuración → Capacidades → Skills: https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/narrativa-de-marca.zip

Versión 0.1.0.
