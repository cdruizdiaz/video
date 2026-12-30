#!/usr/bin/env bash
# Videos .MOV del iPhone (HEVC HDR/HLG o Dolby Vision 8.4) -> .mp4 H.264 SDR BT.709 con el color bien, 30 fps constantes.
# Sin esto se ven lavados y verdosos. Los que no son HDR se convierten sin tocar el color.
# npl=400 + mobius(param 0.4, peak 2.5): blancos limpios y piel natural (elegido el 2026-12-30 comparando 8 variantes con
# material del CEI; la receta anterior, npl=1000, dejaba la imagen gris y oscura).
# Uso: bash scripts/mov_a_mp4.sh <carpeta con .MOV> <carpeta de salida> [crf, 18 por defecto]
set -euo pipefail
FF=$(grep '"ffmpeg"' "$(dirname "$0")/herramientas.json" | cut -d'"' -f4); FP=$(grep '"ffprobe"' "$(dirname "$0")/herramientas.json" | cut -d'"' -f4)
E=$1; S=$2; CRF=${3:-18}; EN_PARALELO=3
mkdir -p "$S"
uno() {
  local n; n=$(basename "$1"); n=${n%.*}
  [ -f "$S/$n.mp4" ] && { echo "$n: ya estaba"; return; }
  local tr; tr=$("$FP" -v error -select_streams v:0 -show_entries stream=color_transfer -of csv=p=0 "$1" | head -1 | tr -d '\r,')
  local vf="fps=30,format=yuv420p"
  if [ "$tr" = arib-std-b67 ] || [ "$tr" = smpte2084 ]; then
    vf="fps=30,zscale=t=linear:npl=400,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:param=0.4:peak=2.5:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
  fi
  "$FF" -v error -y -i "$1" -map "0:v:0" -map "0:a:0?" -vf "$vf" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
    -c:v libx264 -preset fast -crf "$CRF" -g 30 -c:a aac -ar 48000 -b:a 192k -movflags +faststart "$S/$n.parcial.mp4"
  mv "$S/$n.parcial.mp4" "$S/$n.mp4"; echo "$n: listo ($tr)"
}
shopt -s nullglob nocaseglob
for f in "$E"/*.mov; do
  uno "$f" &
  while [ "$(jobs -rp | wc -l)" -ge "$EN_PARALELO" ]; do wait -n; done
done
wait
