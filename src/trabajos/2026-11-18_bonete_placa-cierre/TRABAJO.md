# 2026-11-18_bonete_placa-cierre

| Campo | Valor |
|---|---|
| Cliente / marca | Bonete (`src/marcas/bonete`) |
| Pieza | Placa de cierre de los reels |
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Abierto | 2026-11-18 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** placa gráfica para poner al final de los videos para redes de Bonete, con el logo animado "de una manera moderna pero sutil… moderno e innovador".
- **Formato(s):** 9:16 1080×1920 · 30 fps
- **Modo de animación:** plano (motion graphic del logo, sin personajes)
- **Luz de la escena:** — (sin material real)
- **Duración:** 3,5 s (105 cuadros); quieta desde ~2,2 s. _(a confirmar)_
- **Tono / estilo:** moderno, sutil, innovador.
- **Textos obligatorios:** logo "bonete." + eslogan "TU SALÓN EN LA NUBE" (los dos del material del cliente).
- **Llamado a la acción:** _(a completar: ¿usuario de Instagram, web, ninguno?)_
- **Versiones:** fondo azul (#3754f1) y fondo blanco.
- **Sonido:** muda (la música del reel sigue debajo). _(a confirmar)_
- **Entrega:** `out/2026-11-18_bonete_placa-cierre/final/`

## Materiales
- **Material del cliente:** `Documents/RASTRO/Clientes/Bonete/` (raíz de la carpeta): `Copia de Recurso 8.svg` (logo vectorial azul + triángulo rojo), `Copia de LogoySlogan-13.png` (logo + eslogan en blanco), `Copia de PaletaCromática.pdf` (#f1343c rojo, #3754f1 azul, blanco).
- **Originales:** `C:/Videos/crudos/2026-11-18_bonete_placa-cierre/` (copia de esos tres archivos)
- **Proxies y material de trabajo:** `public/trabajos/2026-11-18_bonete_placa-cierre/` (sin crudos: todo sale del kit de marca)
- **Marca:** `public/marcas/bonete/` (`logo.svg`, `logo-eslogan-blanco.png`, `eslogan-mascara.png`); piezas vectoriales en `src/marcas/bonete/logo.ts`.

## Guiones
- `guion_placa-cierre.md` (generar con `/guion 2026-11-18_bonete_placa-cierre`; aplicar cambios con `/aplicar-guion 2026-11-18_bonete_placa-cierre`)

## Decisiones
- **Plantilla:** nueva, `PlacaBonete` (`src/plantillas/PlacaBonete/`): ninguna de las existentes anima un logo por piezas así. Para otra versión de color: una fila más en `VARIANTES` de `composiciones.ts`.
- **Kit de marca nuevo** (2026-11-18): `src/marcas/bonete/marca.ts` (colores de la paleta; Montserrat como fuente provisoria para textos sueltos, el cliente no mandó tipografía) y `logo.ts` (las 6 letras, el triángulo rojo, su contorno, el punto y la ubicación del eslogan, sacados del SVG). El eslogan se recorta del PNG (`eslogan-mascara.png`, 1898×173) y se tiñe con el color de cada versión.
- **Animación "el bonete se posa"** (cuadros a 30 fps):
  1. 0–40: de fondo, un triángulo gigante (el contorno del logo ×15) se dibuja casi invisible y su eco rojo se separa de él (16–62), como en el logo; gira apenas de −7° a −3° durante toda la placa.
  2. 4–41: las letras b·o·n·e·t·e suben desde la línea de base, una cada 3 cuadros, de desenfocadas a nítidas.
  3. 12–34: el contorno del triángulo se dibuja; 28–50: el triángulo rojo baja desde la posición del contorno hasta la suya, creciendo de 0,72 a 1, con un rebote mínimo (se "posa").
  4. 24–38: el punto final (cuadrado redondeado en contorno, como en el SVG) se dibuja; 36–50 late una vez.
  5. 44–66: el eslogan se abre desde el centro, sube apenas y se enfoca.
  6. Todo el bloque se acerca un 3,5 % entre 0 y 80; quieta desde ~2,2 s.
- **Colores:** azul: fondo #3754f1, letras/contorno/punto/eslogan blancos, triángulo rojo. Blanco: fondo blanco, todo azul #3754f1, triángulo rojo. Triángulo de fondo al 8 % y eco rojo al 14 % en las dos.
- **Elegida (2026-11-18):** "me gusta, dejemos la animación del blanco. Hacé lo mismo que esa pero para el azul" → la animación ya era la misma; el azul tenía el triángulo de fondo y su eco más marcados (12 % / 35 %): ahora usa los valores del blanco (8 % / 14 %).
- **Glitches (borrador A):** `detectar_glitches.py` marca los cuadros 2–4 como "vacíos" (solo el fondo, antes de que suban las letras: es el arranque desde el color liso) y el final como "congelado" (la placa quieta, a propósito).
- **Música:** — (muda)

## Entregas
| Archivo (`out/2026-11-18_bonete_placa-cierre/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| `revision/borrador_placa-cierre-azul_9x16_A.mp4` (borrador) | 2026-11-18 | Primera versión, fondo azul, muda |
| `revision/borrador_placa-cierre-blanco_9x16_A.mp4` (borrador) | 2026-11-18 | Primera versión, fondo blanco, muda |
| `placa-cierre-blanco_9x16_v1.mp4` | 2026-11-18 | **Entrega.** Fondo blanco, logo azul; 3,5 s, muda (igual al borrador A) |
| `placa-cierre-azul_9x16_v1.mp4` | 2026-11-18 | **Entrega.** Fondo azul, logo blanco; triángulo de fondo y eco con la misma sutileza que el blanco (8 % / 14 %); 3,5 s, muda |

## Cómo rehacerlo
1. Restaurar `public/trabajos/2026-11-18_bonete_placa-cierre/` desde `C:/Videos/archivo/2026-11-18_bonete_placa-cierre/` (si el trabajo está cerrado).
2. `npx remotion render src/index.ts bonete-placa-cierre-<azul|blanco> <tmp>.mp4 --crf=18 --muted` (muda: no hace falta `terminar_audio.sh`).

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟢 Entregado: azul v1 y blanco v1
- **Archivo:** `C:/Videos/archivo/2026-11-18_bonete_placa-cierre/`. Copia de las entregas: C:/Videos/archivo/2026-11-18_bonete_placa-cierre/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `placa-cierre-azul_9x16_v1.mp4` | 3.5 s | sin audio |
| `placa-cierre-blanco_9x16_v1.mp4` | 3.5 s | sin audio |

- **Originales de cámara:** `C:/Videos/crudos/2026-11-18_bonete_placa-cierre/` (0.2 MB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-11-18_bonete_placa-cierre/` según su `ARCHIVADO.txt`.
