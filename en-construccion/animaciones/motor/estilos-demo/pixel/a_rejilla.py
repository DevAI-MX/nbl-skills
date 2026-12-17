"""a_rejilla.py <entrada.png> <salida.png> [alto_nativo]
Convierte una imagen de pixel art generada (bloques grandes, fondo magenta) a sprite nativo:
detecta el tamaño del bloque por las transiciones de color, muestrea el centro de cada bloque,
vuelve transparente el magenta y recorta al contenido. Si se da alto_nativo, reescala con vecino."""
import sys
import numpy as np
from PIL import Image


def tam_bloque(a):
    # distancias entre cambios de color en filas y columnas; el bloque es el máximo común aproximado
    dif_x = np.any(np.abs(np.diff(a.astype(int), axis=1)) > 24, axis=2)
    dif_y = np.any(np.abs(np.diff(a.astype(int), axis=0)) > 24, axis=2)
    cols = np.where(dif_x.any(axis=0))[0] + 1
    filas = np.where(dif_y.any(axis=1))[0] + 1
    # el bloque es el MAYOR tamaño que explica casi todos los bordes (sus divisores también los explican)
    for b in np.arange(60, 4, -0.25):
        e = 0
        for bordes in (cols, filas):
            r = bordes % b
            e += np.mean(np.minimum(r, b - r))
        e = e / b
        if e < 0.03: return b, e
    return 1.0, 1.0


def fase(bordes, b):
    r = bordes % b
    return float(np.median(r))


def main():
    ent, sal = sys.argv[1], sys.argv[2]
    a = np.array(Image.open(ent).convert('RGB'))
    b, err = tam_bloque(a)
    dif_x = np.any(np.abs(np.diff(a.astype(int), axis=1)) > 24, axis=2)
    dif_y = np.any(np.abs(np.diff(a.astype(int), axis=0)) > 24, axis=2)
    fx = fase(np.where(dif_x.any(axis=0))[0] + 1, b)
    fy = fase(np.where(dif_y.any(axis=1))[0] + 1, b)
    nw, nh = int((a.shape[1] - fx) // b), int((a.shape[0] - fy) // b)
    out = np.zeros((nh, nw, 4), np.uint8)
    for j in range(nh):
        for i in range(nw):
            x0, y0 = int(fx + i * b + b * 0.3), int(fy + j * b + b * 0.3)
            x1, y1 = int(fx + (i + 1) * b - b * 0.3), int(fy + (j + 1) * b - b * 0.3)
            blk = a[y0:max(y1, y0 + 1), x0:max(x1, x0 + 1)].reshape(-1, 3)
            c = np.median(blk, axis=0).astype(np.uint8)
            magenta = c[0] > 200 and c[2] > 200 and c[1] < 90
            out[j, i] = (*c, 0 if magenta else 255)
    ys, xs = np.where(out[:, :, 3] > 0)
    out = out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    img = Image.fromarray(out)
    if len(sys.argv) > 3:
        alto = int(sys.argv[3]); ancho = round(img.width * alto / img.height)
        img = img.resize((ancho, alto), Image.NEAREST)
    img.save(sal)
    print(f'bloque {b:.2f}px (error {err:.3f}), fase ({fx:.1f},{fy:.1f}) -> {img.width}x{img.height}')


main()
