#!/usr/bin/env bash
# Prepara el material del R3 de noviembre (chaguar, Cartera Aiken en la playa).
#  - Fotos: los HEIC del iPhone (4032×3024) a JPG en public/…/img/ (ffmpeg arma la grilla de mosaicos del HEIC).
#    "IMG_6398 (1).HEIC" es idéntica a IMG_6398 (cmp): no se usa.
#  - Aiken gris oscuro: la de R1/img (el guion la pide para el plano final y sirve para el macro del arranque).
#  - Música (borrador-b, pedido del cliente): "Peaceful Biome" (thatlofishow, Pixabay), copiada en los crudos;
#    desde 23,25 s (ya con la batería, un golpe justo al empezar; borrador-c), 32 s, a −14 LUFS. (borrador-a: Mixkit 371 "Cat Walk".)
# Uso (desde la raíz): bash src/trabajos/2026-11-17_animana_r3-noviembre/preparar_material.sh
set -euo pipefail
ID=2026-11-17_animana_r3-noviembre
FF=$(node -e "console.log(require('./scripts/herramientas.json').ffmpeg)")
CR="C:/Videos/crudos/$ID/fotos"
P="public/trabajos/$ID"

for n in 5792 5794 5796 6398 6744 6746 6747 6748 6750 6753; do
  src=$(ls "$CR"/IMG_${n}.HEIC* | head -1)
  "$FF" -hide_banner -loglevel error -y -i "$src" -frames:v 1 -q:v 2 "$P/img/f$n.jpg"
done
"$FF" -hide_banner -loglevel error -y -i "$CR/Cartera Aiken Gris Oscuro4669.jpg" -q:v 2 "$P/img/aiken_gris.jpg"

MUS="C:/Videos/crudos/$ID/thatlofishow-peaceful-biome-323227.mp3"
"$FF" -hide_banner -loglevel error -y -ss 23.247 -t 32 -i "$MUS" \
  -af "afade=t=in:d=0.02,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -ac 2 "$P/audio/musica.wav"
# Golpe de tecla de máquina de escribir (uno por letra, en CollageChaguar), compuesto por código: ruido con caída rápida
# + clic metálico + golpe grave, 90 ms. (El sfx de Mixkit no se pudo bajar.)
"$FF" -hide_banner -loglevel error -y -f lavfi   -i "aevalsrc='(random(0)*2-1)*exp(-t*260)*0.9 + sin(2*PI*2300*t)*exp(-t*380)*0.25 + sin(2*PI*140*t)*exp(-t*90)*0.35':s=48000:d=0.09"   -af "highpass=f=180,lowpass=f=9000,afade=t=out:st=0.07:d=0.02" -ac 2 "$P/audio/tecla.wav"
echo "listo: $(ls "$P/img" | grep -c jpg) fotos, música en $P/audio/musica.wav"
