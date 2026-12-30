# 2026-11-27_cei_tbow-teaser

| Campo | Valor |
|---|---|
| Cliente / marca | CEI (`src/marcas/cei`) |
| Pieza | Teaser de "The book of wishes" para historia de IG |
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Abierto | 2026-11-27 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** teaser para subir como video a una historia del CEI: montaje dinámico con tomas de los videos de "The book of wishes" (R1, R2 y R3) y, por encima, el texto "Something's coming". Con música y, al inicio, un golpe de intro cinematográfico.
- **Formato(s):** 9:16 1080×1920 · 30 fps
- **Modo de animación:** plano (sin personajes).
- **Duración:** 15 s (confirmado).
- **Tono / estilo:** tráiler: cortes rápidos al ritmo de la música, azul royal y vino del CEI (criterio de la serie), tipografías Filson Pro / New Spirit.
- **Textos obligatorios:** "Something's coming" (sobre el montaje) y "Stay tuned" (v2–v3 en placa final; desde la v4, encima de los videos desde los 10 s; en la v1 era "Coming soon").
- **Sonido de intro:** se pidió "un sonido de intro de Netflix". El "ta-dum" de Netflix es una marca sonora registrada: no se usa. Va un golpe cinematográfico propio (impacto grave con cola de sala y acorde oscuro) que da la misma sensación de apertura.
- **Llamado a la acción:** "Stay tuned" encima de los videos, desde el pulso de los 10 s (v4).
- **Entrega:** `out/2026-11-27_cei_tbow-teaser/final/`

## Materiales
- **Originales:** los reels de la cliente, ya en sus trabajos: R1 `2026-11-19_cei_tbow-r1/crudos/nuevo_hq.mp4`, R2 `2026-11-24_cei_tbow-r2/crudos/r2_hq.mp4`, R3 `2026-11-24_cei_tbow-r3/crudos/r3_hq.mp4` (sus originales en `C:/Videos/crudos/<ID de cada uno>/`).
- **Proxies:** copia de esos tres en `public/trabajos/2026-11-27_cei_tbow-teaser/crudos/` (`r1.mp4`, `r2.mp4`, `r3.mp4`; 1080×1920, 30 fps; 84,8 · 73,9 · 74,8 s). Se usan mudos (criterio general: inserts sin sonido).
- **Marca:** `public/marcas/cei/`

## Guiones
- `guion_teaser.md` (generar con `/guion 2026-11-27_cei_tbow-teaser`)

## Decisiones
- **Plantilla:** propia del trabajo (`Teaser.tsx`, composición `cei-tbow-teaser`): 0–1,5 s negro con resplandor cálido y golpe de intro; 15 tomas mudas de R1–R3 cortadas al pulso (2 o 1 pulsos, con golpe de zoom y destello suave en cada corte) con "Something's coming" (New Spirit, hueso + agosto, letra por letra con desenfoque, espaciado que se abre); placa "Coming soon" sobre carbón/royal con destello blanco de entrada y raya vino, fundido final.
- **Música:** "Games Music" (Grigoriy Nuzhny, Mixkit 706), 143,6 bpm, tramo 71,634–85,134 s (el más intenso), entra en el cuadro 45. Golpe de intro propio sintetizado (`golpe_intro.py`), no el de Netflix. Mezcla horneada con `preparar_audio.sh` → `audio/teaser_mezcla.wav`.
- **Música v2 (pedido 2026-11-27):** "Energetic Hip Hop" de skilsel, archivo que mandó el cliente (`Downloads/skilsel-energetic-hip-hop-8303.mp3` → `C:/Videos/crudos/<ID>/` y `audio/musica_hiphop.mp3`; por el nombre parece de Pixabay: confirmar la licencia). 129,2 bpm (`datos/pulsos_hiphop.json`). Arranca en 2,169 s del tema debajo del golpe, y su entrada fuerte (3,669 s) cae en el primer corte (cuadro 45). Mezcla `audio/teaser_mezcla_v2.wav` (`preparar_audio.sh`).
- **Textos animados (v2):** letras que caen con resorte desde más grandes y con desenfoque; el bloque golpea y gira apenas (alternando el lado) en cada corte; "coming" con una ola suave; salida letra por letra hacia arriba antes de la placa. Placa: "Stay" y "tuned" golpean cada una en un pulso (cuadros 356 y 371), desde grandes y giradas; después la placa late al pulso y la raya vino crece con resorte.
- **v3 (pedido 2026-11-27: "en los primeros beats quiero videos, no oscuro; cambios mucho más rápidos para que no sea tan spoiler; movimientos y zooms tipo tráiler; animaciones al ritmo"):** video desde el cuadro 0 (el golpe suena sobre la tapa del libro con un resplandor cálido en modo "screen"); 32 tomas de 1 pulso o medio pulso (`MONTAJE` en `composiciones.ts`, sobre `datos/planos.json`: 79 planos entre cortes detectados con ffmpeg `scene>0,25`, hoja numerada `revision/planos.png` de `hoja_planos.py`); cada toma con movimiento (acercar, izquierda, alejar, subir, derecha, giro, en rotación), golpe de zoom al entrar y latigazo con desenfoque + destello en cada comienzo de compás. Textos: cada palabra cae y aterriza justo en un pulso ("Something's" en la entrada fuerte, cuadro 45; "coming" dos pulsos después, 73; "Stay" 356, "tuned" 370), el bloque late y gira apenas en cada pulso, y las letras se van hacia arriba terminando justo en el corte a la placa. Todo se calcula desde `pulsos_hiphop.json`.
- **v4 (pedido 2026-11-27: "en el segundo 10, con ese beat, que se escriba arriba de los videos 'stay tuned', no una placa aparte"):** sin placa. "Something's coming" se va letra por letra y termina 4 cuadros antes del pulso de los 10 s; "Stay" cae en ese pulso (cuadro 302) y "tuned" en el siguiente (316), en New Spirit 150 px, en el mismo lugar (y = 1400), con el mismo latido por pulso, ola en "tuned" y una raya vino que crece con resorte. Las tomas siguen debajo hasta el final: 6 nuevas de 1 pulso (planos 11, 37, 59, 42, 29, 24) y la última (plano 5) hasta el cuadro 450; fundido a negro en los últimos 12 cuadros.
- **Otras:** tomas elegidas con `revision/hoja_r*.png` y `revision/candidatas.png` (arranques corridos para no agarrar cortes de la cliente).

## Entregas
| Archivo (`out/2026-11-27_cei_tbow-teaser/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| `teaser_9x16_v1.mp4` | 2026-11-27 | Primera versión. 15 s, −14,2 LUFS, pico −3,2 dBFS. `detectar_glitches`: negro 1,27–1,47 s (fin del golpe de intro) y destello blanco en 354–355 (entrada de la placa), a propósito |
| `teaser_9x16_v2.mp4` | 2026-11-27 | Música del cliente ("Energetic Hip Hop", skilsel) con los cortes recalculados a su pulso; placa final "Stay tuned" en vez de "Coming soon"; textos animados (resorte, pulso en cada corte, ola, salida hacia arriba; placa que golpea y late). 15 s, −13,9 LUFS, pico −4,7 dBFS. `detectar_glitches`: negro 1,37–1,47 s y destello en 356–357, a propósito |
| `teaser_9x16_v3.mp4` | 2026-11-27 | Estilo tráiler: video desde el primer cuadro, 32 tomas de 1 o ½ pulso (antes 15), movimientos de cámara, latigazos por compás y textos que aterrizan en los pulsos (ver "v3" en Decisiones). 15 s, −13,9 LUFS, pico −4,7 dBFS. `detectar_glitches`: solo el destello blanco del cuadro 356 (entrada de la placa), a propósito |
| `teaser_9x16_v4.mp4` | 2026-11-27 | "Stay tuned" encima de los videos en el pulso de los 10 s (cuadro 302), sin placa aparte; 7 tomas más hasta el final y fundido a negro (ver "v4" en Decisiones). 15 s, −13,9 LUFS, pico −4,7 dBFS. `detectar_glitches`: solo el último cuadro (fin del fundido a negro), a propósito |

## Cómo rehacerlo
1. Restaurar `public/trabajos/2026-11-27_cei_tbow-teaser/` desde `C:/Videos/archivo/2026-11-27_cei_tbow-teaser/` (si el trabajo está cerrado).
2. Regenerar audios preparados con los scripts de `src/trabajos/2026-11-27_cei_tbow-teaser/` (si los hay).
3. `npx remotion render src/index.ts <id-composición> <tmp>.mp4 --crf=18` + `bash scripts/terminar_audio.sh`.

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟡 En curso
- **Archivo:** `C:/Videos/archivo/2026-11-27_cei_tbow-teaser/`. Copia de las entregas: C:/Videos/archivo/2026-11-27_cei_tbow-teaser/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `teaser_9x16_v4.mp4` | 15.0 s | -13.9 LUFS |

- **Originales de Mixkit archivados** (sha256): mixkit-706.mp3 `c1129accbe28`
- **Originales de cámara:** `C:/Videos/crudos/2026-11-27_cei_tbow-teaser/` (3.7 MB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-11-27_cei_tbow-teaser/` según su `ARCHIVADO.txt`; composiciones: `cei-tbow-teaser`.
