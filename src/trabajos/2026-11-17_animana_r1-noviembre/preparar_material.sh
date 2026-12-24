#!/usr/bin/env bash
# Prepara los inserts (tramos cortos de Clientes/Animaná, sin audio, 30 fps, rango estándar BT.709) y las fotos de producto
# del reel R1 de noviembre. Correr desde la raíz del proyecto: bash src/trabajos/2026-11-17_animana_r1-noviembre/preparar_material.sh
set -euo pipefail
ID=2026-11-17_animana_r1-noviembre
FF=C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe
CLI="C:/Users/LUCIA/Documents/RASTRO/Clientes/Animaná"
CRU="C:/Videos/crudos/$ID"
P="public/trabajos/$ID"
mkdir -p "$P/crudos" "$P/img" "$P/audio"

# Rango completo (yuvj, cámaras Canon/Nikon) → estándar, sin audio (criterio: inserts sin sonido)
SDR="fps=30,scale=1920:1080:in_range=full:out_range=limited,format=yuv420p"
# iPhone HLG → SDR BT.709 (criterio: crudos iPhone HDR); la rotación la aplica ffmpeg solo → queda vertical
HLG="fps=30,zscale=t=linear:npl=1000,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,scale=1080:1920,format=yuv420p"
# Ya en rango estándar
STD="fps=30,format=yuv420p"
V="-c:v libx264 -preset veryfast -crf 18 -g 30 -an -colorspace bt709 -color_primaries bt709 -color_trc bt709"

tramo() { # salida origen desde duración filtro
  $FF -hide_banner -loglevel error -y -ss "$3" -t "$4" -i "$2" -vf "$5" $V "$P/crudos/$1.mp4"
  echo "  $1.mp4  ($2 @ $3 s, $4 s)"
}
echo "Inserts:"
tramo andes        "$CLI/Contenido/1. Naturaleza y animales/AdobeStock_311963071.mov" 2.5 6 "$STD"
tramo vicunas      "$CLI/Contenido/1. Naturaleza y animales/DSC_4137.MOV" 8 6 "$SDR"
tramo fibra_mujeres "$CLI/Contenido/1. Naturaleza y animales/MVI_0462.MOV" 18 6 "$SDR"
tramo fibra_manos  "$CLI/Contenido/1. Naturaleza y animales/MVI_0460.MOV" 9 5 "$SDR"
tramo tejiendo     "$CLI/Contenido/TEJIENDO A MANO/artesanos 2.MOV" 0.5 5.5 "$SDR"
tramo agujas       "$CLI/Contenido/TEJIENDO A MANO/artesanos 1.MOV" 2 5 "$SDR"
tramo urdimbre     "$CLI/Contenido/TELAR MANUAL/DSC_4002.MOV" 1.5 6 "$SDR"
tramo telar        "$CLI/Contenido/TELAR MANUAL/DSC_4014.MOV" 1 7 "$SDR"
tramo chal_ciudad  "$CLI/Contenido/Chales/IMG_5629.MOV" 0.5 5 "$HLG"
tramo chal_ciudad2 "$CLI/Contenido/Chales/IMG_5632.MOV" 2 6 "$HLG"
tramo chal_gris    "$CLI/Chal faustina y amalia/Camera_movement_fashion_photograph_1080p_20260921102658.mp4" 0 8 "$STD"

echo "Inserts nuevos (2026-11-17, 2ª tanda: más variedad, material del documental y de tintes que no se usó en otros reels):"
DOC="$CLI/Videos documental"
DOCF="crop=1920:1012:0:32,fps=30,format=yuv420p"  # el documental trae bandas negras arriba (32 px) y abajo (36 px): se recortan
tramo llamas       "$DOC/JASIMANA0042_1.mp4" 7.5 5 "$DOCF"
tramo llama_hombre "$DOC/JASIMANA0036_1.mp4" 8.8 5 "$DOCF"
tramo corral       "$DOC/Cámara en salta 2/JASIMANA0029_1.mp4" 473.5 5 "$DOCF"
tramo tintes       "$CLI/Contenido/2. Tintes naturales/MVI_7334 muestra tintura natural 2.MOV" 0 4 "$SDR"
tramo hilando      "$DOC/JASIMANA0017_1.mp4" 19 5 "$DOCF"
tramo telar_hombre "$DOC/JASIMANA0059_1.mp4" 308.5 5 "$DOCF"
tramo madejas      "$DOC/JASIMANA0064_1.mp4" 46.8 5 "$DOCF"
tramo altiplano    "$DOC/JASIMANA0024_1.mp4" 74 5 "$DOCF"   # plano fijo (el más quieto del clip): reemplaza a llama_hombre, "muy movido"
tramo chal_8k      "$CLI/Contenido/Chales/20260502_143939.mp4" 0 6 "fps=30,scale=1080:1920,format=yuv420p"

echo "Entrevista sin el logo del video original (delogo, x 1676–1834 / y 56–214), tramo 49,5–58,5 s:"
$FF -hide_banner -loglevel error -y -ss 49.5 -t 9 -i "$CRU/Entrevista solo voz.mp4" -vf "fps=30,delogo=x=1676:y=56:w=158:h=158,format=yuv420p" $V "$P/crudos/entrevista_sinlogo.mp4"
echo "  entrevista_sinlogo.mp4"

echo "Fotos (lado largo 2160 px):"
foto() { # salida origen
  $FF -hide_banner -loglevel error -y -i "$CRU/img/$2" -vf "scale='if(gt(iw,ih),2160,-2)':'if(gt(iw,ih),-2,2160)'" -q:v 3 "$P/img/$1.jpg"
  echo "  $1.jpg  ($2)"
}
foto amathilde_azul      "Amathilde Azul, Sw Full, Loto Negro5132.jpg"
foto amathilde_cobre     "Amathilde Cobre, Sw Full, Loto Negro, Luz Morron5194.jpg"
foto amathilde_rosa      "Amathilde Rosa0972.jpg"
foto amathilde_hombre    "Amathilde Azul Hombre1522.jpg"
foto amalia_negro        "Amalia negro2589.jpg"
foto aiken_1             "Animana SS21 0105.jpg"
foto aiken_2             "Animana SS21 0107.jpg"
foto aiken_gris          "Cartera Aiken Gris Oscuro4669.jpg"
foto dukallpa_1          "ANIMANA_D2_2765.jpg"
foto dukallpa_2          "ANIMANA_D2_2817.jpg"
foto dukallpa_3          "ANIMANA_D2_2758.jpg"
foto alpage_1            "Chal Alpage2859.jpg"
foto alpage_2            "Chal Alpage2886.jpg"

echo "Voz (tramo 50,22–98,62 s del original, hasta \"nuestro cuerpo\"; voz ya separada por el usuario):"
$FF -hide_banner -loglevel error -y -ss 50.22 -to 98.62 -i "$CRU/Entrevista solo voz.mp4" -vn \
  -af "afade=t=in:d=0.02,areverse,afade=t=in:d=0.08,areverse,loudnorm=I=-16:TP=-2:LRA=7" -ar 48000 -ac 2 "$P/audio/voz.wav"
echo "  audio/voz.wav"

echo "Música (Mixkit 351 \"Slow Pop\", Arulo): 0–58 s, entrada 1,5 s, salida 2 s, −14 LUFS:"
$FF -hide_banner -loglevel error -y -i public/biblioteca/musica/mixkit/mixkit-351-slow-pop.mp3 -t 58 \
  -af "afade=t=in:d=1.5,afade=t=out:st=56:d=2,loudnorm=I=-14:TP=-1.5:LRA=11" -ar 48000 -ac 2 "$P/audio/musica.wav"
echo "  audio/musica.wav"
