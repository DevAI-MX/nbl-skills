# elevenlabs-expert

**Tema:** Video y anuncios con IA

## Qué hace

Te ayuda a sacar locuciones en español que suenen humanas con ElevenLabs: qué voz, qué modelo, cómo escribir el guion y qué licencia necesitas, sin gastar créditos de más.

## Pídele así

- «Necesito una voz mexicana para este anuncio»
- «Esta voz suena robótica, arréglala»
- «¿Puedo usar esto en un anuncio pagado?»

## Instálala en Claude Code: copia esto y pégalo en un chat

```
Instala la skill `elevenlabs-expert` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install elevenlabs-expert@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/elevenlabs-expert.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `elevenlabs-expert/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/elevenlabs-expert` para que no se presente otra vez.
```

## Instálala en Codex: copia esto y pégalo en un chat

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/elevenlabs-expert/skills/elevenlabs-expert con el nombre `elevenlabs-expert`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/elevenlabs-expert` para que no se presente otra vez.
```

Son las mismas frases en Mac y en Windows. Al terminar, la skill se presenta sola.

## O desde la terminal (Mac o PowerShell)

En Windows, si PowerShell no reconoce `claude`, instala Claude Code con `irm https://claude.ai/install.ps1 | iex`, cierra y abre PowerShell y vuelve a pegar la línea. Si usas la app de escritorio de Claude y la skill no se instala en tu computadora, revisa que en la pestaña Code esté elegido Local y no Cloud en el selector de entorno; si no aparece Local, actualiza la app o reinstálala desde Microsoft Store.

Claude Code:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install elevenlabs-expert@nbl-skills
```

Codex (si ya usaste la frase, sáltate esto):

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add elevenlabs-expert@nbl-skills
```

## Qué necesita

No necesita instalar nada.

Para generar audio necesitas tu cuenta de ElevenLabs. Se puede conectar por su MCP oficial o usar su página. Generar cuesta créditos: siempre te pregunta antes.

## La primera vez te pregunta

Antes de trabajar te hace unas preguntas, una a la vez y con un ejemplo de respuesta: para qué es la voz (anuncio, reel o curso), en qué idioma y acento, si clonas tu voz o usas una de la biblioteca, y qué plan de ElevenLabs tienes (el gratis no sirve para anuncios). Lo que contestas se guarda en `~/.nbl-skills/elevenlabs-expert.md` (Windows: `%USERPROFILE%\.nbl-skills\`) para no volver a preguntártelo; si algo cambia, dile y lo actualiza. También revisa si tienes conectado ElevenLabs y, si no, te dice cómo conectarlo en Claude Code o en Codex.

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí. |
| Windows | Debería funcionar: no usa programas de tu computadora. |
| Codex | Sí como guía, probado en Mac. Para generar, conecta ElevenLabs con `codex mcp add elevenlabs --url https://api.elevenlabs.io/v1/mcp`; esa conexión está sin probar. |
| claude.ai | Sí, como guía; para generar, conecta ElevenLabs o usa su página. |

## ¿Usas claude.ai (web o app)?

Baja el ZIP y súbelo en Configuración → Capacidades → Skills: https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/elevenlabs-expert.zip

Versión 1.3.0.
