#!/usr/bin/env bash
# Música del motion graphic: el audio del video de WhatsApp que mandó el usuario, sin los 0,33 s de silencio del principio.
set -e
ID=2026-11-18_cei_logros
FF=C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe
P=public/trabajos/$ID/audio
$FF -y -loglevel error -i "C:/Videos/crudos/$ID/WhatsApp Video 2026-11-18 at 3.07.51 PM.mp4" -vn -ar 48000 -ac 2 $P/musica_original.wav
$FF -y -loglevel error -ss 0.33 -i $P/musica_original.wav -af "afade=t=in:d=0.01" -ar 48000 $P/musica.wav
# pulsos medidos sobre el original: python scripts/pulsos.py $P/musica_original.wav public/trabajos/$ID/datos/pulsos.json
