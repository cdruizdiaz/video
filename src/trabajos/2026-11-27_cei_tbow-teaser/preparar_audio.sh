#!/usr/bin/env bash
# Audio del teaser (v2): golpe de intro propio en 0 s + "Energetic Hip Hop" (skilsel, archivo que mandó el cliente:
# audio/musica_hiphop.mp3) desde 2,169 s del tema, así su entrada fuerte (3,669 s) cae en 1,5 s del video
# (cuadro 45, primer corte) y su arranque suena debajo del golpe. 15 s, fundido final de 1,2 s.
# Sale a public/trabajos/<ID>/audio/teaser_mezcla_v2.wav (el -14 LUFS final lo hace terminar_audio.sh).
# v1 (teaser_mezcla.wav): "Games Music" (Mixkit 706) desde 71,634 s con adelay de 1,5 s, duración 13,5 s.
set -euo pipefail
ID=2026-11-27_cei_tbow-teaser
FF=C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe
PY=C:/Videos/_herramientas/.venv/Scripts/python.exe
A=public/trabajos/$ID/audio
MUSICA=$A/musica_hiphop.mp3
MUS_DESDE=2.169
DURA=15

"$PY" src/trabajos/$ID/golpe_intro.py "$A/golpe_intro.wav"

"$FF" -v error -y -i "$A/golpe_intro.wav" -i "$MUSICA" -filter_complex "
[0:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.4,apad=whole_dur=${DURA}[g];
[1:a]atrim=start=${MUS_DESDE}:duration=${DURA},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,
 afade=t=in:d=0.4,afade=t=out:st=13.8:d=1.2,volume=0.75[m];
[g][m]amix=inputs=2:normalize=0,atrim=duration=${DURA},alimiter=limit=0.9[s]" -map "[s]" -c:a pcm_s16le "$A/teaser_mezcla_v2.wav"

for r in "0:1.5" "1.5:12"; do "$FF" -hide_banner -ss ${r%%:*} -t ${r##*:} -i "$A/teaser_mezcla_v2.wav" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:"; done
