"""Master de las pruebas: sube el sonido a -14 LUFS con un limitador a -2 dBFS, lo une al video en AAC y mide
DESPUES del AAC (integrado y pico verdadero). Repite el ajuste hasta quedar a +-0.5 LU y pico <= -1 dBTP.
Uso: python3 master.py <estilo>  ->  out/<estilo>_final.mp4"""
import re
import subprocess
import sys

OBJETIVO, TOPE = -14.0, -1.0


def medir(ruta):
    log = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-i", ruta, "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    resumen = log[log.rfind("Summary:"):]
    integrado = float(re.search(r"I:\s+(-?[\d.]+) LUFS", resumen).group(1))
    pico = float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", resumen).group(1))
    return integrado, pico


def unir(estilo, ganancia, limite):
    salida = f"out/{estilo}_final.mp4"
    filtro = f"volume={ganancia:.2f}dB,alimiter=limit={limite:.3f}:attack=1:release=60:level=false,aresample=48000"
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", f"out/{estilo}.mp4", "-i", f"out/{estilo}_sonido.wav",
                    "-af", filtro, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-shortest", salida], check=True)
    return salida


def main(estilo):
    integrado, _ = medir(f"out/{estilo}_sonido.wav")
    ganancia, limite = OBJETIVO - integrado, 10 ** (-2.0 / 20)
    for _ in range(4):
        salida = unir(estilo, ganancia, limite)
        integrado, pico = medir(salida)
        if abs(integrado - OBJETIVO) <= 0.5 and pico <= TOPE:
            break
        ganancia += OBJETIVO - integrado
        if pico > TOPE:
            limite *= 10 ** ((TOPE - pico - 0.3) / 20)
    print(f"{estilo}: {integrado:.1f} LUFS, pico {pico:.1f} dBTP (despues del AAC)")


if __name__ == "__main__":
    main(sys.argv[1])
