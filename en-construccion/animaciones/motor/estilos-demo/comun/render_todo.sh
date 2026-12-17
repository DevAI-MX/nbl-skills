#!/bin/zsh
# Renderiza las 4 muestras, una a la vez: PNG sin pérdida -> MP4 -> master -14 LUFS.
set -e
cd "$(dirname "$0")/.."
export CHROME_PATH="/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
R=../18-24dic-animados/render.mjs
for par in "pixel:pixel/muestra.html" "papel:papel/muestra/index.html" "bloques:bloques/muestra.html" "2d:2d/muestra.html"; do
  e=${par%%:*}; p=${par#*:}
  rm -rf out/png_$e
  node $R --page=$p --png --range=0:7.3 --workers=2 --out=out/png_$e 2>&1 | grep -v ERR_FILE | tail -1
  ffmpeg -nostdin -v error -y -framerate 30 -i out/png_$e/f%04d.png -c:v libx264 -crf 14 -preset slow -pix_fmt yuv420p out/$e.mp4
  python3 comun/master.py $e
done
echo LISTO
