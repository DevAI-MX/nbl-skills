# ugc-ad-pipeline

**Tema:** Video y anuncios con IA

## Qué hace

Te lleva de una idea a un anuncio vertical con una persona hablando a cámara: brief, guion, voz, persona, video y edición. Te pide el sí antes de cada paso que cuesta.

## Pídele así

- «Quiero un anuncio UGC para mi producto»
- «Hazme el guion de un testimonial de 30 segundos»
- «¿Cuánto me costaría este anuncio con IA?»

## Instálala en Claude Code: copia esto y pégalo en un chat

```
Instala la skill `ugc-ad-pipeline` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install ugc-ad-pipeline@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/ugc-ad-pipeline.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `ugc-ad-pipeline/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/ugc-ad-pipeline` para que no se presente otra vez.
```

## Instálala en Codex: copia esto y pégalo en un chat

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/ugc-ad-pipeline/skills/ugc-ad-pipeline con el nombre `ugc-ad-pipeline`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/ugc-ad-pipeline` para que no se presente otra vez.
```

Son las mismas frases en Mac y en Windows. Al terminar, la skill se presenta sola.

## O desde la terminal (Mac o PowerShell)

En Windows, si PowerShell no reconoce `claude`, instala Claude Code con `irm https://claude.ai/install.ps1 | iex`, cierra y abre PowerShell y vuelve a pegar la línea. Si usas la app de escritorio de Claude y la skill no se instala en tu computadora, revisa que en la pestaña Code esté elegido Local y no Cloud en el selector de entorno; si no aparece Local, actualiza la app o reinstálala desde Microsoft Store.

Claude Code:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install ugc-ad-pipeline@nbl-skills
```

Codex (si ya usaste la frase, sáltate esto):

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add ugc-ad-pipeline@nbl-skills
```

## Qué necesita

| Programa | Cómo revisar si ya está | Mac | Windows |
|---|---|---|---|
| ffmpeg (solo para la edición final) | `ffmpeg -version` | `brew install ffmpeg` | `winget install -e --id Gyan.FFmpeg` |

También usa las skills `higgsfield-expert` y `elevenlabs-expert`, y tus cuentas de Higgsfield y ElevenLabs. Generar cuesta créditos. El brief y el guion salen sin nada de eso.

## La primera vez te pregunta

Antes de trabajar te hace unas preguntas, una a la vez y con un ejemplo de respuesta: qué producto u oferta anuncias, a quién se lo vendes, qué promesa sí puedes probar (nada de prometer lo que no se puede comprobar), en qué plataforma va y cuántos créditos quieres gastar. Si ya contestaste tu nicho, avatar u oferta en otra skill, los lee de `~/.nbl-skills/perfil.md` y no te los vuelve a preguntar; lo demás lo guarda en `~/.nbl-skills/ugc-ad-pipeline.md` (Windows: `%USERPROFILE%\.nbl-skills\`). Si algo cambia, dile y lo actualiza.

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Se instala. Falta probar un anuncio completo. |
| Windows | Debería funcionar; todavía no se ha probado en una Windows real. |
| Codex | Debería funcionar; todavía no se ha probado. |
| claude.ai | El brief, el guion y el plan; la edición necesita ffmpeg en tu computadora. |

## ¿Usas claude.ai (web o app)?

Baja el ZIP y súbelo en Configuración → Capacidades → Skills: https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/ugc-ad-pipeline.zip

Versión 1.3.0.
