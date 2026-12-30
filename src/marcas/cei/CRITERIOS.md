# Criterios CEI (correcciones de la cliente; sumar acá cada una nueva)

## Tipografías
- **Gráficos (placas, títulos, carteles): siempre Filson Pro o New Spirit** (`src/marcas/cei/fuentes.ts`: `FILSON`, `NEW_SPIRIT`; archivos en `public/marcas/cei/fuentes/`). Nada de Fraunces ni otras.
- New Spirit (serif) para palabras que se destacan en títulos ("country?") y nombres de actividad; Filson para el resto.

## Subtítulos (`Subtitulo` en `MuseoUmbral.tsx`)
- Filson Pro Medium 72 px ("15" de CapCut), frases de 2–3 palabras, fondo hueso, letras naranja.
- **Entran y salen en seco** (prop `seco`), sin animación.
- **Si el chico habla inglés: doble subtítulo.** Inglés arriba con colores invertidos (fondo naranja, letras blancas, 72 px) y debajo el español en 44 px ("9" de CapCut), fondo hueso y letras naranja. Referencia: `Downloads/copy_1F0E1B42-….mov`. Si habla español, subtítulo normal. Detectar el idioma con `whisper-cli -l auto -dl` (forzar `en` traduce el español y engaña).
- Alineación de palabras: `scripts/alinear.py` (es) y `scripts/alinear_en.py` (en).

## Cortes de chicos hablando
- Cortar **pegado al habla**: el clip arranca apenas empieza a hablar y termina apenas dice la última palabra (se afina con la energía del audio; `armar_plan_ninos.py`).
- Respuestas de un chico: empezar en la frase que corresponde (p. ej. Ghana desde "suelen ser…").

## Carteles de país
- Un poco más abajo (y = 340 en 1920) y con la bandera del país (`Banderas.tsx`).

## Gráficos
- **No repetir diseño ni colores entre placas de una misma pieza ni entre piezas**: cada pedido gráfico cambia color de fondo, composición y animación (p. ej. placa de la pregunta azul con flor de borde blanco; placa final naranja con flor hueso que gira y anillos).
- Placa de pregunta: fondo azul simple (sin brillos ni flores desenfocadas), flor con borde blanco.

## Material
- **Los crudos llegan en `.MOV` del iPhone y se ven raros de color (lavados, verdosos): SIEMPRE, antes de editar, convertirlos a `.mp4` y corregir el color** (pedido del 2026-12-30). Son HDR (HLG): `bash scripts/mov_a_mp4.sh <carpeta de los .MOV> public/trabajos/<ID>/crudos`. Reemplaza a `hacer_proxies.sh` (npl 1000), que dejaba la imagen gris y oscura. Verificar en un cuadro: pared blanca limpia, piel natural, remera roja (ni bordó ni salmón). Vale también para el material de archivo que se use como inserto.
- Un clip mal encuadrado puede venir solo para usar la **voz en off**: mirar los crudos antes de montar y taparlo con archivo o gráficos.
- Halloween día 2 (`Clientes/CEI/Halloween 2`): chicos que se entrevistan entre ellos → pieza aparte, no se mezcla con "Los chicos".

## Placas y audio (2026-10-30)
- **La música sube en la placa final** (sin voces): de `MUSICA_BAJO_VOZ` a `MUSICA_PLACA`, empezando un poco antes de que termine la última toma (`MUSICA_ANTICIPO`). Mantenerlo en todo video del CEI.
- Placa final del nombre de la actividad **corta** (~1,8 s) para que el logo del CEI entre enseguida.
- Placa de apertura: la flor entra **lenta** y cada cosa que aparece lleva efecto de sonido (Mixkit: whoosh en la flor, pop por palabra, pop más marcado en la palabra destacada).

## Tomas de chicos
- **Enderezar** las tomas chuecas (`retoques_ninos.py`: mide la inclinación y agrega `rot`/`esc` al plan). Verificar con grilla antes/después: si da el tope (±5°) por líneas del fondo (grabados, dibujos), no se aplica.
- El chico que titubea: sacar silencios y muletillas (`sinPausas` en `segmentos_ninos.json`: salta huecos de más de 0,3 s entre palabras).
- El arranque se busca tras la última pausa antes de la primera palabra, para no meter la cola de la pregunta del entrevistador.

## Correcciones 2026-10-30 (3)
- Placa de apertura: la flor **gira lenta sobre su eje desde el primer cuadro, sin animación de entrada** (solo las palabras entran).
- **Carteles de país: no pisan cabezas** (pelo, sombrero, cuernos) ni se superponen entre sí: aparecen en seco en el cuadro del corte, a la altura que da `ubicar_carteles.py` (MediaPipe → `y` por cartel; tope 340 px, mínimo 130).
- **Música en la placa final: sube fuerte, como de cierre** (queda por encima de las voces, ≈ −15 dB de media contra −18 de las voces) y baja con el fundido final. Con música hecha a −14 LUFS: bajo voces 0,07 → placa 0,9.
- Subtítulos: respetar lo que dice la cliente aunque Whisper/alineación lo escriba distinto ("le sacan la tela", "si por ejemplo" sin coma); partir los subtítulos en las comas.

## Correcciones 2026-10-30 (4)
- **Placa de apertura sin efectos de sonido.**
- **Carteles de país pegados arriba de cada cabeza** (sin aire de más y sin pisar pelo/sombrero/cuernos): un cartel por toma, con su propia altura (`ubicar_carteles.py`, de 130 a 700 px).
- Cada cartel va en su propio `<Sequence>` (con un `find` por cuadro el cartel de Indonesia quedaba pegado en el render completo, aunque en un still se veía bien: **siempre verificar con un render desde el cuadro 0, no solo con stills**).
- **Placa final entra con un barrido** (franja naranja de izquierda a derecha sobre la última toma, con borde claro; el texto entra deslizando con desenfoque), sutil y animada, no corte seco.
- En Filson Pro la "I" mayúscula se parece a la "l": "It's" ya va con mayúscula.

## Correcciones 2026-10-30 (5)
- **Todos los carteles de país a la misma altura** (la del cartel de China 2, y = 287 en 1920; `ubicar_carteles.py` la fija para todos). Reemplaza a la regla de un cartel por cabeza.
- **Placa de apertura sin flor**: solo el texto "What did you learn about your country?" centrado.

## Entrevistas entre chicos (2026-10-30)
- Pieza aparte de "Los chicos": preguntas y respuestas en inglés, doble subtítulo para todas, solo las partes donde hablan, sin silencios ni muletillas; después de las preguntas, inserts de la actividad y la música sube; placa final **de diseño distinto** a las anteriores (azul/naranja/etc. ya usados): paneles que se abren sobre cielo.

- Cartel de país con bandera GRANDE (letra 72 px, bandera 112 px, y = 270): la cliente pidió que sea más notorio (2026-10-30).
- Entrevistas: ordenar para que se entienda (primero la que nombra el país, después las respuestas de ese país); el cartel de país sigue a la sala/fondo, no al clip (4675 = Ghana). La última entrevista se deja unos segundos más para enganchar con los inserts. Los inserts no deben repetir los de las otras piezas.
- La música sube **apenas el último chico termina de hablar** (no recién en los inserts) y los inserts arrancan al toque. Muletillas "ehhh": se detectan como vocales sostenidas de tono estable (≥ 0,4 s) que la alineación y Whisper no marcan; cortarlas a mano con `tramos`.

## Testimonios (2026-10-30)
- Mismo estilo que las entrevistas: solo las partes donde hablan, sin silencios ni muletillas, subtítulo en seco; en español el subtítulo es simple (sin traducción). Después, inserts nuevos con la música que sube, y una placa final con diseño distinto a las anteriores (iris vino).
- Se omiten (se cortan) las frases de relleno ("Bueno, la verdad que…", "ahora vamos a seguir…") con `omitir` en `segmentos_testimonios.json`.
- **Subtítulos con gramática correcta**: mayúscula al empezar cada frase, comas y puntos, palabras completas (revisar el texto de Whisper contra el audio ya recortado). Inserts: tomas bien iluminadas y compuestas (altares, chicos disfrazados, fachada), nada de nucas ni multitudes de espaldas. Las placas finales entran con una transición clara (barras, paneles), sin aros decorativos.
- **Subtítulos en frases lógicas** (testimonios, 2026-10-31): no cortar por cantidad de palabras sino por sentido (comas, puntos, frases con su complemento), hasta 2 renglones. `frases` por chunk en `segmentos_testimonios.json`. Cortar el final de una toma **antes** de la "y" o conector que arranca la frase siguiente (la alineación suele ubicarla pegada).
- **Subtítulos pegados a los cortes** (2026-10-31): un subtítulo nunca cambia un cuadro antes o después del corte de video (deja un cuadro con el texto viejo o sin texto = glitch). `armar_plan_testimonios.py` los ajusta al corte; revisar con hoja de cuadros n-1, n de cada corte.
- **Audio de voz sin chasquidos entre tomas** (2026-10-31): no usar fundidos por `volume` de Remotion en cada tramo de voz (el volumen cambia por cuadro, en escalones, y suena un "ruidito" en cada corte). Hornear la voz en un solo wav con fundidos suaves de ffmpeg (ver `armar_plan_testimonios.py`); si otra pieza del CEI tiene el ruidito, aplicar lo mismo.

## Historias de IG (montaje musical, 2026-11-03, visita al cementerio)
- **Cortas (~15 s)** y **sin tomas repetitivas**: una sola toma por momento (no dos del colectivo, no varios grupos parecidos entre tumbas).
- **Sin placa gráfica final**: cierra con la última toma y fundido a negro (el título de apertura sí va).

## Placas de serie "The book of wishes" (2026-11-16)
- **Colores del CEI sin irse del azul royal y el vino**: nada de degradés índigo/violeta ni chispas que la hagan parecer "una galaxia".
- **Sin el medallón/flor dorada del libro** en el centro ("me parece horrible"): título + episodio + "Next episode" sobre el azul, con marco y esquinas doradas.
- Le gustó la entrada como **tapa de libro que se cierra** sobre la pantalla.
- **Letras doradas sin trazo oscuro** (R1, 2026-11-19): el contorno fino marrón/negro de 2 px alrededor de los títulos dorados no le gusta; solo el brillo (`sinContorno` en `PlacaLibroDeseos`).
- **Transiciones de la serie** (R1 v2): sacar una foto (visor, obturador, flash, foto impresa que cae) y la placa que entra como tapa del libro que cae, golpea y rebota sobre la última toma en movimiento (`src/trabajos/2026-11-19_cei_tbow-r1/ReelR1.tsx`). Zócalos de personas arriba a la derecha: nombre en New Spirit + cargo en Filson debajo.
- **Subtítulos de los reels de la serie**: los actores hablan en inglés → doble subtítulo para todo.
- **Correcciones R1 v2 (2026-11-19):** zócalos sin animación de salida (salen en seco con el corte de plano); nada de cuadros congelados en las transiciones si la toma sigue (la tapa se cierra sobre el video en movimiento); la tapa del libro con animación marcada (cae, golpea, rebota, chispas y polvo dorado); el pase de página con tiras no le gustó → transición de "sacar una foto" (visor, obturador, flash, foto impresa que cae). Subtítulos: palabra o exclamación suelta en su propio subtítulo ("Wow!"), lo que dice otra persona va aparte ("2006" de los chicos; "We could act," / "like Shakespeare."), cada subtítulo dura hasta que la persona termina de decirlo (no adelantar el siguiente) y sale apenas termina la última frase antes de una pausa. "There's no way" → "¡No hay chance!".
- **Placa de cierre de la serie (2026-11-19):** probé una versión "cálida" (papel, fotos con cinta) y **la cliente prefirió la estética de la tapa azul con dorados**, solo "bajada un poco": menos brillo (`brillo: 0.5` en `PlacaLibroDeseos`) y sin el trazo oscuro. No cambiar el diseño de la serie.
- **Sin clics de audio (R1, 2026-11-19):** cuando la cliente arma el montaje y nos pasa el video, revisar el audio en cada corte y donde termina cada clip (gráficos con música propia): los cortes sin fundido saltan y suenan como glitch. Repararlos con interpolación (`src/trabajos/2026-11-19_cei_tbow-r1/limpiar_audio.py`) y verificar en el archivo final.

- **Montajes de planos detalle (TBOW R2 plan, 2026-11-20):** solo planos detalle, sin tomas del grupo entero; color corregido por toma (papel = blanco neutro) y estabilización solo de traslación desde el 4K (`src/trabajos/2026-11-19_cei_tbow-r2-plan/estabilizar.py`), nunca vidstab con rotación (queda gelatinoso).
- Montajes superpuestos (TBOW R2 plan v3): arrancar con una toma sola, de alguien empezando a escribir (no un dibujo terminado), y recién después superponer; medir el movimiento de cada tramo y sacar saltos o barridos en las puntas.
- Superposiciones de video (TBOW R2 plan v4): en círculo con borde difuminado, nunca se ve el rectángulo; sin giro. Tomas en mano: elegir los tramos más quietos y fijarlos como trípode (`fijar_tramos.py`), no estabilización suavizada que "flota".
- **Color de piel al integrar o corregir (2026-11-24):** nunca llevar la piel a un gris "como sucio" (bajar croma, contraste y empujar la luminancia hacia otro plano la apagó). Si una corrección no queda natural, volver al color original de la persona y adaptar el fondo, no la piel.
- **Apertura y cierre de los reels TBOW (R1 v10, R2 v2, R3 v1; 2026-11-24, "para todos los reels"):** libro 3D de `PlacasLibro.tsx` (trabajo `2026-11-19_cei_tbow-r1`) con las placas nuevas, simples, de `Clientes/CEI/TBOW/nuevas placas/` (`BOW Chapter N` y `CS N`). El título "The book of WISHES" aparece **letra por letra**. Fondo liso, la imagen tal cual la placa: sin brillos, polvo ni resplandores agregados. **Sin efectos de sonido** en la apertura ni en el cierre (solo el audio del video). Textos siempre nítidos. Doble subtítulo en todo el reel; cuando los chicos no se entienden, la cliente pasa el texto: usarlo tal cual. Whisper escucha "Say" por "CEI".
- **Tiempos de subtítulos con chicos (TBOW R3, 2026-11-24):** la alineación forzada adelanta a los chicos; en diálogos por tomas (cada uno en su plano), el subtítulo de cada persona dura toda su toma: cambia en el corte donde cambia quien habla, no antes; y nunca entra la frase del siguiente sobre la toma del anterior (si el anterior termina antes del corte, queda un hueco sin subtítulo hasta el corte). Cuando el adulto le habla a un grupo, la traducción va en plural ("Miren", "¿Se acuerdan?", "me lo van a agradecer").
- **Zona segura de Instagram (TBOW R2, 2026-12-07):** nada de gráficos en el 14 % de arriba (y < 270 en 1920): el zócalo "CEI 2016" bajó de y = 150 a y = 270 (prop `top` de los `zocalos`). Regla general de todos los clientes en `CLAUDE.md`. En la última toma del R2 (los chicos con el libro) va un "CEI 2026" igual, también a y = 270. Los subtítulos en español no pasan del mismo ancho que el inglés (márgenes de 110 px): si no entran, van en **dos renglones** (`Subtitulo` de `MuseoUmbral.tsx` ya lo hace solo).
- **Texto de zócalos y cajas centrado ópticamente (R2, 2026-12-07):** medir el aire arriba/abajo/a los lados del texto en la caja con un still (mayúsculas y números sin descendentes quedan altos con el interlineado normal) y corregirlo.
- **Limpieza de voces (TBOW R4, 2026-12-14):** DeepFilterNet sin límite deja las voces "robóticas" y borra los efectos de sonido del montaje de la cliente (whoosh/flash en las transiciones). Usar `--atten-lim 10` (bajar el ruido, no borrarlo) y dejar el audio original en los tramos de los efectos (`src/trabajos/2026-12-14_cei_tbow-r4/limpiar_audio.py`). Antes de limpiar, ubicar los efectos midiendo el audio alrededor de cada corte.
- **Un solo cierre (TBOW R4, 2026-12-14):** si después del cierre del libro sigue otra placa, no encadenar hojeo + placa + cierre de tapa: la tapa se cierra directo sobre la última toma (`cierreFinal.directo` en `PlacasLibro.tsx`) y entra la placa.
