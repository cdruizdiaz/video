#!/usr/bin/env bash
# Copia los originales a carpetaCrudos y hace proxies 1080x1920, 30 fps constantes (Sony 4K 29,97, SDR).
# La cámara se usó girada: el archivo es 3840x2160 sin dato de rotación, con las cabezas hacia la derecha
# -> transpose=2 (90° antihorario). Los clips de HORIZONTALES no se giran.
HORIZONTALES=" "
set -u
ID=2026-12-18_capilla-san-benito_pesebre
ORIGEN="/c/Users/LUCIA/Pictures/Videos pesebre"
CRUDOS="/c/Videos/crudos/$ID"
PROXIES="public/trabajos/$ID/crudos"
FF=/c/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe
mkdir -p "$CRUDOS" "$PROXIES"
for f in "$ORIGEN"/*.MP4; do
  n=$(basename "$f" .MP4)
  [ -f "$CRUDOS/$n.MP4" ] || cp "$f" "$CRUDOS/$n.MP4"
  s="$PROXIES/${n,,}.mp4"
  [ -f "$s" ] && continue
  case "$HORIZONTALES" in *" $n "*) VF="scale=1920:1080:flags=bicubic,fps=30";; *) VF="transpose=2,scale=1080:1920:flags=bicubic,fps=30";; esac
  "$FF" -v error -y -i "$f" -vf "$VF" \
    -c:v libx264 -preset veryfast -crf 20 -g 30 -pix_fmt yuv420p \
    -c:a aac -ar 48000 -b:a 192k "$s.tmp.mp4" && mv "$s.tmp.mp4" "$s"
  echo "ok $n"
done
echo LISTO
