# animador

**Tema:** Video y anuncios con IA

## Qué hace

Convierte una idea, un guion o tu voz en un video vertical animado (reel, short, TikTok) con un personaje que es tuyo y tus colores. Se dibuja en tu computadora: no gasta créditos. Eliges entre diez estilos viendo a tu personaje en cada uno: papel, pixel, dibujo detallado, bloques 3D, interfaz, diálogo 3D, pizarrón, monigote de luz, caricatura y objetos que cuentan.

## Pídele así

- «Crea mi personaje con esta foto»
- «Hazme un video animado de esta idea: deja de cobrar barato»
- «Pon mi personaje sobre mi video»

## Instálala en Claude Code: copia esto y pégalo en un chat

```
Instala la skill `animador` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install animador@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/animador.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `animador/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/animador` para que no se presente otra vez.
```

## Instálala en Codex: copia esto y pégalo en un chat

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/animador/skills/animador con el nombre `animador`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/animador` para que no se presente otra vez.
```

Son las mismas frases en Mac y en Windows. Al terminar, la skill se presenta sola.

## O desde la terminal (Mac o PowerShell)

En Windows, si PowerShell no reconoce `claude`, instala Claude Code con `irm https://claude.ai/install.ps1 | iex`, cierra y abre PowerShell y vuelve a pegar la línea. Si usas la app de escritorio de Claude y la skill no se instala en tu computadora, revisa que en la pestaña Code esté elegido Local y no Cloud en el selector de entorno; si no aparece Local, actualiza la app o reinstálala desde Microsoft Store.

Claude Code:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install animador@nbl-skills
```

Codex (si ya usaste la frase, sáltate esto):

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add animador@nbl-skills
```

## Qué necesita

| Programa | Cómo revisar si ya está | Mac | Windows |
|---|---|---|---|
| Node 22 o más | `node --version` | `brew install node` | `winget install -e --id OpenJS.NodeJS.LTS` |
| ffmpeg (junta imagen y sonido) | `ffmpeg -version` | `brew install ffmpeg` | `winget install -e --id Gyan.FFmpeg` |
| Chrome, Edge o Brave | Que esté instalado; no se abre ninguna ventana | `brew install --cask google-chrome` | Edge ya viene con Windows |
| Whisper (solo si el video lleva tu voz) | `node scripts/animador.mjs entorno --voz grabada` | `python3 -m pip install --user mlx-whisper` (chip de Apple) | `py -3 -m pip install -U openai-whisper` |
| Cuenta de ElevenLabs (solo si quieres tu voz clonada) | Es tu cuenta y tu plan; se puede usar la skill sin ella | Opcional | Opcional |

## Lo que te va a preguntar (solo la primera vez)

Una cosa a la vez, con ejemplo, y guarda cada respuesta en ese momento:

1. **¿A quién le hablas?** «Gente que vende postres desde su casa.»
2. **¿Cómo es tu personaje?** Tres caminos: mandas una o dos fotos, lo describes («pelo chino, lentes redondos, overol azul») o mandas dibujos que te gustan. De los dibujos se toma la energía y los colores; nunca se copia un personaje de alguien más.
3. **¿Le cambiamos algo?** Ves una hoja con tu personaje en nueve poses y la ajustas hasta que digas que sí.
4. **¿Cuáles son tus colores, tu @ y tu logo?** Si no tienes colores, te propone tres para elegir. El logo es opcional.
5. **¿Con voz o sin voz?** Te grabas con el celular, va con texto y música, o usas tu voz de ElevenLabs.
6. **¿Qué estilo?** Ves a tu personaje en los diez y eliges.

En cada video solo te pregunta la idea y el estilo. Lo que contestas se guarda en `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`): `perfil.md` lo comparten todas las skills de Nomad; `animador.md` y la carpeta `animador/` (personaje, colores, logo) son solo de esta. Tus fotos no se suben a ningún lado ni se guardan ahí.

## Sobre la voz clonada

Es opcional y la pagas tú en tu cuenta de ElevenLabs. Antes de generar, la skill te dice cuántos caracteres gasta y espera tu sí. Tu llave la pones tú en tu computadora; nunca la pegues en el chat.

## Lo que no hace

No edita videos grabados (para eso está `editor-dopaminico`; juntas te ponen tu personaje encima de tu video), no genera video ni imagen con IA (`higgsfield-expert`), no clona tu voz (`elevenlabs-expert`) y no publica.

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí: videos completos en los diez estilos, personaje desde fotos y animación encima de un video grabado. |
| Windows | SIN PROBAR en una compu real. Está escrita para correr igual (usa Edge). |
| Codex | SIN PROBAR. Va a pedir permiso para abrir el navegador. |
| Voz de ElevenLabs | SIN PROBAR con una cuenta real. La voz grabada sí está probada. |
| claude.ai | No: necesita tu computadora para dibujar. |

## ¿Usas claude.ai (web o app)?

Baja el ZIP y súbelo en Configuración → Capacidades → Skills: https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/animador.zip

Versión 0.1.0.
