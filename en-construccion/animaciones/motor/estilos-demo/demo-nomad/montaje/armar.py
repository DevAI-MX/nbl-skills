#!/usr/bin/env python3
"""Montaje de la demo de 4 estilos para Nomad (12-dic-2026).

Une los cuatro clips de 13 s (papel, pixel art, 2D detallado, 3D de bloques) con un barrido de 0.35 s,
les pone el letrero de su estilo, la música «paris» (librería, no vetada) desde su primer compás con batería
y un efecto de sonido en cada acción. Sin voz. Master a -14 LUFS con el pico medido en el AAC (motion/entregar.py).
Además saca cada estilo como clip suelto de 13 s con su propia mezcla.

Uso: python3 armar.py   (deja todo en ../out/final/)
"""
import array, os, subprocess, tempfile, wave

AQUI = os.path.dirname(os.path.abspath(__file__))
PROY = os.path.abspath(os.path.join(AQUI, '../../..'))
LIB = os.path.expanduser('~/Documents/Libreria Edicion')
UI = os.path.join(PROY, '../assets/sfx-ui')
FF = '/opt/homebrew/bin/ffmpeg'
SALIDA = os.path.join(AQUI, '../out/final')
MUSICA, MUSICA_DESDE = os.path.join(LIB, '01-musica/curiosidad/paris.mp3'), 39.66   # primer downbeat con batería (compas.py)
DUR, BARRIDO, FPS = 13.0, 0.35, 30

CLIPS = {
    'papel': os.path.join(PROY, '18-24dic-animados/out/demo-nomad/papel.mp4'),
    'pixel': os.path.join(PROY, 'pixel-art/demo-nomad/out/pixel.mp4'),
    '2d': os.path.join(PROY, '4-estilos/demo-nomad/out/2d.mp4'),
    '3d': os.path.join(PROY, '4-estilos/demo-nomad/out/3d.mp4'),
}
S = lambda r: os.path.join(LIB, '02-sfx', r)
U = lambda r: os.path.join(UI, r)
SON = {
    'letrero': (U('pop.mp3'), -6), 'rec': (U('ping.mp3'), -10), 'susto': (S('varios/alerta-de-atencion-repentina.mp3'), -6),
    'paso': (U('whoosh-short.mp3'), -11), 'escena': (U('whoosh.mp3'), -9), 'papel': (S('papel/paper-slide-03.wav'), -6),
    'puno': (S('golpes-punch/punch-whoosh.wav'), -7), 'graba': (S('camara-foto/shutter-click.mp3'), -6), 'luz': (U('sparkle.mp3'), -12),
    'toca': (U('click.mp3'), -1), 'sube': (S('glitch-digital/ui-data-loading.mp3'), -7, 1.0), 'listo': (U('chime.mp3'), -9),
    'reaccion': (S('clicks-ui/pop-bubble.mp3'), -9), 'ladra': (S('varios/small-dog-bark.mp3'), -9),
    'salto': (S('whoosh-transiciones/jump-swish.mp3'), -8), 'fiesta': (S('memes/party-horn.mp3'), -13),
}
# momentos de cada clip (sacados de su escena.js); el letrero entra en 0.30 s
EVENTOS = {
    'papel': [(0.3, 'letrero'), (1.0, 'rec'), (1.1, 'susto'), (1.3, 'paso'), (3.3, 'papel'), (3.55, 'puno'), (4.35, 'graba'),
              (6.6, 'papel'), (7.6, 'toca'), (7.7, 'sube'), (8.85, 'listo'), (9.8, 'papel'),
              *[(t, 'reaccion') for t in (10.15, 10.4, 10.65, 10.9, 11.15, 11.4)], (11.75, 'salto'), (11.8, 'fiesta')],
    'pixel': [(0.3, 'letrero'), (0.35, 'rec'), (0.7, 'susto'), (1.0, 'paso'), (3.1, 'escena'), (3.75, 'puno'), (4.25, 'graba'),
              (5.6, 'luz'), (6.4, 'escena'), (7.75, 'toca'), (7.95, 'sube'), (8.95, 'listo'), (9.05, 'ladra'), (9.6, 'escena'),
              *[(t, 'reaccion') for t in (10.25, 10.5, 10.75, 11.0, 11.25, 11.5)], (11.6, 'salto'), (11.65, 'fiesta')],
    '2d': [(0.3, 'letrero'), (0.45, 'susto'), (3.3, 'escena'), (3.65, 'puno'), (4.3, 'graba'), (4.38, 'luz'), (6.6, 'escena'),
           (7.55, 'toca'), (7.75, 'sube'), (8.8, 'listo'), (9.8, 'escena'),
           *[(t, 'reaccion') for t in (10.1, 10.35, 10.6, 10.85, 11.1)], (11.55, 'salto'), (11.6, 'fiesta')],
    '3d': [(0.3, 'letrero'), (0.5, 'susto'), (1.0, 'paso'), (3.3, 'escena'), (3.65, 'puno'), (4.3, 'graba'), (4.38, 'luz'),
           (6.6, 'escena'), (7.55, 'toca'), (7.75, 'sube'), (8.8, 'listo'), (9.8, 'escena'),
           *[(t, 'reaccion') for t in (10.1, 10.35, 10.6, 10.85, 11.1)], (11.55, 'salto'), (11.6, 'fiesta')],
}
ORDEN = ['papel', 'pixel', '2d', '3d']


def corre(*a): subprocess.run([FF, '-nostdin', '-v', 'error', '-y', *a], check=True)


def pico(path):
    with wave.open(path) as w: a = array.array('h', w.readframes(w.getnframes()))
    return max(abs(x) for x in a) or 1


def efectos(eventos, dur, salida):
    """Cada efecto se recorta de su silencio inicial, se lleva a pico -1 dBFS y luego a su ganancia (dB)."""
    tmp = tempfile.mkdtemp(); ent, fil = [], []
    for i, (t, nombre) in enumerate(eventos):
        src, db, *corte = SON[nombre]
        rec = os.path.join(tmp, f'{i}.wav')
        af = 'silenceremove=start_periods=1:start_threshold=-50dB,aformat=channel_layouts=stereo'
        if corte: af += f',atrim=0:{corte[0]},afade=t=out:st={corte[0] - 0.25}:d=0.25'
        corre('-i', src, '-af', af, '-ar', '48000', '-c:a', 'pcm_s16le', rec)
        lin = 32767 * 0.89 / pico(rec) * 10 ** (db / 20)
        ent += ['-i', rec]; fil.append(f'[{i}:a]volume={lin:.4f},adelay={int(t * 1000)}:all=1[e{i}]')
    fil.append(''.join(f'[e{i}]' for i in range(len(eventos))) + f'amix=inputs={len(eventos)}:normalize=0:dropout_transition=0,apad=whole_dur={dur},atrim=0:{dur}[o]')
    corre(*ent, '-filter_complex', ';'.join(fil), '-map', '[o]', '-t', str(dur), '-ar', '48000', salida)


def musica(dur, salida):
    corre('-ss', str(MUSICA_DESDE), '-t', str(dur), '-i', MUSICA, '-af',
          f'loudnorm=I=-16:TP=-2:LRA=11,afade=t=in:d=0.05,afade=t=out:st={dur - 1.2}:d=1.2', '-ar', '48000', '-ac', '2', salida)


def master(video, sfx, mus, salida):
    tmp = tempfile.mkdtemp(); crudo = os.path.join(tmp, 'crudo.mp4')
    corre('-i', video, '-i', mus, '-i', sfx, '-filter_complex', '[1:a][2:a]amix=inputs=2:normalize=0[a]',
          '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'pcm_s16le', '-shortest', crudo.replace('.mp4', '.mov'))
    subprocess.run(['python3', os.path.join(PROY, '../motion/entregar.py'), tmp, 'crudo.mov', os.path.abspath(salida)], check=True)


def con_letrero(clave, salida):
    corre('-i', CLIPS[clave], '-framerate', str(FPS), '-i', os.path.join(AQUI, 'letreros', clave, 'f%03d.png'),
          '-filter_complex', '[0][1]overlay=0:0:eof_action=pass,format=yuv420p', '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-an', salida)


if __name__ == '__main__':
    os.makedirs(SALIDA, exist_ok=True); tmp = tempfile.mkdtemp()
    segs = {}
    for c in ORDEN:                                   # 1) cada estilo con su letrero, y su clip suelto
        segs[c] = os.path.join(tmp, f'{c}.mp4'); con_letrero(c, segs[c])
        fx, mu = os.path.join(tmp, f'{c}_fx.wav'), os.path.join(tmp, f'{c}_mu.wav')
        efectos(EVENTOS[c], DUR, fx); musica(DUR, mu)
        master(segs[c], fx, mu, os.path.join(SALIDA, f'demo-{c}.mp4'))
    # 2) video completo: barrido a la izquierda entre estilos
    total = len(ORDEN) * DUR - (len(ORDEN) - 1) * BARRIDO
    ent = sum((['-i', segs[c]] for c in ORDEN), []); fil, prev = [], '[0:v]'
    for i in range(1, len(ORDEN)):
        off = i * (DUR - BARRIDO); out = f'[x{i}]'
        fil.append(f'{prev}[{i}:v]xfade=transition=slideleft:duration={BARRIDO}:offset={off:.3f}{out}'); prev = out
    video = os.path.join(tmp, 'completo.mp4')
    corre(*ent, '-filter_complex', ';'.join(fil), '-map', prev, '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', video)
    eventos = []
    for i, c in enumerate(ORDEN):
        base = i * (DUR - BARRIDO)
        eventos += [(base + t, n) for t, n in EVENTOS[c] if not (i < 3 and t > DUR - BARRIDO)]
        if i: eventos.append((base - 0.05, 'escena'))   # el barrido entre estilos
    fx, mu = os.path.join(tmp, 'completo_fx.wav'), os.path.join(tmp, 'completo_mu.wav')
    efectos(sorted(eventos), total, fx); musica(total, mu)
    master(video, fx, mu, os.path.join(SALIDA, 'demo-4-estilos.mp4'))
    print('listo', SALIDA, round(total, 2), 's')
