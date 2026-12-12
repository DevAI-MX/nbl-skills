#!/usr/bin/env python3
"""Letreros de estilo de la demo para Nomad (12-dic-2026): «Papel», «Pixel art», «2D detallado», «3D».
Pastilla roja con texto blanco en Inter Black y un filo blanco; entra con resorte desde arriba (0.30 s),
se queda y sale hacia arriba (2.35 a 2.65 s). Cuadros PNG con transparencia, 1080 x 420, a 30 fps."""
import math, os
from PIL import Image, ImageDraw, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
FUENTE = os.path.join(AQUI, '../../bloques/fuentes/Inter-Black.ttf')
ROJO, BLANCO = (232, 51, 58, 255), (255, 255, 255, 255)
W, H, FPS, DUR, ESCALA = 1080, 420, 30, 2.7, 3
NOMBRES = {'papel': 'Papel', 'pixel': 'Pixel art', '2d': '2D detallado', '3d': '3D'}


def resorte(t, w=14, z=0.55):
    if t <= 0: return 0.0
    wd = w * math.sqrt(1 - z * z)
    return 1 - math.exp(-z * w * t) * (math.cos(wd * t) + z * w / wd * math.sin(wd * t))


def pastilla(texto):
    f = ImageFont.truetype(FUENTE, 84 * ESCALA)
    x0, y0, x1, y1 = f.getbbox(texto)
    pw, ph = x1 - x0 + 2 * 52 * ESCALA, 138 * ESCALA
    im = Image.new('RGBA', (pw + 16 * ESCALA, ph + 16 * ESCALA), (0, 0, 0, 0))
    d = ImageDraw.Draw(im); b = 8 * ESCALA
    d.rounded_rectangle([0, 0, pw + 2 * b - 1, ph + 2 * b - 1], radius=(ph + 2 * b) // 2, fill=BLANCO)
    d.rounded_rectangle([b, b, pw + b - 1, ph + b - 1], radius=ph // 2, fill=ROJO)
    d.text((b + (pw - (x1 - x0)) / 2 - x0, b + (ph - (y1 - y0)) / 2 - y0), texto, font=f, fill=BLANCO)
    return im.resize((im.width // ESCALA, im.height // ESCALA), Image.LANCZOS)


def cuadros(clave, carpeta):
    os.makedirs(carpeta, exist_ok=True)
    p = pastilla(NOMBRES[clave])
    for n in range(int(DUR * FPS)):
        t = n / FPS
        k = resorte(t - 0.30)                                   # entrada
        s = 1 - min(1, max(0, (t - 2.35) / 0.3)) ** 2           # salida
        lienzo = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        if k > 0.001 and s > 0.001:
            esc = 0.7 + 0.3 * k
            q = p.resize((max(1, int(p.width * esc)), max(1, int(p.height * esc))), Image.LANCZOS)
            a = q.split()[3].point(lambda v: int(v * min(1, k * 1.6) * s))
            q.putalpha(a)
            cy = 182 - (1 - k) * 60 - (1 - s) * 90
            lienzo.alpha_composite(q, (int((W - q.width) / 2), int(cy - q.height / 2)))
        lienzo.save(os.path.join(carpeta, f'f{n:03d}.png'))


if __name__ == '__main__':
    for c in NOMBRES: cuadros(c, os.path.join(AQUI, 'letreros', c))
    print('ok')
