# 2026-11-20_cei_placa-gracias — CEI · placa final de agradecimiento

| Campo | Valor |
|---|---|
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Cerrado | 2026-12-30 |

- **Cliente:** CEI (criterios en `src/marcas/cei/CRITERIOS.md`)
- **Formato:** 9:16, 1080×1920, 30 fps, 7 s, sin audio (la música sube en la placa dentro del video donde se use)

## Brief
Placa gráfica tipo motion graphic para el final de un video del CEI con la frase:
"CEI would be nothing without you. / And for that, we are truly thankful."

## Decisiones
- `PlacaGracias.tsx` (composición `cei-placa-gracias`). Diseño nuevo, distinto de las placas anteriores (azul con flor, naranja con flor y anillos, paneles sobre cielo, iris vino, tapa del libro):
  - **Entrada:** barras verticales royal y vino que se abren hacia arriba, escalonadas, y descubren el fondo hueso (transición clara, sin aros).
  - **Frase:** cada renglón sube dentro de su máscara. Filson para "CEI would be" y "And for that,"; New Spirit para "nothing", "without you.", "we are truly thankful." (royal y vino). Trazo a mano calabaza bajo "you" y una línea vino corta que separa las dos frases.
  - **Logo del CEI** abajo, al final (3,9 s). El texto "respira" apenas (1,2 % de escala) para que la placa no quede congelada.

## Entregas
| Archivo (`out/2026-11-20_cei_placa-gracias/final/`) | Fecha | Cambios |
|---|---|---|
| `placa-gracias_9x16_v1.mp4` | 2026-11-20 | Primera versión, 7 s, sin audio |

## Cómo rehacerlo
`npx remotion render src/index.ts cei-placa-gracias out/2026-11-20_cei_placa-gracias/final/placa-gracias_9x16_vN.mp4 --crf=18 --muted`

## Cierre (2026-12-30)
- **Estado al cerrar:** v1 para revisar
- **Archivo:** `C:/Videos/archivo/2026-11-20_cei_placa-gracias/`. Copia de las entregas: C:/Videos/archivo/2026-11-20_cei_placa-gracias/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `placa-gracias_9x16_v1.mp4` | 7.0 s | sin audio |

- **Originales de cámara:** no hay en esta PC
- **Para rehacerlo:** restaurar `public/trabajos/2026-11-20_cei_placa-gracias/` según su `ARCHIVADO.txt`; composiciones: `cei-placa-gracias`.
