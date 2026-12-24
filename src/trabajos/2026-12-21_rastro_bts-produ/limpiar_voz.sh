#!/bin/bash
# Voz limpia (DeepFilterNet) para un proxy: IMG_<n>.mp4 → IMG_<n>_limpio.mp4 (video copiado, audio sin ruidos de fondo ni golpecitos).
# Uso: bash limpiar_voz.sh 0270
FF=C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe
C="$(dirname "$0")/../../../public/trabajos/2026-12-21_rastro_bts-produ/crudos"; T=$(mktemp -d)
"$FF" -v error -y -i "$C/IMG_$1.mp4" -vn -ar 48000 -ac 1 "$T/v.wav" && C:/Videos/_herramientas/.venv/Scripts/deepFilter.exe "$T/v.wav" -o "$T/df" >/dev/null 2>&1 &&
"$FF" -v error -y -i "$C/IMG_$1.mp4" -i "$T/df/v_DeepFilterNet3.wav" -map 0:v -map 1:a -c:v copy -c:a aac -ar 48000 -b:a 160k "$C/IMG_$1_limpio.mp4" && echo "hecho IMG_$1_limpio"
rm -rf "$T"
