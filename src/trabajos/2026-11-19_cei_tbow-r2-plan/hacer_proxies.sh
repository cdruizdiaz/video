#!/usr/bin/env bash
# Trabajo 2026-11-19_cei_tbow-r2-plan: proxies verticales de las tomas cenitales (Sony 4K 16:9, 29,97 fps).
# Rotadas 90° a la izquierda (transpose=2): el texto de los afiches queda derecho y en C0074 los chicos quedan parados.
# 2160×3840 → 1080×1920 sin recortar nada; 30 fps constantes; sin audio (inserts mudos).
set -e
ID=2026-11-19_cei_tbow-r2-plan
FF=C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe
for f in C:/Videos/crudos/$ID/*.MP4; do
  n=$(basename "$f" .MP4)
  $FF -v error -y -i "$f" -vf "transpose=2,scale=1080:1920:flags=lanczos,fps=30" -an -c:v libx264 -preset veryfast -crf 17 -g 30 -pix_fmt yuv420p "public/trabajos/$ID/crudos/$n.mp4" &
  [ $(jobs -r | wc -l) -ge 4 ] && wait -n
done
wait
