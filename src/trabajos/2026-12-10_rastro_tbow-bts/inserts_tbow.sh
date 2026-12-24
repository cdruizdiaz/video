#!/bin/bash
# Inserts de "The Book of Wishes" (planos de datos/planos.json del teaser 2026-11-27_cei_tbow-teaser), mudos (criterio
# general: inserts sin sonido), desde los reels de la cliente ya en el teaser (1080x1920, 30 fps). Uso: bash inserts_tbow.sh
export PATH="/c/Videos/_herramientas/ffmpeg/bin:$PATH"
cd "$(dirname "$0")/../../.." || exit 1
T=public/trabajos/2026-11-27_cei_tbow-teaser/crudos
O=public/trabajos/2026-12-10_rastro_tbow-bts/crudos
# nombre video desde hasta (plano del teaser; 53 y 22 corregidos mirando los cuadros: los tiempos de planos.json no coincidían)
while read n v a b; do
  [ -f "$O/tbow_$n.mp4" ] || ffmpeg -nostdin -v error -y -ss $a -to $b -i $T/$v.mp4 -an -c:v libx264 -preset veryfast -crf 18 -g 30 "$O/tbow_$n.mp4"
done <<'L'
25 r2 4.267 5.333
53 r2 62.1 65.8
33 r2 24.933 25.567
62 r3 26.533 27.267
7 r1 17.033 27.833
75 r3 58.933 60.3
6 r1 14.467 16.833
26 r2 5.533 10.233
22 r1 72.1 74.9
54 r2 65.7 68.7
aula r1 2.3 4.6
tiburon r3 8.1 10.9
tablet r1 1.15 1.95
grupo r2 13.15 15.2
L
echo LISTO
