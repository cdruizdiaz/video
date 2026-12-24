#!/usr/bin/env bash
# Prepara el material del R2 de noviembre (Chaleco Tulipán).
#  - Fotos: HEIC del iPhone (4032×3024) y JPG de estudio "Tulipan <color><n>.jpg" → public/…/img/<n>.jpg / <Color><n>.jpg
#    ("Varde" del nombre original → "Verde"). "IMG_5587 (1).HEIC" es idéntica a IMG_5587 (cmp): no se usa.
#    El guion nombra IMG_5585, que no vino en la carpeta.
#  - Música: lp-studio "Whispers in the rain" desde 10,566 s (entra la batería: golpe en el cuadro 0), 34 s, −14 LUFS.
#  - Pulsos: scripts/pulsos.py → datos/pulsos.json (83,4 bpm).
set -euo pipefail
ID=2026-11-20_animana_r2-noviembre
FF=C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe
CR="C:/Videos/crudos/$ID"
P="public/trabajos/$ID"
for f in "$CR"/fotos/IMG_*.HEIC* "$CR"/fotos/*.jpg; do
  [ "$(basename "$f")" = "IMG_5587 (1).HEIC" ] && continue
  n=$(basename "$f" | sed -E 's/^IMG_([0-9]+).*/\1/; s/^Tulipan (.*)\.jpg$/\1/; s/ //g; s/Varde/Verde/')
  "$FF" -hide_banner -loglevel error -y -i "$f" -frames:v 1 -q:v 2 "$P/img/$n.jpg"
done
"$FF" -hide_banner -loglevel error -y -ss 10.566 -t 34 -i "$CR/lp-studio-music-whispers-in-the-rain-lo-fi-chill-233176.mp3" \
  -af "afade=t=in:d=0.02,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -ac 2 "$P/audio/musica.wav"
C:/Videos/_herramientas/.venv/Scripts/python.exe scripts/pulsos.py "$P/audio/musica.wav" "$P/datos/pulsos.json"
