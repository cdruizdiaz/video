#!/usr/bin/env bash
# Prepara el material del R4 de noviembre (Manta Dukallpa).
#  - Fotos (Noviembre/R4/fOTOS, 4380×6570): achicadas a 3240 px del lado largo → img/<n>.jpg; después retocar.py → ret_<n>.jpg.
#  - Música (v2): "Soft Hourglass" (lofcosmos) desde 13,338 s (entra la batería, golpe en el cuadro 0), 45 s, −14 LUFS; pulsos.
#    (v1: "Jazz Aesthetic", lafrey_music, desde 12,007 s.)
#  - Voz: voz_completa.wav = la entrevista con la voz aislada (la misma del R1: public/trabajos/2026-11-17_animana_r1-noviembre/audio).
#  - Adriana a cámara: crudos/adriana.mp4 = fz_adri.mp4 del R1 (video de Fatou, 15:08, recortado a vertical).
set -euo pipefail
ID=2026-11-20_animana_r4-noviembre
R1=public/trabajos/2026-11-17_animana_r1-noviembre
FF=C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe
CR="C:/Videos/crudos/$ID"
P="public/trabajos/$ID"
for f in "$CR"/fotos/*.jpg; do
  n=$(basename "$f" | sed -E 's/^Copia de //; s/ANIMANA_D2_//; s/ELEGIDA INICIO 2/elegida_inicio2/; s/ELEGIDA 3/elegida3/; s/\.jpg$//')
  "$FF" -hide_banner -loglevel error -y -i "$f" -vf "scale='if(gt(iw,ih),3240,-2)':'if(gt(iw,ih),-2,3240)':flags=lanczos" -q:v 2 "$P/img/$n.jpg"
done
"$FF" -hide_banner -loglevel error -y -ss 13.338 -t 45 -i "$CR/lofcosmos-soft-hourglass-1-580812.mp3" \
  -af "afade=t=in:d=0.02,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -ac 2 "$P/audio/musica.wav"
C:/Videos/_herramientas/.venv/Scripts/python.exe scripts/pulsos.py "$P/audio/musica.wav" "$P/datos/pulsos.json"
cp "$R1/audio/voz_completa.wav" "$P/audio/voz_completa.wav"
cp "$R1/crudos/fz_adri.mp4" "$P/crudos/adriana.mp4"
cp "$R1/crudos/fz_adri_sonrie.mp4" "$P/crudos/adriana_sonrie.mp4"
