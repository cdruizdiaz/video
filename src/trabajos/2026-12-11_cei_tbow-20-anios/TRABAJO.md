# 2026-12-11_cei_tbow-20-anios

| Campo | Valor |
|---|---|
| Cliente / marca | CEI (`src/marcas/cei`) |
| Pieza | Cierre "20 years of CEI" para el último reel de The book of wishes |
| Estado | 🟢 Cerrado (2026-12-30) **sin entrega final en esta PC**, a pedido del usuario |
| Abierto | 2026-12-11 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** motion graphic de cierre del último reel de TBOW: el número 20 se forma de a poco con fotos del CEI (primero aparecen las fotos, después se forma el 20 sobre ellas). Debajo, "years of CEI"; a los pocos segundos "CEI" rota por otras palabras ("learning", "love", …). Pedido: dos diseños.
- **Formato(s):** 9:16 1080×1920 · 30 fps
- **Modo de animación:** plano (sin personajes).
- **Duración:** 15 s (450 cuadros), a confirmar.
- **Tono / estilo:** colores de la serie (azul royal, vino, dorado/hueso), Filson Pro + New Spirit. Nada en y < 270 (zona segura de IG).
- **Textos obligatorios:** "20", "years of" + CEI → learning → love → friendship → laughter → memories → CEI (palabras sugeridas: confirmar con la cliente).
- **Sonido:** sin música ni efectos (criterio de la serie: el cierre va sin efectos de sonido; lo monta la cliente).
- **Entrega:** `out/2026-12-11_cei_tbow-20-anios/final/`

## Materiales
- **Originales:** `Clientes/CEI/Fotos viejas/` (77 fotos; no hizo falta usar `Clientes/CEI/Fotos/`).
- **Fotos de trabajo:** 61 elegidas en `public/trabajos/2026-12-11_cei_tbow-20-anios/img/` (`preparar_fotos.py`: 1200 px de lado largo, las de pileta acostadas enderezadas; se descartaron la comida, el buffet, el salón vacío, el escenario sin chicos, la toma cenital de la pileta y la foto oscura del salón) + `datos/fotos.json`.
- **Marca:** `public/marcas/cei/`

## Decisiones
- **Plantilla:** propia del trabajo (`Veinte.tsx`), dos composiciones con las mismas props (`composiciones.ts`: fotos, palabras, cuadros de cambio).
  - **A `cei-20-anios-collage`:** fondo azul royal; 36 fotos con borde hueso caen una por una (cada 2,5 cuadros, de grandes y giradas) hasta cubrir la pantalla (0–3,2 s). Desde el cuadro 96 el azul tapa el collage y queda un "20" calado (New Spirit Heavy 680 px) que se achica desde 2,4× hasta su lugar, con las fotos adentro y un contorno dorado que se dibuja. "years of" (Filson, hueso) sube con desenfoque en el cuadro 170 y la palabra (New Spirit, agosto) cambia como un rodillo: la vieja sube y se desenfoca, la nueva entra de abajo.
  - **B `cei-20-anios-muro`:** fondo vino; tres columnas de fotos (las 61) entran desde arriba y abajo y se deslizan en sentidos opuestos, apenas giradas. Desde el cuadro 96 el vino tapa el muro mientras un trazo grueso escribe el "2" y después el "0" (borde hueso fino), y las fotos siguen moviéndose dentro del trazo. "YEARS OF" (Filson, agosto) se cierra de espaciado y la palabra (New Spirit, hueso) cambia letra por letra, girando como un cartel de aeropuerto.
- **Mezcla `cei-20-anios-mezcla` (pedido 2026-12-11, diseño elegido):** fondo vino del muro; fotos con borde hueso dispuestas como el collage (4 columnas × 10 filas), que aparecen con fundido y desenfoque (sin caída ni giro) y se deslizan en vertical como el muro (columnas alternadas, 2,2 px por cuadro, la que sale por un borde vuelve por el otro). El "20" es el calado en New Spirit Heavy del collage, pero se escribe con un trazo como el muro (el 2 de 104 a 138, el 0 de 134 a 168; recorridos medidos con grilla en `revision/medir.png`) y después se dibuja el contorno dorado. "YEARS OF" y las palabras como el muro; el primer CEI dura lo justo para leerse: cambios en 172 · 206 · 238 · 270 · 302 · 334 · 366. Técnica: dos tapas (todo menos el 20 / la parte del 20 sin escribir), porque una máscara anidada dentro de otra no se actualiza en el render de Chrome (en un still sí).
- **Mezcla, ajuste (pedido 2026-12-11: "sacale el borde blanco a las fotos; el 20 tiene que quedar más dibujado, se ve raro"):** fotos sin borde (solo sombra suave). El trazo grueso que destapaba el "20" lo abría a manchones que no seguían la letra: ahora primero se dibuja el contorno dorado (9 px) siguiendo la letra, cuadros 102–150, y después el interior se rellena con las fotos (140–172). Borrador `revision/borrador_mezcla_2.mp4`.
- **Palabras (A y B):** CEI (cuadro 170) → learning 232 → love 264 → friendship 296 → laughter 328 → memories 360 → CEI 392 hasta el final.

## Revisión
- Borradores mudos: `out/2026-12-11_cei_tbow-20-anios/revision/borrador_collage.mp4` y `borrador_muro.mp4`. `detectar_glitches`: el muro sin avisos; el collage marca un "flash" en el cuadro 6 que es la primera foto entrando (a propósito).

## Entregas
| Archivo (`out/2026-12-11_cei_tbow-20-anios/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|

## Cómo rehacerlo
1. Restaurar `public/trabajos/2026-12-11_cei_tbow-20-anios/` desde `C:/Videos/archivo/2026-12-11_cei_tbow-20-anios/` (si el trabajo está cerrado), o rehacer las fotos con `python src/trabajos/2026-12-11_cei_tbow-20-anios/preparar_fotos.py`.
2. `npx remotion render src/index.ts cei-20-anios-<collage|muro> <tmp>.mp4 --crf=18 --muted` (sin audio).

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟡 En curso (dos diseños para elegir)
- **Archivo:** `C:/Videos/archivo/2026-12-11_cei_tbow-20-anios/`. Sin entrega final en esta PC: copia de los borradores (out/2026-12-11_cei_tbow-20-anios/revision/) en C:/Videos/archivo/2026-12-11_cei_tbow-20-anios/revision/
- **Originales de cámara:** no hay en esta PC
- **Para rehacerlo:** restaurar `public/trabajos/2026-12-11_cei_tbow-20-anios/` según su `ARCHIVADO.txt`; composiciones: `cei-20-anios-collage`, `cei-20-anios-muro`, `cei-20-anios-mezcla`.
