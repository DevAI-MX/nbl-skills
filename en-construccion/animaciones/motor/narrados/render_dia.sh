#!/bin/zsh
# Render completo de un día: momentos (falla si una frase no empata entera) -> cuadros JPEG -> MP4 -> sonido -> master -14 LUFS.
# Uso: ./render_dia.sh <carpeta> [workers] [alt]   ->  out/<carpeta>[_alt]_final.mp4
#      alt = final con palabra clave (página <carpeta>/alt.html y voz voz/<dia>-alt_voz.wav)
set -e
cd "$(dirname "$0")"
export CHROME_PATH="/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
d=$1; w=${2:-3}; v=${3:-}
if [[ $v == alt ]]; then pag=$d/alt.html; n=${d}_alt; else pag=$d/index.html; n=$d; fi
node momentos.mjs $pag > out/momentos/$n.json 2> out/momentos/$n.err
if grep -q "CUE PARCIAL" out/momentos/$n.err; then cat out/momentos/$n.err; exit 1; fi
rm -rf out/frames_$n
node render.mjs --page=$pag --frames --workers=$w --frames-dir=out/frames_$n
ffmpeg -y -loglevel error -framerate 30 -i out/frames_$n/f%05d.jpg -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -movflags +faststart out/$n.mp4
voz=$(python3 -c "import sonido_dia as s; print(s.VOZ_DE['$d'] + ('-alt' if '$v' == 'alt' else ''))")
python3 sonido_dia.py $d --voz $voz --momentos out/momentos/$n.json --salida out/${n}_sonido.wav --medir
python3 master.py $n
