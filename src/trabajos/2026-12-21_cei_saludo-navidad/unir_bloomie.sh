#!/bin/bash
# Une la placa de Bloomie animada (render mudo de cei-saludo-navidad-placa-bloomie) con el saludo ya terminado.
# Transición: a los 2,0 s, deslizamiento a la izquierda de 0,4 s; el saludo entra con su primer cuadro sostenido y la voz arranca a los 2,4 s.
# Uso: bash unir_bloomie.sh <placa.mp4> <saludo-navidad_9x16_vN.mp4> <salida.mp4>
FF=C:/Videos/_herramientas/ffmpeg/bin
"$FF/ffmpeg" -v error -y -i "$1" -i "$2" -/filter_complex "$(dirname "$0")/unir_bloomie.filtro.txt" -map "[v]" -map "[au]" \
  -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart "$3"
