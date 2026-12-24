# Proyecto Remotion — Suite de producción

## Regla principal
Todo pedido de video se resuelve primero con la suite instalada en este proyecto (Remotion, ffmpeg, whisper.cpp, DeepFilterNet, MediaPipe, Google Fonts, Mixkit), eligiendo la herramienta según la tabla "Qué herramienta usar". Remotion es el eje de la composición, pero no la única opción: cada tarea va con la herramienta que mejor la resuelve. Servicios externos (ChatCut, generación con IA, etc.) solo si la suite no puede hacerlo, y preguntando antes.

## Formatos
- Composición principal: 30 fps.
- Formatos: 1920x1080 (16:9) y 1080x1920 (9:16).

## Trabajos (cómo se organiza cada pedido)
Cada pedido es un **trabajo** con ID `AAAA-MM-DD_cliente_pieza` (minúsculas, sin tildes). El mismo ID se usa en todas las carpetas:

| Dónde | Qué va |
|---|---|
| `<carpetaCrudos>/<ID>/` (fuera del proyecto, ver `herramientas.json`) | Originales tal cual llegaron (4K, etc.). Nunca se modifican |
| `public/trabajos/<ID>/crudos/` | Proxies livianos (1080p, 30 fps constantes) hechos con ffmpeg |
| `public/trabajos/<ID>/audio/` | Música preparada para este trabajo, voz limpia, efectos elegidos |
| `public/trabajos/<ID>/img/` | Imágenes propias de este trabajo |
| `public/trabajos/<ID>/datos/` | `transcripcion.json`, `clips.json`, `encuadre.json`… (se versionan) |
| `src/trabajos/<ID>/` | `TRABAJO.md` (brief, decisiones, entregas), `guion_<pieza>.md` (guion con tiempos), `composiciones.ts`, scripts propios del trabajo |
| `out/<ID>/revision/` | Hojas de contacto, stills, borradores rápidos |
| `out/<ID>/final/` | Entregas: `<pieza>_<formato>_v<N>.mp4` (p. ej. `clip-01_9x16_v2.mp4`) |
| `out/<ID>/premiere/` | Exportación a Premiere: `<pieza>_<formato>_v<N>.xml`, capa `graficos_<huella>.mov`, `medios/` |

Compartido entre trabajos:
- `public/marcas/<cliente>/` + `src/marcas/<cliente>/marca.ts`: kit de marca (logo, fotos institucionales, colores, tipografía, curvas).
- `public/biblioteca/`: música y efectos de Mixkit ya bajados (reutilizables).
- `src/plantillas/`: plantillas reutilizables (`HistoriaMarca`, …) + `comunes/piezas.tsx`.
- `public/personajes/<nombre>/` + `src/personajes/`: biblioteca de personajes animables con rig (piezas, rig, correcciones); el `.ai` original en `carpetaPersonajes` (`C:/Videos/personajes/`). Ver `src/rig/README.md`.

Reglas:
- Comandos: **`/nuevo-trabajo <cliente> <pieza> [crudos] [brief]`** abre un trabajo; **`/cerrar-trabajo <ID>`** lo cierra y archiva. **`/estado [todos]`** lista los trabajos abiertos con su última entrega y lo que falta (`node scripts/estado.mjs`). **`/a-premiere <ID>`** exporta la última versión a Premiere. **`/rig-personaje <archivo.ai> <nombre>`** suma un personaje a la biblioteca de rigs; **`/personaje-3d <nombre>`** arma su modelo 3D en Blender (mismos huesos y poses).
- **Guion audiovisual = fuente de verdad** de cada pieza: `src/trabajos/<ID>/guion_<pieza>.md` (formato en `src/trabajos/_plantilla/GUION.md`). **`/guion <ID|descripción>`** lo genera; cuando el usuario lo edita o pega una versión nueva, **`/aplicar-guion <ID>`** aplica SOLO lo que cambió (vía `git diff` del guion) y renderiza una `_vN` nueva. Si se cambia el video por otro pedido, actualizar también el guion para que siga describiendo el video real.
- Si el pedido del usuario no nombra un trabajo, preguntar si es uno nuevo o la continuación de uno existente.
- **Nunca sobrescribir un archivo de `out/<ID>/final/`**: cada cambio es una versión nueva `_vN+1`. Anotar cada entrega en `TRABAJO.md`.
- Un trabajo parecido a otro anterior se hace reutilizando su plantilla y cambiando solo los datos (textos, imágenes, duraciones, música).
- **Reels de entrevista o persona hablando** (`HablaSubtitulada`, una o dos cámaras): leer y aplicar **de entrada** `src/plantillas/HablaSubtitulada/CRITERIOS_REEL.md`, empezando por su lista de control de arranque. Cubre color y material, planos, zoom, subtítulos, gráficos, audio y efectos, tal como los fue corrigiendo el cliente. Si en un trabajo se aprende un criterio nuevo, se suma ahí.
- **Criterios por cliente:** si el cliente tiene `src/marcas/<cliente>/CRITERIOS.md` (Volto, CEI, CTPSFPC, DOCBA, Cipax), leerlo **de entrada** en cada trabajo nuevo de ese cliente y aplicar todo desde el primer borrador. Cada corrección nueva del cliente se suma ahí (no solo en la memoria local, que no viaja entre PCs).
- **Criterios generales (todos los clientes)**, aprendidos en los trabajos y aplicados desde el primer borrador:
  - **Inserts / b-roll sin sonido** siempre (proxy con `-an`, `muted`), salvo pedido contrario (DOCBA R3, 2026-10-28).
  - **Subtítulos a la par de la voz:** tiempos por palabra con alineación forzada `python scripts/alinear.py <audio> "texto" --desde s --hasta s`; no usar valles de energía ni confiar solo en el DTW de Whisper. Cada trozo entra en su primera palabra (−0,03 s).
  - **No estabilizar clips cortos por defecto** (vidstab deja un movimiento raro): probar primero sin estabilizar.
  - **Crudos de iPhone HDR** (`color_transfer` = `arib-std-b67`): proxies con tonemap HLG→SDR BT.709 (ver `src/trabajos/2026-10-29_cei_halloween/hacer_proxies.sh`). Chequear con ffprobe antes de hacer proxies.
  - **Variar gráficos:** cada placa o gráfico nuevo cambia colores (dentro de la marca), composición y animación; nunca repetir el anterior.
  - **Ortografía RAE** en todo texto en pantalla (p. ej. "abasto", "ológrafa" sin h, aunque la voz o Whisper digan otra cosa).
  - **Bloomie sobre video real:** rig 2D plano tipo motion graphic, nunca el 3D de Blender (rechazado en `2026-10-21_rastro_pau-mascota`).
  - **Material de clientes:** originales y recursos de marca en `Documents/RASTRO/Clientes/<Cliente>/` (`carpetaClientes` de `herramientas.json`); anotar la subcarpeta usada en `TRABAJO.md`.
  - **"Solo eso, nada más":** hacer únicamente el cambio pedido y avisar de los relacionados sin tocarlos.
- Remotion copia TODO `public/` en cada render: mantener solo trabajos activos; al terminar, `/cerrar-trabajo` mueve el material pesado a `<carpetaArchivo>/<ID>/`.
- IDs de composición: solo letras, números y guiones (`<cliente>-<pieza>-<variante>`); se registran en `src/trabajos/index.ts`.

## Archivos
- Todo lo que usa Remotion va dentro de `public/` y se referencia con `staticFile("trabajos/<ID>/…")`, `staticFile("marcas/<cliente>/…")`, etc.
- NUNCA abrir ni leer binarios de `public/` (videos, audio, imágenes): usar solo sus nombres.
- Rutas de las herramientas externas y de las carpetas de crudos/archivo: leer `scripts/herramientas.json` (igual en todas las PC: todo cuelga de `C:/Videos/`).
- Datos propios de cada PC (códec de borradores, hilos de Whisper, rendimiento): leer `C:/Videos/_herramientas/equipo.json` (fuera del repo).

## Código
- Valores de animación como constantes al inicio de cada archivo.
- `interpolate` siempre con `extrapolateLeft/Right: 'clamp'`.
- Tests: `npm test` (vitest, `src/**/__tests__/`). Al tocar `src/rig/` o funciones puras de plantillas, sumar o ajustar sus tests; `npm run lint` (eslint + tsc) tiene que quedar limpio.

## Render
- NUNCA hacer un render completo salvo pedido explícito. Para verificar: `npx remotion still src/index.ts <comp> out/<ID>/revision/f<N>.png --frame=N`, o una secuencia a `--scale=0.25` y una hoja de contactos en `out/<ID>/revision/`.
- **Revisión automática:** `node scripts/revisar.mjs <comp> [ID] [--desde N --hasta M] [--gl angle]` renderiza un borrador mudo chico, detecta los cuadros donde algo cambia de golpe (cortes, globos, poses, disfraces) y arma `out/<ID>/revision/revisar_<comp>.png` (en rojo los cambios bruscos). Usarlo después de cada cambio visible en vez de elegir cuadros a mano. Necesita que estén los audios/crudos de la composición en `public/`.
- Render final: `npx remotion render src/index.ts <comp> <tmp>.mp4 --crf=18` y después **`bash scripts/terminar_audio.sh <tmp>.mp4 out/<ID>/final/<pieza>_<formato>_v<N>.mp4`** (detecta y corrige el atraso de 42,7 ms que Remotion dejaba en el audio hasta la 4.0.530; desde la 4.0.531 no hace falta y no toca nada + loudnorm a -14 en dos pasadas + ebur128). Lo mismo para los borradores con audio.
- **Glitches:** después de cada borrador y antes de cada entrega, `python scripts/detectar_glitches.py <video> [--hasta-s <inicio de la placa>]` (Python del `.venv`): avisa cuadros vacíos (un solo color), congelados y flashes de 1–3 cuadros; separa los cortes y los zooms rápidos. Sale con código 1 si encuentra algo.
- **Medir cuánto cuesta un render** (para anotar en `equipo.json`): `node scripts/medir_render.mjs <comp>[:desde-hasta][:calidad] … [--gl angle]` empaqueta una vez y cronometra solo el render (los ~20 s de empaquetado de cada `npx remotion render` tapan las diferencias).
- **Mostrar un borrador en el celular** (SendUserFile, máximo 30 MB): copia liviana `-c:v libx264 -preset veryfast -crf 26 -c:a copy` en el scratchpad; el de calidad completa queda en `out/<ID>/revision/`.
- **Render largo o pesado → repartido:** `node scripts/render_partes.mjs <comp> out/<ID>/final/<…>_v<N>.mp4 --partes 4 [--cola C:/Videos/cola]`: tramos de cuadros renderizados por separado y unidos sin recodificar; el audio se renderiza entero una vez. Sin `--cola` sirve para retomar un render cortado (las partes hechas no se rehacen). Con `--cola` (carpeta compartida en red, `carpetaCola`), en la otra PC: `git pull` y `node scripts/trabajador.mjs --cola <carpeta>`; las tareas llevan el commit y el trabajador se niega si no coincide (los archivos de `public/` también tienen que estar en las dos). Verifica la cantidad de cuadros al unir. Después, el `loudnorm` de siempre sobre el archivo unido.
- Audio final normalizado a -14 LUFS (`loudnorm`) y verificado con `ebur128` (`terminar_audio.sh` hace las dos cosas).
- Premiere: después de cada render final, si la composición tiene `premiere` en `composiciones.ts`, correr **`/a-premiere <ID>`** (`node scripts/a-premiere.mjs <ID>`, en segundo plano). Genera el XML de esa `_vN` (cortes con los originales, reencuadre como keyframes, audio con niveles y fundidos) y la capa de gráficos con transparencia, que solo se vuelve a renderizar si cambió (huella de los datos gráficos + código de `src/plantillas/`). Plantillas con exportación: `MontajeMusical`. Para agregarla a otra: `src/plantillas/<X>/premiere.ts` con el formato de `src/plantillas/comunes/premiere.ts` y opción `soloGraficos` en la plantilla.

## Personajes animados (rig vectorial)
- Animar un personaje = **rig por piezas** (`src/rig/`, plantilla `PersonajeRig`), no sprites de IA: el personaje se arma con las piezas vectoriales de su `.ai` y se anima con pistas (respirar, parpadear, expresión, hablar, saludar, saltar, caminar, correr, girar, temblor, vaivén, trayecto) y **secuencias de poses clave en JSON** (`public/trabajos/<ID>/datos/`). Todo en `src/rig/README.md`.
- Personaje nuevo: `/rig-personaje`. Revisar con las hojas chicas de `out/personajes/<nombre>/` (nunca abrir el `.ai`); corregir con `src/personajes/<nombre>/mapa.json`; ajustar pivotes en el Studio (`personaje-<nombre>-editor-<vista>` → "Guardar en rig.json").
- Lip sync: **Rhubarb** (bocas desde el sonido) → pista `hablar` con `rhubarb`; `scripts/voz.mjs ... --datos public/trabajos/<ID>/datos` ya lo genera junto con la transcripción. Respaldo: transcripción de Whisper → `hablar` con `transcripcion` (reglas de letras es/en).
- **Mocap:** para que un personaje copie a una persona (gestos, cantar, bailar en el lugar), grabarla de frente y `python scripts/rig/mocap.py <video> <personaje> public/trabajos/<ID>/datos/mocap.json --control out/<ID>/revision/control.png` → pista `secuencia` (cuerpo, brazos, cabeza, ojos, mirada, giro 2,5D, boca y caras). Revisar con la hoja de control y `revisar.mjs`. Detalle en `src/rig/README.md` → Captura de movimiento.
- Efectos de sonido del personaje: `sonidos: true` en PersonajeRig (saltos, cambios de cara/disfraz, giros; `src/rig/sonidos.ts`).
- Exportar: `node scripts/rig/exportar.mjs <comp> <ID> <pieza_formato> [--mov] [--png] [--mp4]` (ProRes 4444 con alfa para Premiere/CapCut, secuencia PNG, o MP4 con fondo); versiona `_vN` y anota en `TRABAJO.md`.
- Revisar animaciones: `node scripts/rig/hoja_animacion.mjs <comp> <salida.png> --cada N` (hoja de contactos chica).
- **Modo de animación** (se define al abrir el trabajo, como el formato; queda en el brief de `TRABAJO.md`): **plano** (2D, por defecto), **2,5D** o **3D** (Three.js: `@remotion/three`; Bloomie 3D construido por código en `src/personajes/bloomie/Bloomie3D.tsx`, `estilo: "toon"` para 3 tonos planos; modelos `.glb` animados con `Modelo3D`; render con `--gl=angle`, que usa la gráfica integrada por D3D11: ~0,1–0,25 s por cuadro 1080×1920 en la i3, medido el 2026-10-04). Escenas 3D pesadas o que se revisan muchas veces: componer la capa 3D transparente aparte y guardarla con **`node scripts/capa3d.mjs <comp-capa> <ID>`** (webm con alfa en `public/trabajos/<ID>/cache3d/`, se reusa mientras no cambie la huella; la final la monta con `<OffthreadVideo transparent>`).
- **Receta 2,5D** (sin software extra; detalle en `src/rig/README.md` → 2,5D):
  1. Si hay material real, medir primero la **dirección de la luz** con un recorte chico de la escena (sombras de muebles, lado iluminado de las caras) y anotarla en el brief.
  2. Volumen: `luz` por pieza con ese ángulo (intensidad ~0,85). Giros: `yaw` hasta **±0,65** (más se nota que es plano); para mirar a alguien, `yaw` + `mirada`.
  3. Integración: sombra de contacto + sombra proyectada (silueta achatada hacia el lado contrario a la luz) y entrada en perspectiva (más chico y más arriba en el piso cuanto más lejos).
  4. Gráficos: globos con `giro3d` y stickers con `volumen`.
  5. Sobre **video real**: no se mueve la cámara ni se hace zoom (no se modifica el video): la profundidad la pone el personaje. **Si la cámara del video se mueve** (en mano), anclar el personaje con seguimiento: `python scripts/seguimiento.py <video> datos/seguimiento.json --punto x,y` (x,y = donde pisa) → prop `seguimiento` de PersonajeRig.
  5b. **Detrás de cosas o personas:** `python scripts/mascaras.py <video> crudos/<n>_persona.webm` (recorte de personas) o `python scripts/profundidad.py <video> revision/prof.mp4 --recorte crudos/<n>_cerca.webm --punto x,y` (todo lo más cercano que donde pisa el personaje) → `DetrasDePersona` (`src/plantillas/comunes/`): fondo, personaje/texto, y el recorte encima.
  6. Revisar con una hoja de cuadros clave antes del borrador; comparar con la muestra `personaje-<nombre>-muestra-25d`.
- **Carteles, subtítulos y globos nunca pisan a los personajes** (regla de la suite): ubicarlos con `ubicarCartel` de `src/plantillas/comunes/zonaSegura.ts`, con las cajas de `cajasEnPose` (`src/rig/cajas.ts`: cuerpo y cabeza con pelo y gorro, en la pose de cada cuadro) muestreadas durante todo el tiempo que se ve el cartel. Margen de seguridad sobre las cabezas (`MARGEN_CABEZA`); primero intenta no pisar tampoco brazos levantados, si no entra respeta solo las cabezas. Como máximo 2 renglones por cartel con letra legible (≥ 34 px en 1080 de ancho): las frases largas se parten en varios carteles (`partirEnCarteles`). Ya lo usa `ExplicacionGeometrica`, que además resalta palabra por palabra si la línea trae `palabras` con tiempos (Whisper alineado al guion: `tiempos_palabras.mjs` del trabajo de Pitágoras) y pinta las palabras clave con `resaltar` (p. ej. "hipotenusa" del color de su lado).
- **Personajes por poses de cuerpo entero (stop motion, sin articulaciones):** alternativa al rig cuando se pide un estilo limpio sin uniones (canal "Los Amigos Mat"). Una hoja PNG con N poses completas a la misma escala (pedirla con `src/trabajos/2026-10-08_los-amigos-mat_teorema-pitagoras/PROMPT_POSES.md`) → `python scripts/rig/importar_poses.py <nombre>` (lee `src/personajes/<nombre>/poses.json`: hoja, filas, nombres; recorta, alinea por los pies, saca la boca dibujada y guarda la caja de la cabeza; revisión en `out/personajes/<nombre>/hoja_poses.png`) → `PersonajePoses` (`src/rig/PersonajePoses.tsx`): pose entera + bocas A–F del kit encima + "pop" al cambiar de pose. En `ExplicacionGeometrica`: `modo: "poses"`, `poseDeGesto` (gesto de cada línea → pose) y `posesExtra` (p. ej. saludo final). No se mezclan piezas articuladas. Poses intermedias (`movimiento.caminos`: cada gesto entra y sale por sus pasos, 3 cuadros por imagen) sí suavizan; **no** alternar variantes de la pose de espera (neutra B/C) para un "temblor": dibujadas por IA no están alineadas al píxel y el personaje queda saltando (probado en la v5 de Pitágoras). Color de piel: `python scripts/rig/tono_piel.py <nombre> <#rrggbb> <sufijo>` recolorea la piel turquesa del kit (conserva sombras) en `poses_<sufijo>/` → `piel: "<sufijo>"` en el personaje (Pitágoras: Benja `clara` #E8B98F, Sofi `media` #C68B5E). Para que no queden estáticos, `PersonajePoses` mece la imagen entera de forma continua (`src/rig/vaiven.ts`: balanceo <1° sobre los pies, peso de lado y respiración), siempre la misma imagen.
- **En personajes por piezas, la ropa tapa todas las articulaciones** (hombros, codos, muñecas, caderas, tobillos): mangas largas y puños (o la piel pintada de térmica con `mangaLarga` en `mapa_png.json`), la prenda de más arriba encima de la de más abajo y la mano dentro del puño. Revisar cada gesto en primer plano antes de entregar.
- **Globos de diálogo** (`src/plantillas/comunes/historieta.tsx`), reglas aprendidas:
  - Un globo termina de irse **antes** de que aparezca el siguiente (calcular `queda` por frase con `duracionGlobo`); si dos frases van pegadas y no da el tiempo, se separan las frases, nunca se encima un globo con otro.
  - La colita apunta a la boca sin cruzar ojos ni cara: el globo va a la altura de la boca, del lado libre.
  - Nunca tapar caras, la cámara ni lo que las personas estén armando: verificarlo en la hoja de cuadros clave (incluidos los cuadros de cambio de globo).
- **Desenfoque de movimiento** (`src/plantillas/comunes/Desenfoque.tsx`, sobre `@remotion/motion-blur`): `desenfoque: true` (borroso realista) o `{ modo: "estela" }` (copias tipo dibujo animado) en `PersonajeRig`, en los personajes de `ExplicacionGeometrica` (rig y poses), en `Logo3D` y en la muestra 3D; `desenfoqueEntrada` en `HistoriaMarca`, `MontajeMusical` y `ExplicacionGeometrica` (los carteles entran y salen con blur y quietos quedan nítidos). Reglas: **solo en tramos rápidos** (`tramosRapidos`: más de 8 px por cuadro, automático), **nunca sobre el fondo, el video (`OffthreadVideo`) ni el audio** (se repetiría el sonido), **sin cruzar cortes**. Lo que se desenfoca calcula su cuadro adentro (`<PorCuadro>`). Borrador con `--props='{"calidad":"borrador"}'` (5 muestras; la final, 10). Costo, solo en los tramos con blur (i3, 1080×1920, medido el 2026-10-23 con `scripts/medir_render.mjs`): rig 2D 0,20 s/cuadro sin blur → 0,25 s borrador → 0,49 s final, estela 0,22 s; 3D con `--gl=angle` 0,18 → 0,30 s (`motionBlurVelocidad` en `equipo.json`). Detalle y ejemplos en `src/rig/README.md` → Desenfoque de movimiento.
- Si se pide "una secuencia de N posiciones" de un personaje de la biblioteca: escribir las poses clave en JSON (no pedir imágenes a una IA); para usarla como sprites, composición de N cuadros + `--png`.

## Herramientas
- ffmpeg: build **completo** del sistema (Gyan.FFmpeg full, instalado con winget; versión en `equipo.json`). Se usa por el acceso fijo `C:/Videos/_herramientas/ffmpeg/bin/` (junction a la carpeta de winget), así la ruta de `herramientas.json` (`ffmpeg`, `ffprobe`) no depende del usuario ni de la versión.
  - PowerShell: `ffmpeg` / `ffprobe` funcionan directo. **Git Bash no ve los alias de winget**: usar la ruta de `herramientas.json` o anteponer su carpeta al PATH.
  - Tras `winget upgrade --id Gyan.FFmpeg` la carpeta de winget cambia: rehacer el junction (ver `C:/Videos/_herramientas/README.txt`).
  - Tiene todos los filtros: `ebur128` (medir LUFS), `loudnorm`, `lut3d`, `silencedetect`, `sidechaincompress`, `xfade`, `drawtext`, `subtitles`, `arnndn`, `filter_complex`.
  - Proxies y borradores: el códec de `codecBorrador` en `equipo.json` (depende de la PC: `h264_qsv -global_quality 23` en la notebook Intel con Quick Sync; `libx264 -preset veryfast -crf 20` en la PC AMD Ryzen de 16 hilos, igual de rápido que AMF y con archivos más chicos). Entregas finales: `-c:v libx264 -crf 18 -preset slow`.
  - Medir volumen: `ffmpeg -i x.wav -af ebur128=peak=true -f null -`. Normalizar: `-af loudnorm=I=-14:TP=-1.5:LRA=11`.
  - **`drawtext` se cuelga en esta PC** (Fontconfig sin configuración → segmentation fault): las hojas de contacto van sin texto. Para medir dónde están las cabezas y ubicar gráficos: `drawgrid=w=1080:h=200:t=3:c=red@0.8` (una línea cada 200 px) sobre cuadros de cada plano.
  - `npx remotion ffmpeg` queda solo como respaldo: le faltan filtros (`ebur128`) y rompe los `filter_complex` desde Git Bash.
- Whisper: **`node scripts/transcribir.mjs <audio|video> <salida.json> [--prompt "Odoo, Tango"]`**. Usa el modelo `modeloWhisper` de `herramientas.json` (`large-v3-turbo-q8_0`), idioma `es` (otro con `--idioma en`), tiempos por palabra con DTW y todos los hilos (`hilosWhisper` de `equipo.json`). Salta los silencios largos con ffmpeg y devuelve cada palabra a su tiempo real: en crudos con pausas tarda la mitad. Velocidad: ~2,8x el tiempo real en la i3 con pausas (antes ~10x); en la Ryzen 7, menos de 1x. Si el audio es largo, correrlo en segundo plano.
  - NO usar el `--vad` de whisper-cli: los tiempos por palabra quedan en la línea de tiempo sin silencios (desfasados).
  - Whisper omite muletillas ("eh", "este"): para detectarlas, mirar los huecos entre palabras, no el texto.
  - No hay GPU NVIDIA en ninguna notebook (2026-09-29): whisper.cpp corre en CPU con el binario oficial.
  - Versión 1.9.6 en `C:/Videos/_herramientas/whisper.cpp-1.9.6/` (una carpeta por versión; la activa la dice `herramientas.json`). Se instala con `instalar-whisper.mjs`, no con `installWhisperCpp` de Remotion: desde la 1.9.3 los binarios de Windows están en el "nightly" que enlaza cada versión.
- Blender 5.2 LTS portable (`blender` de `herramientas.json`, en `C:/Videos/_herramientas/blender/`): siempre `-b --factory-startup --python-exit-code 1 -P <script> -- <args>`. Scripts en `scripts/blender/` (modelo desde el rig, poses, render Eevee, hoja de giro). Eevee ~1,5–2 s por cuadro 1080×1920 en la i3.
- Piper TTS (voz sintética local, gratis, sin internet): `python -m piper_tts -m C:/Videos/_herramientas/modelos-piper/<voz>.onnx -f salida.wav` (texto por stdin; Python del `.venv`). Voces bajadas: `en_US-hfc_female-medium`, `en_US-amy-medium`, `en_US-kristin-medium`; otras con `python -m piper_tts.download_voices --data-dir C:/Videos/_herramientas/modelos-piper <voz>`. Voz de nene: subir el tono con ffmpeg `rubberband=pitch=1.35:formant=shifted`. Ejemplo: `src/trabajos/2026-10-01_claudio_bloomie/preparar_voz.sh` (voz + Whisper `--idioma en` para sincronizar boca y texto).
  - **Atajo: `node scripts/voz.mjs "texto" <salida.wav> [--voz es_MX-claude-high] [--nene] [--velocidad 1.1]`** → Piper + recorte de silencios + -14 LUFS (medido con ebur128) + tiempos por palabra con Whisper en `<salida>.json`. Voces en español: `es_AR-daniela-high` (default, `vozPiperEs`), `es_MX-claude-high`. Piper no lee bien `¡¿` (el script los saca) y a veces acentúa mal el voseo ("alcanzás"): escuchar y, si hace falta, reescribir la palabra.
- **Edge TTS** (voces neuronales de Microsoft, gratis, sin clave, **necesita internet**; paquete `edge-tts` del `.venv`): mismo atajo, con una voz que termina en `Neural`: `node scripts/voz.mjs "texto" salida.wav --voz es-AR-ElenaNeural [--velocidad 1.06] [--tono-edge +12Hz]`. Voces argentinas: `es-AR-ElenaNeural` (femenina), `es-AR-TomasNeural` (masculina); lista: `edge-tts --list-voices`. Pronuncia bien tildes, voseo y palabras como "ángulo" (Piper `es_AR-daniela` dice "ámbulo"). Si da error 403, actualizar el paquete (el 2026-12-24 Microsoft ya rechazaba la 7.2.8; la 7.4.2 anda). Usa el servicio de lectura en voz alta de Edge con una librería no oficial: Microsoft no lo ofrece formalmente para uso comercial; para un canal monetizado, evaluar Azure TTS (pago) o ElevenLabs. Usado en `2026-10-08_los-amigos-mat_teorema-pitagoras`.
- Rhubarb Lip Sync (`rhubarb` en `herramientas.json`): **`node scripts/lipsync_rhubarb.mjs <audio> <salida.json> [--texto "frase"|archivo] [--ingles]`** → bocas A–H/X desde el sonido (reconocedor `phonetic`, sirve para español). ~2 s para 4 s de voz.
- RIFE (`rife`, Vulkan): **`node scripts/camara_lenta.mjs <video> <salida> --factor 2|4 [--desde s --hasta s] [--modo lento|fluido] [--escala 0.5]`** inventa cuadros intermedios (cámara lenta suave o 30→60 fps). Lento en la i3 (~1,2 s por cuadro 1080p): recortar al tramo que se usa.
- Real-ESRGAN (`realesrgan`, Vulkan): **`node scripts/subir_resolucion.mjs <imagen|video> <salida> [--x 2|4] [--anime] [--ancho 1920]`** para fotos viejas, logos chicos o 720p. Video ~2 s por cuadro en la i3: solo tramos cortos.
- Pulsos de la música (librosa del `.venv`): **`python scripts/pulsos.py <audio> public/trabajos/<ID>/datos/pulsos.json`** → bpm, `pulsos`, `compases`, `golpes`, `energia`. Para cortar al ritmo en `MontajeMusical`: `ajustarAlPulso(tomas, pulsos.compases)` de `calculos.ts` en `composiciones.ts` (también vale para Premiere).
- DeepFilterNet: `deepFilter.exe <entrada.wav> -o <carpeta>` (Python 3.11 del `.venv` compartido).
- MediaPipe: Tasks API (`FaceDetector`) con el modelo `blaze_face_short_range.tflite`; además `pose_landmarker_full.task`, `face_landmarker.task` (mocap) y `selfie_multiclass_256x256.tflite` (recorte de personas: `scripts/mascaras.py`, ~0,2 s/cuadro; las piernas oscuras sobre fondo oscuro salen irregulares).
- Profundidad: Depth Anything V2 **Small** (`modeloProfundidad`, onnxruntime en CPU, Apache-2.0; las variantes Base/Large NO son de uso comercial): `python scripts/profundidad.py <imagen|video> <salida> [--cada 3] [--recorte x.webm --punto x,y]`. ~3–4 s por cuadro 1080×1920 en la i3: usar `--cada` y tramos cortos. Fotos con movimiento 2,5D: mapa de la foto → `FotoProfundidad` (`src/plantillas/comunes/`).
- Borrar una persona del video: LaMa (`modeloLama`, big-lama ONNX de Carve, Apache-2.0, onnxruntime en CPU): **`python scripts/limpiar_persona.py <video> <esqueleto.json> <seguimiento.json> <salida.mp4> [--guitarra derecha] [--control png]`**. Hace un fondo limpio una sola vez, lo mueve con la cámara y lo pega solo donde estaba la persona (el resto del video queda original, con su movimiento). El relleno queda quieto: sirve si un personaje tapa el hueco. ~6 min para 19 s en la i3. **`--nivel 1.5`** (recomendado si hay plantas o agua detrás): el relleno se mece con el movimiento de lo que lo rodea (flujo óptico DIS), ~13 min. `--nivel 2` = ProPainter (`propainter` en `herramientas.json`, licencia NO comercial): horas en la i3, solo en la Ryzen y para trabajos personales.
- Seguimiento de cámara (OpenCV): `python scripts/seguimiento.py <video> <salida.json> --punto x,y [--caja 240]` (sin `--caja`: movimiento de la cámara; con `--caja`: un objeto). 6 s en ~2 s.
- Color: LUTs `.cube` en `C:/Videos/_herramientas/luts`, aplicar con `-vf lut3d=archivo.cube`.
- **Biblioteca de audio** (`node scripts/audio.mjs`, música y efectos de cualquier fuente; la principal desde 2026-12-04). Las editoras eligen **a oído** en Pixabay (o YouTube Audio Library / Freesound CC0) y sueltan el archivo, sin renombrar, en la **bandeja** (`bandejaAudio` de `herramientas.json`, `C:/Videos/bandeja_audio/`): subcarpeta de estilo `acustico/ lofi/ indie-pop/ cinematografico/`, o `efectos/`. Opcional: arrastrar el link del navegador a la misma carpeta (`.url`) para guardar el link exacto. Pixabay NO tiene API de música y prohíbe bajar en forma automática: la elección y la descarga son siempre manuales.
  - `importar`: copia a `carpetaBibliotecaAudio` (`C:/Videos/biblioteca-audio/`, **fuera de `public/`**), registra fuente, link, licencia, sha256, estilos y bpm (`pulsos.py`) en `public/biblioteca/REGISTRO-audio.json` (versionado) y regenera `catalogo.html` (escuchar, filtrar por estilo, favoritos y en qué trabajos se usó). Los originales pasan a `_importados/<fecha>/`.
  - `usar <id> <trabajo> --duracion s|--video v.mp4 [--final|--inicio|--desde s]` → `public/trabajos/<ID>/audio/musica_<nombre>.wav` (tramo, fundidos, -14 LUFS con ganancia fija + limitador) y `datos/pulsos_musica_<nombre>.json` (pulsos y compases del tramo, para `ajustarAlPulso`). Por defecto termina con el **final real del tema**. Anota el tema y su licencia en `TRABAJO.md` y **avisa si el tema ya se usó para el mismo cliente o en los últimos 60 días** (que no suene "muy usada").
  - `musicalizar <video.mp4> <id> [<id2> <id3>]` → copias del video con cada música debajo de la voz en `out/<ID>/revision/`, para comparar opciones en el celular sin rehacer el render: detecta dónde hay voz (`silencedetect`), deja la música 16 dB bajo la voz mientras habla y 8 dB en las pausas, con rampas de 0,3 s, y el total a -14 LUFS.
  - `listar [estilo] [--favoritos] [--bpm 80-110]`, `favorito <id>`, `estilo <id> lofi,acustico`, `nota <id> "…"`, `licencia <id> "…"`, `verificar` (archivos faltantes en esta PC con su link para volver a bajarlos, o cambiados).
  - Los audios no se versionan: en otra PC, `verificar` lista lo que falta con su link (bajarlo a mano a la bandeja e `importar`, que lo reconoce por el mismo id).
  - Efectos: **Sonniss GDC** (paquetes gratis, profesionales, uso comercial sin atribución; no redistribuir sueltos ni usarlos para entrenar IA) descomprimidos en `C:/Videos/biblioteca-audio/sfx/sonniss/`. La descarga es manual desde https://sonniss.com/gameaudiogdc (la página tiene verificación anti-bots). `sfx indexar` (una vez por paquete nuevo), `sfx buscar <términos>` (acepta castellano: "golpe", "transición", "puerta madera"; arma `tmp/sfx-busqueda.html` para escucharlos) y `sfx usar <n> <trabajo>` → `public/trabajos/<ID>/audio/sfx_<nombre>.wav` (queda en el registro con su licencia).
    - **`sfx oir "<descripción en inglés>" [--hasta-s 4] [--en golpe]`** ordena por cómo **suenan** y no por el nombre, con Earshot (`earshotPython` de `herramientas.json`; entorno propio en `C:/Videos/_herramientas/earshot/`, sin internet). Describir el sonido, no la función: "a short dull thud", "a fast airy whoosh". Misma lista numerada y página para escuchar que `buscar`; después `sfx usar <n>`. Tras sumar un paquete: `sfx indexar` y `sfx oir` sin texto (escucha solo lo nuevo). Es una preselección: elige una persona a oído.
  - **Openverse** (buscador de material libre; **solo CC0**, sin Jamendo): `openverse buscar <inglés> [--img] [--hasta-s 5]` → lista + `tmp/openverse-busqueda.html`; `openverse bajar <n>` (sonido → `sfx/openverse/` y registro, después `sfx usar`; imagen → `--trabajo <ID>`, va a su `img/` y a `public/biblioteca/REGISTRO-imagenes.json`). Antes de bajar vuelve a verificar la licencia. Para cuando Sonniss no tiene el sonido (puertas, objetos, ambientes cotidianos). Límites: **10 búsquedas por día** sin cuenta (las repetidas salen de la caché); los sonidos de Freesound llegan como MP3 128k (el original se baja a mano, con cuenta, desde el link del registro). CC0 no cubre la imagen de personas, marcas u obras que se vean en una foto. Bajar de a uno y elegido, nunca en lote.
- Mixkit (música y efectos gratis, de Envato; **respaldo** desde 2026-12-04: catálogo chico y muy "corporativo"): `node scripts/mixkit.mjs`.
  - Buscar: `buscar <términos>` · `buscar mood:<estado>` · `buscar genero:<género>` · `buscar tag:<etiqueta>` · `buscar --sfx <términos>`. Leer `tmp/mixkit-busqueda.json` (id, título, autor, etiquetas, duración) y proponer 2-3 opciones con su razón antes de bajar.
  - Descargar: `bajar <id>` (música → `public/biblioteca/musica/mixkit/`) o `bajar <id> --sfx` (efectos → `public/biblioteca/sfx/mixkit/`). Registra la licencia y el `sha256` en `public/biblioteca/LICENCIAS-mixkit.json`; una re-descarga compara el hash y avisa si Mixkit cambió el archivo.
  - Verificar la biblioteca local contra los hashes (sin red): `node scripts/mixkit.mjs verificar`.
  - Para usar un tema en un trabajo: recortarlo, darle fundidos y normalizarlo con ffmpeg a `public/trabajos/<ID>/audio/` (ejemplo: `src/trabajos/2026-09-28_rastro_historia-ig/preparar_musica_15s.sh`).
  - Los términos de Mixkit PROHÍBEN descargas masivas con scripts: solo 1 búsqueda o 1 descarga por ejecución, de temas elegidos; nunca bajar en lote ni en bucle.
  - Estados de ánimo útiles (mood:): uplifting, happy, relaxing, dreamy, epic, energetic, romantic, sad. Géneros (genero:): corporate, ambient, hip-hop, jazz, funk, pop, rock, electronica, cinematic, lofi.

## Qué herramienta usar
| Tarea | Herramienta |
|---|---|
| Convertir formato, fps constante, cortar sin gráficos | ffmpeg |
| Cámara lenta suave / subir fps | RIFE (`scripts/camara_lenta.mjs`) |
| Desenfoque de movimiento (motion blur, estela) | `DesenfoqueMovimiento` / prop `desenfoque` (personajes, Logo3D) o `desenfoqueEntrada` (carteles); Blender: `render.mjs --motion-blur` |
| Subir resolución (fotos viejas, logos chicos, 720p) | Real-ESRGAN (`scripts/subir_resolucion.mjs`) |
| Cortes o animaciones al ritmo de la música | librosa (`scripts/pulsos.py`) → `ajustarAlPulso` |
| Motion graphics al compás (títulos con máscara y blur vertical, camera punch, personaje que habla, CTA con resorte) | plantilla `MotionGraphicRitmo` (títulos: `comunes/TituloMascara.tsx`). Ejemplo: `2026-10-20_claudio_motion-graphic-prueba` |
| Proxies / borradores rápidos | ffmpeg con `codecBorrador` de `equipo.json` |
| Aplicar color (LUT) | ffmpeg `lut3d` |
| Normalizar volumen (-14 LUFS) / medirlo | ffmpeg `loudnorm` / `ebur128` |
| Hojas de contacto, revisar frames | ffmpeg `filter_complex` (tile/hstack) o Pillow del `.venv` |
| Limpiar ruido de voz | DeepFilterNet |
| Transcribir, tiempos por palabra | whisper.cpp |
| Silencios y muletillas | whisper.cpp (huecos entre palabras) → Remotion corta |
| Elegir fragmentos | leer la transcripción (texto, nunca el video) → candidatos en `public/trabajos/<ID>/datos/candidatos.json` → **`scripts/hoja_fragmentos.py <ID>`** (Python del `.venv`): alertas de desenfoque, brillo y caras + hoja en `out/<ID>/revision/`; descartar los que tengan alertas y recién ahí proponer → `clips.json` |
| Cuadros vacíos, congelados o flashes en un render | `scripts/detectar_glitches.py` (después de cada borrador) |
| Audio final de un render de Remotion (desfase del AAC + -14 LUFS) | `scripts/terminar_audio.sh` |
| Verificar que la suite funcione (tras instalar o actualizar) | `node scripts/verificar-suite.mjs [--rapido]` |
| Posición del sujeto para 9:16 | MediaPipe → `public/trabajos/<ID>/datos/encuadre.json` |
| Texto / personaje detrás de una persona | `scripts/mascaras.py` → `DetrasDePersona` |
| Reemplazar a una persona filmada por un personaje 3D (que no asome nada) | `scripts/rig/esqueleto.py` (puntos en px) → `Robot3D` (`src/personajes/robot/`) encima de `scripts/limpiar_persona.py` (persona borrada con LaMa). Ejemplo: `2026-10-06_claudio_cantando-como-robot` |
| Personaje detrás de objetos del video (oclusión) | `scripts/profundidad.py --recorte --punto` → `DetrasDePersona` |
| Foto fija con movimiento de cámara 2,5D | `scripts/profundidad.py foto.jpg foto_prof.png` → `FotoProfundidad` |
| Personaje anclado a la escena con cámara en mano | `scripts/seguimiento.py` → prop `seguimiento` de PersonajeRig |
| Reencuadre, subtítulos, títulos, gráficos, transiciones, ducking, render | Remotion (plantillas de `src/plantillas/`) |
| Pasar la edición a Adobe Premiere | `/a-premiere` (`scripts/a-premiere.mjs`: XML de Final Cut 7 + capa ProRes 4444) |
| Animar un personaje (moverlo, hablar, secuencias de poses) | rig vectorial: `src/rig/` + plantilla `PersonajeRig`; personaje nuevo con `/rig-personaje`. Sin articulaciones (stop motion): kit de poses de cuerpo entero → `scripts/rig/importar_poses.py` → `PersonajePoses` |
| Que el personaje copie los movimientos de una persona filmada | `scripts/rig/mocap.py` (MediaPipe) → pista `secuencia` |
| Boca del personaje sincronizada con una voz | Rhubarb (`scripts/lipsync_rhubarb.mjs` o `scripts/voz.mjs`) → pista `hablar` con `rhubarb` |
| Animación 2,5D (volumen, giros ¾, sombras, perspectiva) | rig + `luz` / `yaw` / sombra proyectada / `giro3d` (receta en "Personajes animados" y `src/rig/README.md`) |
| Personaje 3D de calidad (escena pesada, luz real) | Blender portable: `/personaje-3d` → `scripts/blender/render.mjs` (mismas pistas que el 2D, cara del rig como textura) → capa con alfa |
| Animación 3D | `@remotion/three` + modelo por código (`Bloomie3D.tsx`) o `.glb` animado (`src/plantillas/comunes/Modelo3D.tsx`: clips por nombre, sincronizados con el cuadro); render `--gl=angle` |
| Logo de marca en 3D (entrada / cierre) | `scripts/vectorizar_logo.py logo.png logo.svg` → plantilla `Logo3D` (giro, caída o armado por piezas; textura del PNG al frente) |
| Capa 3D que se reusa entre renders | `scripts/capa3d.mjs` (caché por huella) |
| Separar las piezas de un personaje del `.ai` | `scripts/rig/extraer_rig.py` (PyMuPDF) |
| Personaje con transparencia para CapCut / Premiere | `scripts/rig/exportar.mjs --mov` (ProRes 4444) o `--png` |
| Tipografías | `@remotion/google-fonts` |
| Música de fondo | 1º biblioteca de audio: Pixabay elegido a oído por las editoras → bandeja → `scripts/audio.mjs importar` → `usar` (preparada en `public/trabajos/<ID>/audio/`); 2º Mixkit; 3º música compuesta por código |
| Comparar 2-3 músicas sobre un video ya hecho (con la voz) | `scripts/audio.mjs musicalizar` → `out/<ID>/revision/` |
| Efectos de sonido (whoosh, click, pop, transiciones, foley, ambientes) | 1º Sonniss GDC (`scripts/audio.mjs sfx oir` por cómo suena, `sfx buscar` por nombre, `sfx usar`); 2º Openverse CC0 (`scripts/audio.mjs openverse buscar`); 3º Pixabay o Freesound CC0 por la bandeja (`efectos/`); 4º Mixkit `--sfx` |
| Foto libre para un trabajo (lugar, objeto) | Openverse CC0 (`scripts/audio.mjs openverse buscar --img`) |
| Recortar música a la duración del video, fundidos | Remotion `<Audio trimBefore volume>` o ffmpeg `atrim`/`afade` + `loudnorm` |
| Voz de personaje / locución sintética | `scripts/voz.mjs`: Edge TTS (voz `…Neural`, más natural, gratis, con internet) o Piper (local, sin internet); ChatCut si hace falta más naturalidad (preguntar antes: consume créditos) |
| Sprites o poses de un personaje con IA generativa | solo si el rig no puede (pose imposible con piezas rígidas); preguntar antes |
| Avatar, doblaje, música generada, stock | ChatCut (preguntar antes: consume créditos) |
| Duda entre dos opciones | la más rápida y barata en tokens; si afecta la calidad final, preguntar |

## Música
- Fuente principal (desde 2026-12-04): **Pixabay Music elegida a oído** por las editoras (Mixkit sonaba muy corporativo, artificial y repetido). Licencia de contenido de Pixabay: uso comercial sin atribución; no se puede revender ni redistribuir el tema suelto; algunos autores lo registran en Content ID (si YouTube reclama, el link y la fecha del registro sirven de prueba). Todo queda en `public/biblioteca/REGISTRO-audio.json`.
- Estilos de la biblioteca: acústico/orgánico, lo-fi/chill, indie/pop con energía, cinematográfico/emotivo.
- Alternativas: YouTube Audio Library (filtrar "sin atribución"), Mixkit (`LICENCIAS-mixkit.json`), música compuesta por código (`src/trabajos/2026-09-28_rastro_historia-ig/musica_rastro.py`).
- **No usar:** Jamendo (gratis solo no comercial), Bensound y Uppbeat gratis (piden crédito), Free Music Archive sin revisar cada licencia, la API de Freesound (gratis solo para uso no comercial; desde la web y solo CC0 sí).
- **No repetir:** el registro guarda cada uso por trabajo; `usar` avisa si el tema ya sonó para el mismo cliente o en los últimos 60 días.
- Mezcla: música de fondo a -14 LUFS si va sola; si hay voz, la música ~12-18 dB por debajo (ducking en Remotion). Verificar con `ebur128`.
