#!/bin/bash
# Proxies 1920x1080, 30 fps constantes, libx264 veryfast crf 20 -g 30, AAC 48 kHz, etiquetados BT.709. SIN color (neutros).
#  - Sony 4K 29,97p (C0006 + Inserts): solo tamaño y fps.            -> toma_C0006.mp4, ins_<nombre>.mp4
#  - Testimonios HEVC 4K 30p: solo tamaño.                            -> t01…t19.mp4 (orden de grabación; mapa en datos/testimonios.tsv)
#  - Videocámara AVCHD 1080i: desentrelazado bwdif (un cuadro por cuadro) -> vc_<nombre>.mp4
# Los clips de ROTAR (grabados patas para arriba, sin metadato de rotación) se giran 180°.
# Uso: bash hacer_proxies.sh   (SRC=<carpeta> para leer de otro lado)
export PATH="/c/Videos/_herramientas/ffmpeg/bin:$PATH"
ID=2026-12-22_produ-familiar_documental
SRC=${SRC:-C:/Videos/crudos/$ID}
RAIZ="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$RAIZ/public/trabajos/$ID/crudos" || exit 1
export ROTAR="${ROTAR:-vc_00169 vc_00483}"   # nombres de salida separados por espacio (vistos en las hojas de contacto)
hacer() { # entrada salida filtro_previo
  [ -f "$2.mp4" ] && return
  rot=""; case " $ROTAR " in *" $2 "*) rot="hflip,vflip,";; esac
  ffmpeg -v error -y -i "$1" -map 0:v:0 -map 0:a:0 -vf "$3${rot}fps=30,scale=1920:1080:flags=lanczos,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -c:v libx264 -preset veryfast -crf 20 -g 30 -c:a aac -ar 48000 -ac 2 -b:a 160k "$2.tmp.mp4" && mv "$2.tmp.mp4" "$2.mp4" && echo "hecho $2"
}
export -f hacer
{
  echo "$SRC/C0006.MP4|toma_C0006|"   # la toma de apertura (C0004 fue una confusión: no se usa)
  for f in "$SRC"/Inserts/*; do b=$(basename "$f"); n=${b%.*}; e=${b##*.}; [ "$e" = mov ] && n="${n}m"; echo "$f|ins_$n|"; done
  i=0; : > "$RAIZ/public/trabajos/$ID/datos/testimonios.tsv"
  for f in "$SRC"/Testimonios/*.mov; do i=$((i+1)); n=$(printf 't%02d' $i); printf '%s\t%s\n' "$n" "$(basename "$f")" >> "$RAIZ/public/trabajos/$ID/datos/testimonios.tsv"; echo "$f|$n|"; done
  for f in "$SRC"/Videocamara/*.MTS; do echo "$f|vc_$(basename "$f" .MTS)|bwdif=mode=send_frame,"; done
} | tr -d '\r' | xargs -P 3 -d '\n' -I{} bash -c 'IFS="|" read -r a b c <<< "{}"; hacer "$a" "$b" "$c"'
# Copia 4K de la toma de apertura (para la entrega en 4K de la apertura: composición produ-familiar-apertura-16x9-4k, --scale=2)
[ -f toma_C0006_4k.mp4 ] || { ffmpeg -v error -y -i "$SRC/C0006.MP4" -map 0:v:0 -map 0:a:0 -vf "fps=30,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -preset veryfast -crf 14 -g 30 -c:a aac -ar 48000 -ac 2 -b:a 160k toma_C0006_4k.tmp.mp4 && mv toma_C0006_4k.tmp.mp4 toma_C0006_4k.mp4 && echo "hecho toma_C0006_4k"; }
echo LISTO
