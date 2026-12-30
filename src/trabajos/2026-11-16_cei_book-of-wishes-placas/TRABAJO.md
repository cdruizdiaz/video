# 2026-11-16_cei_book-of-wishes-placas

| Campo | Valor |
|---|---|
| Cliente / marca | CEI (`src/marcas/cei`) |
| Pieza | Placas de cierre de la serie "The book of wishes" (4 episodios) |
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Abierto | 2026-11-16 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** placa gráfica de cierre, tipo motion graphic, para cada reel de la serie "The book of wishes": título de la serie + "Episode N: <nombre>" + "Next episode: <siguiente>".
- **Episodios:** 1 The beginning · 2 Building a dream · 3 Dear future · 4 The story continues.
- **Formato(s):** 9:16 1080×1920 · 30 fps
- **Duración:** 6,5 s (195 cuadros) cada una.
- **Tono / estilo (v3):** azul royal + vino del CEI, sin flor central ni efecto galaxia. Original (v1–v2): estética del CEI (Filson Pro + New Spirit, paleta naranja/canela/vino/royal) llevada al diseño del libro que mandó la cliente (`C:/Videos/crudos/<ID>/The book of wishes.png`): tapa azul terciopelo con bordes vino, marco doble y esquinas doradas, medallón dorado en espiral, anillo de enredadera con rosas, letras doradas con brillo.
- **Textos obligatorios:** "The Book of Wishes", "Episode N", nombre del episodio, "Next episode" + siguiente.
- **Entrega:** `out/2026-11-16_cei_book-of-wishes-placas/final/`

## Materiales
- **Originales:** `C:/Videos/crudos/2026-11-16_cei_book-of-wishes-placas/The book of wishes.png`
- **img/:** `medallon.png` y `esquina.png`, recortados del diseño del libro (`recortar_libro.py`: medallón circular; esquina con fondo quitado por (R−B) y sin las líneas del marco) y subidos x2 con Real-ESRGAN.

## Decisiones
- **Plantilla:** propia del trabajo (`PlacaLibroDeseos.tsx`), props `episodio`, `nombre`, `siguiente`.
- **Animación:** la placa entra como una tapa de libro que se cierra sobre la pantalla (giro sobre el lomo izquierdo); el marco se dibuja, las esquinas aparecen con desenfoque, el medallón entra con resorte y gira lento todo el tiempo con su resplandor, el anillo de enredadera se dibuja y florece, el título entra letra por letra, divisor + episodio + nombre, y la cartela "Next episode" sube con resorte. Barridos de brillo sobre los dorados y chispas que flotan.
- **Episodio 4:** no hay siguiente → en lugar de la cartela, "The End…" (como la contratapa del libro). A confirmar con la cliente.
- **Audio:** sin audio (`--muted`): la placa va al final de cada reel, con la música del reel.
- **Sin logo del CEI** en la placa (a confirmar).

## Entregas
| Archivo (`out/2026-11-16_cei_book-of-wishes-placas/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| `placa-ep1_9x16_v1.mp4` … `placa-ep4_9x16_v1.mp4` | 2026-11-16 | Primera versión (interna, no entregada) |
| `placa-ep1_9x16_v2.mp4` … `placa-ep4_9x16_v2.mp4` | 2026-11-16 | La tapa arranca ya entreabierta (−72° en vez de −95°), sin cuadros de canto. `detectar_glitches` marca los cuadros 2–3 como "vacíos": falso positivo (tapa oscura entrando, revisado en `revision/primeros_v2.png`) |
| `placa-ep2_9x16_v1.mp4` | 2026-11-16 | anotada al cerrar (estaba en disco sin anotar) |
| `placa-ep3_9x16_v1.mp4` | 2026-11-16 | anotada al cerrar (estaba en disco sin anotar) |
| `placa-ep2_9x16_v2.mp4` | 2026-11-16 | anotada al cerrar (estaba en disco sin anotar) |
| `placa-ep3_9x16_v2.mp4` | 2026-11-16 | anotada al cerrar (estaba en disco sin anotar) |
| `placa-ep1_9x16_v3.mp4` | 2026-11-16 | anotada al cerrar (estaba en disco sin anotar) |
| `placa-ep2_9x16_v3.mp4` | 2026-11-16 | anotada al cerrar (estaba en disco sin anotar) |
| `placa-ep3_9x16_v3.mp4` | 2026-11-16 | anotada al cerrar (estaba en disco sin anotar) |
| `placa-ep4_9x16_v3.mp4` | 2026-11-16 | anotada al cerrar (estaba en disco sin anotar) |

- `placa-ep1_9x16_v4.mp4` (2026-11-19): sin el trazo oscuro fino de las letras doradas (`sinContorno`), pedido en el R1 (`2026-11-19_cei_tbow-r1`). Episodios 2–4 todavía con trazo (v3).
- `placa-ep1_9x16_v5.mp4` (2026-11-19, **descartada por la cliente**: "dejalo con la estética anterior"): diseño nuevo "cálido" (`PlacaCalida.tsx`, composición `cei-book-of-wishes-ep1-calida`), pedido sobre el R1: "que parezca menos IA, más cálida, como el contenido que venimos logrando". Papel hueso con grano y viñeta tibia; 3 fotos impresas del propio episodio pegadas con cinta (el libro a 16 s, los chicos descubriéndolo a 19,5 s y Marian en 2006 a 26,5 s del original del R1: `img/ep1_*.jpg`), que caen como en el gráfico de logros y se mecen apenas; "The Book of Wishes" en New Spirit royal con "Wishes" vino y un subrayado a mano en calabaza; "EPISODE 1" en Filson calabaza; "The beginning" en vino; cartela "Next episode" royal que sube con resorte. Sin dorados, brillos ni tapa. 6,5 s, sin audio. `detectar_glitches`: los primeros 4 cuadros son solo papel (antes de que caiga la primera foto) y la caída de una foto (a propósito).
- `placa-ep1_9x16_v6.mp4` (2026-11-19): **el diseño de la v3** "bajado un poco": sin el trazo oscuro (`sinContorno`), con la **mitad de brillo** (`brillo: 0.5`: resplandores naranjas a la mitad y el barrido de luz de los dorados sin el pico blanco) y **sola, sin la tapa que se cierra** (`tapaDesde: 0`; el marco, las esquinas y los textos entran igual). Composición `cei-book-of-wishes-ep1-sola`. Los primeros 8 cuadros son el fondo azul solo, antes de que se dibuje el marco (como en el diseño).

## Cómo rehacerlo
1. `npx remotion render src/index.ts cei-book-of-wishes-ep<N> out/2026-11-16_cei_book-of-wishes-placas/final/placa-ep<N>_9x16_vN.mp4 --crf=18 --muted`

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟡 En curso
- **Archivo:** `C:/Videos/archivo/2026-11-16_cei_book-of-wishes-placas/`. Copia de las entregas: C:/Videos/archivo/2026-11-16_cei_book-of-wishes-placas/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `placa-ep1_9x16_v6.mp4` | 6.5 s | sin audio |
| `placa-ep2_9x16_v3.mp4` | 6.5 s | sin audio |
| `placa-ep3_9x16_v3.mp4` | 6.5 s | sin audio |
| `placa-ep4_9x16_v3.mp4` | 6.5 s | sin audio |

- **Originales de cámara:** `C:/Videos/crudos/2026-11-16_cei_book-of-wishes-placas/` (4.7 MB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-11-16_cei_book-of-wishes-placas/` según su `ARCHIVADO.txt`; composiciones: `cei-book-of-wishes-ep1-calida`, `cei-book-of-wishes-ep1-sola`.
