# 2026-11-24_cei_tbow-r3

| Campo | Valor |
|---|---|
| Cliente / marca | CEI (`src/marcas/cei`) |
| Pieza | Reel R3 de "The book of wishes" (episodio 3, "Dear future") con apertura y cierre en el libro 3D y doble subtítulo |
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Abierto | 2026-11-24 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** igual que el R1 v10 y el R2 v2: apertura y cierre en el libro 3D del R1 (`PlacasLibro.tsx`) con las placas nuevas, más simples (`Clientes/CEI/TBOW/nuevas placas/BOW Chapter 3.svg` y `CS 3.svg`); título "The book of WISHES" letra por letra; fondo liso de la placa, sin brillos ni polvo; sin efectos de sonido. Subtítulos ("ponele subtítulos").
- **Formato:** 9:16 1080×1920 · 30 fps. Modo de animación: 3D propio del R1, sin personajes.
- **Textos de las placas:** "Chapter III / DEAR FUTURE" (apertura) y "Coming soon / Chapter IV / THE END?" (cierre). En los SVG dice "Chapter Ill" y "Chapter Illl" (I + eles) y "THE END ?": se escribe "Chapter III", "Chapter IV" y "THE END?".
- **Lo que dicen los chicos (lo pasó la cliente, porque a veces no se entiende):** "CEI is twenty / That's really old / Did you have dinosaurs? / Was there Wifi? / Did you come on horseback?" y al final "Nowhere / I'll keep studying / Yeah, me too".
- **Entrega:** `out/2026-11-24_cei_tbow-r3/final/`

## Materiales
- **Original:** `Downloads/copy_7D5ED227-50E6-4260-8250-CE274A3873BA.mov` → `C:/Videos/crudos/2026-11-24_cei_tbow-r3/r3.mov` (HEVC 1080×1920, 30 fps, BT.709, 74,83 s, AAC). Desde el cuadro 2042 (68,07 s) es negro con la música.
- **Proxy:** `crudos/r3_hq.mp4` (libx264 crf 14, `-g 30`, AAC 256k; también para la final). `audio/r3_16k.wav` para Whisper y la alineación.
- **Placas:** `capas_placas.py` (copia del del R2) → `img/placas/bow3_*`, `bcs3_*` y `datos/capas_placas.json` (con las cajas de cada letra del título). Las dos placas traen el libro en un grupo.
- **Hojas del hojeo del cierre:** `texturas_hojas.py` → `img/hojas/` (fotos del episodio 3 en 2,5 · 9 · 14 · 20 · 29 · 34,5 · 45 · 50 · 63 s).

## Decisiones
- **Plantilla:** `ReelR1Libro` del R1 con la prop `placas` (como el R2); el libro 3D se corre 8 px a la izquierda y 70 px arriba, como el libro dibujado de las placas nuevas.
- **Subtítulos:** `subtitulos.py` (copia del del R2) → `datos/subtitulos.json`, 29 subtítulos. Whisper escucha "Say" por CEI. Lo de los chicos, con el texto de la cliente ("Did you come back" → "Did you come on horseback?", "Now here" → "Nowhere", "I kissed Sally" → "I'll keep studying", "meet you" → "me too"). "Perfect." (medio segundo) va junto con "They loved my English." (Whisper: "love"; la cliente confirmó "loved"). "I was the translator for the whole family" lo dice una mujer: "Fui la traductora de toda la familia". El "¡Wow!" del principio va (v2, pedido de la cliente). Sin zócalo (no se pidió).

## Entregas
| Archivo (`out/2026-11-24_cei_tbow-r3/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| `r3_9x16_v1.mp4` | 2026-11-24 | Primera versión: R3 entero dentro del libro, apertura "Chapter III / DEAR FUTURE" (título letra por letra), cierre "Coming soon / Chapter IV / THE END?" con el libro flotando, fondo liso, sin efectos de sonido, doble subtítulo (29). Apertura (0–239) y cierre (2070–2335) a `--scale=2`. 77,9 s (2336 cuadros), −14,0 LUFS, pico −1,4 dBFS. `detectar_glitches`: cuadro 0 (sale de negro) y el parpadeo de la cliente en 2,7 s del original (idéntico en el original) |
| `r3_9x16_v2.mp4` | 2026-11-24 | Correcciones de subtítulos de la cliente (ver "Correcciones v2"). Audio de la v1. |
| `r3_9x16_v3.mp4` | 2026-11-24 | Segunda ronda de correcciones de subtítulos (ver "Correcciones v3"). Se rehicieron el tramo del medio y el cierre (el último subtítulo cae en el cierre); apertura y audio de la v2. |
| `r3_9x16_v4.mp4` | 2026-11-24 | "Nowhere." recién desde el corte a la nena de remera rosa (58,83 s del original, 1:01,9 del reel); antes entraba sobre la toma del grupo. Se rehizo solo el tramo del medio. |
| `r3-sin-apertura_9x16_v1.mp4` | 2026-11-25 | **Sin la apertura** (pedido del 2026-11-25): igual a la `r3_9x16_v4.mp4`, pero arranca directo en el primer plano del video a pantalla completa (composición `cei-tbow-…-sin-apertura`, prop `sinApertura`); el cierre en el libro queda igual. Se renderizaron solo los primeros 67 cuadros (los que en la apertura iban dentro del libro) y se unieron con la `r3_9x16_v4.mp4` desde su cuadro 158; audio de la `r3_9x16_v4.mp4` desde 3,033 s. 74,8 s (2245 cuadros), −14,0 LUFS, pico −1,5 dBFS. `detectar_glitches`: solo el parpadeo de la cliente en 2,7 s |
| `r3-sin-apertura_9x16_v2.mp4` | 2026-12-07 | **Zona segura de Instagram** (criterio del R2, 2026-12-07): subtítulos en español largos en dos renglones, con el ancho máximo del inglés ("¿Cómo te fue en la entrevista de trabajo?", "Estoy aprendiendo mucho. Me encanta."). Sin zócalos (no tiene). Medio (0–2013) a escala 1, cierre (2014–2244) a `--scale=2`; audio copiado de la `r3-sin-apertura_9x16_v1`. 74,8 s, −14,0 LUFS, pico −1,5 dBFS. `detectar_glitches`: solo el parpadeo de la cliente en 2,7 s |

## Cómo rehacerlo
1. Proxy: `ffmpeg -i C:/Videos/crudos/<ID>/r3.mov -c:v libx264 -preset medium -crf 14 -g 30 -pix_fmt yuv420p -r 30 -c:a aac -ar 48000 -b:a 256k public/trabajos/<ID>/crudos/r3_hq.mp4`; `-vn -ac 1 -ar 16000 audio/r3_16k.wav`.
2. `python src/trabajos/<ID>/capas_placas.py`, `texturas_hojas.py` y `subtitulos.py` (Python del `.venv`; las placas necesitan Chrome).
3. Render como el R1: apertura (0–239) y cierre (2070–final) con `--scale=2 --muted`, el medio a escala 1 `--muted`, el audio entero con `--codec=aac`; unir achicando con lanczos, libx264 crf 18 slow, y `bash scripts/terminar_audio.sh`.

## Correcciones v2 (2026-11-24, sobre la v1; tiempos del reel = original + 3,03 s)
- Faltaba el "¡Wow!" del principio (la nena de rulos, 0,4–1,9 s del original).
- "CEI is twenty" en español: "CEI tiene 20 años." (texto de la cliente).
- Los tiempos de los chicos venían adelantados (la alineación los adelanta): los cambios de subtítulo se pegan a los cortes de toma donde cambia quien habla. "Was there Wifi?" hasta el corte de 12,83 s (0:15,9 del reel); "twenty years fly by" hasta 21,97 s (0:25); "for the whole family" hasta 46,97 s (0:50); "I'll keep studying" hasta el corte de 62,87 s (1:05,9); "Yeah, me too" hasta el corte de 65,17 s; desde ahí (1:08), la teacher: "Sure. You'll thank me later." en un solo subtítulo hasta el negro.
- "And how is the new job?" (no "was").
- En español, desde "Look at all you have achieved" les habla a varios: "Miren todo lo que lograron", "¿Se acuerdan / de cuando empezaron en el CEI?", "Ey, ¿adónde fueron?", "Después me lo van a agradecer".

## Correcciones v3 (2026-11-24, sobre la v2)
- "Did you come on horseback?" hasta 14,97 s del original (0:18 del reel).
- "I knew CEI would come in handy." → "Sabía que el CEI vendría bien.".
- "Perfect, they loved my English." / "Perfecto, les encantó mi inglés." (con coma).
- La chica de remera blanca: "I was the translator for the whole family" hasta que termina de decir "family" (47,0 s); "Look at all you have achieved." recién con el corte a la teacher (47,43 s).
- "Hey, where did you go?" hasta 57,97 s (1:01 del reel); en español "Ey, ¿a dónde fueron?".
- Final: "Sure, you'll thank me later." / "Seguro, después me van a agradecer.".

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟡 Entregada `r3-sin-apertura_9x16_v2`
- **Archivo:** `C:/Videos/archivo/2026-11-24_cei_tbow-r3/`. Copia de las entregas: C:/Videos/archivo/2026-11-24_cei_tbow-r3/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `r3_9x16_v4.mp4` | 77.9 s | -14.0 LUFS |
| `r3-sin-apertura_9x16_v2.mp4` | 74.8 s | -14.0 LUFS |

- **Originales de cámara:** `C:/Videos/crudos/2026-11-24_cei_tbow-r3/` (96.9 MB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-11-24_cei_tbow-r3/` según su `ARCHIVADO.txt`; composiciones: `cei-tbow-r3`, `cei-tbow-r3-sin-apertura`.
