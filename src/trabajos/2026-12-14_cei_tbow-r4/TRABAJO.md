# 2026-12-14_cei_tbow-r4

| Campo | Valor |
|---|---|
| Cliente / marca | CEI (`src/marcas/cei`) |
| Pieza | Reel R4 (último) de "The book of wishes": audio limpio + música, doble subtítulo, cierre en el libro 3D que se cierra definitivamente y placa "20 years of CEI" |
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Abierto | 2026-12-14 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** editar el último reel de la serie. La cliente pasó tres archivos: el video solo con las voces, el mismo con solo la música y un ejemplo de cómo quedan fusionados. Pedido: mejorar el audio de voces (ruido de fondo molesto y glitches entre tomas) y después sumarle la música; si no se puede, usar el fusionado. Al final la música sigue: ahí va el cierre gráfico "como en los anteriores, pero que cierre definitivamente el libro" y a continuación la placa del 20 (`out/2026-12-11_cei_tbow-20-anios/revision/borrador_mezcla_2.mp4` = composición `cei-20-anios-mezcla`). Subtítulos como en los otros (doble: inglés + español).
- **Formato(s):** 9:16 1080×1920 · 30 fps
- **Modo de animación:** 3D propio del R1 (libro), sin personajes.
- **Duración:** 44,0 s (1321 cuadros) desde la v4 (sin el primer plano); antes 44,7 s, lo que dura la música de la cliente.
- **Tono / estilo:** el de la serie (criterios en `src/marcas/cei/CRITERIOS.md`): sin efectos de sonido en el cierre, fondo liso, textos nítidos, zona segura de Instagram.
- **Textos obligatorios:** placa final de la cliente: "The end." / "20 years of CEI." / "We are just getting started."; placa del 20: "20 YEARS OF" + CEI → learning → love → friendship → laughter → memories → CEI.
- **Entrega:** `out/2026-12-14_cei_tbow-r4/final/`

## Materiales
- **Originales:** `Clientes/CEI/Diciembre/R4 TBOW/` → copia en `C:/Videos/crudos/2026-12-14_cei_tbow-r4/`:
  - `solo voces.mov` (HEVC 1080×1920, 30 fps, BT.709, 24,93 s = 748 cuadros, AAC 44,1 kHz)
  - `Solo musica.mp4` y `fusion audios.mp4` (44,7 s; desde 24,93 s la imagen es negra y sigue la música)
  - `CEI_TheBookOfWishes_EP4_portada_v3.png` (portada del episodio; no se usó)
- **Placa final:** `Clientes/CEI/Diciembre/TBOW/nuevas placas/The end.svg` (la carpeta TBOW ahora está dentro de `Diciembre/`).
- **Proxy:** `crudos/r4_hq.mp4` (libx264 crf 14, `-g 30`, sin audio, con 1 s de cola repitiendo el último cuadro para la hoja que gira). `audio/r4_16k.wav` para Whisper y la alineación.
- **Fotos de la placa del 20:** las de `public/trabajos/2026-12-11_cei_tbow-20-anios/` (ese trabajo tiene que seguir en `public/`).
- **Marca:** `public/marcas/cei/`

## Decisiones
- **Audio (`limpiar_audio.py`):** se pudo corregir, así que se usa la voz limpia + la música (no el fusionado). Medido en `solo voces.mov`:
  - *Glitches entre tomas:* dos saltos de la forma de onda en los cortes (5,434 s y 16,776 s) → reconstruidos con interpolación LPC (como el R1); dos tomas que arrancan de golpe (8,15 s y 17,34 s) → entrada de 10 ms.
  - *Ruido de fondo:* cada toma traía su ruido de sala (de −35 a −56 dB en las pausas, saltaba de una toma a otra) → DeepFilterNet3: en las pausas quedó entre −52 y −88 dB; el nivel del habla cambió ~1 dB.
  - *Picos recortados* (198 muestras en 0 dBFS) → `adeclip` con 3 dB de aire.
  - *Mezcla:* igual que la de la cliente, medida por correlación contra `fusion audios.mp4` (voces × 1,036, atrasadas 48 muestras, + música tal cual) → `audio/r4_mezcla.wav`. La música ya trae su nivel (baja bajo las voces y sube a los 24 s).
- **Plantilla:** `ReelR4.tsx` = `ReelR1Libro` del R1 (`sinApertura`, como las últimas entregas del R2 y el R3) + `VeinteMezcla` del trabajo del 20.
- **Cierre:** la última toma se da vuelta como hoja (cuadro 720), hojeo con fotos del episodio (`texturas_hojas.py`) y queda la placa "The end." (`capas_placas.py`: fondo, flor y título en capas; los dos renglones se escriben con Filson Heavy 60 px como en el SVG; esta placa no trae libro dibujado). Después **el libro se cierra definitivamente** (nuevo `cierreFinal` en `PlacasLibro.tsx`): la tapa de atrás, con la placa encima, gira sobre el lomo (cuadros 860–894), la cámara se aleja para verlo y termina de frente a la tapa cerrada, vino liso con la flor dorada. Sobre la tapa, del mismo vino, entra la placa del 20 (cuadro 904, fundido de 8 cuadros) con sus tiempos originales; se acortan 13 cuadros del final para terminar con la música.
- **Subtítulos (`subtitulos.py`):** 12 dobles, alineación forzada en inglés. Texto de Whisper corregido: "who came part" → "who **became** part of our story", "keep up writing" → "we'll **keep writing** our story" (a confirmar con la cliente). Español en voseo ("mirá", "Sumate").
- **Música:** la de la cliente (`Solo musica.mp4`), sin cambios.
- **Correcciones v2 (2026-12-14, sobre la v1):**
  - *"Quedaron un poco robóticas las voces":* DeepFilterNet sin límite dejaba la voz artificial (y recortaba colas de palabras). Ahora va con `--atten-lim 10`: el ruido baja solo 10 dB (pausas de −47 a −69 dB), queda un fondo parejo y la voz natural.
  - *Efectos de sonido de las transiciones con flash:* están en `solo voces.mov` (0,47–0,67 s, antes del primer corte, y 16,69–16,78 s, en el fundido a blanco); la v1 los borraba (el limpiador los toma por ruido) y además "reparaba" sus golpes como si fueran saltos. Ahora en esos tramos vuelve el audio original (`EFECTOS` en `limpiar_audio.py`) y solo se reconstruye el salto de 5,434 s.
  - *"Que se cierre directamente la tapa final, no que haya dos cierres":* se sacaron el hojeo y la placa "The end." (`cierreFinal.directo`): la última toma es la última página, la tapa se cierra sobre ella (cuadros 748–784) y sobre la tapa cerrada entra la placa del 20 (cuadro 794), que ahora corre entera y sostiene el final ~3 s más hasta que termina la música. `capas_placas.py` sigue haciendo falta para la flor dorada de la tapa; `texturas_hojas.py`, solo para los dorsos de las hojas de la izquierda.
- **Correcciones v3 (2026-12-14, sobre la v2):**
  - *Zócalos "Present Marian" (izquierda) y "Past Mariana" (derecha)* en el plano de las dos juntas (11,97–16,77 s, cuadros 359–503): zócalo de la serie (`Zocalo` del R1), uno de cada lado, a y = 270 (zona segura), letra de 44 px (prop nueva `tam`: a 60 px se pisaban en el medio). Entran con el corte y salen en seco con el fundido a blanco. En los otros dos planos de las dos (0–0,67 s y 3,87–5,43 s) no van: la cabeza de la chica llega a y ≈ 255–330 y no hay lugar.
  - *Glitches en los gráficos del final:* revisado cuadro por cuadro (diferencias entre cuadros de 780 a 1340 sin saltos; el "20" y las palabras, bien). Lo único: cuando la cámara llegaba a la tapa quedaba un hilo oscuro en el borde (el canto de la tapa justo en el borde de la pantalla) → la cámara termina un 10 % más cerca (`CAM_TAPA`).
  - *Efectos de sonido en los cambios de palabra* ("así no queda tan seco"): un soplido suave en cada uno de los 7 cambios (Mixkit 1492 "Cinematic whoosh fast transition", ya en la biblioteca; desde 0,4 s, acelerado ×1,4–1,7, volumen 0,3; `sfxPalabra` en `ReelR4.tsx`).
- **Correcciones v4 (2026-12-14, sobre la v3):**
  - *"Sacá el primer video, que arranque desde el segundo":* `recorte: 20` (0,67 s) en imagen y audio juntos (voces y música; la música pierde su primer 0,67 s). El corte de la cliente entre el primer plano y el segundo es un fundido con destello: el cuadro 20 del original todavía trae el primer plano, así que la imagen arranca en el 21 (repetido una vez, `saltaPrimerCuadro`), con el destello ya sobre la chica. La voz empieza enseguida ("We", 0,70 s): el audio entra en 1 cuadro (`fundidoEntrada`). Subtítulos y zócalos corridos 20 cuadros (`RECORTE` en `subtitulos.py` y `composiciones.ts`).
  - *"Sacá los efectos de sonido del final":* se sacó `sfxPalabra` de `composiciones.ts` (los soplidos de la v3); el código queda, opcional.
  - **Sincronía del audio:** al verificar la v4 se midió que las v1–v3 tienen el audio 42,7 ms adelantado: `terminar_audio.sh` adelanta 42,7 ms porque el AAC de Remotion trae ese relleno, pero acá el audio se renderizó en WAV y lo codificó ffmpeg (sin relleno). En la v4 se atrasa 2048 muestras al unir (`adelay=delays=2048S:all=1,apad=pad_dur=0.2`) y queda en 0,0 ms (medido por correlación contra el WAV).
- **Correcciones v5 (2026-12-18, sobre la v4):**
  - *"Dejale la intro de las dos chicas sentadas y poneles los gráficos de Past Marian y Present Marian":* vuelve el primer plano (`RECORTE = 0` en `composiciones.ts` y `subtitulos.py`; sin `saltaPrimerCuadro` y con el fundido de entrada de audio de 3 cuadros, como en la v3). Zócalos en la intro (cuadros 0–20): **abajo, sobre las piernas** (y = 1430; el libro termina en ≈ 1380), "Present Marian" a la izquierda y "Past Mariana" a la derecha, 44 px. Se probó arriba de las cabezas, como los del plano de después: a y = 270 el de la derecha pisa el pelo de la chica (su cabeza llega a y ≈ 235–270) y a y = 150 quedan libres pero fuera de la zona segura de Instagram (`out/<ID>/revision/hoja_v5_arriba.png`) → se decidió abajo. **Ya desplegados desde el primer cuadro** (prop nueva `seco` de `Zocalo`: el plano dura 20 cuadros y la entrada animada, 22). Salen con el corte, cuando entra el primer subtítulo. Los zócalos del plano de 11,97–16,77 s siguen. Duración otra vez 44,7 s (1341 cuadros); tramos de render: los de la v1–v3 (paso 3 de "Cómo rehacerlo").

## Entregas
| Archivo (`out/2026-12-14_cei_tbow-r4/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| `r4_9x16_v1.mp4` | 2026-12-14 | Primera versión: sin apertura, voz limpia (sin ruido de fondo ni saltos entre tomas) + música de la cliente, doble subtítulo (12), cierre en el libro con la placa "The end.", el libro se cierra y sigue la placa "20 years of CEI". Cierre (720–917) a `--scale=2`. 44,7 s (1341 cuadros), −14,0 LUFS, pico −1,5 dBFS. `detectar_glitches`: solo el fundido a blanco de la cliente en 16,77–16,87 s (está en su montaje) |
| `r4_9x16_v2.mp4` | 2026-12-14 | Voces más naturales (ruido −10 dB en vez de borrarlo), vuelven los efectos de sonido de las transiciones con flash, y un solo cierre: la tapa se cierra directo sobre la última toma y sigue la placa del 20 (sin hojeo ni placa "The end."). Cierre (736–807) a `--scale=2`. 44,7 s (1341 cuadros) |
| `r4_9x16_v3.mp4` | 2026-12-14 | Zócalos "Present Marian" / "Past Mariana" en el plano de las dos (11,97–16,77 s), soplido en cada cambio de palabra de la placa del 20, y la cámara llega un poco más cerca a la tapa (sin el hilo oscuro del borde). Se rehicieron 359–502 y el cierre (736–807); el resto es de la v2. 44,7 s, −14,0 LUFS, pico −1,5 dBFS. `detectar_glitches`: solo el fundido a blanco de la cliente |
| `r4_9x16_v4.mp4` | 2026-12-14 | Sin el primer plano (arranca en el segundo, con el destello de la transición), sin los soplidos de las palabras, y audio en sincronía exacta (las v1–v3 lo tenían 42,7 ms adelantado). Se rehizo el inicio (0–338); el resto es de la v3. 44,0 s (1321 cuadros), −14,0 LUFS, pico −1,5 dBFS. `detectar_glitches`: el destello del arranque (cuadros 0–2) y el fundido a blanco de 16,1 s, los dos del montaje de la cliente |
| `r4_9x16_v5.mp4` | 2026-12-18 | Vuelve la intro de las dos sentadas (0–0,67 s) con los zócalos "Present Marian" / "Past Mariana" abajo, sobre las piernas; el resto como la v3/v4 (sin soplidos, audio atrasado 2048 muestras al unir). Render entero por tramos (0–735, cierre 736–807 a `--scale=2`, 808–1340). 44,7 s (1341 cuadros), −14,0 LUFS, pico −1,5 dBFS. `detectar_glitches`: solo el fundido a blanco de la cliente (16,77 s). Hoja: `revision/hoja_v5.png` |

## Cómo rehacerlo
1. Proxy: `ffmpeg -i "C:/Videos/crudos/<ID>/solo voces.mov" -vf tpad=stop_mode=clone:stop_duration=1 -c:v libx264 -preset medium -crf 14 -g 30 -pix_fmt yuv420p -r 30 -an public/trabajos/<ID>/crudos/r4_hq.mp4`; `-vn -ac 1 -ar 16000 audio/r4_16k.wav`.
2. `python src/trabajos/<ID>/limpiar_audio.py`, `capas_placas.py`, `texturas_hojas.py` y `subtitulos.py` (Python del `.venv`, con `PYTHONUTF8=1`; la placa necesita Chrome).
3. Render por tramos, `--muted`: 0–735 y 808–1340 a escala 1, el cierre (736–807) con `--scale=2`; el audio entero con `--codec=wav`; unir achicando con lanczos, libx264 crf 18 slow, **atrasando el audio 2048 muestras** (`-af adelay=delays=2048S:all=1,apad=pad_dur=0.2`: el WAV no trae el relleno del AAC de Remotion que `terminar_audio.sh` descuenta), y `bash scripts/terminar_audio.sh`. Tramos de la v4: 0–715 y 788–1320 a escala 1, el cierre (716–787) con `--scale=2`.

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟡 Entregada `r4_9x16_v5`
- **Archivo:** `C:/Videos/archivo/2026-12-14_cei_tbow-r4/`. Copia de las entregas: C:/Videos/archivo/2026-12-14_cei_tbow-r4/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `r4_9x16_v5.mp4` | 44.7 s | -14.0 LUFS |

- **Originales de Mixkit archivados** (sha256): mixkit-1492-cinematic-whoosh-fast-transition.wav `02b8cd40b376`
- **Originales de cámara:** `C:/Videos/crudos/2026-12-14_cei_tbow-r4/` (98.4 MB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-12-14_cei_tbow-r4/` según su `ARCHIVADO.txt`; composiciones: `cei-tbow-r4`.
