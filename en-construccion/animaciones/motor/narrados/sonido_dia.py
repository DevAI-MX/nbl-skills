"""Sonido de los animados narrados del 19 al 24 (11-dic). La voz limpia de Abrahán manda; la música va baja y se
agacha cuando él habla (mismo método que «7 comandos», aprobado); cada momento de la escena lleva su efecto.
Los momentos salen de la escena (window.MOMENTOS, vía momentos.mjs -> out/momentos/<carpeta>.json), así que el
efecto cae en la palabra exacta del audio real.

Música (sin letra; revisado con whisper el 11-dic: «After Dark» y «Test and Rec» traen letra y quedaron fuera):
  sábado, martes, jueves (Papel) -> going-quietly, la del Papel narrado aprobado («7 comandos»)
  domingo (pluma, @bythegenmedia) -> sin música: la referencia no trae
  lunes (barbería, @fvayas)      -> lofi suave instrumental (cama tranquila, como la referencia)
  miércoles (Claude, @davidmadrazo.ia) -> paris (la de huella espectral más cercana a la de la referencia)

Uso: python3 sonido_dia.py <carpeta> [--voz <dia-variante>] [--musica <ruta>] [--salida <wav>] [--medir]
     p. ej. python3 sonido_dia.py sabado19   ->  out/sabado19_sonido.wav   (master: python3 master.py sabado19)"""
import argparse
import json
import os
import subprocess

import numpy as np

SR = 48000
AQUI = os.path.dirname(os.path.abspath(__file__))
LIB = os.path.expanduser("~/Documents/Libreria Edicion")
UI = os.path.join(AQUI, "..", "..", "assets", "sfx-ui")
SFX = f"{LIB}/02-sfx"
VOZ_DE = {"sabado19": "sabado-19", "domingo20": "domingo-20", "lunes21": "lunes-21", "martes22": "martes-22",
          "miercoles23": "miercoles-23", "jueves24": "jueves-24"}
MUSICA_DE = {
    "sabado19": f"{LIB}/01-musica/emocional/every-living-breathing-moment.m4a",   # 11-dic: upbeat-funk-jazz vetada; versión normal, instrumental (revisado con whisper)
    "martes22": f"{LIB}/01-musica/divertida/vintage-cartoon-jazz-orchestra-by-mokkamusic-paper-kites.mp3",   # 11-dic: going-quietly vetada
    "jueves24": f"{LIB}/01-musica/romantica-sensual/smooth-jazz-ballad_backing-track-in-dm.mp3",   # 11-dic: going-quietly vetada
    "domingo20": f"{LIB}/01-musica/romantica-sensual/alex-morgan-jazz-midnight-club-music.mp3",   # 11-dic: pidió música en el domingo
    "lunes21": f"{LIB}/01-musica/calma-reflexiva/lofi-suave_instrumental.mp3",
    "miercoles23": f"{LIB}/01-musica/curiosidad/paris.mp3",
}
MUSICA_NIVEL, AGACHE = 0.16, 0.55
NIVEL_DE = {"lunes21": 0.26, "miercoles23": 0.19, "sabado19": 0.195, "jueves24": 0.26}   # pistas con más picos: se suben para quedar a ~-18 dB de la voz
SONIDOS = {
    "pop": f"{UI}/pop.mp3", "click": f"{UI}/click.mp3", "whoosh": f"{UI}/whoosh.mp3", "wsh": f"{UI}/whoosh-short.mp3",
    "sparkle": f"{UI}/sparkle.mp3", "tecla": f"{UI}/key-press.mp3", "teclear": f"{SFX}/escritura-marcador/typing.mp3",
    "notif": f"{UI}/notification.mp3", "error": f"{UI}/error.mp3", "papel": f"{SFX}/papel/paper-flick.wav",
    "plumon": f"{SFX}/escritura-marcador/marker-line.wav", "suave": f"{UI}/click-soft.mp3",
    "caida": f"{SFX}/impactos-booms/heavy-object-hit-and-body-thud.mp3", "sello": f"{SFX}/golpes-punch/punch-quick-slap.wav",
    "reloj": f"{SFX}/reloj-tiempo/clock-ticking-fast.mp3", "rasgar": f"{SFX}/papel/paper-tear.wav",
    "ladra": f"{SFX}/varios/small-dog-bark.mp3",   # 12-dic: el perro del taller (sábado)
}
# (sonido, retraso s, ganancia de pico contra la voz a 0.89, largo máximo s). Un momento puede llevar varios.
P, W, C, S, PA = ("pop", 0, 0.24, 0.5), ("wsh", 0, 0.20, 0.6), ("click", 0, 0.30, 0.5), ("sparkle", 0.05, 0.13, 0.9), ("papel", 0, 0.26, 0.6)
CTA = [W, ("click", 0.0, 0.0, 0.0)]
CIERRE = {"cta": [("whoosh", 0, 0.22, 1.0), PA], "comenta": [C, ("pop", 0.1, 0.24, 0.5)]}
EFECTOS = {
    "sabado19": {"ladra": [("ladra", 0, 0.12, 0.8)], "ves": [W], "guardas": [C], "otro": [W], "tambien": [C], "abres": [C], "hola": [("teclear", 0, 0.16, 0.7)],
                 "viendo": [("reloj", 0.3, 0.14, 1.4)], "semana": [("rasgar", 0, 0.16, 1.4)], "sello": [("sello", 0, 0.24, 0.5)], "aver": [("whoosh", 0, 0.22, 1.0)], "problema": [P], "toda": [W], "derrumbe": [("caida", 0, 0.26, 1.2)],
                 "haz": [P], "piensa": [P], "contestar": [PA], "escribir": [PA], "cotiza": [PA], "una": [S, P],
                 "estaSem": [W], "pides": [("tecla", 0, 0.16, 0.3), C], "corriges": [("plumon", 0, 0.18, 0.8)], "ojo": [P],
                 "empieces": [P], "porque": [W], "carpeta": [PA], **CIERRE},
    "domingo20": {"vendeme": [P], "escena": [("whoosh", 0, 0.22, 1.0)], "error": [P], "toman": [W], "bonita": [P],
                  "suaveT": [P], "monton": [P], "mientras": [W], "menos": [("suave", 0, 0.24, 0.4)], "pelicula": [("whoosh", 0, 0.22, 1.0)],
                  "pide": [P], "servilleta": [PA], "busca": [("suave", 0, 0.22, 0.4)], "noTiene": [P], "justo": [S],
                  "falta": [P], "secreto": [("whoosh", 0, 0.22, 1.0)], "fue": [P], "redes": [W], "presumen": [P],
                  "bueno": [P], "servicio": [P], "tuEres": [P], "primero": [W], "reflejado": [S], "faltaB": [P],
                  "nadie": [P], "sigueme": [W], "contenido": [C, ("pop", 0.1, 0.24, 0.5)]},
    "lunes21": {"nunca": [P], "precios": [("suave", 0, 0.26, 0.4)], "uno": [W, P], "permiso": [P], "colonia": [W],
                "sabe": [P], "dos": [W, P], "pondria": [P], "corteC": [("tecla", 0, 0.16, 0.3)], "llega": [("notif", 0, 0.18, 1.0)],
                "aparta": [C], "tres": [W, P], "cancele": [("suave", 0, 0.26, 0.4)], "manda": [W], "libero": [("notif", 0, 0.18, 1.0)],
                "primero": [C], "queda": [P], "porque": [W], "llena": [S], "mandalo": [W, ("click", 0.75, 0.30, 0.5)]},
    "martes22": {"frase": [("teclear", 0, 0.14, 2.5)], "si": [P], "suenas": [P], "aver": [("whoosh", 0, 0.22, 1.0)],
                 "pides": [("teclear", 0, 0.14, 0.9)], "bonito": [P], "ayer": [W], "mismo": [P], "todos": [PA], "noes": [P],
                 "piense": [P], "ordenar": [S], "casos": [P], "opiniones": [P], "ves": [P], "hablas": [P], "simple": [W],
                 "tres": [("plumon", 0, 0.18, 1.2)], "luego": [S], "ojo": [P], "yo": [("rasgar", 0, 0.5, 1.4)], "quien": [P], "sila": [P], "sello": [("sello", 0, 0.24, 0.5)], **CIERRE},
    "miercoles23": {"mira": [P], "primero": [W], "queda": [S], "descarga": [C], "transcribe": [("teclear", 0, 0.14, 1.0)],
                    "desarma": [W], "gancho": [P], "estructura": [P], "toma": [P], "despues": [W], "metodo": [P], "datos": [P],
                    "forma": [P], "pero": [("whoosh", 0, 0.22, 1.0)], "anima": [S], "subs": [("tecla", 0, 0.16, 0.3)],
                    "si": [("notif", 0, 0.18, 1.0)], "programa": [C], "loco": [("whoosh", 0, 0.22, 1.0)], "funciona": [S],
                    "versiones": [P], "prueba": [W], "gente": [P], "osea": [W], "sin": [P], "este": [P], "unico": [P],
                    "voz": [P], **CIERRE},
    "jueves24": {"reloj": [("reloj", 0, 0.14, 1.4)], "sello": [("sello", 0, 0.24, 0.5)], "uno": [W], "prendes": [C], "repetir": [P], "guion": [("plumon", 0, 0.18, 0.9)], "gancho": [P], "problema": [P],
                 "solucion": [P], "quien": [P], "dos": [W], "manana": [("plumon", 0, 0.18, 0.9)], "toda": [P], "luz": [P],
                 "tres": [W], "escoge3": [P], "repite": [P], "asi": [P], "cuatro": [W], "deja": [("whoosh", 0, 0.22, 1.0)],
                 "subs": [("tecla", 0, 0.16, 0.3)], "revisa": [S], "yo": [P], "claude": [S], **CIERRE},
}


def leer(ruta, largo=None):
    cmd = ["ffmpeg", "-nostdin", "-v", "error", "-i", ruta] + (["-t", str(largo)] if largo else [])
    crudo = subprocess.run(cmd + ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(crudo, dtype=np.float32).reshape(-1, 2).copy()


def sin_silencio_inicial(a):
    fuerte = np.nonzero(np.abs(a[:, 0]) > 0.02 * np.abs(a).max())[0]
    return a[fuerte[0]:] if len(fuerte) else a


def pico(a, g):
    m = np.abs(a).max()
    return a * (g / m) if m > 0 else a


def poner(pista, a, t):
    i = int(t * SR)
    b = min(len(pista), i + len(a))
    if b > i >= 0:
        pista[i:b] += a[:b - i]


def efectos(carpeta, momentos):
    cache, ev = {}, [(sin_silencio_inicial(leer(SONIDOS["pop"])), 0.05, 0.26)]   # entra el texto del gancho
    for nombre, lista in EFECTOS[carpeta].items():
        if nombre not in momentos:
            raise KeyError(f"{carpeta}: la escena no tiene el momento «{nombre}»")
        for sonido, retraso, g, largo in lista:
            if g <= 0:
                continue
            if sonido not in cache:
                cache[sonido] = sin_silencio_inicial(leer(SONIDOS[sonido]))
            a = cache[sonido][: int(largo * SR)].copy()
            cola = min(len(a), int(0.08 * SR))
            a[-cola:] *= np.linspace(1, 0, cola)[:, None]
            ev.append((a, momentos[nombre] + retraso, g))
    return ev


def mezclar(carpeta, voz_ruta, musica, dur, momentos):
    n = int(dur * SR)
    voz = np.zeros((n, 2), np.float32)
    v = leer(voz_ruta)[:n]
    voz[:len(v)] = v
    voz = pico(voz, 0.89)
    ven = int(0.05 * SR)
    rms = np.sqrt(np.convolve(voz[:, 0] ** 2, np.ones(ven) / ven, mode="same"))
    suav = np.convolve(np.clip(rms / 0.04, 0, 1), np.ones(int(0.3 * SR)) / int(0.3 * SR), mode="same")
    mus = np.zeros((n, 2), np.float32)
    if musica:
        m = leer(musica)
        m = np.concatenate([m] * (n // len(m) + 1))[:n]                           # en bucle si la pista es corta
        mus = pico(m, 1.0) * NIVEL_DE.get(carpeta, MUSICA_NIVEL) * (1 - AGACHE * suav)[:, None]
        fin, ini = int(1.2 * SR), int(0.4 * SR)
        mus[-fin:] *= np.linspace(1, 0, fin)[:, None]
        mus[:ini] *= np.linspace(0, 1, ini)[:, None]
    fx = np.zeros((n, 2), np.float32)
    ev = efectos(carpeta, momentos)
    for a, t, g in ev:
        poner(fx, pico(a, g), t)
    return voz, mus, fx, ev


def db(x):
    return 20 * np.log10(max(x, 1e-9))


def medir(voz, mus, fx, ev):
    hab = np.abs(voz[:, 0]) > 0.02
    if np.abs(mus).max() > 0:
        print(f"música bajo la voz: {db(np.sqrt((mus[hab, 0] ** 2).mean())) - db(np.sqrt((voz[hab, 0] ** 2).mean())):+.1f} dB (meta -14 a -20)")
    p = []
    for a, t, g in ev:
        i = int(t * SR)
        cerca = np.abs(voz[max(0, i - int(0.3 * SR)): i + int(0.3 * SR), 0]).max() + 1e-9
        p.append(db(np.abs(fx[i:i + int(0.25 * SR), 0]).max() + 1e-9) - db(cerca))
    p = np.array(p)
    print(f"{len(p)} efectos contra el pico de la voz cercana: mediana {np.median(p):+.1f} dB, máx {p.max():+.1f}, mín {p.min():+.1f};"
          f" tapan (> 0 dB): {int((p > 0).sum())}, enterrados (< -24 dB): {int((p < -24).sum())}")
    for (a, t, g), v in zip(ev, p):
        if v > 0 or v < -24: print(f"  revisar: efecto en {t:.2f} s ({v:+.1f} dB)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("carpeta")
    ap.add_argument("--voz")
    ap.add_argument("--musica")
    ap.add_argument("--momentos")
    ap.add_argument("--salida")
    ap.add_argument("--medir", action="store_true")
    a = ap.parse_args()
    datos = json.load(open(a.momentos or os.path.join(AQUI, "out", "momentos", f"{a.carpeta}.json")))
    voz = os.path.join(AQUI, "voz", f"{a.voz or VOZ_DE[a.carpeta]}_voz.wav")
    musica = a.musica if a.musica is not None else MUSICA_DE[a.carpeta]
    pistas = mezclar(a.carpeta, voz, musica if musica != "ninguna" else None, datos["dur"], datos["momentos"])
    if a.medir:
        medir(*pistas)
    voz_p, mus, fx, _ = pistas
    salida = a.salida or os.path.join(AQUI, "out", f"{a.carpeta}_sonido.wav")
    crudo = np.clip(voz_p + mus + fx, -1, 1).astype(np.float32)
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-",
                    "-c:a", "pcm_s24le", salida], input=crudo.tobytes(), check=True)
    print("sonido:", salida)


if __name__ == "__main__":
    main()
