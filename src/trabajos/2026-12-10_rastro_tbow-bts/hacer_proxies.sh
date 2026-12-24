#!/bin/bash
# Proxies 30 fps constantes, libx264 veryfast crf 20 -g 30, AAC 48 kHz (ffmpeg aplica la rotación de cada .MOV).
#  - HDR HLG (IMG_4845 y la voz en off IMG_5740): tonemap a SDR BT.709 (mobius, como la caja navideña).
#  - SDR BT.709: solo fps.
#  - IMG_9577 (final) viene horizontal 1920x1080: queda horizontal.
# Uso: bash hacer_proxies.sh
export PATH="/c/Videos/_herramientas/ffmpeg/bin:$PATH"
ID=2026-12-10_rastro_tbow-bts
SRC=C:/Videos/crudos/$ID
cd "$(dirname "$0")/../../../public/trabajos/$ID/crudos" || exit 1
hacer() {
  n=$(basename "$1" .MOV); [ -f "$n.mp4" ] && return
  trc=$(ffprobe -v error -select_streams v:0 -show_entries stream=color_transfer -of csv=p=0 "$1")
  if [ "$trc" = "arib-std-b67" ]; then
    vf="fps=30,zscale=t=linear:npl=1000,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
  else
    vf="fps=30,format=yuv420p"
  fi
  ffmpeg -v error -y -i "$1" -vf "$vf" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset veryfast -crf 20 -g 30 -c:a aac -ar 48000 -b:a 160k "$n.tmp.mp4" && mv "$n.tmp.mp4" "$n.mp4"; echo "hecho $n ($trc)"
}
export -f hacer
ls $SRC/*.MOV | xargs -P 4 -I{} bash -c 'hacer "{}"'
echo LISTO
