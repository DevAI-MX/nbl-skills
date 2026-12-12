"""Sonido de la prueba de bloques: voz (Mac, solo prueba interna) protagonista, musica baja que se agacha cuando
habla y efectos en el cuadro exacto de cada accion (tiempos de escena/escena.js: T y SALIDAS).
Imprime la mezcla medida: musica contra voz y cada efecto contra la musica en su instante.
Uso: python3 sonido.py  ->  out/bloques_sonido.wav ; luego python3 master.py bloques"""
import os
import subprocess

import numpy as np

SR, DUR = 48000, 9.0
AQUI = os.path.dirname(os.path.abspath(__file__))
UI = os.path.join(AQUI, "..", "..", "assets", "sfx-ui")
MUSICA = os.path.expanduser("~/Documents/Libreria Edicion/01-musica/divertida/george-street-shuffle_kevin-macleod.mp3")
APRIETA, PRENDE, SALTO = 3.45, 3.55, 6.6
TARJETAS = [5.0, 5.35, 5.7, 6.05, 6.4]
MUSICA_BAJO_VOZ_DB = 18
EFECTO_BAJO_VOZ_DB = {"aterriza": 6, "aro": 8}   # los demas, 9 dB bajo la voz en su parte mas fuerte


def leer(ruta, desde=0.0, largo=None):
    cmd = ["ffmpeg", "-nostdin", "-v", "error", "-ss", str(desde), "-i", ruta]
    if largo:
        cmd += ["-t", str(largo)]
    crudo = subprocess.run(cmd + ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(crudo, dtype=np.float32).reshape(-1, 2).copy()


def rms_db(a):
    return 20 * np.log10(np.sqrt(np.mean(a ** 2)) + 1e-12)


def fuerte_db(a):
    """RMS de la ventana de 50 ms mas fuerte: lo que el oido percibe de un efecto corto."""
    v = int(0.05 * SR)
    return max(rms_db(a[i:i + v]) for i in range(0, max(1, len(a) - v), v // 2))


def colocar(pista, audio, t):
    i = int(t * SR)
    a, b = max(0, i), min(len(pista), i + len(audio))
    if b > a:
        pista[a:b] += audio[a - i:b - i]


def zumbido():
    tt = np.arange(int(0.5 * SR)) / SR
    tono = np.sin(2 * np.pi * 120 * tt) * 0.5 + np.sin(2 * np.pi * 240 * tt) * 0.3 + np.sin(2 * np.pi * 360 * tt) * 0.15
    parpadeo = np.where((tt < 0.05) | (tt > 0.1), 1.0, 0.2)
    s = tono * parpadeo * np.exp(-tt * 5) * np.minimum(1, tt / 0.004)
    return np.stack([s, s], axis=1)


def efectos():
    pop = leer(f"{UI}/pop.mp3")
    lista = [("cae", leer(f"{UI}/whoosh-short.mp3"), 0.02), ("aterriza", leer(f"{UI}/impact-bass-1.mp3"), 0.28),
             ("tripie", pop, 0.36), ("aprieta", leer(f"{UI}/click.mp3"), APRIETA),
             ("aro", zumbido(), PRENDE), ("aro-brillo", leer(f"{UI}/chime.mp3"), PRENDE + 0.05)]
    lista += [(f"tarjeta{i + 1}", pop, t) for i, t in enumerate(TARJETAS)]
    lista.append(("salto", leer(f"{UI}/sparkle.mp3"), SALTO))
    return lista


def main():
    n = int(DUR * SR)
    voz = leer(os.path.join(AQUI, "out", "voz.wav"))[:n]
    voz = np.pad(voz, ((0, n - len(voz)), (0, 0)))
    activa = np.abs(voz[:, 0]) > 0.02
    # envolvente de la voz suavizada (ataque 40 ms, caida 400 ms) para agachar la musica cuando habla
    env = np.convolve(activa.astype(float), np.ones(int(0.4 * SR)) / int(0.4 * SR), mode="same") > 0.02
    agacha = np.convolve(env.astype(float), np.ones(int(0.08 * SR)) / int(0.08 * SR), mode="same")
    m = leer(MUSICA, 0.0, DUR)[:n]
    m = np.pad(m, ((0, n - len(m)), (0, 0)))
    tt = np.arange(n) / SR
    m *= (np.minimum(1, tt / 0.3) * np.clip((DUR - tt) / 0.8, 0, 1))[:, None]
    voz_db = rms_db(voz[activa])
    m *= 10 ** ((voz_db - MUSICA_BAJO_VOZ_DB - rms_db(m)) / 20)
    m *= (1 - 0.3 * agacha)[:, None]                         # -3 dB mas mientras habla
    pista = voz + m
    print(f"voz {voz_db:.1f} dB RMS; musica bajo la voz mientras habla: {voz_db - rms_db(m[activa]):.1f} dB")
    musica_db_en = lambda t: rms_db(m[max(0, int(t * SR) - 2400):int(t * SR) + 4800])
    for nombre, audio, t in efectos():
        audio = audio * 10 ** ((voz_db - EFECTO_BAJO_VOZ_DB.get(nombre, 9) - fuerte_db(audio)) / 20)
        colocar(pista, audio, t)
        print(f"  {nombre:11s} {t:5.2f}s  efecto {fuerte_db(audio):6.1f} dB | voz {voz_db:.1f} | musica ahi {musica_db_en(t):6.1f} dB")
    pista *= 0.7 / np.abs(pista).max()
    salida = os.path.join(AQUI, "out", "bloques_sonido.wav")
    pcm = (np.clip(pista, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", salida], input=pcm, check=True)
    print("sonido:", salida)


if __name__ == "__main__":
    main()
