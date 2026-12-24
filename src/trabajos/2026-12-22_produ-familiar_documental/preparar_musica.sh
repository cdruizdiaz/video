#!/usr/bin/env bash
# Música del documental (temas elegidos por la familia, carpeta "Musica" del cliente):
# arranca con "acoustic indie folk" (yourtunes), sigue "summer walk", "indie acoustic" y vuelve el primero para el cierre.
# Cada tema se iguala a ~-16 LUFS, se encadenan con fundidos cruzados de 2,5 s y el final funde con el video.
# Uso: bash preparar_musica.sh [duración total en segundos]
set -euo pipefail
ID=2026-12-22_produ-familiar_documental
FF=/c/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe
M="${MUSICA:-C:/Videos/crudos/$ID/Musica}"
T="${1:-565}"
OUT="public/trabajos/$ID/audio"
mkdir -p "$OUT"
A="$M/yourtunes-acoustic-indie-folk-498957.mp3"   # -7,5 LUFS
B="$M/folk_acoustic-summer-walk-152722.mp3"       # -15,9 LUFS
C="$M/jonasblakewood-indie-acoustic-619516.mp3"   # -8,1 LUFS
"$FF" -v error -y -i "$A" -i "$B" -i "$C" -i "$A" -filter_complex "
[0:a]volume=-8.5dB,aresample=48000[a];[1:a]volume=-0.1dB,aresample=48000[b];
[2:a]volume=-7.9dB,aresample=48000[c];[3:a]volume=-8.5dB,aresample=48000[d];
[a][b]acrossfade=d=2.5:c1=tri:c2=tri[ab];[ab][c]acrossfade=d=2.5:c1=tri:c2=tri[abc];
[abc][d]acrossfade=d=2.5:c1=tri:c2=tri,atrim=0:$T,afade=t=in:d=0.8,afade=t=out:st=$(awk "BEGIN{print $T-4}"):d=4[m]" \
  -map "[m]" -c:a aac -b:a 192k "$OUT/musica.m4a"
"$FF" -hide_banner -nostats -i "$OUT/musica.m4a" -af ebur128 -f null - 2>&1 | grep -E "I:|LRA:" | tail -2
