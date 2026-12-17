"""Tiempos ESTIMADOS por palabra a partir del texto que va a leer Abrahán (guiones/<dia>.txt), para armar las escenas
antes de que llegue el audio. Formato igual al que sale de whisper (transcribir.py): voz/<dia>.js con
export default { estimado: true, dur, palabras: [{ w, a, b }] }. Cuando llega el audio se reemplaza por el real."""
import json, re, sys

LETRAS_POR_SEG, PAUSA_COMA, PAUSA_PUNTO, INICIO = 21.0, 0.16, 0.3, 0.1

def estimar(dia):
    texto = open(f'guiones/{dia}.txt').read().replace('«', '').replace('»', '').replace('"', '')
    t, palabras = INICIO, []
    for w in texto.split():
        letras = len(re.sub(r'[^\wáéíóúñü]', '', w, flags=re.I))
        d = max(0.16, letras / LETRAS_POR_SEG + 0.04)
        palabras.append({'w': w, 'a': round(t, 3), 'b': round(t + d, 3)})
        t += d + (PAUSA_PUNTO if w[-1] in '.?!:' else PAUSA_COMA if w[-1] in ',;' else 0.02)
    datos = {'estimado': True, 'dur': round(t + 0.3, 2), 'palabras': palabras}
    open(f'voz/{dia}.js', 'w').write('export default ' + json.dumps(datos, ensure_ascii=False) + ';\n')
    return datos['dur']

if __name__ == '__main__':
    for dia in sys.argv[1:] or ['sabado-19', 'domingo-20', 'lunes-21', 'martes-22', 'miercoles-23', 'jueves-24']:
        print(dia, estimar(dia), 's')
