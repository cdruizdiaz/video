# 2026-11-20_animana_r2-noviembre — Animaná · R2 de noviembre: Chaleco Tulipán

| Campo | Valor |
|---|---|
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Cerrado | 2026-12-30 |

- **Cliente:** Animaná (criterios en `src/marcas/animana/CRITERIOS.md`)
- **Formato:** 9:16, 1080×1920, 30 fps · 13 s desde la v4 (11,84 de fotos + 1,16 de placa); 10 s en la v3
- **Entrega:** `out/2026-11-20_animana_r2-noviembre/final/`

## Brief
Reel con las fotos, con recortes, en un montaje dinámico. Textos y orden según el guion
`Clientes/Animaná/Noviembre/R2/animana estrategia noviembre v3.md`:
| Tramo | Imagen | Texto |
|---|---|---|
| 0–3 s | el chaleco en movimiento (5622, 5578, 5587, 5581, 5577, 5597) | Una cara para el sol. |
| 3–9 s | Tulipán con la Falda Dalia en la arena (5811, 5792, 5812, 5802, 5796, 5850, 5817, 5794) | — |
| 9–15 s | el chaleco sobre el Entero Helena (5935, 5934) | Otra para cuando baja. |
| 15–20 s | detalle del botón y del lino (estudio: rosa oscuro, verde, negro, camel) | — |
| 20–25 s | plano final del chaleco (estudio) | Chaleco Tulipán · lino reversible. |
Música pedida: `Downloads/lp-studio-music-whispers-in-the-rain-lo-fi-chill-233176.mp3`, desde que cae el beat ("creo que es el 11").

## Material
- Originales en `C:/Videos/crudos/2026-11-20_animana_r2-noviembre/` (de `Clientes/Animaná/Noviembre/R2/Fotos`).
- `preparar_material.sh`: fotos a JPG, música recortada y pulsos.
- Falta IMG_5585 (está en el guion, no vino). IMG_5578 y 5577 no se usaron (la modelo chica con la panera, se repite con 5581).

## Decisiones
- Plantilla `CollageChaguar` del R3 de noviembre (importada de `src/trabajos/2026-11-17_animana_r3-noviembre/`), con todos sus criterios aprobados: cortes secos parejos, divisiones en 2, 3, trío y trío invertido, franjas que anticipan la foto siguiente en algunas entradas, fotos tal cual, textos en el centro, placa hueso con el logo por corte seco.
- Música: la batería entra en 10,586 s del tema (medido: primer golpe de bombo); se arranca en 10,566 s. 83,4 bpm. Cortes en el cuadro 0 y después cada dos pulsos desde el primer compás (1,83 s; ~1,44 s cada uno).
- Textos en Didot cursiva ("Una cara / para el sol.", "Otra para / cuando baja.", el primero ya escrito en el cuadro 0) y el cierre en Gotham ("Chaleco Tulipán / lino reversible.").

### Cambios de la v2 (pedido del cliente, 2026-11-20)
- **Más recortes y dinamismo; el collage se va formando:** sobre la foto del corte, los recortes entran de a uno desde un lado (barrido corto de 8 cuadros), escalonados al medio pulso. Formas: banda (arriba y abajo, dejando la franja del texto), trío, trío invertido, mosaico de cuatro esquinas, uno arriba o uno abajo. Quedan 2 collages en seco y franjas que anticipan la foto siguiente.
- **Tipografía:** Gotham Book chica (40 px, 27 la segunda línea), en mayúsculas espaciadas y centrada, que entra con un fundido cerrando el espaciado (`textoModa` de `CollageChaguar`). Sin punto final. Velo de la banda central más suave.
- **Fotos oscuras retocadas** (`retocar.py` → `img/ret_<n>.jpg`): curva de luminancia que lleva la mediana a ~0,52 sin quemar el cielo (las del iPhone; las de estudio no se tocan).

### Cambios de la v3 (correcciones del cliente, 2026-11-20)
- **Las imágenes no se animan** (nada de barridos de entrada ni acercamientos) y **nada de collages fijos de tres fotos**. Montaje con recortes guiado por la referencia `Downloads/R4 Final Chal amathilde.mp4` (copiada a los crudos): cada foto entra en seco, entera o en franjas horizontales sobre la anterior; a veces se completa y a veces la tapa otra. Un cambio cada medio pulso (~0,36 s). Plantilla nueva del trabajo: `MontajeRecortes.tsx`.
- **10 s:** primera frase desde el cuadro 0 con la misma entrada que la segunda (fundido cerrando el espaciado); la segunda a los 3 s; la última a los 7 s. Placa con el logo por corte seco a los 8,96 s.
- **Primera imagen:** IMG_5587 (mirando a cámara, de pie, natural).
- **Textos blancos y lisos:** sin sombra ni velo. Para que se lean, las fotos se encuadran para que la cara quede arriba del texto (palmeras) y la frase caiga sobre colores medios (pantalón mostaza, chaleco negro), nunca sobre el chaleco blanco.

### Cambios de la v4 (pedido del cliente, 2026-11-20)
- La foto de la pollera roja (IMG_5792, segundo 2) más clara: aclarado fijo (gamma 0,7) en `retocar.py`, porque la mediana alta del cielo no la marcaba como oscura pero ella queda a contraluz.
- El tramo final del Chaleco Tulipán dura más (video de 13 s): el texto sale a los 9,6 s y después el producto se luce solo, en fotos enteras (camel, rosa, el lado blanco del reversible, verde) de un pulso o medio cada una, sin recortes encima.
- Ninguna franja pone la cabeza de una foto sobre el cuerpo de otra: la de los 9 s es un detalle de botones abajo.

### Cambios de la v5 (pedido del cliente, 2026-11-20)
- Color de las tres primeras fotos (palmeras: 5587, 5622, 5597) para que el texto blanco contraste: `colorear.py` → `img/col_<n>.jpg` (desde el original: medios más profundos, curva en S, +18 % de saturación, toque cálido).

### Cambios de la v6 (2026-11-20)
- La v5 quedó demasiado saturada: `colorear.py` sin saturación extra ni tono cálido, solo un poco más de profundidad en los medios (gamma 1,1) y una curva en S suave (0,3). Cerca del original.

## Entregas
| Archivo (`out/2026-11-20_animana_r2-noviembre/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| `r2-noviembre_9x16_v1.mp4` | 2026-11-20 | Primera versión. −14 LUFS, pico −1,4 dBFS. Detector: solo fotos quietas (por diseño) |
| `r2-noviembre_9x16_v6.mp4` | 2026-11-20 | Primeras fotos más cerca del original (sin la saturación de la v5), con algo más de profundidad. −14 LUFS |
| `r2-noviembre_9x16_v5.mp4` | 2026-11-20 | Primeras fotos con más contraste y color (el texto blanco se despega). −14 LUFS |
| `r2-noviembre_9x16_v4.mp4` | 2026-11-20 | 13 s: tramo final del chaleco más largo, con el producto solo; IMG_5792 más clara. −14 LUFS |
| `r2-noviembre_9x16_v3.mp4` | 2026-11-20 | Montaje de 10 s con recortes en seco (referencia Chal Amathilde), sin animar las fotos, sin collages de tres, textos blancos lisos a los 0, 3 y 7 s. −14 LUFS |
| `r2-noviembre_9x16_v2.mp4` | 2026-11-20 | Collages que se forman recorte por recorte, más recortes, Gotham chico en mayúsculas, fotos oscuras aclaradas. −14 LUFS. Detector: solo las entradas de los recortes y las fotos quietas |

## Cómo rehacerlo
1. `bash src/trabajos/2026-11-20_animana_r2-noviembre/preparar_material.sh` y `python src/trabajos/2026-11-20_animana_r2-noviembre/retocar.py` y `colorear.py` (Python del `.venv`)
2. `npx remotion render src/index.ts animana-r2-noviembre-reel <tmp>.mp4 --crf=18`
3. `bash scripts/terminar_audio.sh <tmp>.mp4 out/2026-11-20_animana_r2-noviembre/final/r2-noviembre_9x16_vN.mp4`

## Cierre (2026-12-30)
- **Estado al cerrar:** v6 para revisar
- **Archivo:** `C:/Videos/archivo/2026-11-20_animana_r2-noviembre/`. Copia de las entregas: C:/Videos/archivo/2026-11-20_animana_r2-noviembre/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `r2-noviembre_9x16_v6.mp4` | 13.0 s | -14.0 LUFS |

- **Originales de cámara:** `C:/Videos/crudos/2026-11-20_animana_r2-noviembre/` (86.7 MB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-11-20_animana_r2-noviembre/` según su `ARCHIVADO.txt`; composiciones: `animana-r2-noviembre-reel`.
