# Ida y vuelta con editor-dopaminico

`animador.mjs editora` dice dónde está instalada. Se usan sus programas desde ahí; no se copian. Si no está, la animación sale igual y solo se pierde lo de esta página: dile cómo instalarla.

## Mi animación sobre su video grabado
1. `animador.mjs capa <carpeta> --desde 2 --hasta 5` deja:
   - `…-capa.mov`: el personaje y sus objetos con fondo transparente (ProRes 4444, 1080×1920, 30 cuadros). Pesa unos 10 MB por segundo; no es para publicar.
   - `…-capa.json`: duración, escenas y el segundo de cada sonido, contados desde el inicio de la capa.
   Con `--con-texto` también lleva los letreros.
2. El personaje queda al centro. Para ponerlo en una esquina, la editora lo achica: no debe tapar la cara de la persona ni los subtítulos.
3. Frase para la persona: «Pon la animación <ruta de la capa> en el segundo 12 de mi video, sin tapar mi cara».

Para una escena completa en medio de su video (sin transparencia), usa `video` y pásale ese archivo como b-roll.

## Su voz, limpia, para que yo anime
La editora entrega el audio sin silencios y la transcripción. Ponlos en la carpeta del video:
- El audio como `voz.wav`, `voz.mp3` o `voz.m4a`.
- La transcripción como `voz.json`. Se aceptan los formatos de Whisper (`segments[].words[]`) y la lista `[["palabra", inicio, fin], …]`, tal como los da ella.
Los tiempos deben ser del audio ya cortado, no del crudo. Si dudas, corre `voz escuchar` sobre el audio nuevo.

## Su revisor de subtítulos (siempre que haya voz)
Con la editora instalada (`EDITORA` es la ruta que dio el programa), desde la carpeta del video:
```
python3 "EDITORA/scripts/revisar_subtitulos.py" --cues salida/<nombre>-subtitulos.json --transcript <transcripción> --video salida/<nombre>.mp4 --y 76
```
- Necesita Python 3.9 y numpy. `--transcript` es la lista `[["palabra", inicio, fin], …]` o el archivo de Whisper; si solo tienes `voz.json` de esta skill, escribe esa lista desde `palabras`.
- Tiene que decir `REVISION OK`. Corre también `qa_cuadros.py` sobre el video.
- En el estilo `objetos`, los subtítulos van más arriba: `--y 67` en las escenas con `fisica` o `pila`.
Sin la editora, la triple revisión se hace a ojo: lee `…-subtitulos.json` contra el audio, revisa la hoja y escucha el video.
