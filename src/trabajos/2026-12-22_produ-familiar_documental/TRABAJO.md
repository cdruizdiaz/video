# 2026-12-22_produ-familiar_documental

| Campo | Valor |
|---|---|
| Cliente / marca | Produ familiar (sin kit de marca: video familiar, sin gráficos) |
| Pieza | documental |
| Estado | 🟡 En curso (borrador _b para revisar) |
| Abierto | 2026-12-22 |
| Cerrado | — |

## Brief
- **Objetivo:** video familiar de estética documental, con una narrativa linda, nostálgica y emotiva.
- **Formato(s):** 16:9 1920×1080 · 30 fps
- **Modo de animación:** no aplica
- **Pedido:**
  - Arranca con la toma `C0004` (la familia va entrando de a poco, en orden cronológico): cortes y fundidos en los espacios vacíos para que no sea tan lenta.
  - Después, los testimonios (**tienen que salir todos**), con inserts encima mientras hablan, y el material grabado por la familia con la videocámara.
  - Rotar los videos que estén patas para arriba.
  - Corrección de color sutil y cálida solo en lo grabado con cámara profesional.
  - **Sin subtítulos por ahora.**
- **Tono / estilo:** documental emotivo, nostálgico.
- **Entrega:** `out/2026-12-22_produ-familiar_documental/final/`

## Materiales
- **Origen:** `Documents/RASTRO/Clientes/Produ familiar/` (`C0004.mp4`, `Testimonios/`, `Inserts/`, `Videocamara/`).
- **Originales:** `C:/Videos/crudos/2026-12-22_produ-familiar_documental/` (copia, misma estructura).
- **Proxies:** `public/trabajos/2026-12-22_produ-familiar_documental/crudos/` (`hacer_proxies.sh`: 1920×1080, 30 fps, sin color):
  - `toma_C0004.mp4` · `ins_<nombre>.mp4` (Sony 4K 29,97p; los `.mov` llevan una `m` al final: `ins_C0021m`) ·
    `t01…t19.mp4` (testimonios HEVC 4K 30p, en orden de grabación; mapa en `datos/testimonios.tsv`) ·
    `vc_<nombre>.mp4` (videocámara AVCHD 1080i, desentrelazada con bwdif).
- **Transcripciones:** `datos/transcripciones/` (`transcribir_todo.sh`: testimonios, apertura y videocámara). Cortes de voz: `datos/frases_t.json` (`frases.mjs`, silencios) + `datos/alineado/` (`alinear_todo.sh`, alineación forzada por palabra).
- **Rotados 180°** (estaban patas para arriba, sin metadato): `vc_00169` y `vc_00483` (`ROTAR` en `hacer_proxies.sh`). `vc_00170` se da vuelta a mitad de toma: no se usa.
- **Hojas de revisión:** `out/<ID>/revision/crudos_*.png` (todos los clips), `crudos_toma__24-159*.png` (apertura, un cuadro por segundo), `hoja_look.png`, `hoja_borrador_a_*.png`.
- **Quiénes:** abuelos Raúl (`t11`) y Chichi (`t13`); el resto, hijos, nueras/yerno, nietos y bisnietos (ver guion).

## Guiones
- `guion_documental.md`

## Decisiones
- **Plantilla:** `Documental` (nueva: tomas con fundidos encadenados, insertos mudos anclados a la voz, voces en off, looks de color, música con ducking). Test de la línea: `__tests__/linea.test.ts` (`LINEA=1` imprime los tiempos).
- **Apertura (corregida 2026-12-22):** la toma es **`C0006`** (no `C0004`, que fue una confusión; su proxy quedó sin usar). `movimiento_toma.py` + hoja de un cuadro por segundo (`crudos_toma_C0006_*.png`): 18 tramos con fundido de 0,7 s, 127 s → 66 s. Se descartan los primeros 7,5 s. Ambiente a -16 dB. El saludo final (119,6–123,9 s) cierra el video.
- **Narrativa (2ª indicación, 2026-12-22):** apertura + voz de Chichi → "era lo que yo anhelaba" → un lindo recuerdo (t17, t14, t09, t16, t07, t15) → una frase (t06, t08) → un deseo y el frasco (t10, t18, t19, Raúl, Chichi) → **al final los que solo saludan o agradecen, sin pregunta** (t05, t04, t03, t12, t02, t01) → todos saludan. **Salen los 19 testimonios.**
- **Transiciones:** fundidos SOLO en la apertura (y su vuelta en el cierre); el resto, corte seco.
- **Trabas:** cada testimonio va en tramos (`persona()`), salteando pausas de más de ~1,2 s y muletillas; cada corte va tapado por un inserto (`cubre()`, lo verifica `linea.test.ts`). A Raúl y Chichi se les dejan casi todas las pausas.
- **Inserts solos** (con música, sin voz) entre algunos testimonios: 7 respiros de 1–2 planos (`solo()`).
- **Música:** de la familia (`Clientes/Produ familiar/Musica`, copiada a crudos): yourtunes "acoustic indie folk" → "summer walk" → jonasblakewood "indie acoustic" → yourtunes otra vez; `preparar_musica.sh <segundos>` las iguala a -16 LUFS y las encadena (2,5 s). En la mezcla: 0,5 sola y 0,13 bajo la voz. **Licencia: parecen de Pixabay; confirmar si el video se publica.**
- **Color:** look "calido" (filtro en la plantilla: +rojo, −azul, contraste y saturación leves) en toda la cámara profesional (apertura, testimonios, inserts); la videocámara va con look "archivo" (casi sin tocar). Grano y viñeta muy leves en todo.
- **Sonido:** voces igualadas por testimonio (ganancias en `composiciones.ts`); inserts mudos; la videocámara suena solo cuando va en la línea principal (4 momentos).
- **Sin subtítulos** (pedido).
- **Avisos de `detectar_glitches`:** 24 "flashes" de 1–3 cuadros entre 6:43 y 9:02, revisados en `flash_prueba.png`: son falsos (inserts con mucho movimiento en primer plano); el "vacío" final es el fundido a negro.
- **Quedó afuera (por si se quiere sumar):** las lecturas largas de las preguntas; t14 "el regalo de Papá Noel, que ya sabíamos quién era"; t19 "hablar todos juntos al mismo tiempo"; t18 "todos los 24… domingo por medio"; t10 "reírnos mucho, que es lo que siempre hacemos"; t04 primera mitad; videocámara `00497` ("en esta familia las mujeres cocinan… los hombres también") y `00153`/`00483` (cantitos de Colón).

## Entregas
| Archivo (`out/2026-12-22_produ-familiar_documental/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| (borrador) `revision/borrador_documental_16x9_a.mp4` | 2026-12-22 | primer borrador (960×540), con la toma equivocada (C0004), fundidos en todo y sin música |
| (borrador) `revision/borrador_documental_16x9_b.mp4` | 2026-12-22 | apertura con C0006; fundidos solo en la apertura; trabas cortadas y tapadas con inserts; inserts solos; saludos al final; música de la familia. 9:22 |
| `apertura_16x9_v1.mp4` | 2026-12-22 | solo la apertura (C0006 con sus fundidos, abre desde negro): 1:06, 1080p, sin música, sin voz en off, sin color ni grano/viñeta; sonido original a -14 LUFS. Composición `produ-familiar-apertura-16x9` |
| `apertura_16x9_v2.mp4` | 2026-12-22 | la misma apertura en **4K (3840×2160)**, sacada del original 4K (copia `toma_C0006_4k`, no un agrandado del 1080p). Composición `produ-familiar-apertura-16x9-4k` con `--scale=2 --crf=18`. 488 MB |

## Cómo rehacerlo
1. Restaurar `public/trabajos/2026-12-22_produ-familiar_documental/` desde `C:/Videos/archivo/…` (si el trabajo está cerrado) o `bash src/trabajos/2026-12-22_produ-familiar_documental/hacer_proxies.sh`.
   Borrador: `npx remotion render src/index.ts produ-familiar-documental-16x9 <tmp>.mp4 --scale=0.5 --crf=23` + `terminar_audio.sh` → `out/<ID>/revision/`.
2. `npx remotion render src/index.ts produ-familiar-documental-16x9 <tmp>.mp4 --crf=18` → `bash scripts/terminar_audio.sh <tmp>.mp4 out/2026-12-22_produ-familiar_documental/final/documental_16x9_vN.mp4`
