#!/bin/zsh
# Hoja de revisión de un video ya renderizado: un cuadro cada N segundos con su segundo, 6 columnas.
# Uso: ./hoja_video.sh <video.mp4> <cada_seg> <salida.jpg>
ffmpeg -nostdin -v error -y -i "$1" -vf "fps=1/$2,scale=270:-1,drawtext=text='%{pts\:hms}':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=6x6" -frames:v 1 "$3"
