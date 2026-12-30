# 2026-11-19_cei_tbow-r2-plan — CEI · The book of wishes R2: montaje "idean el plan"

| Campo | Valor |
|---|---|
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Cerrado | 2026-12-30 |

- **Cliente:** CEI (criterios en `src/marcas/cei/CRITERIOS.md`)
- **Formato:** 9:16, 1080×1920, 30 fps, sin audio (inserto para el tramo del R2 que arma la cliente)

## Brief
Montaje para la parte del R2 de "The book of wishes" en que los alumnos empiezan a idear un plan. Tomas superpuestas
con opacidad variable: las más claras o con más foco tienen protagonismo; las otras pasan de un lado a otro,
superpuestas con menos opacidad, "como si estuvieran ideando un plan". Hacer los recortes necesarios y no usar las
partes con movimiento de cámara turbio.

## Material
- Originales: `Documents/RASTRO/Clientes/CEI/TBOW/r2/` → `C:/Videos/crudos/2026-11-19_cei_tbow-r2-plan/` (C0068–C0078:
  Sony 4K 16:9, 29,97 fps, xvYCC, sin HDR). Planos cenitales de los afiches (ROOMS, MOVIE, TABLETS, Big Ben, Air
  Conditioner, Interactive screen) y C0074: el grupo alrededor de la mesa.
- Proxies: `hacer_proxies.sh` → rotados 90° a la izquierda (texto derecho, los chicos parados): 2160×3840 → 1080×1920
  sin recortar nada, 30 fps, mudos.
- Análisis: `analizar.py` → `datos/analisis.json` (foco, brillo, velocidad y temblor de cámara por cuadro) y hojas de
  contacto `out/<ID>/revision/hoja_C00xx.jpg`.

## Decisiones
- Plantilla propia `MontajePlan.tsx`: protagonistas a pantalla completa con fundido cruzado de 14 cuadros y
  acercamiento lento (6 %); ideas al 86 %, con bordes esfumados, cruzando 860 px de lado a lado con un leve giro,
  opacidad 0,30–0,45 según la calidad de la toma.
- Protagonistas (las más nítidas y quietas): C0074 3,0–6,5 · C0068 5,9–8,1 · C0070 2,5–5,0 · C0073 17,0–20,2 ·
  C0076 0–2,4 · C0078 4,0–6,4 · C0074 11–15.
- Ideas (más blandas): C0072, C0078 (MOVIE), C0069, C0077, C0071, C0074, C0073 (interactive screen), C0068, C0075.
- Descartado por movimiento turbio o desenfoque: C0069 0–8 s, C0072 0–4,5 y 11–14,5 s, C0073 3–10 y 12,5–16,5 s,
  C0077 2–4,5 s y los finales de casi todas las tomas (barridos al cortar).

## Correcciones v2 (2026-11-20)
- "Usá todos los planos detalle, no los que se ve el grupo entero": fuera C0074 (protagonistas e idea). Entran
  C0072 15,5–19 (manos escribiendo) y C0075 0–3,4 (Air Conditioner) como protagonistas; ideas C0072 7–10,6, C0073 0,5–3,1
  y C0070 0–2,5. Las diez tomas de detalle quedan en el montaje.
- Color corregido y estabilización "sin que queden gelatinosos": `estabilizar.py` rehace los proxies desde los 4K en
  `estab/`: solo traslación (seguimiento del papel, recorrido suavizado σ 18 cuadros, margen 1,1× tomado de la
  resolución 4K, sin perder definición), sin rotación ni escala por cuadro; color por toma con el papel como blanco
  neutro, niveles, curva S suave y saturación 1,14.
- Mismo ritmo que la v1 (la cliente lo aprobó): mismas duraciones e ideas en los mismos tiempos.

## Correcciones v3 (2026-11-20)
- "Que arranque con una imagen simple y después se vaya poniendo la superposición; un video solo, no de un dibujo ya
  hecho sino uno empezando a escribir": abre C0068 0,3–4,2 (papel en blanco, una mano empieza el rectángulo azul), sola
  hasta los 3,1 s; ahí entran las ideas. Cierra C0075 sin superposiciones.
- "Algunos tienen cortes o movimientos desprolijos": se midió el movimiento cada 0,2 s sobre `estab/` y se sacaron los
  tramos con saltos o barridos (C0070 0–2,5 y C0073 0,5–3,1 fuera; puntas recortadas en C0070, C0073, C0078, C0077,
  C0068 y C0069).

## Correcciones v4 (2026-11-20)
- Primer plano desde el segundo 1 de C0068.
- "Se ve el cuadrado de la proporción en las superposiciones": las ideas van en un círculo de 500 px de radio con el
  borde muy difuminado, sin giro.
- "Movimientos de cámara muy digitales o movidos raros; elegí los pedazos más estables": `trayectorias.py` mide el
  recorrido de la cámara de cada toma (`datos/trayectorias.json`); se eligieron los tramos cuyo recorrido entra en el
  margen y `fijar_tramos.py` los fija como trípode (papel quieto, sin la flotación del suavizado) en
  `estab/<toma>_<desde>.mp4`. Acercamiento de los protagonistas bajado de 6 % a 3 %.

## Entregas
| Archivo (`out/2026-11-19_cei_tbow-r2-plan/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| `plan_9x16_v1.mp4` | 2026-11-19 | Primera versión: 17,4 s, mudo, sin glitches |
| `plan_9x16_v2.mp4` | 2026-11-20 | Solo planos detalle (sin el grupo), color corregido y estabilizado |
| `plan_9x16_v3.mp4` | 2026-11-20 | Arranca con una toma sola (empiezan a dibujar); fuera tramos con saltos de cámara; 18,5 s |
| `plan_9x16_v4.mp4` | 2026-11-20 | Arranca en el seg. 1; superposiciones en círculo difuminado; tramos más quietos fijados como trípode; 16,1 s |

## Cómo rehacerlo
1. `bash src/trabajos/2026-11-19_cei_tbow-r2-plan/hacer_proxies.sh`
2. `python src/trabajos/2026-11-19_cei_tbow-r2-plan/estabilizar.py C0068 C0069 C0070 C0071 C0072 C0073 C0075 C0076 C0077 C0078` (v2: proxies estabilizados y con color, en `estab/`)
3. v4: `python …/trayectorias.py <tomas>` y `python …/fijar_tramos.py <toma:desde:hasta> …` con los tramos de `composiciones.ts`
4. (opcional) `python src/trabajos/2026-11-19_cei_tbow-r2-plan/analizar.py` (Python del `.venv`; necesita las copias chicas de `out/<ID>/revision/an/`)
5. `npx remotion render src/index.ts cei-tbow-r2-plan out/2026-11-19_cei_tbow-r2-plan/final/plan_9x16_vN.mp4 --crf=18 --muted`

## Cierre (2026-12-30)
- **Estado al cerrar:** v4 para revisar
- **Archivo:** `C:/Videos/archivo/2026-11-19_cei_tbow-r2-plan/`. Copia de las entregas: C:/Videos/archivo/2026-11-19_cei_tbow-r2-plan/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `plan_9x16_v4.mp4` | 16.1 s | sin audio |

- **Originales de cámara:** `C:/Videos/crudos/2026-11-19_cei_tbow-r2-plan/` (1.61 GB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-11-19_cei_tbow-r2-plan/` según su `ARCHIVADO.txt`; composiciones: `cei-tbow-r2-plan`.
