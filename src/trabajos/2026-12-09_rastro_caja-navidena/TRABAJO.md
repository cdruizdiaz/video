# 2026-12-09_rastro_caja-navidena

| Campo | Valor |
|---|---|
| Cliente / marca | RASTRO (`src/marcas/rastro`) |
| Pieza | caja-navidena |
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Abierto | 2026-12-09 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** video para redes del proceso de creación de la caja navideña que RASTRO entrega a sus clientes (detrás de escena).
- **Formato(s):** 9:16 1080×1920 · 30 fps (el material está grabado vertical)
- **Modo de animación:** no aplica (sin personajes)
- **Luz de la escena:** no aplica
- **Duración:** ~40 s (1er pedido) → libre: "prefiero que estén las partes divertidas" (2ª ronda, 2026-12-09) → 2:14
- **Audio:** música de fondo + voz original en los momentos graciosos (pedido 2026-12-09)
- **Tono / estilo:** dinámico y divertido: quedarse con las partes más graciosas (según la transcripción), cámara rápida y cortes ágiles.
- **Textos obligatorios:** ninguno; subtítulos de la voz
- **Llamado a la acción:** placa final "Estos elfos navideños les desean ¡felices fiestas!" + logo de RASTRO
- **Entrega:** `out/2026-12-09_rastro_caja-navidena/final/`

## Materiales
- **Origen:** `Documents/RASTRO/Contenido RASTRO/Caja navideña/Videos/` (10 .MOV de iPhone, HDR HLG, ~57 min en total)
- **Originales:** `C:/Videos/crudos/2026-12-09_rastro_caja-navidena/` (fuera del proyecto)
- **Proxies y material de trabajo:** `public/trabajos/2026-12-09_rastro_caja-navidena/` (crudos/, audio/, img/, datos/)
- **Marca:** `public/marcas/rastro/`

| Crudo | Duración | fps |
|---|---|---|
| IMG_5521 | 28:34 | 30 |
| IMG_5522 | 8:25 | 30 |
| IMG_5523 | 0:20 | 30 |
| IMG_5524 | 2:18 | 30 |
| IMG_5525 | 5:28 | 30 |
| IMG_5526 | 4:22 | 30 |
| IMG_5527 | 0:58 | 30 |
| IMG_5528 | 0:07 | 60 |
| IMG_5529 | 0:06 | 60 |
| IMG_5540 | 6:11 | 30 |

## Guiones
- `guion_caja-navidena.md` (generar con `/guion 2026-12-09_rastro_caja-navidena`; aplicar cambios con `/aplicar-guion`)

## Decisiones
- **Color:** los .MOV son HDR HLG (`arib-std-b67`) y se ven lavados/quemados; los proxies se pasan a MP4 SDR BT.709 con tonemap mobius (`hacer_proxies.sh`).
- **Transcripción:** Whisper de cada crudo en `datos/transcripciones/<crudo>.json`.
- **Fuera del video (privado):** IMG_5522 1:10–2:35 y 7:53–fin, IMG_5523 entero, IMG_5524 0:00–1:45 (mensajes y audios a clientes/colegas sobre un proyecto rechazado y precios), IMG_5521 25:00–fin (llamada por teléfono).
- **Candidatos:** `datos/candidatos.json` (25 frases + 4 tramos de armado), hojas en `out/<ID>/revision/fragmentos_*.png`. Whisper alucina repeticiones en tramos con música/TV (IMG_5525 y 5540 casi sin voz: sirven para cámara rápida).
- **Plantilla:** `ReelDetras` (nueva, `src/plantillas/ReelDetras/`): tomas con voz + subtítulos alternando plano abierto/cerrado, cámara rápida x8 muda con sello y rótulo, ducking por tramos y placa con logo. Composición `rastro-caja-navidena-9x16`.
- **Música:** "Christmas Jokes" (Mixkit 1021, sha256 80fe58869520), 0–46 s, fundido de salida 2,5 s, -14 LUFS (`preparar_musica.sh` → `audio/musica.wav`); en el reel 0,6 de fondo y 0,12 bajo la voz. Alternativas: "December Treats" (867), "Christmas Laughs" (984).
- **Otras:** cortado "boludo" después de "me muero de amor". Sin "si llega roto, llega roto" (el video lo ven los clientes que reciben la caja) — ⚠️ confirmar. Remate elegido: "mi segundo nombre es Trabajo". Voz de cada toma igualada a ~-20 LUFS con `gananciaDb`.

## Entregas
| Archivo (`out/2026-12-09_rastro_caja-navidena/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| (borrador) `revision/borrador_caja-navidena_9x16_b.mp4` | 2026-12-09 | primer borrador para revisar (la _a tenía la voz despareja) |
| (borrador) `revision/borrador_caja-navidena_9x16_c.mp4` | 2026-12-09 | correcciones de la 1ª revisión (ver abajo) |
| (borrador) `revision/borrador_caja-navidena_9x16_d.mp4` | 2026-12-09 | correcciones de la 2ª revisión, sin música, 2:11 |
| (borrador) `revision/borrador_caja-navidena_9x16_e.mp4` | 2026-12-09 | correcciones de la 3ª revisión, sin efectos, 1:54 |
| (borrador) `revision/borrador_caja-navidena_9x16_f.mp4` | 2026-12-09 | correcciones de la 4ª revisión, 1:44 |
| (borrador) `revision/borrador_caja-navidena_9x16_g.mp4` | 2026-12-09 | correcciones de la 5ª revisión, 1:44 |
| **`caja-navidena_9x16_v1.mp4`** | 2026-12-09 | **1ª entrega** (= borrador _g a calidad final, CRF 18): 1:44, 1080×1920, 30 fps, solo voz a -14,2 LUFS (pico -1,3 dB), sin música (la agrega RASTRO), sin glitches |

### Correcciones de la 1ª revisión (2026-12-09) → borrador _c
- Subtítulos: Inter 800 → **Inter 400** ("mucho más liviana"); resalte turquesa → **rojo de RASTRO** (bordó #750d0e) en cápsula con texto blanco (el texto bordó solo no se leía sobre las cajas blancas).
- **Frases completas** (nada cortado fuera de contexto): "nuestra dinámica, filosofía de vida", "24 cajitas después… porque nadie me ayudó y tuve que adivinar", historia de Papá Noel desde "me dijo: no llego, bro… por tus propios medios" hasta "de una, pa", "me muero de amor… son un dulce de leche… si esto no nos consigue clientes… nada lo hará".
- "¡Sí!" → **"¡Seeee!"**; "ingeniero" → **"ingeniera"**; "No, se va a perder" → **"No, si voy a perder."**
- Todos los subtítulos con alineación forzada por frase (`armar_tomas.py`), cada trozo en su primera palabra.
- Gráficos **en seco** (rótulos, placa y logo sin animación); el sello "▶▶ x8" sigue titilando.
- Competencia: se suma "¿Hacemos una competencia de quién hace cajita más rápido? Ok, tomaré eso como un no." antes de "¿Competimos?".
- Rótulo "¡Llegaron refuerzos!" → **"¡Apareció la Sercha!"**.
- Fuera IMG_5540 (rodete); más avances: "lo logré", "hice lo mismo, solo que mucho más rápido… voy media docena", bandejas (5528/5529), la caja armada (5522) y el resultado final (IMG_5562, 5583, 5581, 5589).
- Música: "Christmas Jokes" encadenada dos veces (fundido cruzado 1,5 s) para cubrir 2:14.

### Correcciones de la 2ª revisión (2026-12-09) → borrador _d (2:11; objetivo del cliente: 1:30)
- **Sin música** (la agrega RASTRO). `musica.wav` y `preparar_musica.sh` quedan por si se vuelve a usar.
- Arranca en "Porque a nosotras…" (fuera "Les cuento por las dudas qué estamos haciendo"); "Porque… somos unos elfos navideños" (fuera "nada, porque").
- Fuera "Bueno, esa es un poco nuestra dinámica, filosofía de vida": de "¡Seeee!" pasa directo a "Cuatro minutos…".
- Fuera la cámara rápida de "24 cajitas después…"; "24 cajitas después" solo la 2ª vez que lo dice (112,7–114,4 s de IMG_5524, medido con la energía de la voz); corta en "de lo necesario" y sigue "Ah, hice lo mismo".
- Fuera "¿Hacemos una competencia…?" y "tomaré eso como un no": directo "¿Competimos?".
- Fuera la cámara rápida de "¡Apareció la Sercha!": siguen directo las bandejas (5528, 5529).
- Un solo "No llego, bro, a armarte la caja" (subtítulo corregido); corta al terminar "De una, pa".
- Fuera "Me muero de amor" y "Son un dulce de leche": directo "Si esto no nos consigue clientes… nada lo hará" (corta ahí).
- Después de la caja blanca (5522), fuera los planos del resultado (5562, 5583, 5581, 5589); final con **IMG_5687** (`Downloads/IMG_5687.MOV`, HDR, transcripto) desde el segundo 23: "Me olvidé de grabar el resultado final, pero… ¡charán!…" hasta "…servicio de duendes, RASTRO", con salto de "contratanos" a "No, mentira".

### Correcciones de la 3ª revisión (2026-12-09) → borrador _e (1:54)
- Fuera "Porque a nosotras… decir": arranca en "Queremos darle cajas navideñas a nuestros clientes".
- Fuera "¿Qué soy, mamá?" (queda "Ok, lo logré, ¡lo logré! ¿Qué soy?").
- "24 cajitas después": fuera el intento interrumpido (112,7–114,4); la frase entera con el corte de entrada adelantado a 114,85 para que se oiga el comienzo.
- Sin efectos de sonido.
- Papá Noel corta al terminar "mi segundo nombre es Trabajo"; sigue "Si esto no nos consigue clientes…" con el corte adelantado a 199,3 (se oía cortado), hasta "nada lo hará"; la caja blanca solo 2 s (209,5–211,5).
- IMG_5687: "Y… nuestro calendario" (fuera "por último, lo mejor para el final"); de "Gracias" salta a "Si se extravía, devolver al taller de Papá Noel, servicio de duendes, RASTRO".

### Correcciones de la 4ª revisión (2026-12-09) → borrador _f (1:44)
- Fuera "No, mil, pero…" y "¡Ponele mil!"; fuera "Porque… somos unos elfos navideños y viva la Navidad"; fuera "¿Qué soy?"; fuera "Not fair. No es justo."
- Fuera el inserto de 1:03 (bandejas, IMG_5528); queda IMG_5529.
- ~~Fuera 202,3–203,1 como murmullo~~ (error mío, corregido en la 5ª).
- Logo de la placa: la "A" con fondo claro = figurita del manual (`figurita-positivo.png`) en lugar de la "A" chica de `logo.png` con filtro (prop `reemplazo` de ReelDetras, misma geometría que PlacaRastro); letras en negro puro.

### Correcciones de la 5ª revisión (2026-12-09) → borrador _g (1:44)
- "nada lo hará" **sí** es 202,3–203,45 (IMG_5522); el murmullo que sigue (203,8–205,2) queda afuera; subtítulo hasta 203,45.
- Lo que sigue a "¡Nah!" (levanta la caja, "aburrido") dura ~1 s: fuera la pausa 674,52–674,78 y corte en 675,85.
- "Me olvidé de grabar… ¡charán! Nuestro calendario…" (IMG_5687 24,1–30,0) en **plano original** (cuadro entero, sin zoom) para que se vea la caja: `plano: "original"` en ReelDetras.

## Cómo rehacerlo
1. Restaurar `public/trabajos/2026-12-09_rastro_caja-navidena/` desde `C:/Videos/archivo/2026-12-09_rastro_caja-navidena/` (si el trabajo está cerrado).
2. `bash src/trabajos/2026-12-09_rastro_caja-navidena/hacer_proxies.sh` y `python src/trabajos/2026-12-09_rastro_caja-navidena/armar_tomas.py` (alineación de frases → `tomas.generado.ts`)
3. `bash src/trabajos/2026-12-09_rastro_caja-navidena/preparar_musica.sh`
4. `npx remotion render src/index.ts <id-composición> out/2026-12-09_rastro_caja-navidena/final/<salida>_vN.mp4 --crf=18`

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟡 En curso
- **Archivo:** `C:/Videos/archivo/2026-12-09_rastro_caja-navidena/`. Copia de las entregas: C:/Videos/archivo/2026-12-09_rastro_caja-navidena/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `caja-navidena_9x16_v1.mp4` | 104.1 s | -14.2 LUFS |

- **Originales de Mixkit archivados** (sha256): mixkit-1021.mp3 `80fe58869520`
- **Originales de cámara:** `C:/Videos/crudos/2026-12-09_rastro_caja-navidena/` (3.95 GB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-12-09_rastro_caja-navidena/` según su `ARCHIVADO.txt`; composiciones: `rastro-caja-navidena-9x16`.
