"""Sonido de la prueba pixel art: chiptune original sintetizado (la Librería no trae chiptune) + efectos.
Voces: pulso 25 % (melodía), pulso 12.5 % (arpegio), triángulo de 4 bits (bajo), ruido LFSR (batería), eco corto.
Efectos: viento de la Librería (03-ambientes) muy bajo, un "blip" de 8 bits por palabra del subtítulo.
Salida: out/prueba_sonido.wav (luego el master a -14 LUFS)."""
import os
import subprocess
import tempfile
VTMP = os.path.join(tempfile.mkdtemp(), "viento.wav")

import numpy as np
import soundfile as sf

SR, DUR, BPM = 48000, 7.0, 112
TIEMPO = 60 / BPM
n = int(SR * DUR)
t = np.arange(n) / SR
nota = lambda m: 440 * 2 ** ((m - 69) / 12)


def pulso(f, dur, ciclo, vol):
    tt = np.arange(int(SR * dur)) / SR
    onda = np.where((tt * f) % 1 < ciclo, 1.0, -1.0)
    env = np.minimum(1, tt / 0.004) * np.exp(-tt * 2.2)
    return onda * env * vol


def triangulo(f, dur, vol):
    tt = np.arange(int(SR * dur)) / SR
    tri = 2 * np.abs(2 * ((tt * f) % 1) - 1) - 1
    tri = np.round(tri * 7) / 7                      # 4 bits: escalones
    env = np.minimum(1, tt / 0.003) * np.minimum(1, (dur - tt) / 0.01)
    return tri * env * vol


def ruido(dur, vol, corto):
    m = int(SR * dur); reg, sal = 0x7FFF, np.empty(m)
    paso = 0
    for i in range(m):
        if i % 6 == 0:
            bit = (reg ^ (reg >> (6 if corto else 1))) & 1
            reg = (reg >> 1) | (bit << 14)
        sal[i] = 1.0 if reg & 1 else -1.0
    tt = np.arange(m) / SR
    return sal * np.exp(-tt * (40 if corto else 14)) * vol


def pon(pista, clip, seg):
    i = int(seg * SR); j = min(len(pista), i + len(clip))
    if j > i: pista[i:j] += clip[:j - i]


mix = np.zeros(n)
# progresión original en La menor: Am - F - C - G, un compás cada una
acordes = [(57, [69, 72, 76]), (53, [69, 72, 77]), (48, [67, 72, 76]), (55, [67, 71, 74])]
melodia = [76, None, 79, 76, 74, 72, None, 74, 76, None, 72, 69, 71, None, 74, 71]   # corcheas
compas = 4 * TIEMPO
for c in range(int(DUR / compas) + 1):
    raiz, arpe = acordes[c % 4]
    t0 = c * compas
    for k in range(8):                                          # bajo en corcheas, octava alterna
        pon(mix, triangulo(nota(raiz + (12 if k % 2 else 0) - 12), TIEMPO / 2 * 0.9, 0.32), t0 + k * TIEMPO / 2)
    for k in range(16):                                         # arpegio en semicorcheas
        pon(mix, pulso(nota(arpe[k % 3] + 12), TIEMPO / 4 * 0.8, 0.125, 0.07), t0 + k * TIEMPO / 4)
    for k in range(8):                                          # melodía
        m = melodia[(c % 2) * 8 + k]
        if m: pon(mix, pulso(nota(m), TIEMPO / 2 * 0.95, 0.25, 0.16), t0 + k * TIEMPO / 2)
    for k in range(4):                                          # bombo (ruido largo grave) y caja
        pon(mix, ruido(0.12, 0.22, False) * np.linspace(1, 0, int(SR * 0.12)), t0 + k * TIEMPO)
        if k % 2: pon(mix, ruido(0.09, 0.16, True), t0 + k * TIEMPO)
    for k in range(8):
        pon(mix, ruido(0.03, 0.05, True), t0 + k * TIEMPO / 2 + TIEMPO / 4)
# eco corto estilo consola (dos repeticiones)
eco = mix.copy()
for d, g in [(0.21, 0.32), (0.42, 0.14)]:
    s = int(d * SR); eco[s:] += mix[:-s] * g
mix = eco
# arranque y cierre
mix[:int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR)); cola = int(0.5 * SR); mix[-cola:] *= np.linspace(1, 0, cola)

# blips de 8 bits por palabra (mismos tiempos que PALABRAS en escena.js)
for seg, m in [(0.5, 84), (0.9, 86), (1.25, 88), (1.6, 91)]:
    pon(mix, pulso(nota(m), 0.07, 0.5, 0.18), seg)
# viento suave de la Librería
viento = os.path.expanduser("~/Documents/Libreria Edicion/03-ambientes/1-viento-fuerte.mp3")
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", viento, "-t", str(DUR), "-ac", "1", "-ar", str(SR), VTMP], check=True)
v, _ = sf.read(VTMP); v = np.pad(v, (0, max(0, n - len(v))))[:n]
mix += v / (np.abs(v).max() + 1e-9) * 0.05

os.makedirs("out", exist_ok=True)
mix = mix / np.abs(mix).max() * 0.7
sf.write("out/prueba_sonido.wav", np.stack([mix, mix], 1), SR)
print("out/prueba_sonido.wav")
