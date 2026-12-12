"""Voz de la prueba de bloques (voz de la Mac, SOLO prueba interna). Recorta el silencio de cada frase, la pone en su
segundo, y saca dos cosas para la escena: la apertura de boca por cuadro (envolvente de la voz) y los tiempos de cada
palabra (mlx-whisper turbo sobre la pista armada, para que el subtitulo siga lo que de verdad suena).
Uso: python3 armar_voz.py  ->  out/voz.wav + escena/datos.js"""
import json
import os
import subprocess

import numpy as np

SR, DUR, FPS = 48000, 9.0, 30
AQUI = os.path.dirname(os.path.abspath(__file__))
FRASES = [("l1", 0.9, "Ok... hoy sí grabo."), ("l2", 3.85, "¡Hola a todos!"),
          ("l3", 5.2, "¿En serio? ¿Tantos?"), ("l4", 7.0, "¡Sí funcionó!")]
WHISPER = os.path.expanduser("~/Library/Python/3.9/bin/mlx_whisper")


def leer_recortado(nombre):
    filtro = ("silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
              "silenceremove=start_periods=1:start_threshold=-45dB,areverse")
    crudo = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", os.path.join(AQUI, "voz", nombre + ".wav"),
                            "-af", filtro, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                           capture_output=True, check=True).stdout
    return np.frombuffer(crudo, dtype=np.float32)


def apertura_por_cuadro(pista):
    """RMS en ventanas de un cuadro, suavizado y llevado a 0..1 (0 = boca cerrada)."""
    n = int(DUR * FPS)
    rms = np.array([np.sqrt(np.mean(pista[int(i / FPS * SR):int((i + 1) / FPS * SR)] ** 2) + 1e-12) for i in range(n)])
    db = 20 * np.log10(rms)
    abre = np.clip((db + 42) / 26, 0, 1)
    suave = np.convolve(abre, [0.25, 0.5, 0.25], mode="same")
    return [round(float(v), 3) for v in suave]


def palabras(ruta):
    salida = os.path.join(AQUI, "out")
    subprocess.run([WHISPER, ruta, "--model", "mlx-community/whisper-large-v3-turbo", "--language", "es",
                    "--word-timestamps", "True", "--output-format", "json", "--output-dir", salida],
                   check=True, capture_output=True)
    datos = json.load(open(os.path.join(salida, "voz.json")))
    return [{"t0": round(w["start"], 2), "t1": round(w["end"], 2), "p": w["word"].strip()}
            for s in datos["segments"] for w in s["words"]]


def main():
    pista = np.zeros(int(DUR * SR), dtype=np.float32)
    tiempos = []
    for nombre, t, texto in FRASES:
        voz = leer_recortado(nombre)
        voz = voz / np.abs(voz).max() * 0.8
        i = int(t * SR)
        pista[i:i + len(voz)] += voz[:len(pista) - i]
        tiempos.append({"t0": t, "t1": round(t + len(voz) / SR, 2), "texto": texto})
    ruta = os.path.join(AQUI, "out", "voz.wav")
    pcm = (np.clip(pista, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", ruta],
                   input=pcm, check=True)
    datos = {"frases": tiempos, "boca": apertura_por_cuadro(pista), "palabras": palabras(ruta)}
    with open(os.path.join(AQUI, "escena", "datos.js"), "w") as f:
        f.write("// generado por armar_voz.py: no editar a mano\nexport const VOZ = " + json.dumps(datos, ensure_ascii=False) + ";\n")
    for fr in tiempos:
        print(f'{fr["t0"]:.2f}-{fr["t1"]:.2f}  {fr["texto"]}')
    print("whisper:", " ".join(f'{w["p"]}({w["t0"]})' for w in datos["palabras"]))


if __name__ == "__main__":
    main()
