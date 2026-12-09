# Criterios de viralidad y métricas

Todo lo numérico de aquí está en código: `scripts/virales/seleccion.py` (con pruebas). Úsalo en vez de calcular a mano.

## Reels

| Caso | Regla | Función |
|---|---|---|
| Cuenta con menos de 50 mil seguidores | Vistas >= 10 veces sus seguidores | `es_viral()` |
| Cuenta con 50 mil seguidores o más | Más de 1,000,000 de vistas | `es_viral()` |
| Nivel S | Las dos a la vez: más de 1M y >= 10x. Se toman sin dudar. | `nivel()` |
| Nivel A | Más de 1M sin importar el tamaño de la cuenta. | `nivel()` |
| Nivel B | >= 10x sin llegar al millón. Solo si no se llena la cuota con S y A: `elegir_por_cuota()` pone S y A primero y marca el B que entra como relleno. | `nivel()` |
| Nivel 2 (rescate) | Umbral a la mitad (5x en cuentas chicas, más de 500 mil en grandes), **etiquetado como Nivel 2** y solo si no se llega a la cifra. | `es_viral_nivel_2()` |

El umbral es exacto: un 9.97x no es 10x. Nunca se baja un umbral en silencio; lo que entra por rescate lleva su
etiqueta en la tabla. Si la cuota no se llena, se entrega lo que hay y se dice cuántas búsquedas y cuántas cuentas se
revisaron (la skill base de investigación viral pide haber hecho 10 o más búsquedas y revisado 20 o más cuentas
antes de entregar menos de lo pedido).

Las vistas salen del payload de `/reels/` (`play_count`, que coincide con el contador de la miniatura); si no llegaron,
del contador visible convertido (`vistas_de()`). Las cuentas chicas con ratio alto son los hallazgos más valiosos:
prueban que el tema, no el creador, genera el alcance.

## Carruseles

Los carruseles no muestran vistas (una extensión que diga «Vistas: 0» da un dato falso). Tres maneras, según el encargo:

1. **Por likes, con equivalencia medida** (virales por nicho). Se calcula la mediana de vistas por like de los reels de
   la misma investigación (misma ventana, mismas cuentas o mismo nicho) y se multiplica:
   `alcance estimado = likes x mediana`. Luego se aplica la regla de reels. Se muestra la cifra exacta que se usó
   (por ejemplo «mediana 40.5 vistas por like, 214 reels»). Valores medidos en nichos de marketing, marca personal e
   IA: entre 40 y 52; mídela siempre, no la copies. `mediana_vistas_por_like()` y `carrusel_es_viral()`.
2. **Por comentarios, en cascada** (cuando el encargo es «los más comentados»): primero los de más de 1,000
   comentarios, luego más de 700, 500, 300 y 100, hasta juntar la cantidad pedida o, si no hay cantidad, el máximo
   posible. Se reporta en qué escalón entró cada uno. `cascada_comentarios()`.
3. **Carruseles de cuentas concretas** (censos y auditorías): likes y comentarios, las dos columnas.

## Parámetros de una investigación viral

Estos son los valores por omisión, confirmados por el dueño. La skill ya los trae: en el arranque se recitan y se
pregunta **una sola vez** si la persona quiere cambiar alguno. Lo que confirme (los de omisión o sus cambios) se guarda
en `~/.nbl-skills/investigador-contenido.md` y se recita antes de cada corrida.

- Plataforma: solo Instagram.
- Ventana: últimos 3 meses (para noticias, unos pocos días).
- Cantidad e idiomas: 50 reels, 25 en inglés, 15 en portugués y 10 en español, en ese orden. En `config.json`:
  `"cuotas": {"en": 25, "pt": 15, "es": 10}`.
- Criterio de reel: la tabla de arriba (menos de 50 mil seguidores, vistas de al menos 10 veces sus seguidores; 50 mil
  o más, más de 1 millón de vistas).
- Máximo 3 piezas por cuenta (`tope_por_cuenta()`).
- Carruseles: el umbral sale de los likes con la mediana de vistas por like de los reels de la misma investigación
  (sección Carruseles). Cuántos van por omisión: **[PENDIENTE]**. Es un solo parámetro,
  `CARRUSELES_APARTE_POR_IDIOMA` en `scripts/virales/pasos.py` (en `config.json`: `carruseles_aparte_por_idioma`).
  Mientras siga pendiente, pregúntalo; sin ese dato el paso se detiene con un mensaje.
- Excluir: lujo como estilo de vida, memes y humor del nicho, contenido dirigido a una audiencia que no es el avatar de
  la persona y lo que esté fuera del nicho. Los recortes de pódcast sí cuentan.
- Likes mínimos en la búsqueda para escanear una cuenta: 1,000.
- Si una cuenta sube el mismo video varias veces (con vistas distintas), se cuenta una vez.
- Las cuentas oficiales de las marcas que se buscan (por ejemplo la cuenta de una app cuando buscas esa app) se
  excluyen y se reportan aparte.

## Idiomas: reglas duras

Se cumplen siempre; el código las hace cumplir (`seleccion.py`, `pasos.py`, `carruseles.py`) y se detiene con un
mensaje si algo no cuadra.

1. Solo inglés (`en`), portugués (`pt`) y español (`es`). Idiomas, orden y cuota se fijan en el arranque y se guardan;
   nunca se arranca una investigación viral sin tenerlos confirmados.
2. Cada pieza lleva su campo `idioma` (`en`, `pt` o `es`), decidido por el idioma del contenido (caption, audio o texto
   en pantalla), no por el país de la cuenta. Lo que no está en ninguno de los tres se marca `otro` y no entra. Una
   pieza sin idioma o con otro valor detiene la corrida (`IdiomaInvalido`).
3. Si la cuota de un idioma no se llena, `elegir_por_cuota()` completa con el primer idioma de la lista y con ningún
   otro; si tampoco alcanza, la lista sale corta. Las que completan salen con `completa_faltante` y se reporta con
   números («faltaron 4 en español; se completaron con inglés»).
4. El documento final trae el conteo por idioma (`pasos.py documento` lo escribe bajo la tabla).
5. Las búsquedas de cada idioma usan términos del nicho propios de ese idioma, de 2 palabras (con 3 o más el buscador
   devuelve 0). No se traduce palabra por palabra: se usa como lo dice la gente de ese idioma.
6. Los ganchos se citan en su idioma original. Si se traducen, la traducción va aparte y marcada como traducción.

## Competidores

Se ordenan por **tasa de interacción**, no por seguidores (cuentas grandes apagadas contra chicas calientes). Se marcan
las cuentas que ocultan likes.

## Comentarios: canje contra conversación

El «comenta X y te mando» infla los comentarios sin medir comunidad. Se separa siempre el lead magnet de la
conversación real y se clasifica **leyendo los comentarios, no solo el caption**: en una corrida de referencia, el 30%
de las piezas que no pedían palabra en el caption la pedían dentro del video o en la última lámina. Comentarios altos
con likes bajos suelen ser canje; para saber qué gusta, pesan más los likes; para saber qué duele, se leen los
comentarios que no son canje. `scripts/virales/comentarios.py` muestra la palabra más repetida y su proporción para
ayudar a leer. Comentarios en 0 cuando el creador los pide: probablemente ocultos o desactivados (`minfo.mjs` trae
`comments_disabled`).

## Motores de viralidad (para la tabla de temas)

Cada tema repetido lleva su motor: **validación** («por fin alguien lo dijo»), **revelación** («no sabía que esto era
la causa»), **miedo o urgencia** («esto te puede pasar»), **controversia** («el debate que todos tienen»),
**empoderamiento** («esto es exactamente lo que hay que hacer») o **identidad** («esto soy yo»).

## Fechas y seguidores

- Los seguidores que se leen son los de hoy, no los del día en que se publicó: avísalo en piezas viejas.
- La fecha que se calcula desde el id (`fecha_de_pk()`) es la de subida y puede adelantarse días a la publicación:
  confirma con `taken_at` (`fecha_de_publicacion()` ya lo prefiere). Trabaja en UTC.

## Formato de entrada de `seleccion.py`

Funciones puras, sin red ni archivos. Esperan un escaneo por cuenta como el que escribe `ig/batchscan.mjs`:

```json
{"handle": "cuenta", "followers": 12000,
 "items": [{"code": "ABC123", "pk": "<id numérico de la publicación>", "type": "clips",
            "play_count": 150000, "vistas_visibles": 150000, "like_count": 3200, "comment_count": 140,
            "taken_at": "<segundos unix>", "caption": "...", "thumb": "url"}]}
```

`type` es `clips` para reels y `carousel_container` para carruseles (estos llevan `slides` y no `play_count`). Para
cuotas por idioma, cada pieza necesita un campo `idioma` (`en`, `pt` o `es`; `otro` si no es ninguno) que pone la
clasificación; sin él, la selección falla en vez de descartar la pieza en silencio.
