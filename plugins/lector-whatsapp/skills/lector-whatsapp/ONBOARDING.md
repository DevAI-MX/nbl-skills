# Bienvenida: lector-whatsapp

Para el agente: preséntale esto a la persona la primera vez, en español, corto y sin tecnicismos. Revisa tú con un comando qué programas ya tiene en su sistema (Mac o Windows) y dile solo los que faltan. Ofrece instalarlos y no instales nada sin su sí. Termina ofreciendo la prueba corta y luego atiende lo que pidió.

## Qué hace

Lee tus chats de WhatsApp y te dice qué prometiste, qué te pidieron y qué falta. También transcribe notas de voz y abre fotos y documentos. Solo lee: nunca manda mensajes.

**Necesitas WhatsApp Desktop**, la app de WhatsApp instalada en tu Mac o en tu Windows, con tu sesión abierta. Con WhatsApp solo en el celular o en el navegador no funciona.

## Pídele así

- «¿Qué me pidió Juan esta semana?»
- «Resúmeme el grupo del proyecto»
- «Transcribe los audios que me mandó Ana»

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

## Dónde funciona

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí: chats con historial, notas de voz, imágenes y documentos. |
| Windows | En prueba. En una Windows real abre WhatsApp, lista y busca chats y cierra, pero solo traía el último mensaje de cada chat. El arreglo ya está puesto y SIN PROBAR. |
| Codex | En Mac encuentra tus chats si le das permiso de guardar su copia fuera de la carpeta del chat. Un resumen completo: SIN PROBAR. |
| claude.ai | No: lee la app de tu computadora. |

## Prueba de 2 minutos

«Dime el nombre de un chat y te saco los pendientes de las últimas 48 horas.»
