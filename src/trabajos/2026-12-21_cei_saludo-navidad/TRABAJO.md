# 2026-12-21_cei_saludo-navidad

| Campo | Valor |
|---|---|
| Cliente / marca | CEI (`src/marcas/cei`) |
| Pieza | saludo-navidad |
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Abierto | 2026-12-21 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** saludo de Navidad a cámara: recortar para que arranque cuando empieza a hablar y cortar el final cuando se confunde; subtítulos con el criterio del CEI.
- **Formato(s):** 9:16 1080×1920 · 30 fps
- **Duración:** 12,0 s (361 cuadros): 8,9 s de saludo + placa del logo
- **Tono / estilo:** subtítulos del CEI (Filson Pro Medium 72 px, fondo hueso, letras naranja, en seco, español simple).
- **Textos obligatorios:** "Quiero desearles a todos una muy feliz Navidad, próspero año nuevo, muchas gracias por el año compartido y chinchín por los momentos que vendrán."
- **Llamado a la acción:** —
- **Entrega:** `out/2026-12-21_cei_saludo-navidad/final/`

## Materiales
- **Originales:** `C:/Videos/crudos/2026-12-21_cei_saludo-navidad/IMG_5419.MOV` (copiado de `Downloads/IMG_5419 (1).MOV`; iPhone HDR HLG, 1080×1920, 59,94 fps, 10,36 s)
- **Proxies y material de trabajo:** `public/trabajos/2026-12-21_cei_saludo-navidad/` (proxy con tonemap HLG→SDR BT.709; `datos/palabras.json` = alineación forzada)
- **Marca:** `public/marcas/cei/`

## Decisiones
- **Plantilla:** `SaludoNavidad.tsx` (una toma + `Subtitulo` del CEI de `MuseoUmbral.tsx`, `seco`).
- **Corte:** del crudo 0,367 s (2 cuadros antes de "Quiero", 0,44 s) a 9,30 s ("vendrán" termina en 9,18 s; después queda ~1,1 s callada, que es lo que se sacó).
- **Subtítulos:** frases lógicas, cada una entra en su primera palabra (−0,03 s) y sale al terminar la última palabra antes de una pausa. "chin chin" → "chinchín" (RAE).
- **Placa final (`PlacaLogo.tsx`, 3,5 s):** olas calabaza, cielo y hueso que suben rápido (12 cuadros cada una) mientras dice "vendrán" y le tapan la cara un cuadro antes de que termine la palabra (v3: la cliente no quiere que se vea el gesto de cuando se da cuenta de que se equivocó); logo del CEI que cae con resorte, brillo que lo cruza y puntos de colores de la marca. Diseño distinto de las placas anteriores. Sin texto ni efectos de sonido.
- **Música:** sin música (no se pidió): la placa queda en silencio.
- **Otras:** sin limpieza de voz ni corrección de color más allá del tonemap.

## Entregas
| Archivo (`out/2026-12-21_cei_saludo-navidad/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| `saludo-navidad_9x16_v1.mp4` | 2026-12-21 | Primera versión: recorte + subtítulos CEI. −14,1 LUFS, sin glitches. |
| `saludo-navidad_9x16_v2.mp4` | 2026-12-21 | Placa final con el logo del CEI animado (3,5 s). −14,3 LUFS, sin glitches. |
| `saludo-navidad_9x16_v3.mp4` | 2026-12-21 | La transición a la placa arranca 9 cuadros antes y es más rápida: tapa la cara justo al terminar "vendrán". |
| `bloomie-saludo_9x16_v1.mp4` | 2026-12-22 | Pieza nueva: placa "Merry Christmas" de Bloomie (`Clientes/CEI/Diciembre/Stroy navidad/CEI_Merry_Christmas_Bloomie.mp4`, 6 s, sin audio) + `saludo-navidad_9x16_v3`. Flecha naranja borrada (parche del mismo fondo hueso) y transición deslizante hacia la izquierda de 0,4 s (12 cuadros, con el primer cuadro del saludo sostenido para que la voz arranque ya en pantalla). Solo ffmpeg (`unir_bloomie.filtro.txt`). 18,0 s, −14,2 LUFS. Sin la flecha la placa queda quieta (era lo único animado). |
| `bloomie-saludo_9x16_v2.mp4` | 2026-12-22 | Placa de Bloomie rearmada por capas y animada (`PlacaBloomie.tsx`, comp `cei-saludo-navidad-placa-bloomie`; capas sacadas de un cuadro del mp4 con `capas_bloomie.py`): nieve que cae, luces que titilan alternadas, guirnalda que se mece, título que entra y flota, Bloomie que entra, respira y da dos saltitos. Sin el texto "Mirá la siguiente historia / A special greeting…" ni la flecha. Sin música (pedido de la cliente). Unión con `unir_bloomie.sh` (misma transición deslizante). 18,0 s, −14,2 LUFS, sin glitches. |
| `bloomie-saludo_9x16_v3.mp4` | 2026-12-22 | La transición al saludo arranca en el segundo 2 (antes 5,6 s): placa de 2 s + deslizamiento de 0,4 s, la voz empieza a los 2,4 s. El saltito de Bloomie se adelantó (cuadro 40) para que se vea antes de la transición. 14,4 s, −14,2 LUFS, sin glitches. |
| `bloomie-saludo_9x16_v4.mp4` | 2026-12-22 | Transición animada en lugar del deslizamiento (no le gustó): del círculo de Bloomie salen tres discos (calabaza, hueso y el video del saludo) que crecen hasta llenar la pantalla, con chispas de nieve; arranca en el segundo 2 y la voz empieza a los 2,5 s. Ahora toda la pieza es una composición de Remotion (`cei-bloomie-saludo`, `BloomieSaludo.tsx`) + `terminar_audio.sh`. 14,6 s, −14,2 LUFS, sin glitches. |

## Cómo rehacerlo
1. Restaurar `public/trabajos/2026-12-21_cei_saludo-navidad/` desde `C:/Videos/archivo/2026-12-21_cei_saludo-navidad/` (si el trabajo está cerrado).
2. `npx remotion render src/index.ts cei-saludo-navidad <tmp>.mp4 --crf=18`
3. `bash scripts/terminar_audio.sh <tmp>.mp4 out/2026-12-21_cei_saludo-navidad/final/saludo-navidad_9x16_vN.mp4`

### Pieza bloomie-saludo
1. `python capas_bloomie.py <cuadro del mp4 del cliente>.png public/trabajos/<ID>/img public/trabajos/<ID>/datos/bloomie_capas.json out/<ID>/revision/bloomie_capas.png`
2. `npx remotion render src/index.ts cei-saludo-navidad-placa-bloomie <placa>.mp4 --crf=16 --muted --frames=0-74` (alcanza con los primeros 2,5 s)
3. `bash src/trabajos/<ID>/unir_bloomie.sh <placa>.mp4 out/<ID>/final/saludo-navidad_9x16_v3.mp4 out/<ID>/final/bloomie-saludo_9x16_vN.mp4`

Desde la v4: `npx remotion render src/index.ts cei-bloomie-saludo <tmp>.mp4 --crf=18` + `bash scripts/terminar_audio.sh <tmp>.mp4 out/<ID>/final/bloomie-saludo_9x16_vN.mp4` (los pasos 2 y 3 de arriba eran de las v2–v3).

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟡 Entregada `saludo-navidad_9x16_v3`
- **Archivo:** `C:/Videos/archivo/2026-12-21_cei_saludo-navidad/`. Copia de las entregas: C:/Videos/archivo/2026-12-21_cei_saludo-navidad/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `saludo-navidad_9x16_v3.mp4` | 12.0 s | -14.3 LUFS |
| `bloomie-saludo_9x16_v4.mp4` | 14.6 s | -14.2 LUFS |

- **Originales de cámara:** `C:/Videos/crudos/2026-12-21_cei_saludo-navidad/` (26.2 MB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-12-21_cei_saludo-navidad/` según su `ARCHIVADO.txt`; composiciones: `cei-saludo-navidad`, `cei-bloomie-saludo`, `cei-saludo-navidad-placa-bloomie`.
