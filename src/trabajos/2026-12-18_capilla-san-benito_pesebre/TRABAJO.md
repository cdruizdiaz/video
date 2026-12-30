# 2026-12-18_capilla-san-benito_pesebre

| Campo | Valor |
|---|---|
| Cliente / marca | Capilla San Benito (sin kit de marca todavía: no hay `src/marcas/capilla-san-benito`) |
| Pieza | pesebre |
| Estado | 🟢 Cerrado (2026-12-30) **sin entrega final en esta PC**, a pedido del usuario |
| Abierto | 2026-12-18 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** videos para redes sociales de la Capilla San Benito con el material del pesebre viviente. Uno arranca con el clip de los Reyes Magos ("yo traje oro, yo traje incienso, yo traje mirra"). Si hace falta, dos videos.
- **Formato(s):** 9:16 1080×1920 · 30 fps (material 4K filmado en vertical: no hace falta reencuadrar)
- **Modo de animación:** no aplica (sin personajes animados)
- **Duración:** reel "reyes" 42,4 s · reel "historia" 53,8 s
- **Tono / estilo:** "reyes" alegre (los chicos, cortes al compás); "historia" emotivo (el relato de la obra como voz, fundidos). A confirmar por el cliente
- **Textos obligatorios:** propuestos: título "Pesebre viviente · Capilla San Benito", placa "¡Feliz Navidad! · Capilla San Benito". A confirmar
- **Llamado a la acción:** a confirmar
- **Entrega:** `out/2026-12-18_capilla-san-benito_pesebre/final/`

## Materiales
- **Origen:** `C:/Users/LUCIA/Pictures/Videos pesebre/` (57 clips C0317–C0373, Sony 4K 3840×2160, 29,97 fps, SDR, 3–43 s cada uno, ~12 min en total).
- **Originales:** `C:/Videos/crudos/2026-12-18_capilla-san-benito_pesebre/` (fuera del proyecto)
- **Proxies y material de trabajo:** `public/trabajos/2026-12-18_capilla-san-benito_pesebre/` (`hacer_proxies.sh`: **la cámara se usó girada** — el archivo es 3840×2160 sin dato de rotación, con las cabezas hacia la derecha — → `transpose=2`, proxies verticales 1080×1920, 30 fps constantes; `datos/transcripciones/` = Whisper de cada clip)
- **Marca:** falta (logo, colores y tipografía de la capilla)

## Guiones
- `guion_<pieza>.md` (generar con `/guion 2026-12-18_capilla-san-benito_pesebre`)

## Decisiones
- **Plantilla:** componente propio del trabajo, `ReelPesebre.tsx` (tomas mudas + música con ducking + voces con subtítulos por frase + título + placa con estrella). Tipografías Cormorant Garamond itálica y Nunito Sans; marfil `#FFF6E4` y dorado `#F0C674` (no hay kit de marca).
- **Reel "reyes":** abre con C0321 6,4–12,9 s ("Yo traje oro / incienso / mirra"), título sobre los tres Reyes (C0322) y montaje de los chicos y la obra con un corte por compás (`datos/pulsos_1021.json`), corazón "Donde nace Jesús, florece el Amor" (C0373) y placa.
- **Reel "historia":** la obra en orden con tres tramos del relato como voz: C0338 ("María escuchó a Dios…"), C0350 ("Y sigue eligiendo lugares sencillos para nacer…") y C0359 ("En esta Navidad comenzamos un camino…"). Subtítulos con `scripts/alinear.py` (`datos/alin_*.json`).
- **A confirmar (texto):** en C0359 se subtituló "Jesús quiere seguir naciendo **en cada uno**" (Whisper: "cada uno").
- **Música (provisoria, de la biblioteca; no se bajó nada nuevo):** "reyes": "Christmas Jokes" (Mixkit 1021, sha256 `80fe58869520`), tramo 0,79–46,79 s, 0,6 de fondo y 0,1 bajo la voz. "historia": "My Little Star" (Mixkit 1037, Michael Ramir C., sha256 `8efc36df9024`), 0–56 s, 0,55 / 0,11. Ambas a -14 LUFS (`preparar_musica.sh`). Alternativas en Mixkit para "historia" (falta aprobar la descarga): "Our Journey" (1073, piano, cálido), "My Christmas Prayer" (912), "Christmas Lullaby" (985).
- **Reedición del 2026-12-20 (pedido: uno más gracioso con el detrás de escena; otro del pesebre en sí, solo tomas quietas y estabilizadas).** Los reels "reyes" e "historia" quedan como estaban; se suman dos composiciones:
  - **Estabilidad de cada toma:** `medir_estabilidad.py` → `datos/estabilidad.json` (movimiento de cámara en px por cuadro cada 0,5 s, siguiendo puntos del fondo). Tomas quietas de la obra (< 4 px/cuadro): C0336, C0338, C0340, C0342, C0343, C0344 (10–19 s), C0348, C0349, C0350, C0354 (25–32 s), C0355 (0–12 s), C0356 (0–4 s), C0358 (6–18 y 35–42 s), C0366. Descartadas por movidas: C0351 (pastores), C0353 (baile de los ángeles), C0360, C0364.
  - **Reel "detras"** (`sanbenito-pesebre-detras`, 47 s): abre con C0321 entero, las tomas fallidas de los Reyes ("Más fuerte, porque hay mucho ruido") hasta la que sale bien, con rótulos "Toma 1/2/3" y "¡Quedó!"; después la voz de quien filma ("¿qué trajeron?" "Yo compré mucho oro", "¡Vengan, pastores!", "Sonriendo…", "¡Ay, hermoso!", "salúdenme un ratito"), los pastorcitos esperando, las familias con los celulares y el baile del final. Rótulos de humor: "Operativo pastores", "Concentración total", "Los paparazzi", "El after". Sin estabilizar (se eligieron los tramos más quietos de cada clip). Música: "Christmas Jokes" 0–49 s (0,6 / 0,15 bajo la voz).
  - **Reel "obra"** (`sanbenito-pesebre-obra`, 54 s): el pesebre en orden, solo con tomas quietas (`datos/tomas_obra.json`) y **estabilizadas** con vidstab en dos pasadas desde los originales 4K (`estabilizar.mjs` → `crudos/est_*.mp4`, suavizado 40 cuadros, zoom fijo óptimo). Mismas tres voces y subtítulos que "historia" y la misma música.
  - **A confirmar (texto):** en C0321 4,4–6,0 s quien filma da una indicación que no se entiende bien (Whisper: "No, para mí, no me grito, dale"): quedó sin subtítulo. "Yo compré mucho oro" (C0320) es lo que entiende Whisper. Los rótulos de humor son propuestas.
- **Material sin usar que sirve para otra pieza:** las palabras del sacerdote (C0362–C0364), entrevistas con micrófono (C0332–C0334), canto final (C0358, 43 s), el público y los aplausos (C0365–C0370).

## Entregas
| Archivo (`out/2026-12-18_capilla-san-benito_pesebre/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| (borrador) `revision/borrador_reyes_9x16_a.mp4` | 2026-12-18 | primer borrador: 42,4 s, -14,1 LUFS (pico -1,0 dB); `detectar_glitches` solo marca la placa final quieta (buscado) |
| (borrador) `revision/borrador_historia_9x16_a.mp4` | 2026-12-18 | primer borrador: 53,8 s, -14,0 LUFS; `detectar_glitches` solo marca la placa final quieta (buscado) |
| (borrador) `revision/borrador_detras_9x16_a.mp4` | 2026-12-20 | reedición "detrás de escena": 47,0 s, -14,1 LUFS (pico -1,1 dB); `detectar_glitches` sin glitches |
| (borrador) `revision/borrador_obra_9x16_a.mp4` | 2026-12-20 | reedición "el pesebre", tomas quietas y estabilizadas (0,1–1,6 px/cuadro después de estabilizar; el corazón 2,6): 53,8 s, -14,0 LUFS (pico -1,3 dB); sin glitches |

## Cómo rehacerlo
1. Restaurar `public/trabajos/2026-12-18_capilla-san-benito_pesebre/` desde `C:/Videos/archivo/2026-12-18_capilla-san-benito_pesebre/` (si el trabajo está cerrado).
2. `bash src/trabajos/2026-12-18_capilla-san-benito_pesebre/hacer_proxies.sh`, `bash …/preparar_musica.sh` y, para el reel "obra", `node …/estabilizar.mjs`
3. `npx remotion render src/index.ts sanbenito-pesebre-reyes | -historia | -detras | -obra <tmp>.mp4 --crf=18` → `bash scripts/terminar_audio.sh <tmp>.mp4 out/2026-12-18_capilla-san-benito_pesebre/final/<salida>_vN.mp4`

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟡 En curso
- **Archivo:** `C:/Videos/archivo/2026-12-18_capilla-san-benito_pesebre/`. Sin entrega final en esta PC: copia de los borradores (out/2026-12-18_capilla-san-benito_pesebre/revision/) en C:/Videos/archivo/2026-12-18_capilla-san-benito_pesebre/revision/
- **Originales de Mixkit archivados** (sha256): mixkit-1021.mp3 `80fe58869520`, mixkit-1037-my-little-star.mp3 `8efc36df9024`
- **Originales de cámara:** `C:/Videos/crudos/2026-12-18_capilla-san-benito_pesebre/` (8.59 GB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-12-18_capilla-san-benito_pesebre/` según su `ARCHIVADO.txt`; composiciones: `sanbenito-pesebre-detras`, `sanbenito-pesebre-obra`, `sanbenito-pesebre-reyes`, `sanbenito-pesebre-historia`.
