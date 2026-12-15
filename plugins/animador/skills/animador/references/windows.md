# Windows

**Estado: SIN PROBAR.** Los programas están escritos para correr igual (rutas, navegador Edge, archivos con acentos), pero nadie ha hecho un video completo en una Windows. Si algo falla, cuéntalo tal cual.

Instalar (uno por uno, en PowerShell, con el sí de la persona; luego abre una terminal nueva):
```
winget install -e --id OpenJS.NodeJS.LTS
winget install -e --id Gyan.FFmpeg
```
Edge ya viene instalado. Para voz grabada: `py -3 -m pip install -U openai-whisper`.

Comandos, siempre en una línea y con comillas en las rutas:
```
node "C:\ruta\de\la\skill\scripts\animador.mjs" entorno
node "C:\ruta\de\la\skill\scripts\animador.mjs" video "C:\Users\Ana\Videos\mi video"
```
- Si usa otro navegador: `$env:NAVEGADOR="C:\ruta\navegador.exe"` antes del comando.
- Los archivos guardados con el Bloc de notas (UTF-8 con marca o UTF-16) se leen bien.
- Si el antivirus pregunta por el navegador sin ventana: es el programa dibujando en la propia computadora, no sale a internet.
