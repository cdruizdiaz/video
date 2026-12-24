#!/bin/bash
# Alineación forzada (scripts/alinear.py) de cada testimonio con su texto de Whisper → datos/alineado/<clip>.json
# (tiempos por palabra de 20 ms: con eso se cortan las frases; Whisper solo no alcanza).
ID=2026-12-22_produ-familiar_documental
cd "$(dirname "$0")/../../.." || exit 1
D=public/trabajos/$ID/datos; mkdir -p $D/alineado
for f in $D/transcripciones/t[0-9]*.json; do
  n=$(basename "$f" .json); [ -f "$D/alineado/$n.json" ] && continue
  txt=$(node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));console.log(j.segmentos.map(s=>s.texto.trim()).join(" "))' "$f")
  C:/Videos/_herramientas/.venv/Scripts/python.exe scripts/alinear.py public/trabajos/$ID/crudos/$n.mp4 "$txt" --json $D/alineado/$n.json > /dev/null 2>&1 || echo "FALLO $n"
done
echo LISTO
