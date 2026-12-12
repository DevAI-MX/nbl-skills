"""Video de comparación de los 4 estilos (11-dic-2026).
Parte 1: las 4 muestras lado a lado (2×2) con los efectos comunes sin música.
Parte 2: cada estilo a pantalla completa con su propio sonido, con su número y nombre arriba.
Uso (desde 4-estilos/): python3 comun/comparar.py  ->  out/comparacion_4_estilos.mp4"""
import os
import re
import subprocess

from PIL import Image, ImageDraw, ImageFont

ESTILOS = [("papel", "1 · PAPEL"), ("pixel", "2 · PIXEL ART"), ("2d", "3 · 2D DETALLADO"), ("bloques", "4 · 3D DE BLOQUES")]
FUENTE = "papel/fuentes/Inter-Black.ttf"
TMP = "out/comparar"


def etiqueta(texto, tam, ruta):
    """Pastilla negra con texto blanco y un punto rojo, en PNG transparente."""
    f = ImageFont.truetype(FUENTE, tam)
    x0, y0, x1, y1 = f.getbbox(texto)
    pad_x, alto = int(tam * 0.7), int(tam * 1.7)
    ancho = (x1 - x0) + 2 * pad_x + int(tam * 0.6)
    im = Image.new("RGBA", (ancho, alto), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, ancho - 1, alto - 1), radius=alto // 2, fill=(10, 10, 12, 235))
    r = tam * 0.22
    cx, cy = pad_x + r, alto / 2
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(229, 53, 43, 255))
    d.text((pad_x + int(tam * 0.6), alto / 2), texto, font=f, fill=(255, 255, 255, 255), anchor="lm")
    im.save(ruta)


def ff(*args):
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *args], check=True)


def medir(ruta):
    log = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-i", ruta, "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    resumen = log[log.rfind("Summary:"):]
    return float(re.search(r"I:\s+(-?[\d.]+) LUFS", resumen).group(1)), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", resumen).group(1))


def main():
    os.makedirs(TMP, exist_ok=True)
    for e, t in ESTILOS:
        etiqueta(t, 30, f"{TMP}/chica_{e}.png")
        etiqueta(t, 54, f"{TMP}/grande_{e}.png")
    # parte 1: cuadrícula 2×2 (cada muestra a 540×960), etiqueta abajo al centro de cada una
    entradas, filtros = [], []
    for i, (e, _) in enumerate(ESTILOS):
        entradas += ["-i", f"out/{e}_final.mp4"]
    for i, (e, _) in enumerate(ESTILOS):
        entradas += ["-i", f"{TMP}/chica_{e}.png"]
    for i in range(4):
        filtros.append(f"[{i}:v]scale=540:960,setsar=1[v{i}];[v{i}][{i + 4}:v]overlay=(W-w)/2:H-h-36[t{i}]")
    filtros.append("[t0][t1][t2][t3]xstack=inputs=4:layout=0_0|540_0|0_960|540_960[v]")
    ff(*entradas, "-i", "out/bloques_efectos_sonido.wav", "-filter_complex", ";".join(filtros),
       "-map", "[v]", "-map", "8:a", "-t", "7.3", "-r", "30", "-c:v", "libx264", "-crf", "15", "-pix_fmt", "yuv420p",
       "-c:a", "pcm_s16le", "-ar", "48000", f"{TMP}/parte0.mov")
    # parte 2: cada estilo completo con su etiqueta arriba (y 150, fuera de los textos de la escena en y≈470)
    for i, (e, _) in enumerate(ESTILOS):
        ff("-i", f"out/{e}_final.mp4", "-i", f"{TMP}/grande_{e}.png", "-filter_complex", "[0:v][1:v]overlay=(W-w)/2:150[v]",
           "-map", "[v]", "-map", "0:a", "-r", "30", "-c:v", "libx264", "-crf", "15", "-pix_fmt", "yuv420p",
           "-c:a", "pcm_s16le", "-ar", "48000", f"{TMP}/parte{i + 1}.mov")
    lista = f"{TMP}/lista.txt"
    with open(lista, "w") as f:
        f.writelines(f"file 'parte{i}.mov'\n" for i in range(5))
    ff("-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", f"{TMP}/junto.mov")
    # master del total: -14 LUFS, pico <= -1 dBTP medido después del AAC
    integrado, _ = medir(f"{TMP}/junto.mov")
    ganancia, limite, salida = -14.0 - integrado, 10 ** (-2.0 / 20), "out/comparacion_4_estilos.mp4"
    for _ in range(4):
        ff("-i", f"{TMP}/junto.mov", "-af", f"volume={ganancia:.2f}dB,alimiter=limit={limite:.3f}:attack=1:release=60:level=false",
           "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", salida)
        integrado, pico = medir(salida)
        if abs(integrado + 14) <= 0.5 and pico <= -1:
            break
        ganancia += -14.0 - integrado
        if pico > -1:
            limite *= 10 ** ((-1 - pico - 0.3) / 20)
    print(f"{salida}: {integrado:.1f} LUFS, pico {pico:.1f} dBTP")


if __name__ == "__main__":
    main()
