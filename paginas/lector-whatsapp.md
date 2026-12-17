# lector-whatsapp

**Tema:** Productividad

## Qué hace

Lee tus chats de WhatsApp y te dice qué prometiste, qué te pidieron y qué falta. También transcribe notas de voz y abre fotos y documentos. Solo lee: nunca manda mensajes.

**Necesitas WhatsApp Desktop**, la app de WhatsApp instalada en tu Mac o en tu Windows, con tu sesión abierta. Con WhatsApp solo en el celular o en el navegador no funciona.

## Pídele así

- «¿Qué me pidió Juan esta semana?»
- «Resúmeme el grupo del proyecto»
- «Transcribe los audios que me mandó Ana»

## Instálala en Claude Code: copia esto y pégalo en un chat

```
Instala la skill `lector-whatsapp` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install lector-whatsapp@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/lector-whatsapp.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `lector-whatsapp/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/lector-whatsapp` para que no se presente otra vez.
```

## Instálala en Codex: copia esto y pégalo en un chat

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/lector-whatsapp/skills/lector-whatsapp con el nombre `lector-whatsapp`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/lector-whatsapp` para que no se presente otra vez.
```

Son las mismas frases en Mac y en Windows. Al terminar, la skill se presenta sola.

## O desde la terminal (Mac o PowerShell)

En Windows, si PowerShell no reconoce `claude`, instala Claude Code con `irm https://claude.ai/install.ps1 | iex`, cierra y abre PowerShell y vuelve a pegar la línea. Si usas la app de escritorio de Claude y la skill no se instala en tu computadora, revisa que en la pestaña Code esté elegido Local y no Cloud en el selector de entorno; si no aparece Local, actualiza la app o reinstálala desde Microsoft Store.

Claude Code:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install lector-whatsapp@nbl-skills
```

Codex (si ya usaste la frase, sáltate esto):

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add lector-whatsapp@nbl-skills
```

## Qué necesita

| Programa | Cómo revisar si ya está | Mac | Windows |
|---|---|---|---|
| WhatsApp Desktop con tu sesión abierta (obligatorio) | Que abra y muestre tus chats | App Store: «WhatsApp Messenger» | Microsoft Store: «WhatsApp» (o `winget install 9NKSQGP7F2NH --source msstore`) |
| Python 3.9 o más (obligatorio) | `python3 --version` (Windows: `py -3 --version`) | `brew install python` | `winget install -e --id Python.Python.3.12` |
| Whisper (solo para las notas de voz) | `whisper-cli --help` (Windows: `py -3 -c "import faster_whisper"`) | `brew install whisper-cpp ffmpeg` y el modelo que dice la skill | `py -3 -m pip install faster-whisper` |

**Para vincular WhatsApp Desktop:** ábrelo, en tu celular entra a WhatsApp → Dispositivos vinculados → Vincular dispositivo y escanea el código. Deja que termine de cargar tus chats antes de usar la skill.

En Mac, la primera vez puede salir un aviso para dejar leer los datos de WhatsApp: acéptalo. En Windows tiene que cerrar y volver a abrir WhatsApp unos segundos, y siempre te pregunta antes.

## Tu privacidad

- Solo lee los chats que tú pides, y solo el WhatsApp de tu computadora.
- Guarda una copia de lectura en una carpeta privada de tu usuario. No sube nada por su cuenta.
- Lo que lee pasa por tu Claude o tu Codex para resumirlo, igual que cualquier texto que le pegues. Tenlo en cuenta con chats delicados.
- No es una herramienta oficial de WhatsApp: una actualización de la app puede descomponerla.

## Lo que no hace

No manda, responde ni reacciona mensajes, no es un bot y no lee el WhatsApp de otra persona. Si quieres contestarle a alguien, te redacta el mensaje y tú lo mandas.

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí: chats con historial, notas de voz, imágenes y documentos. |
| Windows | En prueba. En una Windows real abre WhatsApp, lista y busca chats y cierra, pero solo traía el último mensaje de cada chat. El arreglo ya está puesto y SIN PROBAR. |
| Codex | En Mac encuentra tus chats si le das permiso de guardar su copia fuera de la carpeta del chat. Un resumen completo: SIN PROBAR. |
| claude.ai | No: lee la app de tu computadora. |

## ¿Usas claude.ai (web o app)?

Ahí no funciona, porque necesita leer la app de WhatsApp de tu computadora. Úsala en Claude Code o en Codex.

Versión 0.1.1.
