# 2026-12-10_rastro_sere-experimento

| Campo | Valor |
|---|---|
| Cliente / marca | RASTRO (`src/marcas/rastro`) |
| Pieza | sere-experimento |
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Abierto | 2026-12-10 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** reel para redes: Sere (equipo RASTRO) cuenta que participa como voluntaria de un experimento del CONICET (IMAL, Santa Fe) con una pulsera que le mide el sueño.
- **Formato(s):** 9:16 1080×1920 · 30 fps (el material está grabado vertical)
- **Modo de animación:** no aplica (sin personajes)
- **Luz de la escena:** no aplica
- **Duración:** libre (~35 s con la narrativa actual)
- **Audio:** voz original; sin música ni efectos (la música la agrega RASTRO)
- **Tono / estilo:** **mismo criterio que `2026-12-09_rastro_caja-navidena`**: ReelDetras, frases completas, subtítulos Inter 400 con cápsula bordó, gráficos en seco, placa con logo y figurita. **No repetir lo que dice dos veces** (hay varias tomas de la misma explicación); armar bien la narrativa.
- **Textos obligatorios:** ninguno; subtítulos de la voz
- **Llamado a la acción:** sin placa final (pedido 2026-12-10: termina en "muy divertido"). En IMG_9649 dice "pueden conocer más desde este link": no se usó (no hay link).
- **Entrega:** `out/2026-12-10_rastro_sere-experimento/final/`

## Materiales
- **Origen:** `Documents/RASTRO/Contenido RASTRO/sere experimento/` (5 .MOV de iPhone, SDR BT.709, 1920×1080 con rotación −90 → vertical)
- **Originales:** `C:/Videos/crudos/2026-12-10_rastro_sere-experimento/` (fuera del proyecto; los videos de WhatsApp de `Downloads` copiados como `WA_gorro_*.mp4`)
- **Proxies y material de trabajo:** `public/trabajos/2026-12-10_rastro_sere-experimento/` (crudos/, audio/, img/, datos/)
- **Marca:** `public/marcas/rastro/`

| Crudo | Duración | fps | Qué tiene |
|---|---|---|---|
| IMG_9645 | 0:35 | 29,97 | 1ª toma de la explicación (desenfocada al principio); "creo que lo dije mal, volvamos" |
| IMG_9646 | 0:21 | 29,97 | charla entre tomas |
| IMG_9647 | 0:06 | 60 | la compañera pregunta "Sere, ¿por qué tenés dos relojes?" |
| IMG_9648 | 0:49 | 60 | la toma más completa y nítida |
| IMG_9649 | 0:34 | 60 | última toma, más corta: la única que dice "voy a controlar un videojuego con mi mente" |
| WA_gorro_colocacion | 0:53 | 31,6 | (WhatsApp 2026-12-11 10.22.45, 480×848) le colocan el gorro de electrodos y el gel; un compañero se inclina encima |
| WA_gorro_primerplano | 0:07 | 60 | (WhatsApp 2026-12-11 10.23.01, 464×832) selfie con el gorro en el laboratorio; paneo brusco en 2,3–3,5 s |

## Guiones
- `guion_sere-experimento.md` (aplicar cambios con `/aplicar-guion 2026-12-10_rastro_sere-experimento`)

## Decisiones
- **Color:** SDR, sin tonemap (`hacer_proxies.sh`).
- **Transcripción:** Whisper de cada crudo en `datos/transcripciones/<crudo>.json`; candidatos en `datos/candidatos.json`, hoja en `out/<ID>/revision/fragmentos.png` (IMG_9645, 9646 y la pregunta de 9648 con desenfoque).
- **Plantilla:** `ReelDetras`, composición `rastro-sere-experimento-9x16` (copia de la caja navideña; tomas con `armar_tomas.py` → `tomas.generado.ts`).
- **Narrativa (sin repeticiones):** pregunta (9647) → reloj / pulsera → voluntaria en CONICET, IMAL, Santa Fe → neurología e interfaces cerebro-computadoras (9648) → "voy a controlar un videojuego con mi mente" (9649) → "les va a dar todo mal… semana de locos, pero está muy bueno y muy divertido" (9648). Fuera: "y bueno", "así que bueno", "este" (de "mi ciclo de este sueño", se oye pero no va en el subtítulo).
- **Afuera, a consultar:** "se me extendió un poco, bueno, ¿qué querés que haga?" y "¿No te ibas a jugar videojuegos? / No, era para jugar videojuegos… bueno, dale, vamos de nuevo" (9648 38–48 s): son tomas falsas que podrían ir como remate gracioso.
- **Música:** no lleva (la agrega RASTRO).

## Entregas
| Archivo (`out/2026-12-10_rastro_sere-experimento/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| (borrador) `revision/borrador_sere-experimento_9x16_a.mp4` | 2026-12-10 | primer borrador: 35,1 s (31 s de tomas + 4 s de placa), voz a -14,8 LUFS (pico -1,3 dB), sin glitches |
| (borrador) `revision/borrador_sere-experimento_9x16_b.mp4` | 2026-12-10 | correcciones de la 1ª revisión (ver abajo): 34,9 s, -14,7 LUFS, sin glitches |
| **`sere-experimento_9x16_v1.mp4`** | 2026-12-10 | **1ª entrega** (= borrador _b sin la placa final, CRF 18): 0:31, 1080×1920, 30 fps, solo voz a -14,7 LUFS (pico -1,3 dB; más fuerte superaría el techo de pico), sin música, sin glitches |
| **`sere-experimento_9x16_v2.mp4`** | 2026-12-13 | **2ª entrega** (= borrador _f, CRF 18): insertos del gorro de electrodos (recuadro en color sin borde, esquinas rectas, que crece, a media velocidad, en el gancho; 4 insertos a pantalla completa mientras cuenta). 0:31, 1080×1920, 30 fps, -14,7 LUFS (pico -1,3 dB), sin glitches |

### Correcciones de la 1ª revisión (2026-12-10) → borrador _b
- **Gancho:** arranca con "Voy a controlar un videojuego con mi mente" (IMG_9649) **en blanco y negro** (prop nueva `blancoYNegro` de ReelDetras); la frase vuelve a aparecer, en color, en su lugar de la narrativa.
- Fuera la pregunta de la compañera (IMG_9647): después del gancho, directo "Este es mi reloj…" (fuera "Bueno"; corte en 3,74, en el silencio entre las dos palabras), ya en color.
- Subtítulo "recibo" → **"recibí"**.

### Insertos del gorro de electrodos (2026-12-13) → borrador _c
- Pedido: en el gancho, un pedazo del video de la colocación del gorro **dentro del plano inicial, como fragmento que destaque, con zoom leve**; después, otros pedazos de los dos videos mientras ella cuenta.
- Plantilla: prop nueva **`insertos`** de ReelDetras (pantalla completa o `recuadro`, zoom leve, mudos, anclados a un segundo de la voz; los subtítulos quedan encima). Test en `reel-detras.test.ts`.
- Gancho: recuadro en color (borde papel, giro −3°, 300 px de ancho, arriba a la izquierda, libre de la cara) sobre el blanco y negro, zoom 1→1,12 en 2 s (colocación 12–14 s).
- Pantalla completa, zoom 1→1,08: "para ser voluntaria… de CONICET" (colocación 2–5 s) · "en el IMAL, acá en Santa Fe" (primer plano 4,6–6,6 s) · "asociado a la neurología" (primer plano 0,4–2,2 s, corta antes del paneo brusco) · "esta semana fue de locos" (colocación 36–37,8 s, el compañero encima con la jeringa).
- Proxies 1080×1920 30 fps sin audio en `hacer_proxies.sh` (material de WhatsApp de baja resolución, ampliado ×2,25: se nota más blando).
- `revision/borrador_sere-experimento_9x16_c.mp4`: 30,9 s, -14,7 LUFS (pico -1,3 dB), sin glitches.

### Corrección del recuadro del gancho (2026-12-13) → borrador _d
- Sin borde blanco (`borde: "none"`) y crece a lo largo del gancho de 300 a 390 px de ancho (`crece: 1.3`, desde la esquina sup. izq.: no entra en la zona de Instagram).
- `revision/borrador_sere-experimento_9x16_d.mp4`: 30,9 s, -14,7 LUFS (pico -1,3 dB), sin glitches.

### Esquinas rectas (2026-12-13) → borrador _e
- El recuadro del gancho con las puntas rectas (`radio: 0`; prop nueva `radio` del recuadro en ReelDetras).
- `revision/borrador_sere-experimento_9x16_e.mp4`: 30,9 s, -14,7 LUFS (pico -1,3 dB), sin glitches.

### Gancho más lento y con menos zoom (2026-12-13) → borrador _f
- El video del recuadro a **media velocidad**: colocación 12–13,1 s en cámara lenta suave con RIFE (`crudos/WA_gorro_colocacion_lento.mp4`, ×2, en `hacer_proxies.sh`), así no se ve a saltos.
- Zoom de adentro 1→1,04 (antes 1→1,12). El recuadro sigue creciendo igual (300 → 390 px).
- `revision/borrador_sere-experimento_9x16_f.mp4`: 30,9 s, -14,7 LUFS (pico -1,3 dB), sin glitches.

## Cómo rehacerlo
1. Restaurar `public/trabajos/2026-12-10_rastro_sere-experimento/` desde `C:/Videos/archivo/2026-12-10_rastro_sere-experimento/` (si el trabajo está cerrado).
2. `bash src/trabajos/2026-12-10_rastro_sere-experimento/hacer_proxies.sh` y `python src/trabajos/2026-12-10_rastro_sere-experimento/armar_tomas.py`
3. `npx remotion render src/index.ts rastro-sere-experimento-9x16 <tmp>.mp4 --crf=18` → `bash scripts/terminar_audio.sh <tmp>.mp4 out/2026-12-10_rastro_sere-experimento/final/sere-experimento_9x16_vN.mp4`

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟢 Entregado (v2)
- **Archivo:** `C:/Videos/archivo/2026-12-10_rastro_sere-experimento/`. Copia de las entregas: C:/Videos/archivo/2026-12-10_rastro_sere-experimento/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `sere-experimento_9x16_v2.mp4` | 30.9 s | -14.7 LUFS |

- **Originales de cámara:** `C:/Videos/crudos/2026-12-10_rastro_sere-experimento/` (222.2 MB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-12-10_rastro_sere-experimento/` según su `ARCHIVADO.txt`; composiciones: `rastro-sere-experimento-9x16`.
