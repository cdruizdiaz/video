#!/bin/bash
# "Christmas Jokes" (Mixkit 1021, 68 s) dos veces seguidas con un fundido cruzado de 1,5 s (≈134,5 s, lo que dura el
# reel v1), fundido de salida de 3 s y -14 LUFS. El volumen se baja en Remotion bajo la voz.
export PATH="/c/Videos/_herramientas/ffmpeg/bin:$PATH"
ID=2026-12-09_rastro_caja-navidena
cd "$(dirname "$0")/../../.." || exit 1
M=public/biblioteca/musica/mixkit/mixkit-1021.mp3
ffmpeg -v error -y -i $M -i $M -filter_complex "[0][1]acrossfade=d=1.5:c1=tri:c2=tri,afade=t=out:st=131.5:d=3,loudnorm=I=-14:TP=-1.5:LRA=11[a]" -map "[a]" -ar 48000 public/trabajos/$ID/audio/musica.wav
ffprobe -v error -show_entries format=duration -of csv=p=0 public/trabajos/$ID/audio/musica.wav
ffmpeg -hide_banner -i public/trabajos/$ID/audio/musica.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
