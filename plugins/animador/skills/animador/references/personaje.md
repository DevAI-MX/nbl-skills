# De la persona a su personaje

El personaje se arma con piezas que se combinan. El archivo es `personaje.json`; los valores posibles los da `animador.mjs opciones` (parte `personaje`).

## Tres caminos (pregunta cuál, con ejemplos)
1. **Fotos.** Una de frente basta; de perfil ayuda. Mira tú la imagen y anota: tono de piel, color y forma del pelo, lentes, barba, pecas, la ropa que más usa, proporción de la cabeza. No copies la cara: se queda con 3 o 4 rasgos que la hacen reconocible.
2. **Descripción.** Si es corta («una chica con lentes»), pregunta de una en una: peinado, ropa, un accesorio. Con tres rasgos claros alcanza.
3. **Referencias** (dibujos, personajes, videos que le gustan). Sirven para tres cosas: **proporciones** (cabezón, delgado), **energía** (tierno, serio, loco) y **paleta**. Nunca se copian rasgos que identifican a un personaje con dueño: su silueta, su combinación exacta de ropa y colores, su accesorio famoso, su nombre. Tampoco mascotas de marcas ni de otras apps. Si pide eso, dilo con gusto y ofrece tres cambios.

No tiene que ser una persona: animal, robot u objeto con cara funcionan muy bien como mascota de un negocio.

## Que no salga siempre el mismo
- Parte de lo que dijo la persona, no de un ejemplo. Los de `assets/ejemplos/` son de muestra: nunca se entregan.
- Debe reconocerse en silueta negra: peinado, accesorio o especie que se note.
- Un rasgo raro y suyo vale más que cinco normales (pecas, un moño enorme, calcetines naranjas).
- La ropa no lleva el mismo color que el acento de la marca; se pierde contra letreros y tapetes.

## Ejemplo
```json
{
  "nombre": "Nora", "tipo": "persona",
  "piel": "#c98a5e", "pelo": "#33201c", "peinado": "rizado", "barba": "", "lentes": "redondos", "ojos": "punto", "pecas": true,
  "ropa": { "prenda": "overol", "color": "#2f6f8f", "color2": "#f6c65b", "detalle": "" },
  "pantalon": "#2f6f8f", "zapatos": "#f4efe4", "accesorio": "diadema", "color_accesorio": "#ef5d4a",
  "proporciones": { "cabeza": 1, "ancho": 1, "piernas": 1 }
}
```
- `tipo`: `persona`, `animal` (con `especie`), `robot` u `objeto` (con `objeto`). En animal, robot y objeto, `piel` es el color principal y `pelo` el segundo.
- `ropa.color2` es la playera de abajo, el cuello o el dibujo (`detalle`: franja, estrella, corazon, rayo, inicial, sol).
- `proporciones` van de 0.7 a 1.4. Niño o tierno: cabeza 1.15 y piernas 0.8. Más adulto: cabeza 0.88 y piernas 1.2.
- Todo lo que no pongas toma un valor normal.

## Su sí
`animador.mjs personaje <archivo> --marca <marca.json>` hace la hoja con nueve poses. Mírala tú antes de mandarla: que se distinga el pelo de la piel, la ropa del pantalón y los lentes de las cejas. Pregunta «¿Le cambiamos algo?» y, cuando diga que sí le gusta, repite con `--guardar`. Si ya había uno, queda una copia del anterior.

## Marca
```json
{ "acento": "#ef5d4a", "arroba": "@nora.vende", "logo": "logo.png", "letra": "MiLetra.ttf" }
```
Solo el `acento` es necesario. Las rutas se leen junto al archivo. `animador.mjs marca <archivo> --guardar` copia el logo y la letra a su carpeta. La letra debe permitir usarse en videos: pregúntale de dónde la sacó. `claro` cambia el fondo del estilo interfaz.
Si no tiene colores, propón tres con nombre («coral», «verde menta», «azul tinta») que se lean sobre blanco y sobre oscuro.

## Segundo personaje
`amigo.json` (o `con` dentro de una escena) tiene el mismo formato. Que contraste: otra especie, otro tamaño, otro color. Para usarlo en todo el video, pon `"amigo": "amigo.json"` en el guion y `"con": "amigo"` en las escenas.
