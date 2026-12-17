"""Tiempos REALES por palabra de la narración de Abrahán, con whisper large-v3-turbo (mlx). Reemplaza al estimado de
estimar.py con el mismo formato: voz/<dia>.js = export default { estimado: false, dur, palabras: [{ w, a, b }] }.
Las escenas piden sus momentos con cue('frase'), así que se reacomodan solas con este archivo.

Uso (uno a la vez, por la RAM):  python3 transcribir.py sabado-19 "~/Desktop/Narraciones animados 18-24 dic/sabado.m4a"
El texto del guion (guiones/<dia>.txt) solo se usa como pista de ortografía para whisper: los subtítulos salen
literales de lo que dijo en el audio."""
import json, os, sys

MODELO = 'mlx-community/whisper-large-v3-turbo'


def transcribir(dia, audio):
    import mlx_whisper
    guion = open(f'guiones/{dia}.txt').read().replace('«', '').replace('»', '')
    r = mlx_whisper.transcribe(os.path.expanduser(audio), path_or_hf_repo=MODELO, language='es', word_timestamps=True,
                               initial_prompt=guion[:600], condition_on_previous_text=False)
    palabras = [{'w': p['word'].strip(), 'a': round(p['start'], 3), 'b': round(p['end'], 3)}
                for s in r['segments'] for p in s.get('words', []) if p['word'].strip()]
    if not palabras:
        sys.exit(f'whisper no regresó palabras para {audio}')
    datos = {'estimado': False, 'audio': os.path.expanduser(audio), 'dur': round(palabras[-1]['b'] + 0.3, 2), 'palabras': palabras}
    open(f'voz/{dia}.js', 'w').write('export default ' + json.dumps(datos, ensure_ascii=False) + ';\n')
    open(f'voz/{dia}.txt', 'w').write(' '.join(p['w'] for p in palabras) + '\n')
    return datos['dur'], len(palabras)


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    dur, n = transcribir(sys.argv[1], sys.argv[2])
    print(f'{sys.argv[1]}: {n} palabras, {dur} s -> voz/{sys.argv[1]}.js (revisar voz/{sys.argv[1]}.txt contra el audio)')
