#!/bin/bash
# Transcribe (Whisper, tiempos por palabra) todos los testimonios, la toma de apertura y la videocámara.
# Uso: bash transcribir_todo.sh  → public/trabajos/<ID>/datos/transcripciones/<clip>.json  (no rehace los que ya están)
ID=2026-12-22_produ-familiar_documental
cd "$(dirname "$0")/../../.." || exit 1
mkdir -p public/trabajos/$ID/datos/transcripciones
for f in public/trabajos/$ID/crudos/t[0-9]*.mp4 public/trabajos/$ID/crudos/toma_*.mp4 public/trabajos/$ID/crudos/vc_*.mp4; do
  n=$(basename "$f" .mp4); s=public/trabajos/$ID/datos/transcripciones/$n.json
  [ -f "$s" ] || node scripts/transcribir.mjs "$f" "$s" > /dev/null 2>&1 || echo "FALLO $n"
done
echo LISTO
