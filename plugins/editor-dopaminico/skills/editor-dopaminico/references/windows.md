# Windows

Los scripts son los mismos que en Mac. Cambia cómo se escriben los comandos.

## Antes del primer comando
- Confirma el sistema: `py -3 -c "import platform; print(platform.system(), platform.machine())"` debe decir `Windows`.
  Si `py` no existe, prueba `python`; si ninguno responde, falta instalar Python (abajo).
- La terminal: Codex en Windows usa PowerShell; Claude Code usa Git Bash si está instalado y PowerShell si no. Los
  comandos de este archivo son para PowerShell; también corren en Git Bash si cambias las rutas `C:\...` por `/c/...`.
- Antes de correr los scripts, en la misma terminal: `$env:PYTHONUTF8=1` (en Git Bash: `PYTHONUTF8=1 py -3 ...`, en la
  misma línea). Así los acentos no se rompen.
- Las respuestas del arranque se guardan en `%USERPROFILE%\.nbl-skills\` (por ejemplo
  `C:\Users\Ana\.nbl-skills\editor-dopaminico.md`).

## Instalar (una vez, en PowerShell)
```powershell
winget install -e --id Gyan.FFmpeg
winget install -e --id Python.Python.3.12
```
Cierra y abre la terminal para que encuentre los programas. Después:
```powershell
py -3 -m pip install --user numpy
py -3 -m pip install -U openai-whisper
ffmpeg -version
```
Si `ffmpeg -version` no responde, falta abrir una terminal nueva o reiniciar la sesión. Revisa cada programa otra vez
después de instalarlo; si a la tercera sigue sin responder, para y explica qué partes de la skill no van a funcionar.

`mlx-whisper` no existe en Windows (es solo para Mac con chip de Apple): aquí va `openai-whisper`.

## Reglas
- Donde la skill diga `python3`, usa `py -3` (o `python`).
- Donde la skill diga `uvx --with numpy python3 scripts/...`, si no tienes `uv` instalado usa `py -3 scripts/...` con
  numpy ya instalado por pip.
- **Cada comando en una sola línea.** La diagonal invertida al final de línea es de Mac y Linux. Nada de `&&` ni
  `export` (en Windows PowerShell 5.1 no existen): un comando por línea y `$env:NOMBRE=valor` para las variables.
- Rutas con espacios o acentos, entre comillas: `"C:\Users\Ana\Videos\mi reel.mp4"`.
- Si `whisper` no se encuentra, usa `py -3 -m whisper` con los mismos parámetros.
- Sin tarjeta de video NVIDIA, `large-v3` tarda mucho. Prueba `--model turbo` y revisa el texto contra el audio.
- Para pasar un archivo dentro de un filtro de ffmpeg (`ass`, `subtitles`, `fontsdir`, `movie`), entra a la carpeta del
  proyecto y usa rutas relativas. Los dos puntos de `C:` rompen el filtro.
- Para guardar lo que imprime `cortes.py`, usa `--salida archivo`, no `>`. Windows PowerShell 5.1 guarda en UTF-16 lo que
  mandas con `>`, y ffmpeg no lo lee.
- Los formatos que piden una fuente de Mac (Helvetica Neue, SF, New York) necesitan otra que sí esté instalada. Pregunta
  antes de cambiarla.

## Quitar silencios, de principio a fin
```powershell
ffmpeg -y -i "crudo.mp4" -ac 1 -ar 16000 voz.wav
py -3 "RUTA_DE_LA_SKILL\scripts\cortes.py" compactar voz.wav --salida cortes.json
py -3 "RUTA_DE_LA_SKILL\scripts\cortes.py" filtro cortes.json --salida filtro.txt
ffmpeg -y -i "crudo.mp4" -filter_complex_script filtro.txt -map "[v]" -map "[a]" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k corte.mp4
py -3 "RUTA_DE_LA_SKILL\scripts\qa_master.py" corte.mp4
```
Cambia `RUTA_DE_LA_SKILL` por la carpeta donde está esta skill. Si tu ffmpeg dice que `-filter_complex_script` ya no
existe, usa `-/filter_complex filtro.txt`.

`qa_master.py` puede marcar FALLA en el volumen de este corte: todavía no lleva música ni master.

## Correr las pruebas de los scripts
```powershell
py -3 -m pip install --user numpy pytest
py -3 -m pytest -q "RUTA_DE_LA_SKILL\scripts\pruebas"
```
`scripts/pruebas/test_windows.py` cubre lo que suele tronar aquí: JSON y SRT guardados en UTF-16 por `>`, rutas con
espacios y acentos (también al pasarlas a ffmpeg), archivos de texto siempre en UTF-8, nada de `shell=True` y la
consola que no es UTF-8.
