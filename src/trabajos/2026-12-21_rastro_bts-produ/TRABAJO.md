# 2026-12-21_rastro_bts-produ

| Campo | Valor |
|---|---|
| Cliente / marca | RASTRO (`src/marcas/rastro`) |
| Pieza | bts-produ |
| Estado | 🟢 Cerrado (2026-12-30) **sin entrega final en esta PC**, a pedido del usuario |
| Abierto | 2026-12-21 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** video para el TikTok de RASTRO con el detrás de escena del día de producción (fotos y contenido del equipo).
- **Formato(s):** 9:16 1080×1920 · 30 fps
- **Modo de animación:** no aplica
- **Pedido:** sin subtítulos ni gráficos; dinámico; usar las partes graciosas (se transcribió todo) y, como hilo, los videos de "acompáñenme a buscar el micrófono". La música la agrega RASTRO después.
- **Entrega:** `out/2026-12-21_rastro_bts-produ/final/`

## Materiales
- **Origen:** `Documents/RASTRO/Contenido RASTRO/bts produ/Videos/` (65 .MOV; `IMG_0248(1)` es un duplicado y no se copió).
- **Originales:** `C:/Videos/crudos/2026-12-21_rastro_bts-produ/` · **Proxies MP4:** `public/trabajos/2026-12-21_rastro_bts-produ/crudos/` (`hacer_proxies.sh`: 1080×1920, 30 fps; 63 venían en SDR BT.709 y solo se convierten; `IMG_5485` venía en HDR HLG → tonemap a SDR; los tres 4K se bajan a 1080).
- **Transcripciones:** `datos/transcripciones/` (Whisper, los 64). En clips cortos con ruido el texto es aproximado: los cortes se hicieron con `silencedetect`, no con los tiempos de Whisper.
- **Hojas de revisión:** `out/<ID>/revision/crudos_1…6.png` (todos los clips), `tramos_1/2.png`, `hoja_borrador_a.png`.

## Guiones
- `guion_bts-produ.md`

## Decisiones
- **Plantilla:** `ReelDetras` sin subtítulos, sin placa, sin música. Tomas con voz cortadas en los silencios; inserts mudos (criterio general). Ganancia por toma para igualar las voces.
- **Narrativa:** gancho (micro perdido) → contexto (hoy producción, todas listas menos Paula) → montaje rápido → risas del rodaje → la causa ("tenemos los micrófonos puestos… sacátelos ahora") → la búsqueda → apareció → cierre con el papelito RASTRO ("uno hace lo que puede").
- **A confirmar:** qué se dice en IMG_0274 (Whisper no lo entiende: "te lo voy a hacer imposible de…"); se usa por la imagen (le muestran el micro y se ríe).
- **Quedaron afuera (por si se quieren sumar):** "parece que estamos trabajando para Lola, vamos a meter esto en testimonios de clientes" (1179), "no me acuerdo el nombre… ¿te lo inventaste?" (1180), "poné tu culo ahí, las enanas" y "la Luco está muy afuera" (0238), "coordinemos caras" (0238), las otras tomas de "hoy producción para Rastro" (0210 afuera, 0217, 0218, 0220).

## Entregas
| Archivo (`out/2026-12-21_rastro_bts-produ/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| (borrador) `revision/borrador_bts-produ_9x16_a.mp4` | 2026-12-21 | primer borrador a media resolución: 43,7 s, -14,9 LUFS (pico -1,3 dB), `detectar_glitches` sin avisos |
| (borrador) `revision/borrador_bts-produ_9x16_b.mp4` | 2026-12-21 | 1ª revisión (ver abajo): 42,3 s, -14,9 LUFS (pico -1,3 dB), `detectar_glitches` sin avisos |

### Correcciones de la 1ª revisión (2026-12-21) → borrador _b
- **Arranca con el perchero** (IMG_0219, "Hoy, producción para Rastro"); el clip del micro (IMG_0270) pasa al segundo 13,6.
- **"Efecto de sonido de reloj" del principio:** no había ningún efecto agregado; era ruido de la grabación de IMG_0270 (un clic en 0,25 s y golpecitos). Ahora arranca en 0,36 y usa el audio limpio con DeepFilterNet (`limpiar_voz.sh` → `IMG_0270_limpio.mp4`). A confirmar por la clienta que ya no se oye.
- **Fuera** la caminata por la vereda (IMG_1172) y la carcajada en primer plano (IMG_0245, estaba en 22–23 s; a confirmar que era ese el "video del segundo 21 a 22").
- **"…y vamos con eso"** (IMG_0246): la toma sigue hasta 6,1 s, con aire después de la frase (antes cortaba en 5,72).

## Cómo rehacerlo
0. `bash src/trabajos/2026-12-21_rastro_bts-produ/limpiar_voz.sh 0270` (voz limpia del clip del micro).
1. Restaurar `public/trabajos/2026-12-21_rastro_bts-produ/` desde `C:/Videos/archivo/…` (si el trabajo está cerrado) o `bash src/trabajos/2026-12-21_rastro_bts-produ/hacer_proxies.sh`.
2. `npx remotion render src/index.ts rastro-bts-produ-9x16 <tmp>.mp4 --crf=18` → `bash scripts/terminar_audio.sh <tmp>.mp4 out/2026-12-21_rastro_bts-produ/final/bts-produ_9x16_vN.mp4`

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟡 En curso (borrador _b para revisar)
- **Archivo:** `C:/Videos/archivo/2026-12-21_rastro_bts-produ/`. Sin entrega final en esta PC: copia de los borradores (out/2026-12-21_rastro_bts-produ/revision/) en C:/Videos/archivo/2026-12-21_rastro_bts-produ/revision/
- **Originales de cámara:** `C:/Videos/crudos/2026-12-21_rastro_bts-produ/` (2.13 GB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-12-21_rastro_bts-produ/` según su `ARCHIVADO.txt`; composiciones: `rastro-bts-produ-9x16`.
