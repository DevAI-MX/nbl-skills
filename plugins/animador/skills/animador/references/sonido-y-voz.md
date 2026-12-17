# Música, efectos y voz

## Música
Pregunta una vez y guárdalo en `animador.md`:
1. **Hecha por código** (por omisión). Seis: alegre, tranquila, tension, inspira, juego, misterio. No tiene dueño ni permiso que pedir. El tono y el arranque cambian con cada guion. Es sencilla a propósito: acompaña.
2. **De su carpeta.** `"musica": "/ruta/cancion.mp3"` y `"musica_licencia": "Epidemic Sound, plan personal"`. Si no sabe de dónde salió, no la uses.
3. **Sin música.** `"musica": "no"`.

Si quiere un audio de tendencia, entrega el video sin música y que lo agregue desde la app: ahí sí tiene permiso.

## Efectos
También por código, y caen solos en su momento: cambio de escena, palomita, mensaje, moneda, celebración. Con voz bajan de volumen. `sonidos` agrega otros.

## Su voz grabada
1. Dile cómo: celular a un palmo, cuarto con cortinas o ropa, leer de corrido, dejar un segundo callado al inicio.
2. `animador.mjs voz escuchar <carpeta> --audio <archivo>` copia la grabación, escribe cada palabra con su segundo y te la enseña.
3. **Lee todo y compara con su guion.** Whisper se equivoca con nombres y marcas: corrige la palabra en `voz.json` sin mover los tiempos. Si cambió algo importante, pregúntale qué dijo.
4. Escribe `cuando` en cada escena con palabras que sí están en `voz.json`.
Si trae silencios, muletillas o varias tomas, primero va con `editor-dopaminico`: «Límpiame esta grabación».

## Su voz en ElevenLabs (opcional)
**Estado: SIN PROBAR con una cuenta real.** Está probado contra un servidor de mentira. Dilo la primera vez.

La cuenta, el plan y el gasto son de la persona. La voz se elige o se clona en la página de ElevenLabs; aquí solo se usa la que ya aprobó.

- **Camino A, su llave.** Ella misma la pone en la variable `ELEVENLABS_API_KEY` de su computadora. Nunca se la pidas en el chat ni la escribas en un archivo.
  Cómo la pone (dale estos pasos tal cual):
  - Saca la llave en elevenlabs.io → *Developers* → *API Keys* → *Create API Key*. Basta con el permiso de *Text to Speech*; si la página deja ponerle límite de créditos, que se lo ponga.
  - **Mac:** en la Terminal escribe `read -rs "k?Pega tu llave y da Enter: "; echo "export ELEVENLABS_API_KEY=$k" >> ~/.zshrc; unset k`. Pega la llave (no se ve al pegarla) y da Enter.
  - **Windows:** *Inicio* → «variables de entorno» → *Editar las variables de entorno de esta cuenta* → *Nueva*. Nombre: `ELEVENLABS_API_KEY`. Valor: su llave. *Aceptar*.
  - Cierra y vuelve a abrir Claude Code o Codex para que la vea. Revísalo con `animador.mjs entorno`: dice si la llave está, sin mostrarla.
  - Si la llave se filtra, que la borre en la misma página y saque otra.
  Licencia: el plan gratis de ElevenLabs no permite uso comercial; para un video de marca o de un cliente necesita un plan pagado. El acento sale de la voz que elija, no de un ajuste.
  1. Escribe el texto en `voz.txt`.
  2. `animador.mjs voz estimar <carpeta>` dice cuántos caracteres son.
  3. Díselo: «Esto gasta 312 caracteres de tu plan. ¿Lo genero?» **Espera el sí.** Cada repetición vuelve a gastar.
  4. `animador.mjs voz generar <carpeta> --voz <id> --confirmo 312`. Sin el número exacto, no corre. Deja `voz.mp3` y `voz.json`.
- **Camino B, conector oficial** de ElevenLabs, sin manejar llaves. Si no lo tiene, en Claude Code se instala con la [guía de ElevenLabs](https://github.com/elevenlabs/plugin/blob/main/INSTALL.md) y ella aprueba el acceso en su navegador.
  1. Escribe el texto en `voz.txt` y corre `voz estimar`.
  2. La voz sale de `creative_list_voices`; nunca inventes el id.
  3. **El conector genera varias versiones si no le dices otra cosa, y todas se cobran.** Pide siempre `generations_count: 1`.
  4. Pide primero el precio con `estimate_only: true`, díselo y **espera el sí**. Después llama a `creative_generate_speech` una sola vez: si tarda, consulta el estado; volver a llamarla cobra otra vez.
  5. Guarda el audio como `voz.mp3` en la carpeta y corre `voz escuchar`.

Clonar la voz de alguien más necesita su permiso por escrito. Números y precios van escritos con letra en `voz.txt`.

## El sonido final
El programa deja −14 LUFS y pico máximo de −1 dB, medido sobre el archivo ya terminado. Eso dice que el volumen está bien, no que la música guste: **pídele a la persona que lo escuche**.
