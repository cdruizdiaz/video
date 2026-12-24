#!/bin/bash
# Crudos de iPhone SDR BT.709 (no HDR), 1920x1080 con rotación -90 → proxies 1080x1920 (ffmpeg aplica la rotación),
# 30 fps constantes, libx264 veryfast crf 20 (codecBorrador), audio AAC 48 kHz.
# Uso: bash hacer_proxies.sh
export PATH="/c/Videos/_herramientas/ffmpeg/bin:$PATH"
ID=2026-12-10_rastro_sere-experimento
SRC=C:/Videos/crudos/$ID
cd "$(dirname "$0")/../../../public/trabajos/$ID/crudos" || exit 1
hacer() { n=$(basename "$1" .MOV); [ -f "$n.mp4" ] || { ffmpeg -v error -y -i "$1" -vf "fps=30,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset veryfast -crf 20 -g 30 -c:a aac -ar 48000 -b:a 160k "$n.tmp.mp4" && mv "$n.tmp.mp4" "$n.mp4"; echo "hecho $n"; }; }
export -f hacer
ls $SRC/*.MOV | xargs -P 3 -I{} bash -c 'hacer "{}"'
echo LISTO

# Insertos (2026-12-13): videos de WhatsApp del gorro de electrodos (480×848 y 464×832) → 1080×1920, 30 fps, sin audio
for n in WA_gorro_colocacion WA_gorro_primerplano; do
  [ -f "$n.mp4" ] || ffmpeg -v error -y -i "$SRC/$n.mp4" -an -vf "scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,fps=30,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset veryfast -crf 18 -g 30 "$n.mp4" && echo "hecho $n"
done
# Gancho a media velocidad (2026-12-13): cámara lenta suave con RIFE del tramo 12–13,1 s
cd ../../../.. && C=public/trabajos/$ID/crudos
[ -f "$C/WA_gorro_colocacion_lento.mp4" ] || node scripts/camara_lenta.mjs "$C/WA_gorro_colocacion.mp4" "$C/WA_gorro_colocacion_lento.mp4" --factor 2 --desde 12 --hasta 13.1
