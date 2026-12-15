# Los ocho puntos de calidad

El programa mide lo que se puede medir; lo demás se **mira** en la hoja de cuadros (un cuadro por segundo) y en `cuadros --en` para ver de cerca. Corrige y vuelve a revisar, máximo 3 vueltas.

| # | Qué | Cómo se revisa | Si falla |
|---|---|---|---|
| 1 | **Nada quieto** más de 1 segundo | `video` lo mide («Nada quieto») | Agrega `luego`, una `muestra` o parte la escena |
| 2 | **Nada se encima** | `revisar` mide letrero, objeto, subtítulo y cara. Mira de cerca el momento en que entra cada cosa | Quita el letrero o la muestra, cambia `plano`, acorta el texto |
| 3 | **Cuerpo completo**: brazos, manos y pies enteros; al caminar, las piernas se alternan | `cuadros --en` con cuatro tiempos seguidos, cada 0.15 s | Cambia la `accion`; si es del motor, repórtalo |
| 4 | **Zona segura**: lo importante entre el 13 % y el 80 % del alto | `revisar` | Acorta el texto |
| 5 | **Subtítulos literales**, tres lecturas: contra el audio, contra el guion y en el video. Encima de todo, sin tapar caras | `references/traspaso.md` o a ojo | Corrige `voz.json` |
| 6 | **Sonido**: −14 LUFS, pico −1 dB, cada efecto con su imagen | `video` lo mide; `…-tiempos.json` trae el segundo de cada sonido | Cambia `musica` o `sonidos` |
| 7 | **Hoja de cuadros completa**, cuadro por cuadro, como si la viera el cliente | Abre `…-hoja.jpg` | Regresa al guion |
| 8 | **Un video a la vez** y sin basura | Solo quedan video, hoja y tiempos en `salida/` | Borra lo temporal tuyo |

Además, con ojos de quien no sabe de qué va:
- ¿Se entiende sin sonido? ¿Y solo con el sonido?
- ¿El primer cuadro da curiosidad?
- ¿Es SU personaje? ¿Se parece demasiado a uno conocido?
- ¿Algún número o nombre no lo dio la persona?

Lo que solo se juzga de oído (si la música gusta, si la voz suena natural) se entrega como pendiente de que la persona lo escuche, nunca como revisado.
