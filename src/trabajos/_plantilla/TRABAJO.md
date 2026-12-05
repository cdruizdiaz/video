# {{ID}}

| Campo | Valor |
|---|---|
| Cliente / marca | {{cliente}} (`src/marcas/{{marca}}`) |
| Pieza | {{pieza}} |
| Estado | 🟡 En curso |
| Abierto | {{fecha}} |
| Cerrado | — |

## Brief
- **Objetivo:**
- **Formato(s):** 9:16 1080×1920 · 30 fps
- **Modo de animación:** plano | 2,5D | 3D (si hay personajes animados; ver CLAUDE.md → Personajes animados)
- **Luz de la escena:** (si hay material real: de dónde viene, medida en un recorte; la usan el volumen y las sombras en 2,5D/3D)
- **Duración:**
- **Tono / estilo:**
- **Textos obligatorios:**
- **Llamado a la acción:**
- **Entrega:** `out/{{ID}}/final/`

## Materiales
- **Originales:** `C:/Videos/crudos/{{ID}}/` (fuera del proyecto)
- **Proxies y material de trabajo:** `public/trabajos/{{ID}}/` (crudos/, audio/, img/, datos/)
- **Marca:** `public/marcas/{{marca}}/`

## Guiones
- `guion_<pieza>.md` (generar con `/guion {{ID}}`; aplicar cambios con `/aplicar-guion {{ID}}`)

## Decisiones
- **Plantilla:**
- **Música:** (la anota sola `node scripts/audio.mjs usar` en "Audio elegido": tema, fuente, id, link, sha256, tramo y LUFS; Mixkit: de `public/biblioteca/LICENCIAS-mixkit.json`)
- **Otras:**

## Entregas
| Archivo (`out/{{ID}}/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|

## Cómo rehacerlo
1. Restaurar `public/trabajos/{{ID}}/` desde `C:/Videos/archivo/{{ID}}/` (si el trabajo está cerrado).
2. Regenerar audios preparados con los scripts de `src/trabajos/{{ID}}/` (si los hay).
3. `npx remotion render src/index.ts <id-composición> out/{{ID}}/final/<salida>_vN.mp4 --crf=18`
