# 2026-11-18_cei_logros

| Campo | Valor |
|---|---|
| Cliente / marca | CEI (`src/marcas/cei`) |
| Pieza | Motion graphic "logros": repaso de las actividades del año con un check de "logrado" en cada una |
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Abierto | 2026-11-18 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** motion graphic para sumar a un reel del CEI que recuerda todas las cosas y eventos que se hicieron. "Animación rápida", que en cada foto vaya haciendo un check tipo "logrado", "lo más corto posible pero que se llegue a leer", a la par de la música que mandó el usuario.
- **Formato(s):** 9:16 1080×1920 · 30 fps
- **Modo de animación:** plano (sin personajes)
- **Duración:** 13,1 s (lo que dura la música, sin el silencio del principio).
- **Orden y fotos (el del pedido):** Halloween pajama party (5493) · Visit to the theater (5479, 5477, 5478) · English breakfast (5487, 5489, 5488) · Go swimming (5476, 5475) · A trip to England (5492, 5491) · Act like Shakespeare (5485, 5484, 5483) · Go to the zoo (5481, 5480, 5482).
- **Música:** el audio de `WhatsApp Video 2026-11-18 at 3.07.51 PM.mp4` (el video es negro: solo trae la música). 13,5 s, 117,5 bpm.
- **Entrega:** `out/2026-11-18_cei_logros/final/`

## Materiales
- **Originales:** `C:/Videos/crudos/2026-11-18_cei_logros/` (copiados de `Downloads/`: las 17 fotos y el video con la música).
- **Fotos:** `public/trabajos/2026-11-18_cei_logros/img/f<número>.jpg` (máx. 1600 px). La 5476 (pileta) venía de costado: girada 90°.
- **Audio:** `audio/musica_original.wav` (del video) → `audio/musica.wav` (sin los 0,33 s de silencio del principio; `preparar_musica.sh`).
- **Pulsos:** `datos/pulsos.json` (`scripts/pulsos.py` sobre `musica_original.wav`).

## Decisiones
- **Plantilla:** nueva, `ChecklistLogros` (`src/plantillas/ChecklistLogros/`). Composición `cei-logros-checklist`.
- **¿Una placa o ir variando?** Las dos cosas: **cada actividad tiene su propia pantalla** (la foto y el título se leen grandes) y **al final, una placa con la lista entera** que se tilda en cascada, a modo de resumen. Todas en una sola placa desde el principio quedaba con fotos chicas que no se llegan a ver en 13 s.
- **Ritmo:** cada actividad dura **3 pulsos (~1,5 s)** y arranca en un pulso (0, 3, 6…). Las 7 actividades ocupan hasta los 10,6 s; la lista final, hasta el final de la música (13,1 s).
- **Cada actividad:**
  - el fondo entra como un **iris que se abre desde el check de la anterior** (6 cuadros, termina en el pulso);
  - contador "01 / 07" (Filson Pro) y el nombre de la actividad (New Spirit Semibold de 84 px) suben por una máscara;
  - las fotos caen como **fotos impresas** (marco blanco, sombra, un poco giradas), una cada 5 cuadros;
  - a los 20 cuadros, el **sello redondo con el check** se estampa (con rebote) y la tilde se dibuja; queda completo ~10 cuadros antes del cambio.
- **Lista final:** las 7 actividades en filas que entran una tras otra, y las casillas se llenan y se tildan en cascada (cada 4 cuadros); quieta el último segundo.
- **Colores** (criterio del CEI: no repetir colores entre placas): vino, royal, calabaza, cielo, carbón, canela y hueso; la lista final, royal con casillas agosto. Tipografías del CEI: New Spirit y Filson Pro.
- **Ortografía:** "pijama" del pedido → **"pajama"** (inglés de EE. UU., como "theater"); en inglés británico sería "pyjama".
- **Sin efectos de sonido** (criterio del CEI para las placas); se puede sumar un "tic" por check si se pide.
- **Glitches (borrador B):** `detectar_glitches.py` marca los primeros 4 cuadros (el fondo liso antes de que entre el título), las fotos que caen de golpe (flashes de 1 cuadro, a propósito) y las pausas entre pulsos y el final (congelados). Nada que sea un error.

## Entregas
| Archivo (`out/2026-11-18_cei_logros/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| `revision/borrador_logros-checklist_9x16_A.mp4` (borrador) | 2026-11-18 | Primera versión, 13,5 s |
| `revision/borrador_logros-checklist_9x16_B.mp4` (borrador) | 2026-11-18 | Títulos en un renglón (84 px), sin el silencio inicial de la música (13,1 s), sin cuadros lisos en los cambios y con el check más temprano (se ve completo). −13,9 LUFS, pico −1,4 dBFS |
| `logros-checklist_9x16_v1.mp4` | 2026-11-19 | Sobre el B (aprobado): sin el contador "01 / 07" y fotos centradas en x (`contador: false`, `centrarFotos: true`). −13,9 LUFS, pico −1,4 dBFS. Glitches: los mismos avisos del B, a propósito |
| `logros-checklist_9x16_v2.mp4` | 2026-11-19 | Fotos más cerca del título: suben hasta 80 px debajo del pie del título (`pegarFotos: true`; "Halloween pajama party" va en 2 renglones: `renglones: 2`). Mismos avisos de glitches, a propósito |

## Cómo rehacerlo
1. `bash src/trabajos/2026-11-18_cei_logros/preparar_musica.sh` (y `scripts/pulsos.py` si cambia la música).
2. `npx remotion render src/index.ts cei-logros-checklist <tmp>.mp4 --crf=18` → `bash scripts/terminar_audio.sh <tmp>.mp4 out/2026-11-18_cei_logros/final/logros-checklist_9x16_v<N>.mp4`.

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟢 Entregado v2
- **Archivo:** `C:/Videos/archivo/2026-11-18_cei_logros/`. Copia de las entregas: C:/Videos/archivo/2026-11-18_cei_logros/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `logros-checklist_9x16_v2.mp4` | 13.1 s | -13.9 LUFS |

- **Originales de cámara:** `C:/Videos/crudos/2026-11-18_cei_logros/` (19.5 MB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-11-18_cei_logros/` según su `ARCHIVADO.txt`; composiciones: `cei-logros-checklist`.
