# 2026-11-17_animana_r3-noviembre

| Campo | Valor |
|---|---|
| Cliente / marca | Animaná (`src/marcas/animana`) |
| Pieza | R3 noviembre: "Chaguar" (Cartera Aiken · Cinturón Sol) |
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Abierto | 2026-11-17 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** reel para redes sobre el chaguar y la Cartera Aiken, con un estilo parecido al de la referencia `R4 Final Chal amathilde.mp4`, que pasó el cliente.
- **Formato(s):** 9:16 1080×1920 · 30 fps
- **Duración:** ~25 s según el guion, más la placa (27,6 s).
- **Tono / estilo:** collage de moda como en la referencia:
  - cortes secos y rápidos;
  - la foto nueva entra en franjas horizontales sobre la anterior;
  - foto entera dentro de un recuadro sobre un detalle;
  - textos que se escriben **a máquina** (pedido del guion).
- **Textos obligatorios** (guion `animana estrategia noviembre v3.md`):
  - 0–3 s: "Chaguar."
  - "Planta herbácea y silvestre de la familia de las bromeliáceas que crece en las regiones semiáridas del Gran Chaco" (fotos 6398, 6748, 6744, 6746, 6753).
  - "Se teje en una práctica artesanal y ancestral, ligada a la cultura del pueblo Wichí" (fotos 5796, 5794, 6398, 6747, 5792, 6750).
  - 21–25 s: plano final de la Aiken (Cartera Aiken Gris Oscuro), "Cartera Aiken · Cinturón Sol. | Conseguilos en la web".
- **Llamado a la acción:** "| Conseguilos en la web".
- **Entrega:** `out/2026-11-17_animana_r3-noviembre/final/`

## Materiales
- **Originales:** `C:/Videos/crudos/2026-11-17_animana_r3-noviembre/`, copia de `Clientes/Animaná/Noviembre/R3/`:
  - guion, video de referencia, `fotos/` (HEIC del iPhone);
  - más `Cartera Aiken Gris Oscuro4669.jpg` de `Noviembre/R1/img`.
- `IMG_6398 (1).HEIC` es idéntica a `IMG_6398.HEIC`.
- **Material de trabajo:** `public/trabajos/2026-11-17_animana_r3-noviembre/`. Se prepara con `preparar_material.sh`: fotos a JPG y música.
- **Marca:** `public/marcas/animana/` (logo completo taupe, Gotham Book, Didot cursiva).

## Decisiones
- **Composición:** `CollageChaguar.tsx`, propia del trabajo:
  - planos con fondo, franjas y recuadro;
  - textos a máquina con el renglón ya ubicado (no salta al escribirse);
  - placa con franjas hueso.
- **Cortes:** se escriben en segundos y se ajustan al pulso más cercano de la música (`datos/pulsos.json`).
- **Primeros 3 s:** el guion pide un macro de la trama de chaguar con una mano que la recorre. No hay ese video en las carpetas de Animaná: se usa un macro de la foto de la Aiken gris oscuro (mano sobre la trama) con un acercamiento lento.
- **Fotos:** horizontales (4:3); en 9:16 se encuadran sobre la persona y la cartera. Para que se vean enteras, algunas van en recuadro.
- **Textos:**
  - "Chaguar." en Didot cursiva;
  - cuerpo en Gotham Book 46 px;
  - todo con la base a 480 px del borde inferior (márgenes de Instagram) y un velo suave abajo.
- **Música:** "Peaceful Biome" (thatlofishow, Pixabay; la eligió el cliente, original en los crudos), desde 0,33 s, a −14 LUFS. Va sin voz y se funde al final. Intro suave y batería desde 22,2 s (plano final de la Aiken); pulsos.py solo detecta desde ahí, pero el tempo (86 bpm) es el mismo en todo el tema: la grilla se extiende hacia atrás y los cortes van al pulso o al medio pulso. (borrador-a: Mixkit 371 "Cat Walk".)
- **Placa:** hueso con el logo completo taupe (solo el logo), **por corte seco**, sin transición (pedido del cliente, borrador-b).

### Cambios del borrador-b (pedido del cliente, 2026-11-18)
- **Más recortes:** 38 planos (antes 22), con golpes de medio pulso (encuadre entero → detalle de la cartera).
- **Composición más dinámica de los rectángulos:** cajas que dejan libre la banda central (~750–1170 px): díptico (arriba y abajo, a lo ancho), escalonado (dos cajas 4:3 corridas a izquierda y derecha, sobre la foto desenfocada) y trío (dos verticales arriba y una ancha abajo). Cada caja entra con un barrido corto desde un lado, escalonadas; después cambian de foto por corte seco.
- **Textos en el centro** de la pantalla (velo suave en la banda central); las fotos se acomodan arriba y abajo para acompañarlo.

### Cambios del borrador-c (correcciones del cliente, 2026-11-18) — reemplazan lo dinámico del b
- **Música desde que cae el beat:** desde 23,25 s del tema (un golpe en el cuadro 0).
- **Ritmo claro:** un corte seco cada dos pulsos (1,393 s, donde caen los golpes), 18 planos; placa de 2 golpes.
- **Fotos siempre tal cual:** nada de fondo liso ni desenfocado. Pantalla completa o, en 3 planos, foto entera en recuadro arriba sobre el detalle de otra.
- **Todo en seco:** sin franjas ni barridos de entrada.
- **"Chaguar."** ya escrito desde el primer cuadro; el resto, a máquina, en el centro.

### Cambios del borrador-d (2026-11-18): vuelven las divisiones en rectángulos
- El cliente quiere la combinación de recortes tipo división de rectángulos (el c quedó solo con fotos fijas).
- Alterna foto entera / división, mismo ritmo (corte seco cada 1,39 s). Divisiones: en 2 (arriba angosta, abajo alta), en 3 franjas (la del medio con el texto), trío (ancha arriba, dos verticales abajo), escalonado (dos fotos enteras sobre una tercera, nítida) y recuadro sobre detalle.
- Siempre el cuadro cubierto por fotos reales y nítidas, todo en seco; las uniones no cruzan el texto del centro.

### Cambios del borrador-e (2026-11-18)
- Al cliente le gustó el d, pero no los "cuadrados al aire": fuera el recuadro sobre detalle y el escalonado. En cada división, cada foto ocupa por completo su parte de la pantalla (2, 3 franjas, trío, trío invertido).

### Cambios del borrador-f (2026-11-18)
- Vuelven, en algunas entradas, las franjas del borrador-a que le gustaban al cliente: a mitad del plano (en el pulso) la foto siguiente asoma en recortes horizontales y en el golpe siguiente se completa entera. En 5 entradas (6398, 6744, 6753, 6747, Aiken), no en todo.

### Cambios de la v1 (2026-11-18)
- Segundo 14: las franjas dejaban una tira finita de la foto anterior arriba; ahora el borde de la franja va sobre la unión de la división. Regla: nunca dejar tiras de menos de ~10 % del alto.
- Franjas también en el cierre de la Aiken (a los 23 s, sobre el trío → detalle de la trama).
- **Sonido de máquina de escribir** sutil: un golpe por letra (volumen y tono varían apenas), solo en los textos que se escriben. El sfx de Mixkit 1125 no se pudo bajar (permiso denegado): golpe compuesto por código con ffmpeg (`audio/tecla.wav`, en `preparar_material.sh`). Sube ~1 dB los agudos en los tramos de texto.

### Cambios de la v2 (2026-11-18)
- Sin el sonido de máquina de escribir: el cliente no lo quiso. El soporte queda en `CollageChaguar` (`sonidoTecla`), sin usar.

## Entregas
| Archivo | Fecha | Cambios |
|---|---|---|
| `revision/r3-noviembre_9x16_borrador-a.mp4` | 2026-11-17 | Primer borrador |
| `revision/r3-noviembre_9x16_borrador-b.mp4` | 2026-11-18 | Más cortes, cajas dinámicas, textos centrados, música "Peaceful Biome", placa por corte seco |
| `revision/r3-noviembre_9x16_borrador-c.mp4` | 2026-11-18 | Ritmo parejo (corte seco cada 1,39 s), fotos siempre tal cual, sin transiciones, música desde el beat, "Chaguar." sin entrada |
| `revision/r3-noviembre_9x16_borrador-d.mp4` | 2026-11-18 | Como el c, más divisiones en rectángulos (2, 3, trío, escalonado), todas con fotos nítidas y en seco |
| `revision/r3-noviembre_9x16_borrador-e.mp4` | 2026-11-18 | Sin recuadros sueltos: cada foto llena su parte de la división |
| `revision/r3-noviembre_9x16_borrador-f.mp4` | 2026-11-18 | Franjas que anticipan la foto siguiente en 5 entradas |
| `final/r3-noviembre_9x16_v1.mp4` | 2026-11-18 | **Entrega.** Franja del segundo 14 corregida, franjas en el cierre, sonido de máquina de escribir sutil. −14 LUFS |
| `final/r3-noviembre_9x16_v2.mp4` | 2026-11-18 | **Entrega.** Igual que la v1, sin el sonido de máquina de escribir (lo pidió el cliente). −14 LUFS |

## Cómo rehacerlo
1. `bash src/trabajos/2026-11-17_animana_r3-noviembre/preparar_material.sh`
2. `python scripts/pulsos.py public/trabajos/2026-11-17_animana_r3-noviembre/audio/musica.wav public/trabajos/2026-11-17_animana_r3-noviembre/datos/pulsos.json`
3. `npx remotion render src/index.ts animana-r3-noviembre-reel <tmp>.mp4 --crf=18`
4. `bash scripts/terminar_audio.sh <tmp>.mp4 out/2026-11-17_animana_r3-noviembre/final/r3-noviembre_9x16_vN.mp4`

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟡 En curso
- **Archivo:** `C:/Videos/archivo/2026-11-17_animana_r3-noviembre/`. Copia de las entregas: C:/Videos/archivo/2026-11-17_animana_r3-noviembre/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `r3-noviembre_9x16_v2.mp4` | 27.9 s | -14.0 LUFS |

- **Originales de Mixkit archivados** (sha256): mixkit-371-cat-walk.mp3 `e241cba000ce`
- **Originales de cámara:** `C:/Videos/crudos/2026-11-17_animana_r3-noviembre/` (62.9 MB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-11-17_animana_r3-noviembre/` según su `ARCHIVADO.txt`; composiciones: `animana-r3-noviembre-reel`.
