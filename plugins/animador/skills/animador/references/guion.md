# guion.json

Una carpeta por video: `guion.json` y, si hace falta, `voz.mp3`, `voz.json`, `amigo.json`, `personaje.json`, `marca.json` o `extra.js`. Si no hay personaje o marca ahí, se usan los guardados. Todo sale en `salida/`.

```json
{
  "estilo": "papel",
  "escenas": [
    { "dur": 2.6, "lugar": "cuarto", "hora": "noche", "accion": "preocupado", "texto": "¿Y si nadie me compra?", "clave": "nadie" },
    { "dur": 3, "lugar": "oficina", "accion": "idea", "texto": "Pregunta antes de vender", "clave": "Pregunta",
      "muestra": { "tipo": "lista", "titulo": "Mi plan", "puntos": ["Hablar con 10", "Anotar dudas"] } }
  ]
}
```

## Del video
| Campo | Qué es |
|---|---|
| `estilo` | Uno de los diez |
| `amigo` | Archivo u objeto del segundo personaje |
| `musica` | `alegre`, `tranquila`, `tension`, `inspira`, `juego`, `misterio`, `no`, o la ruta de un archivo. Sin él, la del estilo |
| `musica_licencia` | Obligatorio si es un archivo: de dónde salió y con qué permiso |
| `efectos` | `false` para quitarlos |
| `sonidos` | Extras: `[{ "t": 2.4, "tipo": "golpe" }]` |
| `subtitulos` | `false` para no ponerlos cuando hay voz |
| `extra` | Código propio de ese video (abajo) |

## De cada escena
| Campo | Qué es |
|---|---|
| `dur` | Segundos, si no hay voz |
| `cuando` | Con voz: las primeras palabras de lo que se dice ahí. La escena empieza justo cuando se oyen |
| `texto`, `clave` | Letrero (máximo 9 palabras) y la palabra que resalta. Con voz, casi nunca hace falta: ya hay subtítulos; `clave` también pinta la palabra en ellos |
| `lugar`, `hora` | `cuarto`, `oficina`, `cafe`, `tienda`, `calle`, `azotea`, `rayos` (solo caricatura) · `dia`, `tarde`, `noche` |
| `accion`, `luego`, `cambia` | Qué hace; en qué se convierte; en qué segundo de la escena (por omisión, poco después de la mitad) |
| `plano` | `general`, `medio`, `cerca` |
| `con`, `con_accion`, `habla` | Segundo personaje (`"amigo"` u objeto), qué hace, y quién habla (`yo` u `otro`) |
| `muestra` | El objeto que cuenta la idea (abajo) |
| `reacciones` | `true`: corazones y comentarios alrededor |

Acciones: quieto, entra, camina, corre, habla, duda, piensa, preocupado, cansado, idea, senala, celular, escribe, carga, saluda, celebra, orgullo.

## Muestras
| `tipo` | Lleva |
|---|---|
| `icono` | `icono` (lista en `animador.mjs opciones`) |
| `celular` | `titulo` y `mensajes: [{ "de": "ella", "texto": "…" }, { "de": "yo", "texto": "…" }]`, o `estado`: `grabar`, `publicar`, `pago` (con `valor`) |
| `chat` | Igual que celular, más ancho y sin teléfono |
| `lista` | `titulo`, `puntos` (máximo 4; con `no:` al inicio sale un tache), `ritmo` |
| `contador` | `titulo`, `de`, `a`, `antes` («$»), `despues` («%») |
| `barras` | `titulo`, `datos: [["Enero", 4], ["Febrero", 11]]` (máximo 4) |
| `nota` | `texto` que se va escribiendo |
| `tabla` | `columnas: ["Antes", "Ahora"]`, `filas: [["2 horas", "10 minutos"]]` |

## Solo en `objetos`
- `fisica: { "forma": "canasta", "cuantos": 40, "entran": 3, "etiquetas": ["mensajes", "ventas"] }`
- `fisica: { "forma": "lluvia", "icono": "moneda", "cuantos": 60, "contar": true, "etiquetas": ["ganancia"], "antes": "$", "vale": 350 }`
- `pila: { "cuantos": 11, "textos": ["Pedido"], "titulo": "pedidos" }`
- `conPersonaje: true` para que salga el personaje.

## Que retenga
- Segundo 0: ya hay algo raro, un problema o una pregunta. Nada de «hola, soy…».
- Escenas de 2 a 3.5 segundos; ninguna de más de 6 sin que algo cambie.
- Cambia el lugar, la hora o el plano entre escenas seguidas. No repitas la misma acción dos veces seguidas.
- La emoción sube: preocupado o duda al inicio, idea o señala en medio, celebra u orgullo al final.
- El cierre pide una sola cosa.

## extra.js
Para un detalle que el motor no trae. Se dibuja encima de todo, en 1080×1920; `t` es el segundo. Nada de azar ni de reloj: el mismo segundo debe dar siempre el mismo dibujo.
```js
export function dibuja(x, t, { L, marca, personaje }) {
  x.fillStyle = marca.acento;
  x.fillRect(60, 1600, 960 * Math.min(1, t / L.dur), 10);
}
```
