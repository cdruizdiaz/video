# 2026-11-17_animana_r1-noviembre

| Campo | Valor |
|---|---|
| Cliente / marca | animaná (`src/marcas/animana`) |
| Pieza | r1-noviembre (Reel 1 de la estrategia de noviembre: entrevista a Adriana Marina) |
| Estado | 🟢 Cerrado (2026-12-30), a pedido del usuario |
| Abierto | 2026-11-17 |
| Cerrado | 2026-12-30 |

## Brief
- **Objetivo:** reel para las redes de animaná con un fragmento de la entrevista a Adriana Marina, fundadora, y los productos de la temporada. Fuente: `Clientes/Animaná/Noviembre/R1/animana estrategia noviembre v3.md`.
- **Formato(s):** 9:16 1080×1920 · 30 fps. ⚠️ La entrevista es horizontal (1920×1080): hay que reencuadrar a Adriana a vertical (MediaPipe → `datos/encuadre.json`).
- **Modo de animación:** — (sin personajes)
- **Duración:** la del tramo elegido, 00:48–01:43 del video (~55 s), más la placa final.
- **Tono / estilo:** moda de lujo, sutil.
  - **Subtítulos:** Gotham Book (`public/marcas/animana/fuentes/`), tamaño chico y elegante, sin cajas.
  - **Montaje:** arranca unos segundos con Adriana a cámara y después pasa a los inserts.
  - **Inserts:** fotos de producto con el texto sobreimpreso.
  - **Material pobre:** sumar recursos e inserts de trabajos anteriores de animaná (`2026-10-27_animana_manta-dalma-bdw`) y de `Clientes/Animaná` (Videos documental, Contenido, Reels, animaciones de Sweater full, Babucha y Chal).
- **Textos obligatorios:**
  - en los primeros segundos, arriba a la derecha: "**|** Adriana Marina, fundadora de animaná";
  - sobre los inserts de producto: "**|** Chal Amathilde" (Amalia negro, Amathilde azul, azul hombre, cobre y rosa), "**|** Chal Alpage", "**|** Cartera Aiken" (Cartera Aiken Gris Oscuro, Animana SS21 0104–0108) y "**|** Manta Dukallpa" (ANIMANA_D2_*, ELEGIDA*).
- **Música:** instrumental acústica suave, a la moda pero muy tranquila, por debajo de la voz. La música original de la entrevista se reemplaza: el usuario ya separó la voz.
- **Llamado a la acción:** placa gráfica final con el logo de animaná. ⚠️ ¿Lleva algún texto o usuario además del logo?
- **Entrega:** `out/2026-11-17_animana_r1-noviembre/final/`

## Materiales
- **Originales:** `C:/Videos/crudos/2026-11-17_animana_r1-noviembre/` (copia de `Clientes/Animaná/Noviembre/R1/`):
  - `Entrevista solo voz.mp4`: 597,7 s, 1920×1080, 30 fps, HEVC, bt709. Video de la entrevista con la voz aislada por el usuario. Es el que se usa.
  - `1117.mp4`: 597,6 s, 1920×1080, 30 fps. Original con la música. Queda solo de referencia.
  - `img/a3551a10-….mp4`: insert de video, 11,0 s, 480×848 vertical. Es de baja resolución: ⚠️ va chico, o se sube con Real-ESRGAN.
  - `img/*.jpg`: 34 fotos de producto. Las de catálogo son de 1575×2362 (vertical) o 2362×1575; las SS21 de la Cartera Aiken, de 3000×3000; las de la Manta Dukallpa (D2 y ELEGIDA), de 4380×6570 o 6570×4380.
- **Proxies y material de trabajo:** `public/trabajos/2026-11-17_animana_r1-noviembre/`. Por ahora hay dos proxies, los dos en 1080 del lado corto y a 30 fps: `crudos/entrevista_voz.mp4` (la entrevista entera, 10 min, con audio) e `insert_01.mp4` (sin audio). Falta pasar las fotos a ≤ 2160 px en `img/`.
- **Marca:** `public/marcas/animana/`:
  - logos en taupe y blanco, completo y simple;
  - `sol-luna-taupe.png` y el Sello de Buen Diseño;
  - fuentes Gotham Book y Didot / Didot Italic.
  - Colores: taupe #8c8070, marrón #3d2b12 y hueso #efe9dc (`marca.ts`).
- **De referencia:** `Clientes/Animaná/Animana nov reel final.mp4` y el reel `manta-dalma`: Gotham chica y centrada con velo suave, Didot cursiva para destacar y placa en una línea sobre hueso.

## Guiones
- `guion_r1-noviembre.md` (generar con `/guion 2026-11-17_animana_r1-noviembre`; aplicar cambios con `/aplicar-guion 2026-11-17_animana_r1-noviembre`)

## Decisiones
- **Tramo (2026-11-17):** de 50,22 s ("En esta raíz es que nace animaná…") a 104,45 s ("…son sumamente finas, delgadas."): 54,2 s. Se arranca en "En esta raíz" en lugar de 00:48 para no abrir con "indignación" sin contexto. Se termina en "delgadas", porque 01:43 cortaba la frase "a su vez tienen la capacidad…". Tiempos por palabra con `scripts/alinear.py` (`datos/palabras.json`); voz `audio/voz.wav` a −16 LUFS (`preparar_material.sh`).
- **Composición:** `animana-r1-noviembre-reel` (`ReelAdriana.tsx`, nueva):
  - **Adriana:** a cámara 7,1 s; la entrevista es horizontal y se recorta a 9:16 con `x` 73 %, para dejarle lugar al rótulo arriba a la derecha.
  - **Inserts:** cada uno cambia al inicio de una frase, con fundidos de 6 cuadros y un acercamiento lento (6 %).
  - **Rótulos:** "| Adriana Marina / *fundadora de animaná*" (Gotham + Didot cursiva) arriba a la derecha. "| Chal Amathilde", "| Cartera Aiken", "| Manta Dukallpa" y "| Chal Alpage" abajo a la izquierda, sobre los subtítulos.
  - **Subtítulos:** Gotham Book de 40 px, frases escritas a mano (`armar_subtitulos.mjs` → `datos/subtitulos.json`), casi en seco.
  - **Placa:** fondo hueso con `logo-completo-taupe`, solo el logo (pedido del usuario), 3,2 s.
- **Orden de los productos:** el de la voz. "transformar… productos que pueden acompañarnos" → Chal Amathilde; "ciudades cosmopolitas" → chal en la calle; "uso diario de nuestra vida" → Cartera Aiken; "calidad de vida… hogar" → Manta Dukallpa; "nuestro cuerpo" → Chal Alpage.
- **Inserts sumados** (de `Clientes/Animaná`, `preparar_material.sh`):
  - Andes: `Contenido/1. Naturaleza y animales/AdobeStock_311963071`; vicuñas: `DSC_4137`; artesanas con fibra: `MVI_0460` y `MVI_0462`;
  - tejido: `TEJIENDO A MANO/artesanos 1` y `artesanos 2`; telares: `TELAR MANUAL/DSC_4002` y `DSC_4014`;
  - chales en la ciudad: `Chales/IMG_5629` y `IMG_5632` (iPhone HDR → SDR); chal rojo: `Chal faustina y amalia/Camera_movement…`;
  - y el insert del cliente (manos que estiran la fibra para "hilar", alpaca para "con el mundo").
  - Las cámaras Canon y Nikon vienen en rango completo: se pasan a estándar.
- **Insert del cliente:** de 480 px y con cuadros que avanzan de a pares (sale en `detectar_glitches` como flashes, 21,9–24,2 s); se usa igual porque lo eligió el cliente.
- **Criterios que se aplican:**
  - los de animaná del reel manta-dalma: textos Gotham chicos y centrados, más luz en las imágenes (gamma ~0,78, sin sepia), placa de cierre en una línea;
  - los generales de `CLAUDE.md`: inserts sin sonido, subtítulos con `scripts/alinear.py`, variar gráficos, ortografía RAE;
  - `CRITERIOS_REEL.md` para la parte de Adriana hablando.
- **2ª tanda (2026-11-17, borrador C), pedidos del usuario, con el valor anterior → el nuevo:**
  - Adriana corrida a la izquierda (`x` 73 %) → **centrada** (`x` 57 %), con **menos contraste** (`contrast(0.84) brightness(1.04) saturate(0.96)`).
  - Rótulo "Adriana Marina / fundadora de animaná" arriba a la derecha, sin fondo (no se leía) → **abajo a la izquierda, sobre una placa translúcida oscura con desenfoque**. Los nombres de producto van igual, a 590 px del borde inferior.
  - "animaná" → **"Animaná"**, con mayúscula, en el rótulo y en los subtítulos (es nombre propio).
  - Subtítulos a 300 px del borde → **a 460 px**, por los márgenes de seguridad de Instagram. La sombra es más marcada (sobre la ropa clara se perdían).
  - "tejería" (lo oye Whisper, aun con pista) → **"tejeduría"**: se volvió a alinear con el texto corregido. Las demás palabras se verificaron con una segunda transcripción sin pista.
  - Final en "delgadas" (104,45 s) → **en "nuestro cuerpo"** (98,62 s): 51,9 s con la placa.
  - **Inserts nuevos** (los de `Contenido` ya se habían usado en muchos reels):
    - del documental: tropa de llamas (`JASIMANA0042`), hombre con llama (`0036`), hilado con huso en el corral (`0029`), manos hilando (`0017`), telar (`0059`), madejas de colores (`0064`);
    - tintes naturales (`MVI_7334`) y chal en 8K (`Contenido/Chales/20260502_143939`, solo los primeros 2,2 s: después el archivo da un salto).
    - Los chales del final pasan más adelante (rojo en "con el mundo", trama en "intervención de diseño").
- **3ª tanda (2026-11-17, borrador D), pedidos del usuario:**
  - Entrevista agrandada a 9:16 (se pixelaba) → **en su formato original** (1080×608, sin agrandar), centrada.
    - Arriba y abajo, dos fotos de producto de fondo crema (`amalia_negro` y `amathilde_rosa`), apenas oscurecidas (`brightness(0.8)`).
    - El logo azul que trae el video se borra en el proxy (`borrar_logo.py`): se rellena con la pared y se continúan el caño y el parante del perchero. En esta PC no está LaMa, y `delogo` dejaba una mancha.
  - Zócalo de Adriana: placa de color → **sin fondo**, justo debajo del video. Los nombres de producto también van sin placa.
  - Segundo 10: hombre caminando con una llama ("muy movido") → **plano fijo del altiplano** (`JASIMANA0024` 74–79 s, el tramo más quieto del clip).
  - Segundo 37: chal en la calle (insert) → **foto de producto** (Chal Amathilde, modelo hombre). De ahí al final, solo fotos de producto.
  - Los clips del documental traen bandas negras (32 px arriba, 36 abajo): se recortan en el proxy (`DOCF`). Son de 25 fps: el paso a 30 repite un cuadro de cada cinco y en los paneos lentos se marca algún flash (madejas, 27,1 s), que no es un error.
- **4ª tanda (2026-11-17, borrador E):** el zócalo de Adriana, que estaba debajo del video, va **dentro del video, en su margen inferior izquierdo con un poco de aire** (36 px del borde y 28 px sobre el borde inferior del video), sobre los sweaters del perchero.
- **5ª tanda (2026-11-17, borrador F), corrección del cliente** ("las imágenes la bajan muchísimo"):
  - Entrevista a cámara 7,1 s → **3 s**, lo justo para leer el zócalo.
  - Inserts → material de `Noviembre/R1/pad_fatou_en_mode_argentine_241211 (720p).mp4`, que pasó el cliente (`preparar_fatou.sh`, proxies `crudos/fz_*`), **sin la conductora**:
    - tienda: percheros, chales, mantas, trama, la tela que pasa frente a la cámara y el poncho (13:55–14:20);
    - Adriana hablando (15:08) y sonriendo (18:28);
    - Catamarca: cerros de Belén, valle de Santa María, llamas, campesino, esquila y vellón (17:22–19:15).
    - Es 720p a 25 fps: recorte vertical de 405×720 agrandado con lanczos y un poco de nitidez. Real-ESRGAN tarda 38 s por cuadro y deja la piel de plástico. El paso a 30 fps repite un cuadro de cada cinco: `detectar_glitches` lo marca como flashes (5,6 s, 7,7 s, 20,1 s y 24,4 s), pero no es un error.
  - **Fotos de Adriana** (`Noviembre/R1/Adriana`, 3 de 4) y la **Cartera Aiken en la playa** (foto 6398 de `Noviembre/R3/fotos`). Se tomó como la "carpeta del tigre", que no aparece con ese nombre.
  - Del documental queda solo el telar ("de telares"). Se sacaron el insert del cliente, los chales en la ciudad y las fotos de Amathilde cobre y hombre.
  - **Transiciones:** fundidos → cortes secos y **barridos** (paneo rápido con desenfoque, 8 cuadros; `entrada` de cada toma en `ReelAdriana`).
- **6ª tanda (2026-11-17, borrador G):** sin barridos → **todo con corte seco** (pedido del usuario: "que pase de una toma a la otra nomás"). El barrido queda disponible en `ReelAdriana` (`entrada: "barrido"`), pero no se usa.
- **7ª tanda (2026-11-17, borrador H), pedidos del usuario:**
  - La entrevista se veía verde → **color y luz corregidos** en el proxy `entrevista_color.mp4` (`preparar_fatou.sh`): menos verde, más azul y un poco más de luz. La pared blanca pasa de 206/202/193 a 210/204/207. El filtro CSS baja de `contrast(0.84)` a `contrast(0.9) brightness(1.02)`.
  - Segundo 17, "una persona random": el campesino y el hombre de buzo rojo (Fatou) → **artesana tejiendo y sonriendo** (`tejiendo`) en "las comunidades locales" y **lana en la olla de tinte** (`tintes`) en "sus artes ancestrales".
  - Segundo 30, la trama de cerca (no se entendía) → **foto del Chal Amathilde cobre** en "intervención de diseño".
- **8ª tanda (2026-11-17, borrador I):**
  - La entrevista seguía verde: la corrección anterior solo neutralizaba los blancos. Ahora **`colorbalance` por zonas** (sombras, medios y altas: menos verde, más rojo y azul). El pelo y el chal quedan grises y la piel más rosada (medidas en `preparar_fatou.sh`).
  - Desde el segundo 28, **las tomas del borrador G** (elegido por el usuario): vuelve la trama en "intervención de diseño", en lugar de la foto del Chal Amathilde cobre.
- **9ª tanda (2026-11-17, final v2):** al usuario la entrevista le seguía viendo "muy verde" con las dos correcciones (medidas, quedaban neutras o rosadas). Pidió "si no podés, dejá el original": va **`entrevista_sinlogo` con su color original, sin filtro**. `entrevista_color.mp4` queda en `crudos/`, pero no se usa.
- **10ª tanda (2026-11-17, borrador J), pedido del usuario:** "usá los inserts de ese video el máximo posible, mientras sean estéticos".
  - En el 17:36 y el 18:15 el video arma collages: dos cuadros arriba (636×410) y uno ancho abajo (1280×302), cada uno cortando a su tiempo. Se rearman en vertical como **trípticos** (tres cuadros apilados de 1080×688, 1080×688 y 1080×528, con líneas oscuras de 8 px), en `preparar_fatou.sh`.
  - "las comunidades locales": tríptico 18:12 (madeja en el devanador, tejedora sonriendo, telar a rayas), en lugar de la artesana tejiendo de `Contenido`.
  - "sus artes ancestrales": tríptico 18:16 (ollas de tinte, ollas al fuego y tejedora, lana roja en la olla), en lugar de los tintes de `Contenido`.
  - El 17:36 no se pudo usar: la conductora aparece en algún cuadro de todos los collages. El tríptico del 18:21 (lana sobre el fuego, madejas secándose) quedó preparado (`fz_fuego`), pero dura 1,3 s y no entra en ningún hueco libre.
  - Del material ajeno al video de Fatou quedan el telar del documental ("de telares": en el video de Fatou no hay un telar sin la conductora), la entrevista, las fotos de Adriana y las de producto con sus rótulos.
- **11ª tanda (2026-11-18, borrador K), pedido del cliente:** no le gusta la división del principio (la entrevista 16:9 entre dos fotos de producto).
  - Primera toma ("En esta raíz es que nace Animaná", 0–3,03 s) → **`Noviembre/R1/1118.mp4`**, que mandó el cliente: vertical 1080×1920, en blanco y negro, 3,13 s. Empieza en el 50,13 s de la entrevista (medido por correlación del audio, 0,99) y termina justo antes de "que es una marca". Proxy `crudos/entrevista_1118.mp4` (sin audio: la voz sigue siendo `voz.wav`); el original está copiado en `C:/Videos/crudos/<ID>/1118.mp4`. Desde "que es una marca", todo sigue igual.
  - Zócalo "Adriana Marina / fundadora de Animaná" → **solo "Archivo Animaná"** en Didot cursiva (elegido por el usuario entre mantener los dos o dejar uno solo). Va breve (0,4–2,6 s), abajo a la izquierda, a la altura de los nombres de producto (590 px del borde inferior): por encima del antebrazo de Adriana y de los subtítulos. Se agregó la opción `cursiva` a los rótulos de `ReelAdriana`.
- **12ª tanda (2026-11-18, borrador L):** "Archivo Animaná" abajo → **arriba a la izquierda** ("creo que va a quedar mejor"), a 150 px del borde: sobre la pared lisa, por encima de la barra del perchero y sin tocar el pelo de Adriana (a la altura estándar de 230 px pisaba las dos). Opción `arribaPx` en los rótulos de `ReelAdriana`.
- **Música:** Mixkit 351 "Slow Pop", de Arulo (sha256 `82f868158c78`, licencia libre de Mixkit), elegida por el usuario entre Slow Pop, 1058 "Don't Leave Me Tonight" y 655 "Chillax". Tramo 0–58 s, entrada de 1,5 s, salida de 2 s, −14 LUFS → `audio/musica.wav`. En la mezcla va a −20 dB bajo la voz (medido: música −33,2 LUFS contra voz −15,9, unos 17 dB por debajo) y sube a −6 dB en la placa.
- **Otras:**

## Entregas
| Archivo (`out/2026-11-17_animana_r1-noviembre/final/`) | Fecha | Cambios respecto de la versión anterior |
|---|---|---|
| `revision/borrador_r1-noviembre_9x16_a.mp4` (borrador, 540×960) | 2026-11-17 | Primer armado completo, **todavía sin música**. 57,6 s, −14,0 LUFS, pico −1,4 dBFS |
| `revision/borrador_r1-noviembre_9x16_b.mp4` (borrador, 540×960) | 2026-11-17 | Con la música (Slow Pop, ~17 dB bajo la voz, sube en la placa). 57,6 s, −14,0 LUFS, pico −1,4 dBFS |
| `revision/borrador_r1-noviembre_9x16_c.mp4` (borrador, 540×960) | 2026-11-17 | 2ª tanda: Adriana centrada y con menos contraste, rótulo abajo con placa, "Animaná" con mayúscula, subtítulos más arriba, "tejeduría", final en "nuestro cuerpo", inserts nuevos del documental. 51,9 s, −14,0 LUFS, pico −1,5 dBFS, sin glitches |
| `revision/borrador_r1-noviembre_9x16_d.mp4` (borrador, 540×960) | 2026-11-17 | 3ª tanda: entrevista en su formato original entre dos fotos de producto, sin logo; zócalo sin fondo; altiplano fijo en el segundo 10; desde el 37, solo fotos de producto. 51,9 s, −14,0 LUFS, pico −1,5 dBFS |
| `revision/borrador_r1-noviembre_9x16_e.mp4` (borrador, 540×960) | 2026-11-17 | Zócalo de Adriana dentro del video, abajo a la izquierda. 51,9 s, −14,0 LUFS |
| `revision/borrador_r1-noviembre_9x16_f.mp4` (borrador, 540×960) | 2026-11-17 | 5ª tanda: entrevista de 3 s, inserts del video de Fatou (tienda, Adriana, Catamarca), fotos de Adriana y de la Aiken en la playa, cortes y barridos. 48,7 s + placa, −14,0 LUFS, pico −1,5 dBFS |
| `revision/borrador_r1-noviembre_9x16_g.mp4` (borrador, 540×960) | 2026-11-17 | Igual al F, pero todo con corte seco (sin barridos). −14,0 LUFS, pico −1,5 dBFS; `detectar_glitches` solo marca los cuadros repetidos del paso de 25 a 30 fps |
| `revision/borrador_r1-noviembre_9x16_h.mp4` (borrador, 540×960) | 2026-11-17 | Entrevista con el color corregido; artesana tejiendo y tintes en lugar de las personas del segundo 17; Chal Amathilde cobre en lugar de la trama del segundo 30. −14,0 LUFS, pico −1,5 dBFS; `detectar_glitches` solo marca los cuadros repetidos al pasar a 30 fps |
| `revision/borrador_r1-noviembre_9x16_j.mp4` (borrador, 540×960) | 2026-11-17 | Trípticos del video de Fatou (18:12 y 18:16) en "las comunidades locales" y "sus artes ancestrales". −14,0 LUFS, pico −1,5 dBFS; `detectar_glitches` solo marca cuadros repetidos y los hilos del telar que pasan frente a la cámara (16,1 s) |
| **`r1-noviembre_9x16_v2.mp4`** | 2026-11-17 | **FINAL v2**: igual al borrador I, pero con la entrevista en su color original, sin filtro. 1080×1920, 30 fps, crf 18, 51,9 s, 49,6 MB. −14,0 LUFS, pico −1,5 dBFS. `detectar_glitches` solo marca cuadros repetidos del textil al pasar de 25 a 30 fps (19,6 s y 20,1 s) |
| `revision/borrador_r1-noviembre_9x16_i.mp4` (borrador, 540×960) | 2026-11-17 | Entrevista sin verde (corrección por zonas); desde el segundo 28, igual al borrador G. −14,0 LUFS, pico −1,5 dBFS |
| `revision/borrador_r1-noviembre_9x16_k.mp4` (borrador, 540×960) | 2026-11-18 | Primera toma con el clip vertical del cliente (`1118.mp4`, blanco y negro) y el zócalo "Archivo Animaná" en cursiva en lugar del de Adriana. −14,0 LUFS, pico −1,5 dBFS; `detectar_glitches` solo marca lo ya conocido (cuadros repetidos al pasar de 25 a 30 fps, el telar y la placa) |
| `revision/borrador_r1-noviembre_9x16_l.mp4` (borrador, 540×960) | 2026-11-18 | "Archivo Animaná" arriba a la izquierda (150 px del borde), sobre la pared. −14,0 LUFS |
| **`r1-noviembre_9x16_v3.mp4`** | 2026-11-18 | **FINAL v3**, igual al borrador L: la primera toma es el clip vertical del cliente (`1118.mp4`, en blanco y negro) y, en lugar del zócalo de Adriana, va "Archivo Animaná" en cursiva arriba a la izquierda. 1080×1920, 30 fps, crf 18, 51,9 s, 50,1 MB. −14,0 LUFS, pico −1,5 dBFS. `detectar_glitches`: un flash de 2 cuadros en 30,57 s (la tela que pasa frente a la cámara, buscado) y el primer cuadro liso de la placa (48,9 s) |
| **`r1-noviembre_9x16_v1.mp4`** | 2026-11-17 | **FINAL v1**, igual al borrador E (1080×1920, 30 fps, crf 18, 51,9 s, 48,8 MB). −14,0 LUFS, pico −1,5 dBFS. `detectar_glitches` solo marca el insert del cliente (21,5 s: avanza de a pares) y el fundido hilado → telar (24,3 s), los dos ya conocidos |

## Cómo rehacerlo
1. Restaurar `public/trabajos/2026-11-17_animana_r1-noviembre/` desde `C:/Videos/archivo/2026-11-17_animana_r1-noviembre/` (si el trabajo está cerrado).
2. Proxies: `ffmpeg -i "Entrevista solo voz.mp4" -vf "fps=30,scale=-2:1080" -c:v libx264 -preset veryfast -crf 20 -g 30 -c:a aac -b:a 192k -ar 48000 crudos/entrevista_voz.mp4`; para el insert, lo mismo con `-an`. Inserts, fotos y voz: `bash src/trabajos/2026-11-17_animana_r1-noviembre/preparar_material.sh`. Subtítulos: `python scripts/alinear.py` (texto del tramo, `--desde 50.0 --hasta 105.4 --json datos/palabras.json`) → `node src/trabajos/2026-11-17_animana_r1-noviembre/armar_subtitulos.mjs`.
3. `npx remotion render src/index.ts animana-r1-noviembre-reel <tmp>.mp4 --crf=18` → `bash scripts/terminar_audio.sh <tmp>.mp4 out/2026-11-17_animana_r1-noviembre/final/r1-noviembre_9x16_v<N>.mp4`.

## Cierre (2026-12-30)
- **Estado al cerrar:** 🟢 Entregado: v3 (2026-11-18)
- **Archivo:** `C:/Videos/archivo/2026-11-17_animana_r1-noviembre/`. Copia de las entregas: C:/Videos/archivo/2026-11-17_animana_r1-noviembre/final/
- **Última versión de cada pieza** (medida con `ebur128`):

| Archivo | Duración | Volumen |
|---|---|---|
| `r1-noviembre_9x16_v3.mp4` | 51.9 s | -14.0 LUFS |

- **Originales de Mixkit archivados** (sha256): mixkit-351-slow-pop.mp3 `82f868158c78`
- **Originales de cámara:** `C:/Videos/crudos/2026-11-17_animana_r1-noviembre/` (1.65 GB, sin tocar)
- **Para rehacerlo:** restaurar `public/trabajos/2026-11-17_animana_r1-noviembre/` según su `ARCHIVADO.txt`; composiciones: `animana-r1-noviembre-reel`.
