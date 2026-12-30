# 2026-11-27_ctpsfpc_r1-diciembre

| Campo | Valor |
|---|---|
| Cliente / marca | Colegio de Traductores de la Provincia de Santa Fe — 1.ª Circunscripción (`src/marcas/ctpsfpc`) |
| Pieza | r1-diciembre: secreto profesional del traductor («Lo que dice un documento queda entre el cliente y el traductor») |
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Abierto | 2026-11-27 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** reel informativo del Colegio.
- **Formato(s):** 9:16 1080×1920 · 30 fps
- **Modo de animación:** — (sin personajes)
- **Tono / estilo:** criterios del cliente (`src/marcas/ctpsfpc/CRITERIOS.md`): subtítulos Be Vietnam Pro SemiBold 72 px en y = 1500, placa final con la web y sin música (la pone el cliente).
- **Entrega:** `out/2026-11-27_ctpsfpc_r1-diciembre/final/`

## Pedidos del cliente (2026-11-27)
- La host a la vista en la **apertura y el cierre**; en el medio, **mucho motion graphics** ("como los que hicimos la vez anterior").
- Tomas en el orden de la carpeta.
- **Solo las partes limpias**: nada de trabas ni retomas ("no uses las partes que ella se traba o vuelve a empezar").
- **Voz sin ruido de ciudad, pero no robótica.**

## Materiales
- **Originales:** `Documents/RASTRO/Clientes/CTPSFPC/Diciembre/R1/` → `C:/Videos/crudos/2026-11-27_ctpsfpc_r1-diciembre/`. 5 MOV de iPhone (IMG_0100 a IMG_0111), HEVC 1920×1080 rotados (vertical), 60 fps, SDR bt709, rango estándar.
- **Proxies:** `public/trabajos/2026-11-27_ctpsfpc_r1-diciembre/crudos/`: 1080×1920, 30 fps, libx264 crf 20.
- **Datos:** `datos/trozos/` (transcripción por tramos de voz, para ver trabas y retomas), `datos/transcripcion.json` (alineación forzada).

## Decisiones
- **Plantilla:** `ReelCtpsfpc` con el bloque nuevo **`bloquesMG`** (`EscenasMG.tsx`). Son escenas a pantalla completa, una por idea, y cada una entra en la palabra que la nombra.
  - El fondo nuevo se abre con un círculo desde una esquina.
  - Formas Bauhaus de la paleta.
  - Ícono grande que se arma por partes.
  - Titular en Almarai, que entra palabra por palabra.
  - Franja índigo para los subtítulos.
  - Cada escena cambia de color y composición.
- **Escenas:** Código de Ética · Traductor y cliente · Absoluta reserva · Secreto profesional · No divulga nada · Solo con autorización · Casos excepcionales · Artículo 21.
- **Tomas (solo los tramos limpios):**

| Clip | Tramo (ms) | Qué dice | Se descartó |
|---|---|---|---|
| `r1-diciembre_9x16_v1.mp4` | 2026-11-27 | Primera entrega, aprobada sobre el borrador D («perfecto»). La host abre y cierra; en el medio, escenas de motion graphics con barridos (`EscenasMG`) desde «…del Colegio»; al cierre, la web «traductoresantafe.org.ar» en una píldora; subtítulos con la puntuación del cliente; voz sin ruido de ciudad; sin música. 31,9 s, 1080×1920, 30 fps, crf 18, −14,1 LUFS, pico −1,5 dBFS |
| IMG_0100 | 8150–10900 (host) | «Lo que dice un documento queda entre el cliente y el traductor.» | dos arranques fallidos (3,7 y 4,7 s) |
| IMG_0104 | 300–8450 (MG) | «El Código de Ética del Colegio establece… reserva y confianza.» | — |
| IMG_0105 | 9800–16050 (MG) | «El traductor guarda estricto secreto profesional. No divulga nada sin la autorización expresa del cliente.» | primer intento (2,9 s), cortado con risas |
| IMG_0107 | 1400–6750 (MG) | «Estará relevado de este deber solo en casos excepcionales previstos en el artículo 21 del Código mencionado.» | — |
| IMG_0111 | 3100–8400 (host) | «Confiá tu documentación… Encontralo en nuestro buscador de traductores e intérpretes.» | un «y» suelto |

- **Voz:** pasa-altos 70 Hz + DeepFilterNet con `--atten-lim 15` (12 en octubre; un poco más de limpieza, con límite para que no quede robótica), cada clip a −19 LUFS (`preparar_voz.sh`).
- **Subtítulos:** con tiempos de la alineación forzada (`armar_transcripcion.mjs` → `scripts/alinear.py`), ortografía RAE y voseo («Confiá», «Guardá», «Consultá», «ológrafa»).
- **Música:** ninguna (la pone el cliente).

## Borradores
- **A** (2026-11-27): `out/2026-11-27_ctpsfpc_r1-diciembre/revision/r1-diciembre_9x16_borradorA.mp4`

- **B** (2026-11-27): `out/2026-11-27_ctpsfpc_r1-diciembre/revision/r1-diciembre_9x16_borradorB.mp4`. El bloque de motion graphics arranca cuando ella termina de decir «El Código de Ética del Colegio» (1,95 s de IMG_0104); antes arrancaba con la toma y la primera escena quedaba 3,5 s quieta (pedido sobre el A: «hay mucho tiempo de espera entre una placa y otra»).
- **C** (2026-11-27): `out/2026-11-27_ctpsfpc_r1-diciembre/revision/r1-diciembre_9x16_borradorC.mp4`. En el cierre, desde «Encontralo…» (5,66 s de IMG_0111), la píldora índigo con el globo y «traductoresantafe.org.ar» arriba de la cabeza, que se escribe al entrar (pedido sobre el B). El subtítulo sigue: la web no la dice en voz.

- **D** (2026-11-27): `out/2026-11-27_ctpsfpc_r1-diciembre/revision/r1-diciembre_9x16_borradorD.mp4`. Subtítulos con la puntuación exacta que pasó el cliente, mayúsculas incluidas:
  - «El código de ética del Colegio…»;
  - «…secreto profesional: no divulga nada…»;
  - «…casos excepcionales, previstos en el artículo 21 del código mencionado.»
  - En las escenas, con la misma grafía: «Código de ética» y «del código de ética».

## Entregas
| Archivo (`out/2026-11-27_ctpsfpc_r1-diciembre/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| `r1-diciembre_9x16_v1.mp4` | 2026-11-27 | anotada al cerrar (estaba en disco sin anotar) |

## Cómo rehacerlo
1. Restaurar `public/trabajos/2026-11-27_ctpsfpc_r1-diciembre/` desde `C:/Videos/archivo/2026-11-27_ctpsfpc_r1-diciembre/` (si el trabajo está cerrado).
2. `bash src/trabajos/2026-11-27_ctpsfpc_r1-diciembre/preparar_voz.sh` y `node src/trabajos/2026-11-27_ctpsfpc_r1-diciembre/armar_transcripcion.mjs`
3. `npx remotion render src/index.ts ctpsfpc-r1-diciembre-reel <tmp>.mp4 --crf=18` y `bash scripts/terminar_audio.sh <tmp>.mp4 out/2026-11-27_ctpsfpc_r1-diciembre/final/r1-diciembre_9x16_vN.mp4`

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟡 Entregado v1, esperando aprobación del cliente (sin música: la pone el cliente).
- **Archivo:** `C:/Videos/archivo/2026-11-27_ctpsfpc_r1-diciembre/`. Copia de las entregas: C:/Videos/archivo/2026-11-27_ctpsfpc_r1-diciembre/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `r1-diciembre_9x16_v1.mp4` | 31.9 s | -14.1 LUFS |

- **Originales de cámara:** `C:/Videos/crudos/2026-11-27_ctpsfpc_r1-diciembre/` (87.8 MB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-11-27_ctpsfpc_r1-diciembre/` según su `ARCHIVADO.txt`; composiciones: `ctpsfpc-r1-diciembre-reel`.
