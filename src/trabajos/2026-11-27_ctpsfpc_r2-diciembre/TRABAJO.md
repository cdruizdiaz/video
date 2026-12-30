# 2026-11-27_ctpsfpc_r2-diciembre

| Campo | Valor |
|---|---|
| Cliente / marca | Colegio de Traductores de la Provincia de Santa Fe — 1.ª Circunscripción (`src/marcas/ctpsfpc`) |
| Pieza | r2-diciembre: la traducción con firma digital («…la misma validez jurídica que una con firma ológrafa») |
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Abierto | 2026-11-27 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** reel informativo del Colegio.
- **Formato(s):** 9:16 1080×1920 · 30 fps
- **Modo de animación:** — (sin personajes)
- **Tono / estilo:** criterios del cliente (`src/marcas/ctpsfpc/CRITERIOS.md`): subtítulos Be Vietnam Pro SemiBold 72 px en y = 1500, placa final con la web y sin música (la pone el cliente).
- **Entrega:** `out/2026-11-27_ctpsfpc_r2-diciembre/final/`

## Pedidos del cliente (2026-11-27)
- La host a la vista en la **apertura y el cierre**; en el medio, **mucho motion graphics** ("como los que hicimos la vez anterior").
- Tomas en el orden de la carpeta.
- **Solo las partes limpias**: nada de trabas ni retomas ("no uses las partes que ella se traba o vuelve a empezar").
- **Voz sin ruido de ciudad, pero no robótica.**

## Materiales
- **Originales:** `Documents/RASTRO/Clientes/CTPSFPC/Diciembre/R2/` → `C:/Videos/crudos/2026-11-27_ctpsfpc_r2-diciembre/`. 5 MOV de iPhone (IMG_0115 a IMG_0124; IMG_0115 llegó después, 2026-11-27), HEVC 1920×1080 rotados (vertical), 60 fps, SDR bt709, rango estándar.
- **Proxies:** `public/trabajos/2026-11-27_ctpsfpc_r2-diciembre/crudos/`: 1080×1920, 30 fps, libx264 crf 20.
- **Datos:** `datos/trozos/` (transcripción por tramos de voz, para ver trabas y retomas), `datos/transcripcion.json` (alineación forzada).

## Decisiones
- **Plantilla:** `ReelCtpsfpc` con el bloque nuevo **`bloquesMG`** (`EscenasMG.tsx`). Son escenas a pantalla completa, una por idea, y cada una entra en la palabra que la nombra.
  - El fondo nuevo se abre con un círculo desde una esquina.
  - Formas Bauhaus de la paleta.
  - Ícono grande que se arma por partes.
  - Titular en Almarai, que entra palabra por palabra.
  - Franja índigo para los subtítulos.
  - Cada escena cambia de color y composición.
- **Escenas:** Archivo digital · Valor de original · ¿La copia impresa? No · ¿En papel? · Consultá con tu traductor · Firma ológrafa.
- **Tomas (solo los tramos limpios):**

| Clip | Tramo (ms) | Qué dice | Se descartó |
|---|---|---|---|
| `r2-diciembre_9x16_v1.mp4` | 2026-11-27 | Primera entrega, aprobada sobre el borrador G («perfecto»). Apertura con IMG_0115, que incluye el movimiento de cámara y ella agachada que aparece. En el medio, un documento que se transforma (`DocumentoMG`): misma validez → archivo digital → sello «ORIGINAL» → copia tachada → papel → traductor → firma ológrafa. Los elementos entran de a poco y con rebote. Cierre con la host; subtítulos con la puntuación del cliente; sin música. 30,4 s, 1080×1920, 30 fps, crf 18, −14,1 LUFS, pico −1,5 dBFS |
| IMG_0117 | 1550–6000 (host) | «Una traducción con firma digital tiene la misma validez jurídica que una con firma ológrafa,» | — |
| IMG_0120 | 2600–7950 (MG) | «pero solo el archivo digital… tiene valor jurídico de original.» | «Vamos», «Sí» del principio |
| IMG_0120 | 11400–12600 (MG) | «La copia impresa, no.» | la primera vez (8,5 s): ella la repitió («de nuevo la copia») |
| IMG_0123 | 4550–9550 (MG) | «¿El organismo te pide el documento en papel? Consultá con tu traductor por la modalidad con firma ológrafa.» | arranque fallido «Dale. ¿El organismo te pide?» |
| IMG_0124 | 8750–11400 (host) | «Guardá este video y compartilo con quien lo necesite.» | dos intentos trabados y risas |

- **Voz:** pasa-altos 70 Hz + DeepFilterNet con `--atten-lim 15` (12 en octubre; un poco más de limpieza, con límite para que no quede robótica), cada clip a −19 LUFS (`preparar_voz.sh`).
- **Subtítulos:** con tiempos de la alineación forzada (`armar_transcripcion.mjs` → `scripts/alinear.py`), ortografía RAE y voseo («Confiá», «Guardá», «Consultá», «ológrafa»).
- **Música:** ninguna (la pone el cliente).

## Borradores
- **A** (2026-11-27): `out/2026-11-27_ctpsfpc_r2-diciembre/revision/r2-diciembre_9x16_borradorA.mp4`

- **B** (2026-11-27): `out/2026-11-27_ctpsfpc_r2-diciembre/revision/r2-diciembre_9x16_borradorB.mp4`. Pedidos sobre el A:
  - La animación ya está entera en el primer cuadro del segundo video (`entraPorCorte`). Antes, el círculo de apertura la dejaba ver unos milisegundos.
  - Los conceptos están conectados («están muy separadas una de la otra»): arriba va una cadena con un nodo por concepto (`cadena`). Al cambiar de escena, el ícono anterior vuela a su nodo y la línea avanza hasta el actual.
  - «Estéticamente está perfecto»: el resto sigue igual.
- **C** (2026-11-27): `out/2026-11-27_ctpsfpc_r2-diciembre/revision/r2-diciembre_9x16_borradorC.mp4`. Pedido sobre el B: «el motion graphic es muy parecido al R1, ¿podrías darle otra vibra?». Las escenas se cambiaron por una **comparación DIGITAL / EN PAPEL** (`comparaciones`, componente `ComparacionMG`):
  - La pantalla va partida en dos paneles con su textura: puntos (pantalla) y renglones (hoja).
  - El panel del que habla se agranda.
  - Las tarjetas entran girando y llevan sellos ✓/✗:
    - Archivo digital → ✓ Valor de original;
    - Copia impresa → ✕ No;
    - ¿Te lo piden en papel?;
    - Firma ológrafa → ✓ Modalidad en papel.
  - En la división, un «=» (misma validez) que se abre en la píldora «Consultá con tu traductor».
  - Sigue entrando entero en el primer cuadro del segundo video.
  - La franja de subtítulos lleva un filete Chili en lugar de las formas Bauhaus del R1.
- **D** (2026-11-27): `out/2026-11-27_ctpsfpc_r2-diciembre/revision/r2-diciembre_9x16_borradorD.mp4`. Pedido sobre el C: «está un poco mezclado, no dividas la pantalla. Dame una opción más». Se cambió por **un documento que se transforma** (`documentos`, componente `DocumentoMG`):
  - Es un plano continuo, sin barridos, con fondo marfil.
  - La palabra gigante de fondo cambia: DIGITAL, COPIA, PAPEL.
  - El titular de cada paso se escribe letra por letra, con un subrayado Chili.
  - El documento pasa por estas etapas:
    - pantalla con firma digital;
    - sello «ORIGINAL»;
    - la pantalla sube y la impresora saca la copia, que se tacha;
    - hoja de papel con «?»;
    - el traductor, unido a la hoja por una línea punteada;
    - la lapicera firma y el «?» pasa a ✓.
- **E** (2026-11-27): `out/2026-11-27_ctpsfpc_r2-diciembre/revision/r2-diciembre_9x16_borradorE.mp4`. Sobre el D: «mucho mejor», pero las palabras de fondo (DIGITAL, COPIA, PAPEL) tienen que entrar enteras en la imagen: quedaban cortadas al costado. Ahora van centradas, con el tamaño que entra en 940 px (máximo 250 px) y sin deriva lateral.

- **F** (2026-11-27): `out/2026-11-27_ctpsfpc_r2-diciembre/revision/r2-diciembre_9x16_borradorF.mp4`. Faltaba el video de inicio, **IMG_0115**, que el cliente pasó aparte:
  - Toma limpia de 2,70 a 8,15 s: «¿Hiciste una traducción con firma digital de un documento firmado también digitalmente? No los imprimas.» Antes hay un «Valeu» suelto y ella entra a cuadro movida.
  - Ahora es la apertura con la host. La animación arranca entera con el corte al segundo video (IMG_0117), con un paso nuevo, `igual`: la pantalla y la hoja firmada a mano lado a lado, con un «=» y «Misma validez jurídica» (palabra de fondo VALIDEZ).
  - Subtítulos con la puntuación exacta del cliente: «Pero solo…», «…de original; la copia impresa, no.», «…firma ológrafa.».
  - Título de la copia: «La copia impresa, no».
- **G** (2026-11-27): `out/2026-11-27_ctpsfpc_r2-diciembre/revision/r2-diciembre_9x16_borradorG.mp4`. Pedidos sobre el F:
  - **Vuelve el principio de IMG_0115** (desde 0,5 s): el movimiento de cámara y ella agachada que se asoma, baja y aparece. Va sin voz (`gananciaDb: -60` hasta 2,7 s), porque ahí dice «Valeu».
  - **Los elementos de las placas entran de a poco y con rebote**, para que sea más divertido:
    - la pantalla: marco, pie y cuadraditos de a uno, renglones, firma y ✓;
    - la hoja, la impresora, el «=» y el traductor, con resorte;
    - las letras de la palabra de fondo, de a una;
    - formitas Bauhaus (círculo, cuarto, medio círculo, anillo) que saltan alrededor en cada paso y se van con el siguiente.
  - **Todo flota apenas** (6 px): ya no quedan tramos quietos mientras ella habla. El detector de glitches pasó de ~20 «congelados» a 2.

## Entregas
| Archivo (`out/2026-11-27_ctpsfpc_r2-diciembre/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| `r2-diciembre_9x16_v1.mp4` | 2026-11-27 | anotada al cerrar (estaba en disco sin anotar) |

## Cómo rehacerlo
1. Restaurar `public/trabajos/2026-11-27_ctpsfpc_r2-diciembre/` desde `C:/Videos/archivo/2026-11-27_ctpsfpc_r2-diciembre/` (si el trabajo está cerrado).
2. `bash src/trabajos/2026-11-27_ctpsfpc_r2-diciembre/preparar_voz.sh` y `node src/trabajos/2026-11-27_ctpsfpc_r2-diciembre/armar_transcripcion.mjs`
3. `npx remotion render src/index.ts ctpsfpc-r2-diciembre-reel <tmp>.mp4 --crf=18` y `bash scripts/terminar_audio.sh <tmp>.mp4 out/2026-11-27_ctpsfpc_r2-diciembre/final/r2-diciembre_9x16_vN.mp4`

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟡 Entregado v1, esperando aprobación del cliente (sin música: la pone el cliente).
- **Archivo:** `C:/Videos/archivo/2026-11-27_ctpsfpc_r2-diciembre/`. Copia de las entregas: C:/Videos/archivo/2026-11-27_ctpsfpc_r2-diciembre/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `r2-diciembre_9x16_v1.mp4` | 30.4 s | -14.1 LUFS |

- **Originales de cámara:** `C:/Videos/crudos/2026-11-27_ctpsfpc_r2-diciembre/` (83.2 MB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-11-27_ctpsfpc_r2-diciembre/` según su `ARCHIVADO.txt`; composiciones: `ctpsfpc-r2-diciembre-reel`.
