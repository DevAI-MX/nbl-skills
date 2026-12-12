"""Parte la grabación larga del 19 al 24 (narraciones-19-24dic.mp4, 533 s) en un audio por día.
De cada frase se usa la ÚLTIMA toma buena (los rangos salen de voz/crudo/completo.txt, revisado a mano el 11-dic):
las indicaciones a Claude, las tomas repetidas y el final que Abrahán rechazó («eso está horrible») quedan fuera.
Los silencios de más de 0.2 s se recortan a 0.12 s (detectados por energía, con umbral relativo a la voz), así no
quedan huecos ni respiraciones largas. Las uniones llevan un fundido de 8 ms.
Las palabras con sus tiempos salen de la transcripción COMPLETA (voz/crudo/completo.json), pasadas a los tiempos del
día: whisper sobre los audios ya cortados inventaba repeticiones («es lo que es lo que...») en las uniones.
Uso: python3 partir.py  ->  voz/crudo/<dia>.wav + voz/<dia>.js y .txt (luego limpiar_dias.py <dia> ... limpia la voz)."""
import difflib
import json
import os
import re
import subprocess
import unicodedata

import numpy as np

SR = 48000
FUENTE = "voz/crudo/narraciones_48k.wav"
DIAS = {
    "sabado-19": [(13.10, 80.85)],
    "domingo-20": [(91.05, 155.75)],                         # final del guion: «Y sígueme si quieres...»
    "domingo-20-alt": [(91.05, 152.32), (163.20, 175.95)],   # final opcional que grabó: «comenta ESTRUCTURA»
    "lunes-21": [(187.40, 242.95)],                          # final del guion: «mándaselo a tu barbero favorito»
    "lunes-21-alt": [(187.40, 240.62), (264.70, 275.98)],    # final alterno que aprobó: «comenta CONTENIDO»
    "martes-22": [(291.45, 375.35)],
    "miercoles-23": [(387.25, 451.15)],
    "jueves-24": [(463.15, 530.85)],
}
VENTANA, MIN_SILENCIO, DEJAR, CRUCE = 0.01, 0.20, 0.06, 0.008
# signos que el guion no pudo dar porque ahí la voz dice otra cosa: (palabra, vez que aparece, signo)
SIGNOS = {
    "domingo-20": [("necesita", 2, ".")],
    "domingo-20-alt": [("necesita", 2, "."), ("cliente", 2, ","), ("guiones", 1, ".")],
    "lunes-21": [("5", 1, "."), ("trabajar", 1, ".")],
    "lunes-21-alt": [("5", 1, "."), ("trabajar", 1, "."), ("agenda", 1, ","), ("comenzar", 2, ".")],
    "miercoles-23": [("todo", 2, ",")],
    "jueves-24": [("3", 1, "."), ("funcionan", 1, "."), ("4", 1, "."), ("favor", 1, ","), ("silencios", 1, ","),
                  ("final", 2, "."), ("leer", 1, ".")],
}
ORTOGRAFIA = {"guión": "guion", "pdf": "PDF"}
NOMBRES = {"ChatGPT", "Claude", "IA", "PDF", "DM", "Instagram", "WhatsApp", "Wall", "Street", "Reels"}


def leer():
    crudo = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", FUENTE, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                           capture_output=True, check=True).stdout
    return np.frombuffer(crudo, dtype=np.float32).astype(np.float64)


def tramos_con_voz(todo, a, b):
    """Partes de [a, b] (segundos del original) que se quedan: la voz completa y 0.06 s de cada silencio largo."""
    n = int(VENTANA * SR)
    pedazo = todo[int(a * SR):int(b * SR)]
    marcos = len(pedazo) // n
    db = 20 * np.log10(np.sqrt(np.mean(pedazo[:marcos * n].reshape(marcos, n) ** 2, axis=1)) + 1e-9)
    callado = db < np.percentile(db, 70) - 24
    dejar = int(DEJAR / VENTANA)
    tramos, i = [], 0
    while i < marcos:
        j = i
        while j < marcos and callado[j] == callado[i]:
            j += 1
        if callado[i] and (j - i) * VENTANA > MIN_SILENCIO:
            if i > 0:                                   # cola del silencio tras la palabra anterior
                tramos.append((i, i + dejar))
            if j < marcos:                              # entrada del silencio antes de la palabra siguiente
                tramos.append((j - dejar, j))
        else:
            tramos.append((i, j))
        i = j
    unidos = []
    for x, y in tramos:                                 # junta los tramos pegados
        if unidos and unidos[-1][1] == x:
            unidos[-1] = (unidos[-1][0], y)
        else:
            unidos.append((x, y))
    return [(a + x * VENTANA, a + y * VENTANA) for x, y in unidos]


def montar(todo, tramos):
    """Une los tramos con fundidos cortos. Devuelve el audio y dónde empieza cada tramo en el audio nuevo."""
    f = int(CRUCE * SR)
    sal, inicios = np.zeros(0), []
    for a, b in tramos:
        t = todo[int(a * SR):int(b * SR)]
        if len(sal) > f and len(t) > f:
            inicios.append((len(sal) - f) / SR)
            rampa = np.linspace(0, 1, f)
            sal = np.concatenate([sal[:-f], sal[-f:] * (1 - rampa) + t[:f] * rampa, t[f:]])
        else:
            inicios.append(len(sal) / SR)
            sal = np.concatenate([sal, t])
    return sal, inicios


def a_tiempo_nuevo(t, tramos, inicios, es_fin):
    """Pasa un segundo del original al audio del día. Si cae en un silencio recortado, se pega al tramo vecino."""
    for (a, b), ini in zip(tramos, inicios):
        if a <= t <= b:
            return ini + (t - a)
    previos = [(b, ini + (b - a)) for (a, b), ini in zip(tramos, inicios) if b < t]
    siguientes = [ini for (a, _), ini in zip(tramos, inicios) if a > t]
    if es_fin and previos:
        return previos[-1][1]
    return siguientes[0] if siguientes else previos[-1][1]


def palabras_del_dia(segmentos, rangos, tramos, inicios):
    sal = []
    for s in segmentos:
        for p in s["words"]:
            w = p["word"].strip()
            if not w or not any(a - 0.02 <= p["start"] <= b for a, b in rangos):
                continue
            ini = a_tiempo_nuevo(p["start"], tramos, inicios, False)
            fin = max(ini + 0.05, a_tiempo_nuevo(p["end"], tramos, inicios, True))
            sal.append({"w": w, "a": round(ini, 3), "b": round(fin, 3)})
    return sal


def normal(w):
    return re.sub(r"[^a-z0-9ñ]", "", unicodedata.normalize("NFD", w.lower()).encode("ascii", "ignore").decode() if "ñ" not in w.lower() else w.lower())


def puntuar(palabras, dia):
    """Copia la puntuación del guion (guiones/<dia>.txt) a las palabras que coinciden: whisper a veces no pone puntos,
    y los subtítulos se parten en la puntuación. Las palabras no cambian: siguen siendo las del audio.
    El signo del guion solo se copia si la palabra siguiente del audio también es la siguiente del guion."""
    guion = re.findall(r"\S+", open(f"guiones/{dia}.txt").read().replace("«", "").replace("»", ""))
    a, b = [normal(p["w"]) for p in palabras], [normal(w) for w in guion]
    par = {}
    for bloque in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        par.update({bloque.a + k: bloque.b + k for k in range(bloque.size)})
    for i, j in par.items():
        seguido = par.get(i + 1) == j + 1 or (i == len(a) - 1 and j == len(b) - 1)
        if not seguido or palabras[i]["w"].endswith(("?", "!")):
            continue
        signo = re.search(r"[.?!,:]$", guion[j])
        palabras[i]["w"] = re.sub(r"[.,:;]$", "", palabras[i]["w"]) + (signo.group(0) if signo else "")
    for palabra, vez, signo in SIGNOS.get(dia, []):
        vistas = [p for p in palabras if normal(p["w"]) == normal(palabra)]
        if len(vistas) < vez:
            raise ValueError(f"{dia}: no hay «{palabra}» número {vez}")
        vistas[vez - 1]["w"] = re.sub(r"[.,:;]$", "", vistas[vez - 1]["w"]) + signo
    for p in palabras:
        base = re.sub(r"[.,:;?!]$", "", p["w"])
        if base.lower() in ORTOGRAFIA:
            p["w"] = ORTOGRAFIA[base.lower()] + p["w"][len(base):]
    palabras[-1]["w"] = re.sub(r"[,;:]?$", "", palabras[-1]["w"]) + ("" if re.search(r"[.?!]$", palabras[-1]["w"]) else ".")
    for k, p in enumerate(palabras):                    # mayúscula solo al empezar oración y en nombres propios
        w, previa = p["w"], palabras[k - 1]["w"] if k else "."
        i = 1 if w[:1] in "¿¡" else 0
        if re.search(r"[.?!]$", previa):
            p["w"] = w[:i] + w[i:i + 1].upper() + w[i + 1:]
        elif w[i:i + 1].isupper() and re.sub(r"[^\wÁÉÍÓÚÑáéíóúñ]", "", w) not in NOMBRES:
            p["w"] = w[:i] + w[i:i + 1].lower() + w[i + 1:]
    return palabras


def guardar(audio, ruta):
    pcm = (np.clip(audio, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", ruta],
                   input=pcm, check=True)


def main():
    todo = leer()
    segmentos = json.load(open("voz/crudo/completo.json"))
    for dia, rangos in DIAS.items():
        tramos = [t for a, b in rangos for t in tramos_con_voz(todo, a, b)]
        audio, inicios = montar(todo, tramos)
        guardar(audio, f"voz/crudo/{dia}.wav")
        palabras = puntuar(palabras_del_dia(segmentos, rangos, tramos, inicios), dia)
        datos = {"estimado": False, "audio": os.path.abspath(f"voz/{dia}_voz.wav"), "dur": round(palabras[-1]["b"] + 0.3, 2),
                 "palabras": palabras}
        open(f"voz/{dia}.js", "w").write("export default " + json.dumps(datos, ensure_ascii=False) + ";\n")
        open(f"voz/{dia}.txt", "w").write(" ".join(p["w"] for p in palabras) + "\n")
        print(f"{dia}: {sum(b - a for a, b in rangos):.1f} s -> {len(audio) / SR:.1f} s, {len(palabras)} palabras")


if __name__ == "__main__":
    main()
