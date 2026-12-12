"""Sonido de las pruebas de estilo 3D: musica baja (jaunty-gumption, Kevin MacLeod) y efectos en el cuadro exacto
de cada accion. Los tiempos salen de demo/escena.js (objeto T y SALIDAS). El master final (-14 LUFS, pico <= -1 dBTP) lo hace mezclar().
Uso: python3 sonido.py <papel|libreta|miniatura>  ->  out/<estilo>_sonido.wav"""
import os
import subprocess
import sys

import numpy as np

SR = 48000
DUR = 9.0
AQUI = os.path.dirname(os.path.abspath(__file__))
UI = os.path.join(AQUI, "..", "..", "assets", "sfx-ui")
LIB = os.path.expanduser("~/Documents/Libreria Edicion/02-sfx")
MUSICA = os.path.expanduser("~/Documents/Libreria Edicion/01-musica/divertida/jaunty-gumption.mp3")
APRIETA, PRENDE = 3.45, 3.55
TARJETAS = [5.0, 5.35, 5.7, 6.05, 6.4]
SALTO = 6.6


def leer(ruta, desde=0.0, largo=None):
    """Decodifica cualquier audio a estereo float32 a 48 kHz."""
    cmd = ["ffmpeg", "-nostdin", "-v", "error", "-ss", str(desde), "-i", ruta]
    if largo:
        cmd += ["-t", str(largo)]
    crudo = subprocess.run(cmd + ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(crudo, dtype=np.float32).reshape(-1, 2).copy()


def normalizado(audio, ganancia):
    pico = np.abs(audio).max()
    return audio * (ganancia / pico) if pico > 0 else audio


def colocar(pista, audio, t, alinear="inicio"):
    """Pone el efecto por su INICIO (clics) o por su PICO (barridos) en el segundo t."""
    desfase = int(np.argmax(np.abs(audio).max(axis=1))) if alinear == "pico" else 0
    i = int(t * SR) - desfase
    a, b = max(0, i), min(len(pista), i + len(audio))
    if b > a:
        pista[a:b] += audio[a - i:b - i]


def zumbido():
    """El aro de luz al prenderse: un zumbido corto que parpadea con el destello."""
    tt = np.arange(int(0.5 * SR)) / SR
    tono = np.sin(2 * np.pi * 120 * tt) * 0.5 + np.sin(2 * np.pi * 240 * tt) * 0.3 + np.sin(2 * np.pi * 360 * tt) * 0.15
    parpadeo = np.where((tt < 0.06) | ((tt > 0.11) & (tt < 0.16)) | (tt > 0.21), 1.0, 0.15)
    sonido = tono * parpadeo * np.exp(-tt * 5) * np.minimum(1, tt / 0.004)
    return np.stack([sonido, sonido], axis=1)


def efectos(estilo):
    pop = leer(f"{UI}/pop.mp3")
    lista = []
    if estilo.startswith("papel"):
        for t in (0.15, 0.45, 0.7, 0.95):                     # cada carta se levanta del libro
            lista.append((leer(f"{LIB}/papel/paper-flick.wav"), t + 0.05, 0.32, "inicio"))
    else:
        lista.append((leer(f"{UI}/whoosh-short.mp3"), 0.35, 0.28, "inicio"))   # la figura cae a su lugar
        lista.append((pop, 0.6, 0.22, "inicio"))
    lista += [
        (leer(f"{UI}/click.mp3"), APRIETA, 0.4, "inicio"),                     # aprieta grabar
        (zumbido(), PRENDE, 0.2, "inicio"),                                    # se prende el aro
        (leer(f"{UI}/chime.mp3"), PRENDE + 0.05, 0.22, "inicio"),
    ]
    for i, t in enumerate(TARJETAS):                                          # cada reaccion que sale del celular
        lista.append((pop, t, 0.3 + 0.02 * i, "inicio"))
    lista.append((leer(f"{UI}/sparkle.mp3"), SALTO, 0.3, "inicio"))           # salto de festejo
    if estilo.startswith("papel_v3"):                                         # giro de papel en el aire
        lista.append((leer(f"{LIB}/papel/paper-flick.wav"), SALTO + 0.04, 0.26, "inicio"))
    return lista


def musica():
    m = leer(MUSICA, 0.0, DUR)
    tt = np.arange(len(m)) / SR
    env = np.minimum(1, tt / 0.25) * np.clip((DUR - tt) / 0.8, 0, 1)
    return m * env[:, None]


def mezcla(estilo):
    pista = np.zeros((int(DUR * SR), 2), dtype=np.float64)
    colocar(pista, normalizado(musica(), 0.22), 0.0)
    for audio, t, ganancia, alinear in efectos(estilo):
        colocar(pista, normalizado(audio, ganancia), t, alinear)
    pista *= 0.7 / np.abs(pista).max()
    salida = os.path.join(AQUI, "out", f"{estilo}_sonido.wav")
    pcm = (np.clip(pista, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", salida],
                   input=pcm, check=True)
    print("sonido:", salida)


if __name__ == "__main__":
    mezcla(sys.argv[1])
