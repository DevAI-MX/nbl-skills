# Los diez estilos

Primero enseña `animador.mjs muestrario` con SU personaje; esta tabla es para recomendar, no para mandársela. En `guion.json` va el nombre de la primera columna.

| `estilo` | Cómo se ve | Brilla con | Mejor no | Lugares |
|---|---|---|---|---|
| `papel` | Recortes de papel con borde blanco, parados en un libro que se abre | Historias personales, confesiones, antes y después | Muchos datos | Sí |
| `pixel` | Videojuego de 16 bits | Retos, niveles, progreso, público gamer | Textos largos: la letra es ancha | Sí |
| `detallado` | Dibujo suave con volumen y luz | Enseñar, negocios, público amplio. Es el más seguro para empezar | Si quiere verse muy distinto | Sí |
| `bloques` | Muñecos 3D de bloques redondeados | Niños, tecnología, procesos paso a paso | Computadoras muy viejas: es el que más pide | Sí |
| `interfaz` | Una tarjeta que nunca corta: se vuelve nota, celular, gráfica | Apps, servicios digitales, «de esto a esto» | Historias con emoción | No |
| `dialogo` | Dos personajes 3D que platican, con cambio de cámara | Dudas de clientes, mitos, humor | Un solo personaje | Sí |
| `pizarron` | Plumón sobre pizarrón blanco, se borra y se vuelve a dibujar | Explicar, comparar, clases | Marcas muy serias | No |
| `luz` | Monigote blanco que brilla en lo oscuro | Reflexión, disciplina, frases | Mostrar ropa o rasgos: solo queda la silueta y un color | No |
| `caricatura` | Línea gruesa, colores planos, rayos de fondo | Opinión, humor, objeto con cara como mascota | Temas delicados | Sí, y `rayos` |
| `objetos` | Cosas que caen, rebotan, se llenan y se cuentan | Hacer sentir un número | Diálogos | No |

## Lo propio de cada uno
- **interfaz:** usa una `muestra` distinta en cada escena; ahí está la gracia. Sin `muestra`, sale la cara del personaje en un círculo. `paso: 1` pone una etiqueta «PASO 1».
- **dialogo:** cada escena lleva `con` (o `amigo` para todo el video) y `habla: "yo"` u `"otro"`, que decide a quién mira la cámara. Abre y cierra con `plano: "general"`.
- **objetos:** en vez de `lugar` lleva `fisica`, `pila`, `muestra` o `conPersonaje: true`. Los números que salen tienen que ser verdad o decir claramente que son un ejemplo.
- **luz:** de 4 a 5 escenas, frases cortas. `tono` (0 a 3) elige el fondo: azul, rojizo, verde, morado.
- **caricatura:** `lugar: "rayos"` para el golpe fuerte; una o dos veces por video, no en todas.

## Qué no hace ninguno
Caras realistas, bocas que calcan cada sílaba (la boca se mueve al hablar, pero es aproximada), manos con dedos, planos desde atrás ni lugares reales reconocibles. Si la idea depende de eso, dilo antes de empezar.
