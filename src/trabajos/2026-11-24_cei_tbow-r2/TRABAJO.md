# 2026-11-24_cei_tbow-r2

| Campo | Valor |
|---|---|
| Cliente / marca | CEI (`src/marcas/cei`) |
| Pieza | Reel R2 de "The book of wishes" (episodio 2, "Building a dream") con apertura y cierre en el libro 3D |
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Abierto | 2026-11-24 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** sumarle al R2 que armó la cliente la misma apertura y el mismo cierre del R1 v8 (`2026-11-19_cei_tbow-r1`, `r1_9x16_v8.mp4`): apertura con la placa `chapter 2.svg` y el video adentro del libro desde su primer plano; cierre con la placa `coming soon ch3.svg` y el libro flotando. Textos siempre nítidos.
- **Formato(s):** 9:16 1080×1920 · 30 fps
- **Modo de animación:** 3D propio del R1 (cámara y libro 3D de `PlacasLibro.tsx` / `Hojas3D.tsx`), sin personajes.
- **Duración:** 3 s de apertura + el video (73,9 s, con la placa de cierre sobre su tramo negro final) = 2307 cuadros (76,9 s).
- **Textos obligatorios:** "Chapter II / BUILDING A DREAM" (apertura) y "Coming soon / Chapter III / DEAR FUTURE" (cierre). En el SVG dice "Chapter IlI" (con ele): se escribe "Chapter III", como en el R1.
- **Zócalo (pedido del 2026-11-24):** "CEI 2016" arriba a la izquierda hasta el minuto 1, antes de la transición.
- **Subtítulos (2026-11-24, "es muy importante"):** doble subtítulo del CEI en todo el video, como el R1.
- **Frase de 38,5 s** (después de "Except the chocolate fountain."): Whisper dudaba; la cliente confirmó "That won't happen." / "Eso no va a pasar." (v3).
- **Entrega:** `out/2026-11-24_cei_tbow-r2/final/`

## Materiales
- **Original:** `Downloads/copy_1D4A525E-63C3-42B4-8702-5AF34CAA5406.mov` → `C:/Videos/crudos/2026-11-24_cei_tbow-r2/r2.mov` (HEVC 1080×1920, 30 fps, BT.709, 73,87 s, AAC). Desde el cuadro 2064 (68,8 s) es negro con la música, como el R1.
- **Proxy:** `crudos/r2_hq.mp4` (libx264 crf 14, `-g 30`, AAC 256k; también para la final, como en el R1).
- **Placas:** `Clientes/CEI/TBOW/chapter 2.svg` y `coming soon ch3.svg` → `capas_placas.py` (copia del R1) → `img/placas/ch2_*`, `cs3_*` (títulos a 4×) y `datos/capas_placas.json`. Mismas cajas que las del R1.
- **Hojas del hojeo del cierre:** `texturas_hojas.py` → `img/hojas/` (fotos del episodio 2 en 1,5 · 6 · 12,5 · 16 · 22 · 33 · 36 · 47,5 · 62,5 s).
- **Sonidos:** los del R1 (Mixkit 3062 y 1492 de la biblioteca; `audio/hoja.wav` copiado del R1).

## Decisiones
- **Plantilla:** `ReelR1Libro` del R1 (`src/trabajos/2026-11-19_cei_tbow-r1/PlacasLibro.tsx`). Se hizo reutilizable: prop `placas` (trabajo de los recursos, cajas de las capas y textos de apertura y cierre); sin la prop queda lo del R1.
- Video entero desde su primer plano (`recorte: 0`); la última toma (Marian con el libro, 59,93–68,8 s) se da vuelta como hoja a 28 cuadros del corte a negro.
- **Zócalo "CEI 2016":** el del R1 (panel royal, New Spirit 60 px hueso, barra calabaza) espejado: arriba a la izquierda (y = 150), barra a la izquierda, sin segunda línea (`Zocalo` de `ReelR1.tsx` ganó `izquierda` y `cargo` opcional). Entra cuando el video ya llena la pantalla (cuadro 67 del reel, fin de la apertura) y sale en seco con el corte a la última toma (cuadro 1798, 59,93 s), antes del cierre.
- **Subtítulos:** `subtitulos.py` (copia del del R1: alineación forzada con `scripts/alinear_en.py` por ventana, entra en la primera palabra −0,03 s, pegado a los cortes) → `datos/subtitulos.json`, 23 subtítulos en cuadros de r2.mov. Texto de Whisper (`datos/transcripcion.json`) corregido: "interacting screens" → "interactive screens" (como el afiche); exclamaciones y cada persona aparte ("¡Ow!", "¡Stop! ¡Stop!", "¡Move!", "¡There's no room!"); "Really?" sin signo inicial en inglés; "¡Wow! They actually built it." va en la última toma, desde la voz (62,8 s del original = 1:05,8 del reel; hasta la v3 estaba antes del corte de 59,93 s, por error); "You asked, we built it." sigue en la toma mientras se da vuelta como hoja (como en el R1).

## Entregas
| Archivo (`out/2026-11-24_cei_tbow-r2/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| `r2_9x16_v1.mp4` | 2026-11-24 | Primera versión: R2 entero dentro del libro desde su primer plano, apertura "Chapter II / BUILDING A DREAM", cierre "Coming soon / Chapter III / DEAR FUTURE" con el libro flotando, zócalo "CEI 2016" arriba a la izquierda hasta 59,93 s, doble subtítulo. Apertura (0–239) y cierre (2100–2306) a `--scale=2`. 76,9 s (2307 cuadros), −13,9 LUFS, pico −1,7 dBFS. `detectar_glitches`: cuadro 0 (sale de negro) y flashes de 1–3 cuadros que ya trae el video de la cliente (sus transiciones de parpadeo y cortes rápidos, 10,3 · 15,2 · 40,1 · 40,6 · 44,1 · 48,3 · 50 s del original); ninguno con subtítulos |
| `r2_9x16_v2.mp4` | 2026-11-24 | Como el R1 v10: placas nuevas, simples (`nuevas placas/BOW Chapter 2.svg` y `CS 2.svg` → `bow2`, `bcs2`; libro 3D 70 px más arriba, como el dibujado), título letra por letra, fondo liso sin polvo ni resplandor, **sin efectos de sonido**. 76,9 s, −13,9 LUFS, pico −1,7 dBFS. `detectar_glitches`: los mismos avisos que la v1 (transiciones de la cliente) |
| `r2_9x16_v3.mp4` | 2026-11-24 | Subtítulo de 38,5 s corregido por la cliente: "That won't happen." / "Eso no va a pasar." (antes "That's wrong."). Se rehizo solo el tramo del medio (apertura, cierre y audio de la v2). |
| `r2_9x16_v4.mp4` | 2026-11-24 | "¡Wow! They actually built it." pasa a su lugar: 62,8–65,6 s del original (1:05,8 del reel), en la última toma ("recién en el 1:05 tiene que ir"); antes estaba en 57,9–59,9 s. Se rehizo solo el tramo del medio. |
| `r2-sin-apertura_9x16_v1.mp4` | 2026-11-25 | **Sin la apertura** (pedido del 2026-11-25): igual a la `r2_9x16_v4.mp4`, pero arranca directo en el primer plano del video a pantalla completa (composición `cei-tbow-…-sin-apertura`, prop `sinApertura`); el cierre en el libro queda igual. Se renderizaron solo los primeros 67 cuadros (los que en la apertura iban dentro del libro) y se unieron con la `r2_9x16_v4.mp4` desde su cuadro 158; audio de la `r2_9x16_v4.mp4` desde 3,033 s. 73,9 s (2216 cuadros), −14,0 LUFS, pico −1,8 dBFS. `detectar_glitches`: solo los flashes de las transiciones de la cliente |
| `r2-sin-apertura_9x16_v2.mp4` | 2026-12-07 | **Zona segura de Instagram** (pedido sobre `Clientes/CEI/Diciembr/R2 TBOW.mp4`, que es la `r2-sin-apertura_9x16_v1`): zócalo "CEI 2016" de y = 150 a y = 270 (fuera del 14 % de arriba); subtítulos en español largos en **dos renglones**, con el mismo ancho máximo que el inglés ("Creo que este lugar nos está quedando chico.", "Esperá, ¿podemos tener tablets también?", "Ustedes lo pidieron, nosotros lo construimos."). Se renderizó el medio (0–2035) a escala 1 y el cierre (2036–2215) a `--scale=2`; audio copiado de la v1 (ya terminado). 73,9 s, −14,0 LUFS, pico −1,8 dBFS. `detectar_glitches`: solo los flashes de las transiciones de la cliente |
| `r2-sin-apertura_9x16_v3.mp4` | 2026-12-07 | Igual a la v2 + zócalo **"CEI 2026"** (mismo diseño, y = 270) en la toma de los chicos con el libro: entra al terminar el fundido desde el Big Ben (cuadro 1860, 62 s) y sale en seco donde arranca la transición oscura a Marian (1965). Se rehizo solo 1860–1964; el resto, de los tramos de la v2 (sin recodificar dos veces). 73,9 s, −14,0 LUFS, pico −1,8 dBFS. `detectar_glitches`: solo los flashes de las transiciones de la cliente |
| `r2-sin-apertura_9x16_v4.mp4` | 2026-12-07 | "CEI 2016" sale en seco a los 40 s, cuando se abre el papel (cuadro 1202; antes seguía hasta 1798). Texto de los zócalos sin cargo centrado en la caja: estaba 8 px alto (26 px de aire arriba, 42 abajo), ahora 34/34 y 36/36 a los lados (`Z_SOLO_BAJA` en `ReelR1.tsx`). Medio (0–2035) re-renderizado; cierre a escala 2 de la v2; audio de la v1. 73,9 s, −14,0 LUFS, pico −1,8 dBFS. `detectar_glitches`: solo los flashes de la cliente |

## Cómo rehacerlo
1. Proxy: `ffmpeg -i C:/Videos/crudos/<ID>/r2.mov -c:v libx264 -preset medium -crf 14 -g 30 -pix_fmt yuv420p -r 30 -c:a aac -ar 48000 -b:a 256k public/trabajos/<ID>/crudos/r2_hq.mp4`.
2. `python src/trabajos/2026-11-24_cei_tbow-r2/capas_placas.py` y `python src/trabajos/2026-11-24_cei_tbow-r2/texturas_hojas.py` (Python del `.venv`; necesita Chrome).
3. Render como el R1 v8: apertura (0–239) y cierre (2070–2306) con `--scale=2 --muted`, el medio a escala 1 `--muted`, el audio entero con `--codec=aac`; unir achicando con lanczos, libx264 crf 18 slow, y `bash scripts/terminar_audio.sh`.

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟡 Entregada `r2-sin-apertura_9x16_v4`
- **Archivo:** `C:/Videos/archivo/2026-11-24_cei_tbow-r2/`. Copia de las entregas: C:/Videos/archivo/2026-11-24_cei_tbow-r2/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `r2_9x16_v4.mp4` | 76.9 s | -13.9 LUFS |
| `r2-sin-apertura_9x16_v4.mp4` | 73.9 s | -14.0 LUFS |

- **Originales de Mixkit archivados** (sha256): mixkit-3062.wav `6b7938d7c408`
- **Originales de cámara:** `C:/Videos/crudos/2026-11-24_cei_tbow-r2/` (97.7 MB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-11-24_cei_tbow-r2/` según su `ARCHIVADO.txt`; composiciones: `cei-tbow-r2`, `cei-tbow-r2-sin-apertura`.
