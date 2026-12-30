# 2026-11-20_animana_r4-noviembre — Animaná · R4 de noviembre: Manta Dukallpa

| Campo | Valor |
|---|---|
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Cerrado | 2026-12-30 |

- **Cliente:** Animaná (criterios en `src/marcas/animana/CRITERIOS.md`, todos aplicados de entrada)
- **Formato:** 9:16, 1080×1920, 30 fps · 32,2 s (30 de montaje + 2,2 de placa) desde la v3
- **Entrega:** `out/2026-11-20_animana_r4-noviembre/final/`

## Brief (`Clientes/Animaná/Noviembre/R4/animana estrategia noviembre v3.md`)
- Voz en off de la entrevista a Adriana (YouTube 2bh7H6K0_v4 = la entrevista del R1, con la voz aislada): arrancar con 01:53–02:04; después cualquier parte **menos 00:48–01:43**. Adriana a cámara **solo al final**. Instrumental suave debajo: la canción que mandó el usuario, "Jazz Aesthetic" (lafrey_music).
| Tramo | Imagen | Texto |
|---|---|---|
| 0–3 s | macro de la trama de la Dukallpa, la cámara se aleja | Mirala de cerca. |
| 3–10 s | la manta en el pasto o en un sillón con luz de tarde | Manta Dukallpa · baby alpaca. |
| 10–18 s | secuencia rápida de la Dukallpa | — |
| 18–22 s | (vacío) | — |
| 22–25 s | chica envuelta en la manta | Un abrazo perfecto para las noches de verano |

## Material
- Originales: `C:/Videos/crudos/2026-11-20_animana_r4-noviembre/` (fotos, guion, canción). `preparar_material.sh`, `retocar.py`.
- Fotos de la sesión en el bosque (D2_2751–2853), `ELEGIDA 3`, `ELEGIDA INICIO 2` (detalle con la etiqueta), `2606` (sillón con luz de tarde) y `2745` (macro de la trama).
- Transcripción de la entrevista entera: `datos/transcripcion.json` (Whisper); alineación por palabra: `datos/alin_frio.json`, `alin_respirar.json`, `alin_heredables.json`.

## Decisiones
- **Montaje:** el del R2 aprobado (`MontajeRecortes`, ahora con video, voz y subtítulos): fotos en seco, enteras o en franjas horizontales, un cambio cada medio pulso (83,4 bpm), sin animar las imágenes, sin collages fijos.
- **"La cámara se aleja"** (0–3 s): saltos secos del macro (zoom 3,2 → 2,2 → 1,5 → 1,1), sin animación, con el detalle de la etiqueta y la manta en franjas.
- **Textos:** Gotham chico en mayúsculas, blancos y lisos, en el centro. Como la manta es crema, en los tramos con texto las fotos se encuadran para que la banda del texto caiga sobre el bosque, los troncos o la trama caramelo (medido: p90 de luminancia ≤ 0,45 en la banda) y la manta entra en las franjas de arriba y abajo.
- **Voz en off** (`voz_completa.wav`):
  1. 01:50,6–02:04 "Cuando hace frío no hay nada más liviano, más suave y más abrigado… de la llama o de la alpaca" (se quitó una pausa de 1,4 s después de "más suave y"). El pedido dice 01:53, pero la frase empieza en 01:50,6.
  2. 01:45–01:50 "tienen la capacidad de respirar, entonces se adaptan al frío y al calor" (fuera de 00:48–01:43).
  3. 05:44,4–05:53,6 "estas fibras naturales son de una riqueza y de una longevidad enorme, lo cual hace que estos productos sean heredables".
  - ⚠️ "vicuña": Whisper sin pista oye "aritumia"/"ampunia"; con pista, "vicuña". Verificar al escuchar.
- **Subtítulos:** Gotham 40 px, a 460 px del borde, con sombra (criterio de subtítulos), frases por sentido, cada una entra en su primera palabra.
- **Adriana a cámara solo al final** (25,7–28,9 s, "lo cual hace que estos productos sean heredables"): el clip vertical del video de Fatou del R1 (`fz_adri`); no coincide la boca (aceptado en los criterios). Su salto de 25 a 30 fps marca flashes en `detectar_glitches` (25,7 y 26,0 s): no es un error.
- **Música:** desde que entra la batería (12,007 s), −20 dB bajo la voz, sube a −6 dB en la placa.
- **Placa:** hueso con el logo, por corte seco, 2,2 s.

### Cambios de la v2 (pedido del usuario, 2026-11-20)
- **Música nueva:** "Soft Hourglass" (lofcosmos, `Downloads/lofcosmos-soft-hourglass-1-580812.mp3`, copiada a los crudos), desde 13,338 s (entra la batería: golpe en el cuadro 0). 71,8 bpm.
- **"Mirala de cerca" sola** 2 s antes de que entre la voz (toda la voz corre 1,6 s).
- **Recortes al ritmo de la canción, más lentos:** un cambio por pulso (~0,83 s) en vez de cada medio pulso.
- **Más variación** (2–9 s se veía repetitivo, siempre franjas arriba/abajo): `MontajeRecortes` suma `rects`: ventanas de cualquier tamaño a la foto (columnas, bloques, mitades) y recuadros con su propia foto (insertos chicos, como en la referencia del Chal Amathilde). Mientras hay texto no cruzan la banda del centro.
- Adriana termina con su sonrisa (`fz_adri_sonrie` del R1, 1,2 s) para que la frase "sean heredables" termine sobre ella. Los subtítulos nunca pasan a la placa. "Un abrazo perfecto" no pisa ninguna cara.

### Cambios de la v3 (pedido del usuario, 2026-11-20)
- La voz entra en el segundo 1,5 (toda la voz y Adriana, 0,5 s antes).
- Arranque más simple: sin los dos recortes de abajo del segundo 2 (el detalle con la etiqueta y el recuadro de la chica); queda el macro y una franja de la manta arriba.
- Subtítulo "que la fibra de los camélidos," (pedido del usuario, en lugar de "que es…").
- Subtítulos separados, cada uno con el tiempo de su voz: "entonces" / "se adaptan al frío y al calor." y "Estas fibras naturales" / "son de una riqueza".

## Entregas
| Archivo (`out/2026-11-20_animana_r4-noviembre/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| `r4-noviembre_9x16_v3.mp4` | 2026-11-20 | Voz desde el segundo 1,5; arranque sin los recortes de abajo; subtítulos corregidos y separados. −14 LUFS |
| `r4-noviembre_9x16_v2.mp4` | 2026-11-20 | Música "Soft Hourglass", primera frase sola, recortes más lentos y variados (ventanas y recuadros). 32,7 s, −13,9 LUFS |
| `r4-noviembre_9x16_v1.mp4` | 2026-11-20 | Primera versión. 31,1 s, −14 LUFS, pico −1,2 dBFS |

## Cómo rehacerlo
1. `bash src/trabajos/2026-11-20_animana_r4-noviembre/preparar_material.sh` y `python src/trabajos/2026-11-20_animana_r4-noviembre/retocar.py` (Python del `.venv`)
2. `npx remotion render src/index.ts animana-r4-noviembre-reel <tmp>.mp4 --crf=18`
3. `bash scripts/terminar_audio.sh <tmp>.mp4 out/2026-11-20_animana_r4-noviembre/final/r4-noviembre_9x16_vN.mp4`

## Cierre (2026-12-30)
- **Estado al cerrar:** v3 para revisar
- **Archivo:** `C:/Videos/archivo/2026-11-20_animana_r4-noviembre/`. Copia de las entregas: C:/Videos/archivo/2026-11-20_animana_r4-noviembre/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `r4-noviembre_9x16_v3.mp4` | 32.2 s | -14.0 LUFS |

- **Originales de cámara:** `C:/Videos/crudos/2026-11-20_animana_r4-noviembre/` (185.5 MB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-11-20_animana_r4-noviembre/` según su `ARCHIVADO.txt`; composiciones: `animana-r4-noviembre-reel`.
