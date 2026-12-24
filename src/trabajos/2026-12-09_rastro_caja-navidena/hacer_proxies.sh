#!/bin/bash
# Crudos de iPhone HDR (HLG, BT.2020): tonemap a SDR BT.709 (mobius, npl 1000) para recuperar el color.
# Proxies 1080x1920 (el crudo viene 1920x1080 con rotación), 30 fps constantes, audio AAC 48 kHz.
# Uso: bash hacer_proxies.sh
export PATH="/c/Videos/_herramientas/ffmpeg/bin:$PATH"
ID=2026-12-09_rastro_caja-navidena
SRC=C:/Videos/crudos/$ID
cd "$(dirname "$0")/../../../public/trabajos/$ID/crudos" || exit 1
hacer() { n=$(basename "$1" .MOV); [ -f "$n.mp4" ] || { ffmpeg -v error -y -i "$1" -vf "fps=30,zscale=t=linear:npl=1000,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset veryfast -crf 20 -g 30 -c:a aac -ar 48000 -b:a 160k "$n.tmp.mp4" && mv "$n.tmp.mp4" "$n.mp4"; echo "hecho $n"; }; }
export -f hacer
ls $SRC/*.MOV | xargs -P 3 -I{} bash -c 'hacer "{}"'
echo LISTO
