#!/usr/bin/env bash
# 5ª tanda (2026-11-17): inserts del video "pad_fatou_en_mode_argentine_241211 (720p).mp4" (Clientes/Animaná/Noviembre/R1),
# que pasó el cliente: tienda (13:55–14:20), Adriana hablando (15:03 y 15:08–15:23) y Catamarca (17:23–19:25).
# Nunca aparece la conductora: solo tramos sin ella. Es 1280×720 a 25 fps: se recorta un vertical de 405×720 y se agranda a
# 1080×1920 con lanczos + un poco de nitidez (Real-ESRGAN tarda 38 s por cuadro y deja la piel de plástico). Sin audio.
# Fotos: Adriana (Noviembre/R1/Adriana) y Cartera Aiken en la playa (Noviembre/R3/fotos, ya convertida en el trabajo R3).
# Correr desde la raíz del proyecto.
set -euo pipefail
ID=2026-11-17_animana_r1-noviembre
FF=C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe
R1="C:/Users/LUCIA/Documents/RASTRO/Clientes/Animaná/Noviembre/R1"
VID="$R1/pad_fatou_en_mode_argentine_241211 (720p).mp4"
P="public/trabajos/$ID"
V="-c:v libx264 -preset veryfast -crf 18 -g 30 -an -colorspace bt709 -color_primaries bt709 -color_trc bt709"
f() { # salida desde duración x (px del recorte en el cuadro de 1280)
  $FF -hide_banner -loglevel error -y -ss "$2" -t "$3" -i "$VID" \
    -vf "crop=405:720:$4:0,scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,fps=30,setsar=1,format=yuv420p" $V "$P/crudos/fz_$1.mp4"
  echo "  fz_$1.mp4  ($2 s, $3 s, x $4)"
}
f perchero   835.25 1.7 438
f chales     837.05 1.8 438
f trama      838.95 2.0 438
f apiladas   843.65 2.9 438
f barrido    850.45 1.9 438
f poncho     857.55 2.6 438
f adri       912.6  3.2 560
f montanas   1042.75 1.85 438
f santamaria 1111.75 2.1 438
f campesino  1119.15 2.4 380
f llamas     1121.65 1.95 438
f llama      1127.15 1.3 438
f hombre     1143.45 2.0 330
f alpaca     1151.75 2.4 438
f mascara    1154.3 2.0 438
f vellon     1161.05 2.0 438
f textil     1107.45 1.3 438
f adri_sonrie 1108.75 1.45 438
echo "Fotos:"
for n in 17486 17501 17580 17585; do cp "$R1/Adriana/ANIMANA$n.jpg" "$P/img/adriana_$n.jpg"; done
cp "public/trabajos/2026-11-17_animana_r3-noviembre/img/f6398.jpg" "$P/img/aiken_playa.jpg"
echo "  adriana_*.jpg, aiken_playa.jpg"

# Color de la entrevista (8ª tanda): venía verde amarillenta en todos los tonos. La primera corrección (solo los blancos)
# no alcanzó: el pelo, el chal y la piel seguían verdes. colorbalance por zonas (sombras, medios y altas): menos verde,
# más rojo y azul. Medido: blusa 225/229/211 → 236/230/222; sombra del pelo 107/103/82 → 126/106/101; mejilla 204/168/127 → 218/172/142.
# Sale del proxy sin logo (borrar_logo.py).
$FF -hide_banner -loglevel error -y -i "$P/crudos/entrevista_sinlogo.mp4" \
  -vf "colorbalance=rs=0.04:gs=-0.06:bs=0.05:rm=0.06:gm=-0.08:bm=0.06:rh=0.03:gh=-0.03:bh=0.03,eq=contrast=0.97:brightness=0.02:gamma=1.05,format=yuv420p" \
  -c:v libx264 -preset veryfast -crf 16 -g 30 -an "$P/crudos/entrevista_color.mp4"
echo "  entrevista_color.mp4"

# 10ª tanda: los collages del 18:12–18:22 (dos cuadros arriba de 636×410 y uno ancho abajo de 1280×302, con bordes negros
# de 8 px) se rearman en vertical: los tres cuadros apilados (1080×688, 1080×688, 1080×528) con 8 px oscuros entre ellos.
# Los cuadros cambian de toma cada uno a su tiempo, como en el video. Solo tramos sin la conductora en ninguno de los tres.
triptico() { # salida desde duración
  $FF -hide_banner -loglevel error -y -ss "$2" -t "$3" -i "$VID" -filter_complex \
    "[0:v]split=3[a][b][c];\
     [a]crop=636:405:0:2,scale=1080:688:flags=lanczos,pad=1080:696:0:0:color=0x16110a[a2];\
     [b]crop=636:405:644:2,scale=1080:688:flags=lanczos,pad=1080:696:0:0:color=0x16110a[b2];\
     [c]crop=618:302:331:418,scale=1080:528:flags=lanczos[c2];\
     [a2][b2][c2]vstack=3,unsharp=5:5:0.4,fps=30,setsar=1,format=yuv420p[v]" \
    -map "[v]" $V "$P/crudos/fz_$1.mp4"
  echo "  fz_$1.mp4  (tríptico, $2 s, $3 s)"
}
triptico tejedora 1092.64 1.45  # madeja en el devanador · tejedora sonriendo · telar a rayas
triptico ollas    1095.86 2.05  # ollas de tinte · ollas al fuego → tejedora · lana roja en la olla
triptico fuego    1100.86 1.3   # lana colgada sobre el fuego · madeja roja en la olla · madejas secándose
