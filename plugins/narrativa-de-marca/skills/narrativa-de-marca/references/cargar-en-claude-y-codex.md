# Que Claude Code y Codex carguen `marca.md` siempre

Se ofrece al terminar la entrevista. Se hace solo con el sí de la persona y solo en el agente que ella elija.
Nunca se reemplaza ni se reordena lo que ya tienen esos archivos: solo se agrega una línea al final.

Datos revisados en la documentación oficial el 8-dic-2026: memoria de Claude Code
(code.claude.com/docs/en/memory) y AGENTS.md de Codex (learn.chatgpt.com/docs/agent-configuration/agents-md).

## Cómo explicarlo (en llano)

«Cada vez que abres Claude Code o Codex, leen un archivo de instrucciones antes de empezar. Si le agregamos
una línea que apunte a tu `marca.md`, cualquier chat nuevo ya sabe quién eres, a quién ayudas y cómo hablas,
sin que se lo vuelvas a explicar. Lo que ya tengas en ese archivo no se toca: solo agrego una línea al final.»

## Claude Code

- Archivo para todos tus proyectos: `~/.claude/CLAUDE.md` (Windows: `%USERPROFILE%\.claude\CLAUDE.md`).
  Si solo lo quieres en un proyecto: el `CLAUDE.md` de la carpeta de ese proyecto.
- Línea que se agrega al final:

  ```
  @~/.nbl-skills/marca.md
  ```

- Cómo funciona: en un `CLAUDE.md`, una línea que empieza con `@` y una ruta importa ese archivo completo
  cada vez que arranca la sesión.
- Desde `~/.claude/CLAUDE.md` no pide aprobación. Desde el `CLAUDE.md` de un proyecto, como `marca.md` vive
  fuera del proyecto, Claude Code pide aprobarlo una vez: dile a la persona que acepte ese aviso.
- Ojo: Claude Code solo lee `AGENTS.md` si no hay `CLAUDE.md`. Para Claude Code siempre va en `CLAUDE.md`.
- Windows: la documentación usa `~` para la carpeta de usuario y no encontramos nada que diga que en Windows
  sea distinto, pero no está probado. Si después de agregarla Claude Code no reconoce la marca, cambia la línea
  por la ruta completa con diagonales normales, por ejemplo `@C:/Users/<usuario>/.nbl-skills/marca.md`.
- Cómo comprobarlo: abrir un chat nuevo y preguntar «¿a quién ayuda mi marca?». Si responde con lo de
  `marca.md`, quedó. En Claude Code también se puede revisar con `/memory`.

## Codex

- Archivo para todos tus proyectos: `~/.codex/AGENTS.md` (Windows: `%USERPROFILE%\.codex\AGENTS.md`).
  Si solo lo quieres en un proyecto: el `AGENTS.md` de la carpeta de ese proyecto. Codex lee primero el
  global y luego uno por carpeta, desde la raíz del repositorio hasta la carpeta donde trabajas.
- Codex no tiene importación con `@`. Hay dos opciones; deja que la persona elija:
  1. **Una instrucción (se actualiza sola):** agrega al final esta línea:

     ```
     Al empezar cada sesión, lee el archivo ~/.nbl-skills/marca.md: es la narrativa de marca de esta persona. Escribe y opina de acuerdo con ella.
     ```

     Depende de que Codex lea ese archivo al empezar. Si su caja de arena le pide permiso para leer fuera
     de la carpeta de trabajo, hay que darlo. No lo hemos probado en todas las configuraciones.
  2. **Pegar el contenido (no depende de leer otro archivo):** copia todo `marca.md` al final de `AGENTS.md`,
     debajo de un título `# Narrativa de marca`. Si después cambia la narrativa, hay que volver a pegarla.
     Codex lee como máximo 32 KiB entre todos sus `AGENTS.md`; una narrativa normal pesa mucho menos.
- Escribir en `~/.codex/AGENTS.md` está fuera de la carpeta de trabajo: Codex va a pedir permiso. Pídelo con
  una frase: «Necesito permiso para agregar una línea a tu archivo de instrucciones de Codex.»
- Cómo comprobarlo: abrir una sesión nueva de Codex y preguntar «¿a quién ayuda mi marca?».

## Cómo agregar la línea sin pisar nada

1. Si el archivo no existe, créalo con solo esa línea (y la carpeta, si falta).
2. Si existe, primero busca si la línea ya está (por ejemplo, buscando `.nbl-skills/marca.md`). Si ya está,
   no la vuelvas a poner: di que ya estaba.
3. Si no está, agrégala al final, en su propia línea, dejando una línea en blanco antes. Usa tu herramienta
   para editar archivos o un comando que solo agregue al final:
   - Mac: `printf '\n%s\n' '@~/.nbl-skills/marca.md' >> ~/.claude/CLAUDE.md`
   - Windows (PowerShell): `Add-Content -Path "$env:USERPROFILE\.claude\CLAUDE.md" -Value "`n@~/.nbl-skills/marca.md" -Encoding utf8`
   Nunca uses `>` (un solo signo), porque borra lo que había.
4. Lee el archivo de nuevo y confirma que lo de antes sigue igual y la línea nueva quedó al final.
5. Dile a la persona qué archivo cambiaste, qué línea agregaste y cómo comprobarlo.
