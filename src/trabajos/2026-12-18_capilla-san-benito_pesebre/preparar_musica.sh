#!/usr/bin/env bash
# Música de los dos reels, desde la biblioteca de Mixkit, a -14 LUFS.
#  reyes:    "Christmas Jokes" (1021), desde 0,79 s (así un compás cae en el corte de la apertura, 6,5 s), 46 s
#  historia: "My Little Star" (1037), 0–56 s (también para el reel "obra")
#  detras:   "Christmas Jokes" (1021), 0–49 s
set -eu
ID=2026-12-18_capilla-san-benito_pesebre
FF=/c/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe
B=public/biblioteca/musica/mixkit
A=public/trabajos/$ID/audio
"$FF" -v error -y -ss 0.79 -t 46 -i $B/mixkit-1021.mp3 -af "afade=t=in:d=0.3,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 $A/musica_reyes.wav
"$FF" -v error -y -ss 0 -t 56 -i $B/mixkit-1037-my-little-star.mp3 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 $A/musica_historia.wav
"$FF" -v error -y -ss 0 -t 49 -i $B/mixkit-1021.mp3 -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 $A/musica_detras.wav
