"""Sonido de las muestras «4 estilos» (11-dic-2026). Una sola línea de tiempo para los cuatro (REAL de comun/linea.js)
y una paleta sonora por estilo:
  papel  -> Jaunty Gumption (la del papel aprobado) + papel que se levanta, pops, clic, zumbido del aro, brillo.
  bloques-> George Street Shuffle (la de los bloques aprobados) + golpe de caída, pops, clic, zumbido, brillo.
  2d     -> Lofi suave (cuarto de noche) + efectos suaves: barrido de entrada, golpe grave al aterrizar, clic, zumbido.
  pixel  -> chiptune original sintetizado (la Librería no trae chiptune) + efectos de 8 bits también sintetizados.
Uso: python3 comun/sonido.py <papel|bloques|2d|pixel> [--sin-musica]  ->  out/<estilo>_sonido.wav (luego comun/master.py)."""
import os
import subprocess
import sys

import numpy as np

SR, DUR = 48000, 7.3
AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
UI = os.path.join(RAIZ, "..", "..", "assets", "sfx-ui")
LIB = os.path.expanduser("~/Documents/Libreria Edicion")
MUSICA = {
    "papel": f"{LIB}/01-musica/divertida/jaunty-gumption.mp3",
    "bloques": f"{LIB}/01-musica/divertida/george-street-shuffle_kevin-macleod.mp3",
    "2d": f"{LIB}/01-musica/calma-reflexiva/lofi-suave_instrumental.mp3",
}
# tiempos reales (iguales a comun/linea.js)
ARMA, PERSONA, APRIETA, PRENDE, SALTO = 0.15, 0.95, 2.2, 2.29, 5.09
REACCIONES = [3.62, 3.95, 4.27, 4.59, 4.91]
TEXTOS = [0.85, 4.95]


def leer(ruta, desde=0.0, largo=None):
    """Decodifica cualquier audio a estéreo float32 a 48 kHz."""
    cmd = ["ffmpeg", "-nostdin", "-v", "error", "-ss", str(desde), "-i", ruta]
    if largo:
        cmd += ["-t", str(largo)]
    crudo = subprocess.run(cmd + ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(crudo, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def estereo(mono):
    return np.stack([mono, mono], axis=1)


def normalizado(audio, ganancia):
    pico = np.abs(audio).max()
    return audio * (ganancia / pico) if pico > 0 else audio


def colocar(pista, audio, t):
    i = int(t * SR)
    a, b = max(0, i), min(len(pista), i + len(audio))
    if b > a:
        pista[a:b] += audio[a - i:b - i]


# ---------- sintetizadores ----------
def zumbido():
    """El aro de luz al prenderse: zumbido corto que parpadea igual que el destello del video."""
    tt = np.arange(int(0.5 * SR)) / SR
    tono = np.sin(2 * np.pi * 120 * tt) * 0.5 + np.sin(2 * np.pi * 240 * tt) * 0.3 + np.sin(2 * np.pi * 360 * tt) * 0.15
    parpadeo = np.where((tt < 0.05) | (tt > 0.09), 1.0, 0.15)
    return estereo(tono * parpadeo * np.exp(-tt * 5) * np.minimum(1, tt / 0.004))


def nota(m):
    return 440 * 2 ** ((m - 69) / 12)


def pulso(f, dur, ciclo=0.5, caida=6.0):
    tt = np.arange(int(SR * dur)) / SR
    onda = np.where((tt * f) % 1 < ciclo, 1.0, -1.0)
    return onda * np.minimum(1, tt / 0.003) * np.exp(-tt * caida) * np.minimum(1, (dur - tt) / 0.005)


def barrido(f0, f1, dur, ciclo=0.5):
    """Nota de 8 bits que sube o baja de tono (salto, caída)."""
    tt = np.arange(int(SR * dur)) / SR
    fase = np.cumsum(f0 * (f1 / f0) ** (tt / dur)) / SR
    return np.where(fase % 1 < ciclo, 1.0, -1.0) * np.minimum(1, tt / 0.003) * np.minimum(1, (dur - tt) / 0.01)


def ruido8(dur, caida):
    m = int(SR * dur)
    rng = np.random.default_rng(7)
    bloques = np.repeat(rng.choice([-1.0, 1.0], m // 6 + 1), 6)[:m]
    return bloques * np.exp(-np.arange(m) / SR * caida)


def secuencia(notas, paso, dur, ciclo=0.5):
    sal = np.zeros(int(SR * (paso * len(notas) + dur)))
    for k, m in enumerate(notas):
        colocar(sal, pulso(nota(m), dur, ciclo), k * paso)
    return sal


def chiptune():
    """Original en La menor (Am-F-C-G) a 112 BPM: pulso 25 % melodía, 12.5 % arpegio, triángulo 4 bits, ruido LFSR."""
    tiempo = 60 / 112
    n = int(SR * DUR)
    mix = np.zeros(n)

    def triangulo(f, dur):
        tt = np.arange(int(SR * dur)) / SR
        tri = np.round((2 * np.abs(2 * ((tt * f) % 1) - 1) - 1) * 7) / 7
        return tri * np.minimum(1, tt / 0.003) * np.minimum(1, (dur - tt) / 0.01)

    acordes = [(57, [69, 72, 76]), (53, [69, 72, 77]), (48, [67, 72, 76]), (55, [67, 71, 74])]
    melodia = [76, None, 79, 76, 74, 72, None, 74, 76, None, 72, 69, 71, None, 74, 71]
    compas = 4 * tiempo
    for c in range(int(DUR / compas) + 1):
        raiz, arpe = acordes[c % 4]
        t0 = c * compas
        for k in range(8):
            colocar(mix, triangulo(nota(raiz + (12 if k % 2 else 0) - 12), tiempo / 2 * 0.9) * 0.32, t0 + k * tiempo / 2)
        for k in range(16):
            colocar(mix, pulso(nota(arpe[k % 3] + 12), tiempo / 4 * 0.8, 0.125, 2.2) * 0.07, t0 + k * tiempo / 4)
        for k in range(8):
            m = melodia[(c % 2) * 8 + k]
            if m:
                colocar(mix, pulso(nota(m), tiempo / 2 * 0.95, 0.25, 2.2) * 0.16, t0 + k * tiempo / 2)
        for k in range(4):
            colocar(mix, ruido8(0.12, 14) * np.linspace(1, 0, int(SR * 0.12)) * 0.22, t0 + k * tiempo)
            if k % 2:
                colocar(mix, ruido8(0.09, 40) * 0.16, t0 + k * tiempo)
    eco = mix.copy()
    for d, g in [(0.21, 0.32), (0.42, 0.14)]:
        s = int(d * SR)
        eco[s:] += mix[:-s] * g
    return estereo(eco)


# ---------- efectos por estilo ----------
def efectos(estilo):
    if estilo == "pixel":
        caen = [ARMA, ARMA + 0.1, ARMA + 0.3, ARMA + 0.55]
        lista = [(barrido(900, 300, 0.12, 0.25), t, 0.22) for t in caen]                   # cada pieza cae
        lista += [(barrido(700, 160, 0.16, 0.5) + ruido8(0.16, 25) * 0.6, PERSONA + 0.1, 0.34)]  # Abrahán aterriza
        lista += [(pulso(nota(84), 0.05, 0.5, 30), APRIETA, 0.3)]                           # botón
        lista += [(secuencia([72, 76, 79, 84], 0.04, 0.06), PRENDE, 0.28)]                  # se prende el aro
        lista += [(secuencia([83, 88], 0.06, 0.12, 0.5), t, 0.26) for t in REACCIONES]      # moneda por reacción
        lista += [(secuencia([76, 79, 88, 84, 86, 91], 0.07, 0.1, 0.25), SALTO, 0.34)]      # fanfarria del salto
        lista += [(barrido(400, 1200, 0.18, 0.25), SALTO, 0.2)]
        lista += [(secuencia([84, 86], 0.05, 0.05), t, 0.18) for t in TEXTOS]               # blip del texto
        return lista
    pop = leer(f"{UI}/pop.mp3")
    lista = [(leer(f"{UI}/click.mp3"), APRIETA, 0.4), (zumbido(), PRENDE, 0.2), (leer(f"{UI}/chime.mp3"), PRENDE + 0.05, 0.22)]
    lista += [(pop, t, 0.3 + 0.02 * i) for i, t in enumerate(REACCIONES)]
    lista += [(leer(f"{UI}/sparkle.mp3"), SALTO, 0.3)]
    lista += [(leer(f"{UI}/click-soft.mp3"), t, 0.22) for t in TEXTOS]
    if estilo == "papel":
        hoja = leer(f"{LIB}/02-sfx/papel/paper-flick.wav")
        lista += [(hoja, t + 0.05, 0.32) for t in (0.15, 0.45, 0.7)]                       # piezas que se levantan
        lista += [(hoja, PERSONA + 0.05, 0.32), (hoja, SALTO + 0.04, 0.26)]
    elif estilo == "bloques":
        lista += [(leer(f"{UI}/whoosh-short.mp3"), ARMA + 0.1, 0.28), (pop, 0.45, 0.22)]
        lista += [(leer(f"{UI}/impact-bass-1.mp3"), PERSONA + 0.12, 0.3)]
    elif estilo == "2d":
        lista += [(leer(f"{UI}/whoosh-short.mp3"), 0.05, 0.2)]                              # el cuarto se enciende
        lista += [(leer(f"{UI}/impact-bass-1.mp3"), PERSONA + 0.12, 0.32)]                  # Abrahán aterriza
    return lista


def musica(estilo):
    m = chiptune() if estilo == "pixel" else leer(MUSICA[estilo], 0.0, DUR)
    m = np.pad(m, ((0, max(0, int(DUR * SR) - len(m))), (0, 0)))[:int(DUR * SR)]
    tt = np.arange(len(m)) / SR
    return m * (np.minimum(1, tt / 0.2) * np.clip((DUR - tt) / 0.6, 0, 1))[:, None]


def mezcla(estilo, con_musica=True):
    pista = np.zeros((int(DUR * SR), 2))
    if con_musica:
        colocar(pista, normalizado(musica(estilo), 0.22), 0.0)
    for audio, t, ganancia in efectos(estilo):
        audio = audio if audio.ndim == 2 else estereo(audio)
        colocar(pista, normalizado(audio, ganancia), t)
    pista *= 0.7 / np.abs(pista).max()
    os.makedirs(os.path.join(RAIZ, "out"), exist_ok=True)
    salida = os.path.join(RAIZ, "out", f"{estilo}{'' if con_musica else '_efectos'}_sonido.wav")
    pcm = (np.clip(pista, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", salida],
                   input=pcm, check=True)
    print("sonido:", salida)


if __name__ == "__main__":
    mezcla(sys.argv[1], "--sin-musica" not in sys.argv)
