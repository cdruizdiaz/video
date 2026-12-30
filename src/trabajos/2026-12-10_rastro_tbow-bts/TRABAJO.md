# 2026-12-10_rastro_tbow-bts

| Campo | Valor |
|---|---|
| Cliente / marca | RASTRO (`src/marcas/rastro`) |
| Pieza | tbow-bts |
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Abierto | 2026-12-10 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** reel para el Instagram de RASTRO: detrás de escena de "The Book of Wishes" (miniserie para los 20 años del CEI).
- **Formato(s):** 9:16 1080×1920 · 30 fps
- **Modo de animación:** no aplica (sin personajes)
- **Estructura pedida:** arranca con IMG_9566 (selfie en el auto); después la voz en off IMG_5740 (solo las partes buenas: de lo trabado o repetido, la mejor toma) con los videos de `CEI bts` por encima y, si no alcanzan, inserts de The Book of Wishes (chicos riéndose, lo descontracturado); en "entrá al perfil del CEI", motion graphic "@ceimarianapuygros"; al final, ver si queda bien IMG_9577, quizás en blanco y negro.
- **Criterios:** los de RASTRO (caja navideña y sere-experimento): ReelDetras, subtítulos Inter 400 con cápsula bordó, frases completas, sin música ni efectos (la música la agrega RASTRO), sin placa final.
- **Entrega:** `out/2026-12-10_rastro_tbow-bts/final/`

## Materiales
- **Origen:** `Documents/RASTRO/Contenido RASTRO/CEI bts/` (16 .MOV) y `Downloads/IMG_5740.MOV` (voz en off).
- **Originales:** `C:/Videos/crudos/2026-12-10_rastro_tbow-bts/` · **Proxies:** `public/trabajos/2026-12-10_rastro_tbow-bts/crudos/` (`hacer_proxies.sh`: HDR HLG → SDR en IMG_4845 e IMG_5740; IMG_9577 horizontal 1920×1080).
- **Inserts de The Book of Wishes:** `inserts_tbow.sh` → `crudos/tbow_*.mp4`, mudos, cortados de los reels R1/R2/R3 que están en `2026-11-27_cei_tbow-teaser/crudos/`. Ojo: los tiempos de `planos.json` del teaser no coinciden con esos archivos en todos los planos; se verificaron mirando cuadros.
- **Marca:** `public/marcas/rastro/`

| Crudo | Qué tiene |
|---|---|
| IMG_9566 | selfie en el auto: "Hoy revivimos nuestra niñez. Te mostramos el detrás de escena." (apertura) |
| IMG_5740 | voz en off, 57,6 s, HDR |
| IMG_4845 | frente del CEI, las profes con el libro (HDR) |
| IMG_9511–9513 | el guion impreso |
| IMG_9514–9516 | recorte de la tapa del libro |
| IMG_9517–9518 | el libro terminado |
| IMG_9530–9535 | rodaje (9535 desenfocado entero: no se usa) |
| IMG_9577 | selfie caminando, horizontal, 16,9 s (cierre) |

## Decisiones
- **Voz en off, repeticiones:** de "¿Querés ver cómo quedó?", "Y si te gusta, compartilo" y "Y nosotras estamos ahí/acá para contarlo" queda la **2ª toma**: la alineación no muestra trabas en ninguna, y por entonación (pyin) la 2ª es más expresiva y con más energía; la 1ª de "compartilo" termina con una subida rara. Las pausas de más de 0,45 s se cortan (p. ej. después de "Porque").
- **Plantilla:** `ReelDetras` con tres opciones nuevas: `voz` (toma con imagen de un insert mudo y audio y subtítulos de la voz en off, sin fundido donde la voz sigue), `mencion` (motion graphic @usuario: pastilla papel, círculo bordó con "@" que gira, texto que se escribe, resorte de entrada; y = 700, fuera de la zona de Instagram) y `ajuste: "contener"` (horizontal entero sobre su propio fondo desenfocado). `armar_tomas.py` reparte cada frase entre sus inserts por peso, sin pasar el largo de ningún archivo.
- **Cierre IMG_9577:** en blanco y negro. Borrador _a: entero sobre su fondo desenfocado, hasta "Nos reímos mucho". Desde el _b: vertical siguiendo a quien habla, hasta "…no les gustó mi guion" (ver 1ª revisión). Fuera "ahora van a ver un par de clips… Exacto".
- **Variación de inserts:** un solo plano del libro "The End" (sobre "no pasan sin dejar rastro").
- **A confirmar (subtítulos de lo que Whisper no entiende bien):** "Hoy revivimos nuestra niñez" (Whisper: "nuestras niñas"); "para los 20 años del instituto" (Whisper: "para el 20 de años"); "y fue un furor"; "y a mis hermanas no les gustó mi guion" (texto de la clienta); "compartilo" (Whisper: "compártelo").

## Entregas
| Archivo (`out/2026-12-10_rastro_tbow-bts/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| (borrador) `revision/borrador_tbow-bts_9x16_a.mp4` | 2026-12-10 | primer borrador: 48,3 s, -14,0 LUFS (pico -1,3 dB), sin glitches |
| (borrador) `revision/borrador_tbow-bts_9x16_b.mp4` | 2026-12-10 | correcciones de la 1ª revisión (ver abajo): 48,2 s, -14,0 LUFS (pico -1,4 dB); `detectar_glitches` solo marca los dos cuadros blancos de los flashes (buscados); sin saltos de audio |
| (borrador) `revision/borrador_tbow-bts_9x16_c.mp4` | 2026-12-10 | 2ª revisión (ver abajo): 50,0 s, -14,0 LUFS (pico -1,4 dB); `detectar_glitches` marca solo los dos flashes y el último cuadro del fundido a negro (buscados) |
| (borrador) `revision/borrador_tbow-bts_9x16_d.mp4` | 2026-12-10 | 3ª revisión (ver abajo): 50,0 s, -14,0 LUFS (pico -1,4 dB); `detectar_glitches` marca solo los flashes y el fundido final |
| (borrador) `revision/borrador_tbow-bts_9x16_e.mp4` | 2026-12-10 | 4ª revisión (ver abajo): 48,0 s, -14,0 LUFS (pico -1,4 dB); `detectar_glitches` marca solo los dos flashes |
| **v1** `final/tbow-bts_9x16_v1.mp4` | 2026-12-10 | entrega aprobada (= borrador _e, CRF 18): 48,0 s, 70 MB, -14,0 LUFS (pico -1,4 dB); `detectar_glitches` marca solo los dos flashes (buscados) |

### Correcciones de la 1ª revisión (2026-12-10) → borrador _b
- **Flash** con sonido de obturador entre la apertura y la voz en off, y entre "…para contarlo" y el cierre (prop `flash` de ReelDetras: blanco 3 cuadros antes y 7 después del corte).
- **Papeles:** de 9511, 9512 y 9513 queda solo 9513 (el que se ve bien); "llamada The Book of Wishes" va sobre la tapa del libro (tbow_6); en "Entrá al perfil del CEI…" queda solo la profe leyendo (tbow_54).
- **Sonido sin glitches:** la voz entera (apertura, voz en off y cierre) se monta en `audio/voz_montada.wav` con precisión de muestra y fundidos de 6 ms (prop `pistaVoz`): Remotion ajusta el volumen por cuadro y sus fundidos cortos dejaban un clic en los cortes dentro de las frases (16,36 s). Además, "Y nosotras…" arranca en 54,08 (en 54,064 hay un chasquido de boca de la grabación). Verificado con la segunda diferencia de la onda: ningún salto.
- **Máquina de escribir** en la mención @ceimarianapuygros: un golpe por letra (tres variantes alternadas); la escritura dura 40 cuadros para que se oiga como tecleo.
- **"Porque 20 años no pasan sin dejar rastro":** la toma dicha de corrido (48,64–50,72); la de 46,5 s era un intento cortado.
- **Cierre en vertical:** el horizontal llena el 9:16 y el recorte sigue la cara de quien habla (`encuadre_cierre.py`, MediaPipe cada 0,25 s → prop `paneo`). Sin "Nos reímos mucho": termina en "…y a mis hermanas no les gustó mi guion" (corte en 10,84 s, antes de "Nos").
- **Efectos de sonido:** la descarga de Mixkit (1133 "Camera shutter click"; para la máquina, 1372 "Old typewriter typing") no tuvo permiso: `sonidos.py` los sintetiza por código (obturador "ka-chak" y teclas). Se pueden cambiar por los de Mixkit si se aprueba la descarga.

### Correcciones de la 2ª revisión (2026-12-10) → borrador _c
- **Sin sonido de máquina de escribir** en la mención ("no funciona"); el motion graphic queda igual.
- **Cierre girado 90°** (prop `giro` de ReelDetras): el horizontal entero, volteado para que ocupe el 9:16 sin recortar ni estirar (pedido explícito: "que lo voltees, no que lo expandas"). Las personas quedan de costado: es lo pedido.
- **"pero muchos niños"** sobre los chicos amontonados frente al mural (`tbow_grupo`, r2 12,1–13,9); "y muchos," queda en el tramo anterior.
- **Final sin corte seco:** la imagen sigue hasta 12,85 s del clip; la voz baja en 0,25 s apenas termina "mi guion" (después empieza "Nos reímos mucho", que no va) y el reel cierra con un fundido a negro de 18 cuadros (prop `fundidoFinal`).
- El salto de audio que queda en 26,44 s es una consonante de la grabación original (28,645 s de IMG_5740), no un corte.

### Correcciones de la 3ª revisión (2026-12-10) → borrador _d
- **Segundo 11–15 ("Pequeñas historias…"):** se veían cinco planos en 4 s: la tablet de 0,8 s más dos inserts del teaser que traían cortes adentro (tbow_grupo: la profe en la puerta y después el aula; tbow_aula: 5 cuadros de la tablet). Ahora son dos planos enteros: el aula sentada mirando a cámara (r2 13,15–15,2) y la mesa de lectura (r1 2,3–4,6). Antes de usar un insert del teaser, revisar sus cortes internos con `select='gt(scene,0.25)'` (tbow_tiburon tiene uno en 2,4 s: solo se usa hasta 1,5).
- **Cierre:** vuelve a como estaba en el borrador _a: entero, en su tamaño y posición, sobre su propio fondo desenfocado, en blanco y negro (sin giro). Se mantienen el final después de "mi guion" y el fundido a negro.

### Correcciones de la 4ª revisión (2026-12-10) → borrador _e
- **@ceimarianapuygros** ya no tapa la cara de la profe: la pastilla baja a y = 1080 (prop `mencion.y`), sobre el pecho, entre la cara (y ≈ 480–870, MediaPipe) y los subtítulos. Control: `out/<ID>/revision/mencion.png`.
- **Final en seco** apenas termina "mi guion" (10,84 s del clip), sin la cola ni el fundido a negro de la 2ª revisión.

## Cómo rehacerlo
1. Restaurar `public/trabajos/2026-12-10_rastro_tbow-bts/` desde `C:/Videos/archivo/2026-12-10_rastro_tbow-bts/` (si el trabajo está cerrado).
2. `bash src/trabajos/2026-12-10_rastro_tbow-bts/hacer_proxies.sh`, `bash …/inserts_tbow.sh`, `python …/sonidos.py`, `python …/encuadre_cierre.py`, `python …/armar_tomas.py` (también arma `audio/voz_montada.wav`)
3. `npx remotion render src/index.ts rastro-tbow-bts-9x16 <tmp>.mp4 --crf=18` → `bash scripts/terminar_audio.sh <tmp>.mp4 out/2026-12-10_rastro_tbow-bts/final/tbow-bts_9x16_vN.mp4`

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟡 En curso
- **Archivo:** `C:/Videos/archivo/2026-12-10_rastro_tbow-bts/`. Copia de las entregas: C:/Videos/archivo/2026-12-10_rastro_tbow-bts/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `tbow-bts_9x16_v1.mp4` | 48.0 s | -14.0 LUFS |

- **Originales de cámara:** `C:/Videos/crudos/2026-12-10_rastro_tbow-bts/` (234.4 MB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-12-10_rastro_tbow-bts/` según su `ARCHIVADO.txt`; composiciones: `rastro-tbow-bts-9x16`.
