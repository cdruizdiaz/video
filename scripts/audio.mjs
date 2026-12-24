// Biblioteca de música y efectos de cualquier fuente (Pixabay, YouTube Audio Library, Freesound CC0, Sonniss…).
//
// Las editoras eligen la música A OÍDO en Pixabay y la sueltan en la bandeja; la suite hace el resto:
// registra la licencia, mide el ritmo, la recorta a la duración del video, la mezcla bajo la voz y avisa si se repite.
//
//   Bandeja (herramientas.json → bandejaAudio, C:/Videos/bandeja_audio/):
//     acustico/ lofi/ indie-pop/ cinematografico/   música, con su estilo (o en la raíz, sin estilo)
//     efectos/                                       efectos de sonido sueltos (Pixabay, Freesound CC0…)
//   El MP3 va con el nombre que le pone Pixabay (autor-titulo-id.mp3): de ahí salen autor, título e id.
//   Opcional: arrastrar el link desde la barra del navegador a la misma carpeta (crea un .url) → queda el link exacto.
//
//   Biblioteca (herramientas.json → carpetaBibliotecaAudio, C:/Videos/biblioteca-audio/, FUERA de public/ porque
//   Remotion copia public/ en cada render): musica/<fuente>/, sfx/<fuente>/ (Sonniss va en sfx/sonniss/).
//   Registro versionado: public/biblioteca/REGISTRO-audio.json (licencia, link, sha256, bpm, estilos, usos por trabajo).
//
// Comandos (desde la raíz del proyecto):
//   node scripts/audio.mjs importar [--fuente pixabay|youtube|freesound|otra]   procesa la bandeja
//   node scripts/audio.mjs listar [estilo|texto] [--favoritos] [--bpm 80-110] [--sfx]
//   node scripts/audio.mjs catalogo                         regenera catalogo.html (escuchar y filtrar en el navegador)
//   node scripts/audio.mjs usar <id> <trabajo> --duracion s|--video v.mp4 [--final|--inicio|--desde s]
//                          [--fundido-entrada s] [--fundido-salida s] [--lufs -14] [--nombre x]
//        → public/trabajos/<trabajo>/audio/musica_<nombre>.wav + datos/pulsos_musica_<nombre>.json (pulsos ya corridos)
//   node scripts/audio.mjs musicalizar <video.mp4> <id> [<id2> <id3>] [--trabajo ID] [--final|--inicio|--desde s]
//                          [--bajo-voz -16] [--sin-voz]
//        → una copia del video con cada música debajo de la voz (ducking), para comparar en out/<ID>/revision/
//   node scripts/audio.mjs favorito <id> [--quitar] · estilo <id> lofi,acustico · nota <id> "texto" · licencia <id> "texto"
//   node scripts/audio.mjs sfx indexar                      indexa C:/Videos/biblioteca-audio/sfx/** (Sonniss, etc.)
//   node scripts/audio.mjs sfx buscar <términos> [--max 20] [--hasta-s 3]   (acepta castellano: "golpe", "viento"…)
//        → lista numerada + tmp/sfx-busqueda.html para escucharlos
//   node scripts/audio.mjs sfx oir "<descripción en inglés>" [--max 20] [--hasta-s 3] [--en <términos>]
//        → ordena por cómo SUENAN (Earshot), no por el nombre: "a short dull thud"; --en limita a lo que da buscar
//        (la primera vez escucha toda la biblioteca y lo guarda; sin descripción, solo eso)
//   node scripts/audio.mjs sfx usar <n|ruta> <trabajo> [--nombre x]   → public/trabajos/<trabajo>/audio/sfx_<nombre>.wav
//   node scripts/audio.mjs openverse buscar <términos en inglés> [--img] [--hasta-s 5] [--max 20]
//        → sonidos (o imágenes con --img) SOLO CC0; lista numerada + tmp/openverse-busqueda.html.
//        Sin cuenta hay 10 búsquedas por día: las repetidas salen de tmp/openverse-cache/ y no gastan
//   node scripts/audio.mjs openverse bajar <n> [--trabajo ID]
//        → sonido: a la biblioteca (sfx/openverse/) y al registro; después  sfx usar  como cualquier efecto
//        → imagen: a public/trabajos/<ID>/img/ (--trabajo obligatorio) y a public/biblioteca/REGISTRO-imagenes.json
//   node scripts/audio.mjs verificar                        archivos faltantes o cambiados (sha256), sin red
import { execFileSync, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  ESTILOS,
  LICENCIAS,
  avisosDeUso,
  elegirTramo,
  expresionDucking,
  fuenteDeUrl,
  idDeUrlPixabay,
  leerAccesoDirecto,
  leerNombrePixabay,
  openverseSirve,
  puntajeEfecto,
  resumirOpenverse,
  slug,
  terminosDeBusqueda,
  tramosDeVoz,
} from "./audio/biblioteca.mjs";

const RAIZ = process.cwd();
const leerJson = (f, def) => {
  try {
    return JSON.parse(fs.readFileSync(f, "utf8"));
  } catch {
    return def;
  }
};
const HERR = leerJson(path.join(RAIZ, "scripts/herramientas.json"), {});
const FFMPEG = HERR.ffmpeg ?? "ffmpeg";
const FFPROBE = HERR.ffprobe ?? "ffprobe";
const PYTHON = HERR.python ?? "python";
// Las variables AUDIO_* permiten probar con carpetas temporales sin tocar la biblioteca real.
const BIB = process.env.AUDIO_BIB ?? HERR.carpetaBibliotecaAudio ?? "C:/Videos/biblioteca-audio";
const BANDEJA = process.env.AUDIO_BANDEJA ?? HERR.bandejaAudio ?? "C:/Videos/bandeja_audio";
const REGISTRO = process.env.AUDIO_REGISTRO ?? path.join(RAIZ, "public/biblioteca/REGISTRO-audio.json");
const INDICE_SFX = path.join(BIB, "sfx/indice.json");
const BUSQUEDA_SFX = path.join(RAIZ, "tmp/sfx-busqueda.json");
const REGISTRO_IMG = path.join(RAIZ, "public/biblioteca/REGISTRO-imagenes.json");
const BUSQUEDA_OV = path.join(RAIZ, "tmp/openverse-busqueda.json");
const CACHE_OV = path.join(RAIZ, "tmp/openverse-cache");
const API_OV = "https://api.openverse.org/v1";
const MAX_DESCARGA_MB = 60;
const EXT_AUDIO = /\.(mp3|wav|m4a|aac|ogg|flac|aif|aiff|opus)$/i;

// Valores por defecto de la preparación (CLAUDE.md → Música)
const LUFS_MUSICA = -14;
const FUNDIDO_ENTRADA = 0.3; // s, si el tramo no empieza en 0
const FUNDIDO_SALIDA_CORTE = 1.5; // s, si el tramo corta el tema antes de su final
const FUNDIDO_SALIDA_FINAL = 0.15; // s, si termina con el final real (solo evita el clic)
const BAJO_VOZ_DB = -16; // música bajo la voz al musicalizar (CLAUDE.md: 12-18 dB por debajo)
const SUBE_PAUSAS = 8; // dB que sube la música en las pausas largas de la voz (queda 8 dB bajo la voz)
const UMBRAL_VOZ_DB = -35; // por debajo, silencio (silencedetect)
const PAUSA_MIN_S = 0.6; // pausas más cortas no hacen subir la música
const DIAS_REPETICION = 60;
const LIMITE_PICO = 0.84; // -1,5 dBFS

// ---------- utilidades ----------
const args = process.argv.slice(2);
const opcion = (n, def) => {
  const i = args.indexOf(n);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
};
const bandera = (n) => args.includes(n);
const posicionales = () => {
  const res = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith("--")) {
      if (!["--favoritos", "--sfx", "--img", "--quitar", "--final", "--inicio", "--sin-voz"].includes(args[i])) i++;
      continue;
    }
    res.push(args[i]);
  }
  return res;
};
const sha256 = (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const rel = (f) => path.relative(RAIZ, f).replaceAll("\\", "/");
const hoy = () => new Date().toISOString().slice(0, 10);
const posix = (f) => f.replaceAll("\\", "/");

function duracionDe(f) {
  try {
    return Number(execFileSync(FFPROBE, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());
  } catch {
    return undefined;
  }
}
const tieneAudio = (f) =>
  execFileSync(FFPROBE, ["-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", f]).toString().trim() !== "";

function ffmpeg(argumentos) {
  const r = spawnSync(FFMPEG, ["-hide_banner", "-loglevel", "error", "-y", ...argumentos], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffmpeg falló: ${r.stderr}`);
}

/**
 * Lleva un audio a `lufs` con ganancia fija (medida con ebur128) + limitador de picos en -1,5 dBTP.
 * No se usa loudnorm: con mucho rango (voz + música en pausas) cae en modo dinámico y aplasta el ducking.
 */
function normalizarWav(entrada, salida, lufs) {
  const medido = lufsDe(entrada);
  if (medido === undefined) throw new Error(`No se pudo medir el volumen de ${entrada}`);
  // El limitador baja un poco el total si hay picos: se corrige la ganancia hasta 2 veces.
  let ganancia = lufs - medido;
  for (let intento = 0; intento < 3; intento++) {
    const filtros = `volume=${ganancia.toFixed(2)}dB,alimiter=limit=${LIMITE_PICO}:level=false:attack=1:release=60`;
    ffmpeg(["-i", entrada, "-af", filtros, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", salida]);
    const error = lufs - lufsDe(salida);
    if (Math.abs(error) < 0.3) break;
    ganancia += error;
  }
}

function lufsDe(f) {
  const r = spawnSync(FFMPEG, ["-hide_banner", "-nostats", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" });
  const m = r.stderr.match(/Integrated loudness:\s+I:\s+(-?[\d.]+) LUFS/);
  return m ? Number(m[1]) : undefined;
}

const leerRegistro = () => leerJson(REGISTRO, []);
const guardarRegistro = (r) => fs.writeFileSync(REGISTRO, JSON.stringify(r, null, 2) + "\n");
function buscarEntrada(registro, id) {
  const e = registro.find((x) => x.id === id) ?? registro.filter((x) => x.id.includes(id));
  if (Array.isArray(e)) {
    if (e.length === 1) return e[0];
    throw new Error(e.length ? `"${id}" es ambiguo: ${e.map((x) => x.id).join(", ")}` : `No hay ningún tema con id "${id}" (ver: listar)`);
  }
  return e;
}
const rutaDe = (entrada) => path.join(BIB, entrada.archivo);

// ---------- importar ----------
function importar() {
  if (!fs.existsSync(BANDEJA)) crearBandeja();
  const fuenteForzada = opcion("--fuente");
  const registro = leerRegistro();
  const carpetas = [["", null], ...ESTILOS.map((e) => [e, e]), ["efectos", "sfx"]];
  let nuevos = 0;
  const destinoImportados = path.join(BANDEJA, "_importados", hoy());

  for (const [sub, marca] of carpetas) {
    const dir = path.join(BANDEJA, sub);
    if (!fs.existsSync(dir)) continue;
    const archivos = fs.readdirSync(dir).filter((f) => fs.statSync(path.join(dir, f)).isFile());
    const accesos = archivos.filter((f) => f.toLowerCase().endsWith(".url"));
    const urls = accesos.map((f) => ({ archivo: f, url: leerAccesoDirecto(fs.readFileSync(path.join(dir, f), "utf8")) }));

    for (const nombre of archivos.filter((f) => EXT_AUDIO.test(f))) {
      const origen = path.join(dir, nombre);
      const tipo = marca === "sfx" ? "sfx" : "musica";
      const estilos = marca && marca !== "sfx" ? [marca] : [];
      const base = nombre.replace(EXT_AUDIO, "");
      const pix = leerNombrePixabay(nombre);
      const acceso =
        urls.find((u) => u.url && pix && idDeUrlPixabay(u.url) === pix.idFuente) ??
        urls.find((u) => u.archivo.replace(/\.url$/i, "") === base);
      const url = acceso?.url ?? (pix ? `https://pixabay.com/music/search/${encodeURIComponent(pix.titulo.toLowerCase())}/` : null);
      const fuente = fuenteForzada ?? (acceso ? fuenteDeUrl(acceso.url) : pix ? "pixabay" : "otra");
      const id = `${fuente}-${pix?.idFuente ?? slug(base).slice(0, 48)}`;
      const hash = sha256(origen);

      const repetido = registro.find((x) => x.sha256 === hash || x.id === id);
      if (repetido) {
        console.log(`= ${nombre}: ya estaba en la biblioteca como ${repetido.id}`);
        for (const e of estilos) if (!repetido.estilos?.includes(e)) repetido.estilos = [...(repetido.estilos ?? []), e];
      } else {
        const destino = path.join(BIB, tipo, fuente, `${slug(base)}${path.extname(nombre).toLowerCase()}`);
        fs.mkdirSync(path.dirname(destino), { recursive: true });
        fs.copyFileSync(origen, destino);
        const duracionSeg = duracionDe(destino);
        const entrada = {
          id,
          tipo,
          fuente,
          titulo: pix?.titulo ?? base,
          autor: pix?.autor,
          link: url ?? undefined,
          linkExacto: Boolean(acceso),
          archivo: posix(path.relative(BIB, destino)),
          duracionSeg: duracionSeg ? Math.round(duracionSeg * 10) / 10 : undefined,
          sha256: hash,
          licencia: LICENCIAS[fuente] ?? LICENCIAS.otra,
          estilos,
          agregado: hoy(),
          favorito: false,
          nota: undefined,
          usos: [],
        };
        if (tipo === "musica") Object.assign(entrada, analizarRitmo(destino));
        registro.push(entrada);
        nuevos++;
        const ritmo = entrada.bpm ? ` · ${entrada.bpm} bpm` : "";
        console.log(`+ ${entrada.id}  ${entrada.titulo}${entrada.autor ? ` — ${entrada.autor}` : ""} (${tipo}${ritmo})`);
        if (fuente === "otra") console.log(`  ⚠️  Sin fuente reconocida: anotar la licencia con  licencia ${entrada.id} "…"`);
        if (!acceso && fuente === "pixabay") console.log("  (sin .url: el link queda como búsqueda por título)");
      }
      // a _importados (el original nunca se borra)
      fs.mkdirSync(path.join(destinoImportados, sub), { recursive: true });
      fs.renameSync(origen, path.join(destinoImportados, sub, nombre));
      if (acceso) {
        fs.renameSync(path.join(dir, acceso.archivo), path.join(destinoImportados, sub, acceso.archivo));
        urls.splice(urls.indexOf(acceso), 1);
      }
    }
  }
  guardarRegistro(registro);
  generarCatalogo(registro);
  console.log(`Listo: ${nuevos} nuevo(s). Registro: ${rel(REGISTRO)} · Catálogo: ${posix(path.join(BIB, "catalogo.html"))}`);
}

function crearBandeja() {
  for (const sub of [...ESTILOS, "efectos"]) fs.mkdirSync(path.join(BANDEJA, sub), { recursive: true });
  fs.writeFileSync(
    path.join(BANDEJA, "LEEME.txt"),
    [
      "BANDEJA DE AUDIO — música y efectos elegidos a mano",
      "",
      "1. Bajá el tema de Pixabay (o YouTube Audio Library) SIN cambiarle el nombre.",
      "2. Soltalo en la carpeta de su estilo: acustico, lofi, indie-pop, cinematografico (o acá mismo si no tiene).",
      "   Efectos de sonido sueltos: carpeta efectos.",
      "3. Opcional pero recomendado: arrastrá el link de la página del tema (desde la barra del navegador) a la",
      "   misma carpeta. Queda un acceso directo .url y el registro guarda el link exacto de la licencia.",
      "4. Pedile a Claude \"importá la bandeja de audio\" (o: node scripts/audio.mjs importar).",
      "",
      "Lo importado pasa a _importados/<fecha>/ (nunca se borra) y queda en C:/Videos/biblioteca-audio/catalogo.html",
      "para escucharlo, marcar favoritos y ver en qué trabajos se usó.",
      "",
    ].join("\r\n"),
  );
}

function analizarRitmo(archivo) {
  const salida = `${archivo}.pulsos.json`;
  const r = spawnSync(PYTHON, [path.join(RAIZ, "scripts/pulsos.py"), archivo, salida], { encoding: "utf8" });
  if (r.status !== 0) {
    console.log(`  (no se pudo medir el ritmo: ${r.stderr.trim().split("\n").pop()})`);
    return {};
  }
  const p = leerJson(salida, {});
  const energia = p.energia?.map((e) => e[1]) ?? [];
  const media = energia.length ? energia.reduce((a, b) => a + b, 0) / energia.length : undefined;
  return { bpm: p.bpm, energiaMedia: media !== undefined ? Math.round(media * 100) / 100 : undefined, pulsos: posix(path.relative(BIB, salida)) };
}

// ---------- listar / catálogo / marcas ----------
function listar() {
  const [filtro] = posicionales().slice(1);
  const [bpmMin, bpmMax] = (opcion("--bpm") ?? "0-999").split("-").map(Number);
  const tipo = bandera("--sfx") ? "sfx" : "musica";
  const f = filtro ? slug(filtro) : null;
  const lista = leerRegistro().filter(
    (e) =>
      e.tipo === tipo &&
      (!bandera("--favoritos") || e.favorito) &&
      (!e.bpm || (e.bpm >= bpmMin && e.bpm <= bpmMax)) &&
      (!f || e.estilos?.includes(f) || slug(`${e.titulo} ${e.autor ?? ""} ${e.nota ?? ""}`).includes(f)),
  );
  for (const e of lista) {
    const dur = e.duracionSeg ? `${Math.floor(e.duracionSeg / 60)}:${String(Math.round(e.duracionSeg % 60)).padStart(2, "0")}` : "?";
    console.log(
      `${e.favorito ? "★" : " "} ${e.id.padEnd(22)} ${String(e.titulo).slice(0, 40).padEnd(40)} ${dur.padStart(5)} ${e.bpm ? `${Math.round(e.bpm)} bpm` : "       "}  [${(e.estilos ?? []).join(",")}]  usos: ${e.usos?.length ?? 0}`,
    );
  }
  console.log(`${lista.length} tema(s).`);
}

function marcar(campo) {
  const [, id, valor] = posicionales();
  const registro = leerRegistro();
  const e = buscarEntrada(registro, id);
  if (campo === "favorito") e.favorito = !bandera("--quitar");
  else if (campo === "estilos") e.estilos = valor.split(",").map(slug).filter(Boolean);
  else e[campo] = valor;
  guardarRegistro(registro);
  generarCatalogo(registro);
  console.log(`${e.id}: ${campo} = ${JSON.stringify(e[campo])}`);
}

function generarCatalogo(registro = leerRegistro()) {
  const datos = registro.map((e) => ({ ...e, src: "file:///" + posix(rutaDe(e)) }));
  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Biblioteca de audio</title>
<style>
body{font-family:system-ui,sans-serif;margin:24px;background:#faf9f7;color:#222}
h1{font-size:22px;margin:0 0 4px} .sub{color:#666;margin-bottom:16px;font-size:14px}
.filtros{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;align-items:center}
.filtros button{border:1px solid #ccc;background:#fff;border-radius:16px;padding:4px 12px;cursor:pointer}
.filtros button.on{background:#222;color:#fff;border-color:#222}
input{padding:6px 10px;border:1px solid #ccc;border-radius:6px;min-width:220px}
.t{background:#fff;border:1px solid #e5e2dc;border-radius:8px;padding:10px 14px;margin-bottom:8px;display:grid;grid-template-columns:1fr 320px;gap:12px;align-items:center}
.t b{font-size:15px} .meta{color:#666;font-size:13px;margin-top:2px} .meta code{background:#f0eee9;padding:1px 5px;border-radius:4px;color:#222}
.tag{display:inline-block;background:#eef3ee;color:#365a36;border-radius:10px;padding:0 8px;font-size:12px;margin-right:4px}
.usos{font-size:12px;color:#8a5a00} audio{width:320px}
</style></head><body>
<h1>Biblioteca de audio</h1>
<div class="sub">Escuchá, filtrá y copiá el <b>id</b> para pedir: <i>"usá &lt;id&gt; en el trabajo …"</i>. Generado ${hoy()} · ${datos.length} archivos · registro: public/biblioteca/REGISTRO-audio.json</div>
<div class="filtros" id="f"></div>
<div id="lista"></div>
<script>
const D=${JSON.stringify(datos)};
const ESTILOS=${JSON.stringify(ESTILOS)};
let estilo=null, tipo="musica", favs=false, texto="";
const f=document.getElementById("f");
function boton(txt,on,fn){const b=document.createElement("button");b.textContent=txt;if(on)b.className="on";b.onclick=fn;f.appendChild(b);}
function pintarFiltros(){f.innerHTML="";boton("Música",tipo==="musica",()=>{tipo="musica";todo()});boton("Efectos",tipo==="sfx",()=>{tipo="sfx";todo()});
f.appendChild(document.createTextNode(" · "));boton("Todos",!estilo,()=>{estilo=null;todo()});
ESTILOS.forEach(e=>boton(e,estilo===e,()=>{estilo=e;todo()}));boton("★ favoritos",favs,()=>{favs=!favs;todo()});
const i=document.createElement("input");i.placeholder="buscar título, autor, nota…";i.value=texto;i.oninput=()=>{texto=i.value.toLowerCase();pintarLista()};f.appendChild(i);}
function pintarLista(){const l=document.getElementById("lista");l.innerHTML="";
D.filter(e=>e.tipo===tipo&&(!estilo||(e.estilos||[]).includes(estilo))&&(!favs||e.favorito)&&(!texto||(e.titulo+" "+(e.autor||"")+" "+(e.nota||"")+" "+e.id).toLowerCase().includes(texto)))
.sort((a,b)=>(b.favorito-a.favorito)||(a.usos||[]).length-(b.usos||[]).length)
.forEach(e=>{const d=document.createElement("div");d.className="t";
const dur=e.duracionSeg?Math.floor(e.duracionSeg/60)+":"+String(Math.round(e.duracionSeg%60)).padStart(2,"0"):"";
const usos=(e.usos||[]).map(u=>u.trabajo).join(", ");
d.innerHTML='<div><b>'+(e.favorito?"★ ":"")+e.titulo+'</b>'+(e.autor?' — '+e.autor:'')+
'<div class="meta"><code>'+e.id+'</code> · '+e.fuente+(dur?' · '+dur:'')+(e.bpm?' · '+Math.round(e.bpm)+' bpm':'')+
(e.link?' · <a href="'+e.link+'" target="_blank">página / licencia</a>':'')+'</div>'+
'<div>'+(e.estilos||[]).map(s=>'<span class="tag">'+s+'</span>').join("")+(e.nota?' <i>'+e.nota+'</i>':'')+'</div>'+
(usos?'<div class="usos">Usado en: '+usos+'</div>':'')+'</div><audio controls preload="none" src="'+e.src+'"></audio>';
l.appendChild(d);});}
function todo(){pintarFiltros();pintarLista();}
todo();
</script></body></html>`;
  fs.mkdirSync(BIB, { recursive: true });
  fs.writeFileSync(path.join(BIB, "catalogo.html"), html);
}

// ---------- usar (preparar para un trabajo) ----------
function modoTramo() {
  if (bandera("--inicio")) return "inicio";
  if (opcion("--desde") !== undefined) return Number(opcion("--desde"));
  return "final";
}

function prepararMusica(entrada, { duracion, destinoWav, destinoPulsos }) {
  const archivo = rutaDe(entrada);
  if (!fs.existsSync(archivo)) throw new Error(`Falta el archivo ${posix(archivo)} en esta PC (bajarlo de ${entrada.link ?? "su fuente"})`);
  const pulsos = entrada.pulsos ? leerJson(path.join(BIB, entrada.pulsos), {}) : {};
  const duracionTema = entrada.duracionSeg ?? duracionDe(archivo);
  const tramo = elegirTramo({ duracionTema, duracion, modo: modoTramo(), compases: pulsos.compases ?? [] });
  const fin = Number(opcion("--fundido-salida", tramo.recortaFinal ? FUNDIDO_SALIDA_CORTE : FUNDIDO_SALIDA_FINAL));
  const ini = Number(opcion("--fundido-entrada", tramo.desde > 0 ? FUNDIDO_ENTRADA : 0));
  const lufs = Number(opcion("--lufs", LUFS_MUSICA));
  const largo = tramo.hasta - tramo.desde;
  const filtros = [
    ini > 0 ? `afade=t=in:st=0:d=${ini}` : null,
    `afade=t=out:st=${Math.max(0, largo - fin).toFixed(3)}:d=${fin}`,
  ].filter(Boolean);
  fs.mkdirSync(path.dirname(destinoWav), { recursive: true });
  const crudo = destinoWav.replace(/\.wav$/i, ".sin-normalizar.wav");
  ffmpeg(["-ss", String(tramo.desde), "-t", String(largo), "-i", archivo, "-af", filtros.join(","), "-ar", "48000", "-ac", "2", crudo]);
  normalizarWav(crudo, destinoWav, lufs);
  fs.rmSync(crudo);
  if (destinoPulsos && pulsos.pulsos) {
    const correr = (l) => l.filter((t) => t >= tramo.desde && t < tramo.hasta).map((t) => Math.round((t - tramo.desde) * 1000) / 1000);
    fs.mkdirSync(path.dirname(destinoPulsos), { recursive: true });
    fs.writeFileSync(
      destinoPulsos,
      JSON.stringify({
        audio: rel(destinoWav),
        origen: entrada.id,
        tramo: [tramo.desde, tramo.hasta],
        duracion: largo,
        bpm: pulsos.bpm,
        pulsos: correr(pulsos.pulsos),
        compases: correr(pulsos.compases ?? []),
        golpes: correr(pulsos.golpes ?? []),
        energia: (pulsos.energia ?? []).filter(([t]) => t >= tramo.desde && t < tramo.hasta).map(([t, v]) => [Math.round((t - tramo.desde) * 1000) / 1000, v]),
      }),
    );
  }
  return { tramo, lufs: lufsDe(destinoWav) };
}

function registrarUso(registro, entrada, trabajo, extra) {
  for (const a of avisosDeUso(entrada, trabajo, new Date(), DIAS_REPETICION)) console.log(`  ⚠️  Repetición: ${a}`);
  entrada.usos = (entrada.usos ?? []).filter((u) => !(u.trabajo === trabajo && u.archivo === extra.archivo));
  entrada.usos.push({ trabajo, fecha: hoy(), ...extra });
}

function anotarEnTrabajo(trabajo, linea) {
  const f = path.join(RAIZ, "src/trabajos", trabajo, "TRABAJO.md");
  if (!fs.existsSync(f)) return;
  let t = fs.readFileSync(f, "utf8");
  if (t.includes(linea)) return;
  const titulo = "## Audio elegido";
  if (!t.includes(titulo)) {
    const i = t.indexOf("## Entregas");
    const bloque = `${titulo}\n(anotado por scripts/audio.mjs; licencias en public/biblioteca/REGISTRO-audio.json)\n\n`;
    t = i >= 0 ? t.slice(0, i) + bloque + t.slice(i) : `${t.trimEnd()}\n\n${bloque}`;
  }
  const i = t.indexOf(titulo);
  const finBloque = t.indexOf("\n## ", i + titulo.length);
  const insertar = `- ${linea}\n`;
  t = finBloque >= 0 ? t.slice(0, finBloque).trimEnd() + "\n" + insertar + "\n" + t.slice(finBloque + 1) : `${t.trimEnd()}\n${insertar}`;
  fs.writeFileSync(f, t);
}

function usar() {
  const [, id, trabajo] = posicionales();
  if (!id || !trabajo) throw new Error("Uso: usar <id> <trabajo> --duracion s|--video v.mp4");
  if (!fs.existsSync(path.join(RAIZ, "public/trabajos", trabajo))) throw new Error(`No existe public/trabajos/${trabajo}/`);
  const duracion = opcion("--video") ? duracionDe(opcion("--video")) : Number(opcion("--duracion"));
  if (!duracion) throw new Error("Falta --duracion <s> o --video <archivo>");
  const registro = leerRegistro();
  const entrada = buscarEntrada(registro, id);
  const nombre = slug(opcion("--nombre", entrada.titulo)).slice(0, 40);
  const destinoWav = path.join(RAIZ, "public/trabajos", trabajo, "audio", `musica_${nombre}.wav`);
  const destinoPulsos = path.join(RAIZ, "public/trabajos", trabajo, "datos", `pulsos_musica_${nombre}.json`);
  const { tramo, lufs } = prepararMusica(entrada, { duracion, destinoWav, destinoPulsos });
  registrarUso(registro, entrada, trabajo, { archivo: rel(destinoWav), tramo: [tramo.desde, tramo.hasta] });
  guardarRegistro(registro);
  generarCatalogo(registro);
  anotarEnTrabajo(
    trabajo,
    `Música: **${entrada.titulo}**${entrada.autor ? ` — ${entrada.autor}` : ""} (\`${entrada.id}\`, ${entrada.fuente}${entrada.link ? `, ${entrada.link}` : ""}; sha256 ${entrada.sha256.slice(0, 12)}), tramo ${tramo.desde}–${tramo.hasta} s → \`audio/musica_${nombre}.wav\` (${lufs ?? "?"} LUFS)`,
  );
  console.log(`Listo: ${rel(destinoWav)} (${(tramo.hasta - tramo.desde).toFixed(1)} s, tramo ${tramo.desde}–${tramo.hasta} del tema, ${lufs} LUFS)`);
  if (tramo.corto) console.log("  ⚠️  El tema es más corto que el video: queda silencio al final (elegir otro o usar loop en la composición).");
  if (fs.existsSync(destinoPulsos)) console.log(`Pulsos del tramo: ${rel(destinoPulsos)} (para ajustarAlPulso)`);
  console.log(`En la composición: staticFile("trabajos/${trabajo}/audio/musica_${nombre}.wav")`);
}

// ---------- musicalizar (comparar músicas sobre un video ya hecho) ----------
/** Tramos con voz del audio de un video: lo que no es silencio (silencedetect), fusionando huecos cortos. */
function detectarVoz(video, duracion) {
  const r = spawnSync(FFMPEG, ["-hide_banner", "-nostats", "-i", video, "-vn", "-af", `silencedetect=noise=${UMBRAL_VOZ_DB}dB:d=${PAUSA_MIN_S}`, "-f", "null", "-"], {
    encoding: "utf8",
  });
  const inicios = [...r.stderr.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Math.max(0, Number(m[1])));
  const fines = [...r.stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  return tramosDeVoz(inicios, fines, duracion);
}
function musicalizar() {
  const [, video, ...ids] = posicionales();
  if (!video || !ids.length) throw new Error("Uso: musicalizar <video.mp4> <id> [<id2> …] [--trabajo ID]");
  const trabajo = opcion("--trabajo") ?? posix(path.resolve(video)).match(/\/out\/([^/]+)\//)?.[1];
  const duracion = duracionDe(video);
  const conVoz = !bandera("--sin-voz") && tieneAudio(video);
  const bajo = Number(opcion("--bajo-voz", BAJO_VOZ_DB));
  const carpeta = trabajo ? path.join(RAIZ, "out", trabajo, "revision") : path.join(RAIZ, "tmp", "musicalizar");
  fs.mkdirSync(carpeta, { recursive: true });
  const registro = leerRegistro();
  const tmp = path.join(RAIZ, "tmp", "musicalizar");
  fs.mkdirSync(tmp, { recursive: true });
  // Ducking: la música va `bajo` dB por debajo mientras hay voz y sube SUBE_PAUSAS dB en las pausas, con rampas.
  // Los dB son relativos a la voz: la música preparada está a LUFS_MUSICA y la voz a lo que mida.
  const tramosVoz = conVoz ? detectarVoz(video, duracion) : [];
  const lufsVoz = conVoz ? lufsDe(video) : LUFS_MUSICA;
  const ganancia = lufsVoz + bajo - LUFS_MUSICA;
  if (conVoz)
    console.log(`Voz: ${lufsVoz} LUFS en ${tramosVoz.length} tramo(s); música ${-bajo} dB bajo la voz mientras habla, ${-(bajo + SUBE_PAUSAS)} dB en las pausas.`);

  for (const id of ids) {
    const entrada = buscarEntrada(registro, id);
    const wav = path.join(tmp, `${entrada.id}.wav`);
    const { tramo } = prepararMusica(entrada, { duracion, destinoWav: wav });
    const salida = path.join(carpeta, `${path.basename(video, path.extname(video))}__${entrada.id}.mp4`);
    const mezclaWav = path.join(tmp, `${entrada.id}_mezcla.wav`);
    const normalWav = path.join(tmp, `${entrada.id}_mezcla_14.wav`);
    const mezcla = conVoz
      ? `[1:a]volume='${expresionDucking(tramosVoz, ganancia, SUBE_PAUSAS)}':eval=frame[m];[0:a][m]amix=inputs=2:normalize=0:duration=first[a]`
      : `[1:a]anull[a]`;
    ffmpeg(["-i", video, "-i", wav, "-filter_complex", mezcla, "-map", "[a]", "-ar", "48000", "-ac", "2", "-t", String(duracion), mezclaWav]);
    normalizarWav(mezclaWav, normalWav, -14);
    ffmpeg(["-i", video, "-i", normalWav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", String(duracion), salida]);
    if (trabajo) registrarUso(registro, entrada, trabajo, { archivo: rel(salida), tramo: [tramo.desde, tramo.hasta], prueba: true });
    console.log(`✓ ${rel(salida)}  (${entrada.titulo}, tramo ${tramo.desde}–${tramo.hasta} s, ${lufsDe(salida)} LUFS${conVoz ? ", bajo la voz" : ""})`);
  }
  guardarRegistro(registro);
  generarCatalogo(registro);
}

// ---------- efectos (Sonniss y otros, en la biblioteca local) ----------
function sfxIndexar() {
  const raiz = path.join(BIB, "sfx");
  if (!fs.existsSync(raiz)) throw new Error(`No existe ${posix(raiz)}: descomprimir ahí el paquete de Sonniss (sfx/sonniss/…)`);
  const previo = new Map(leerJson(INDICE_SFX, { efectos: [] }).efectos.map((e) => [e.ruta, e]));
  const efectos = [];
  const recorrer = (dir) => {
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      const f = path.join(dir, d.name);
      if (d.isDirectory()) recorrer(f);
      else if (EXT_AUDIO.test(d.name)) {
        const ruta = posix(path.relative(raiz, f));
        const st = fs.statSync(f);
        const viejo = previo.get(ruta);
        const duracionSeg = viejo && viejo.bytes === st.size ? viejo.duracionSeg : Math.round((duracionDe(f) ?? 0) * 100) / 100;
        efectos.push({
          ruta,
          fuente: ruta.split("/")[0],
          carpeta: path.dirname(ruta).split("/").slice(1).join(" / "),
          nombre: d.name.replace(EXT_AUDIO, "").replace(/[_]+/g, " "),
          duracionSeg,
          bytes: st.size,
        });
        if (efectos.length % 200 === 0) console.log(`  ${efectos.length}…`);
      }
    }
  };
  recorrer(raiz);
  fs.writeFileSync(INDICE_SFX, JSON.stringify({ fecha: hoy(), efectos }));
  const porFuente = efectos.reduce((a, e) => ((a[e.fuente] = (a[e.fuente] ?? 0) + 1), a), {});
  console.log(`Índice: ${efectos.length} efectos (${Object.entries(porFuente).map(([k, v]) => `${k}: ${v}`).join(", ")}) → ${posix(INDICE_SFX)}`);
}

function sfxBuscar() {
  const consulta = posicionales().slice(2).join(" ");
  if (!consulta) throw new Error("Uso: sfx buscar <términos>");
  const indice = leerJson(INDICE_SFX, null);
  if (!indice) throw new Error("No hay índice: correr  sfx indexar");
  const grupos = terminosDeBusqueda(consulta);
  const max = Number(opcion("--max", 20));
  const hastaS = opcion("--hasta-s") ? Number(opcion("--hasta-s")) : Infinity;
  const res = indice.efectos
    .filter((e) => e.duracionSeg <= hastaS)
    .map((e) => ({ ...e, puntaje: puntajeEfecto(e, grupos) }))
    .filter((e) => e.puntaje > 0)
    .sort((a, b) => b.puntaje - a.puntaje || a.duracionSeg - b.duracionSeg)
    .slice(0, max);
  mostrarEfectos(consulta, res);
}

// Lista numerada + página para escucharlos; "sfx usar <n>" toma el número de acá
function mostrarEfectos(consulta, res) {
  fs.mkdirSync(path.dirname(BUSQUEDA_SFX), { recursive: true });
  fs.writeFileSync(BUSQUEDA_SFX, JSON.stringify({ consulta, fecha: new Date().toISOString(), resultados: res }, null, 2));
  const filas = res
    .map(
      (e, i) =>
        `<tr><td>${i + 1}</td><td><b>${e.nombre}</b><br><small>${e.fuente} · ${e.carpeta}</small></td><td>${e.duracionSeg} s${e.veredicto ? `<br><small>${e.veredicto}</small>` : ""}</td>` +
        `<td><audio controls preload="none" src="file:///${posix(path.join(BIB, "sfx", e.ruta))}"></audio></td></tr>`,
    )
    .join("");
  fs.writeFileSync(
    BUSQUEDA_SFX.replace(/\.json$/, ".html"),
    `<!DOCTYPE html><meta charset="utf-8"><title>Efectos: ${consulta}</title><style>body{font-family:system-ui;margin:24px}td{padding:6px 10px;border-bottom:1px solid #eee}small{color:#777}</style>` +
      `<h2>Efectos: "${consulta}"</h2><p>Elegí por número: <code>node scripts/audio.mjs sfx usar &lt;n&gt; &lt;trabajo&gt;</code></p><table>${filas}</table>`,
  );
  res.forEach((e, i) => console.log(`${String(i + 1).padStart(3)}. ${e.nombre}  (${e.duracionSeg} s · ${e.fuente} · ${e.carpeta})${e.veredicto ? ` [${e.veredicto} ${e.z}]` : ""}`));
  console.log(`${res.length} resultado(s) · para escucharlos: ${rel(BUSQUEDA_SFX.replace(/\.json$/, ".html"))}`);
}

function sfxOir() {
  const consulta = posicionales().slice(2).join(" ");
  if (!HERR.earshotPython || !fs.existsSync(HERR.earshotPython)) throw new Error("Falta Earshot (earshotPython en herramientas.json): ver setup/all_requeriments.txt");
  const indice = leerJson(INDICE_SFX, null);
  if (!indice) throw new Error("No hay índice: correr  sfx indexar");
  const hastaS = opcion("--hasta-s") ? Number(opcion("--hasta-s")) : Infinity;
  const grupos = opcion("--en") ? terminosDeBusqueda(opcion("--en")) : null;
  const porRuta = new Map(
    indice.efectos
      .filter((e) => e.duracionSeg <= hastaS && (!grupos || puntajeEfecto(e, grupos) > 0))
      .map((e) => [posix(path.join(BIB, "sfx", e.ruta)), e]),
  );
  if (!porRuta.size) throw new Error("Ningún efecto cumple el filtro");
  const pedido = BUSQUEDA_SFX.replace(/\.json$/, "-pedido.json");
  const salida = BUSQUEDA_SFX.replace(/\.json$/, "-oido.json");
  fs.mkdirSync(path.dirname(pedido), { recursive: true });
  fs.writeFileSync(pedido, JSON.stringify({ archivos: [...porRuta.keys()], consulta, max: Number(opcion("--max", 20)) }));
  // Earshot llama a ffmpeg por su nombre: su carpeta va en el PATH (con la clave que ya usa el sistema, Path o PATH)
  const clavePath = Object.keys(process.env).find((k) => k.toUpperCase() === "PATH") ?? "PATH";
  const r = spawnSync(HERR.earshotPython, [path.join(RAIZ, "scripts/oir_sfx.py"), pedido, salida], {
    stdio: ["ignore", "inherit", "pipe"],
    encoding: "utf8",
    env: { ...process.env, [clavePath]: `${path.dirname(FFMPEG)};${process.env[clavePath] ?? ""}`, EARSHOT_HOME: HERR.earshotHome, EARSHOT_OFFLINE: "1", PYTHONUTF8: "1" },
  });
  if (r.status !== 0) throw new Error(`Earshot falló:\n${(r.stderr || "").slice(-1500)}`);
  if (!consulta) return console.log(`${porRuta.size} efectos escuchados y guardados`);
  const res = leerJson(salida, { resultados: [] }).resultados.map((x) => ({ ...porRuta.get(posix(x.ruta)), z: x.z, veredicto: x.veredicto, suena: x.suena }));
  mostrarEfectos(consulta, res);
}

function sfxUsar() {
  const [, , cual, trabajo] = posicionales();
  if (!cual || !trabajo) throw new Error("Uso: sfx usar <n|ruta> <trabajo>");
  if (!fs.existsSync(path.join(RAIZ, "public/trabajos", trabajo))) throw new Error(`No existe public/trabajos/${trabajo}/`);
  let efecto;
  if (/^\d+$/.test(cual)) {
    efecto = leerJson(BUSQUEDA_SFX, { resultados: [] }).resultados[Number(cual) - 1];
    if (!efecto) throw new Error(`No hay resultado ${cual} en la última búsqueda`);
  } else {
    efecto = leerJson(INDICE_SFX, { efectos: [] }).efectos.find((e) => e.ruta === posix(cual) || e.ruta.endsWith(posix(cual)));
    if (!efecto) throw new Error(`No encuentro "${cual}" en el índice`);
  }
  const origen = path.join(BIB, "sfx", efecto.ruta);
  const nombre = slug(opcion("--nombre", efecto.nombre)).slice(0, 48);
  const destino = path.join(RAIZ, "public/trabajos", trabajo, "audio", `sfx_${nombre}.wav`);
  ffmpeg(["-i", origen, "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", destino]);

  const registro = leerRegistro();
  const id = `${efecto.fuente}-${slug(efecto.nombre).slice(0, 48)}`;
  let entrada = registro.find((x) => x.id === id || x.archivo === posix(path.join("sfx", efecto.ruta)));
  if (!entrada) {
    entrada = {
      id,
      tipo: "sfx",
      fuente: efecto.fuente,
      titulo: efecto.nombre,
      archivo: posix(path.join("sfx", efecto.ruta)),
      duracionSeg: efecto.duracionSeg,
      sha256: sha256(origen),
      licencia: LICENCIAS[efecto.fuente] ?? LICENCIAS.otra,
      paquete: efecto.carpeta || undefined,
      agregado: hoy(),
      usos: [],
    };
    registro.push(entrada);
  }
  entrada.usos = (entrada.usos ?? []).filter((u) => u.trabajo !== trabajo);
  entrada.usos.push({ trabajo, fecha: hoy(), archivo: rel(destino) });
  guardarRegistro(registro);
  anotarEnTrabajo(trabajo, `Efecto: ${efecto.nombre} (\`${id}\`, ${efecto.fuente}) → \`audio/sfx_${nombre}.wav\``);
  console.log(`Listo: ${rel(destino)} · staticFile("trabajos/${trabajo}/audio/sfx_${nombre}.wav")`);
}

// ---------- Openverse (solo CC0) ----------
async function pedirOpenverse(ruta) {
  const r = await fetch(`${API_OV}${ruta}`, { headers: { "User-Agent": "suite-video/1.0" }, signal: AbortSignal.timeout(30000) });
  if (r.status === 429) throw new Error("Openverse: se terminó el cupo de hoy (10 búsquedas por día sin cuenta). Mañana se renueva; las ya hechas siguen en caché.");
  if (!r.ok) throw new Error(`Openverse respondió ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return { datos: await r.json(), quedan: r.headers.get("x-ratelimit-available-anon_search") };
}

const escapar = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

async function openverseBuscar() {
  const consulta = posicionales().slice(2).join(" ").trim();
  if (!consulta) throw new Error("Uso: openverse buscar <términos en inglés> [--img]");
  const tipo = bandera("--img") ? "images" : "audio";
  const cache = path.join(CACHE_OV, `${tipo}-${slug(consulta)}.json`);
  fs.rmSync(BUSQUEDA_OV, { force: true }); // si esta búsqueda falla, "bajar <n>" no debe tomar la lista anterior
  let datos = leerJson(cache, null);
  if (datos) console.log("(búsqueda ya hecha: sale de la caché, no gasta cupo)");
  else {
    const r = await pedirOpenverse(`/${tipo}/?${new URLSearchParams({ q: consulta, license: "cc0", ...(tipo === "audio" && { excluded_source: "jamendo" }), page_size: "20" })}`);
    datos = r.datos;
    fs.mkdirSync(CACHE_OV, { recursive: true });
    fs.writeFileSync(cache, JSON.stringify(datos));
    if (r.quedan !== null) console.log(`(quedan ${r.quedan} búsquedas de Openverse por hoy)`);
  }
  const hastaS = opcion("--hasta-s") ? Number(opcion("--hasta-s")) : Infinity;
  const res = (datos.results ?? [])
    .filter(openverseSirve)
    .map(resumirOpenverse)
    .filter((e) => (e.duracionSeg ?? 0) <= hastaS)
    .slice(0, Number(opcion("--max", 20)));
  fs.writeFileSync(BUSQUEDA_OV, JSON.stringify({ consulta, tipo, resultados: res }, null, 2));
  const medida = (e) => (tipo === "audio" ? `${e.duracionSeg ?? "?"} s` : `${e.ancho}x${e.alto}`);
  const filas = res
    .map(
      (e, i) =>
        `<tr><td>${i + 1}</td><td><b>${escapar(e.titulo)}</b><br><small>${escapar(e.autor)} · <a href="${escapar(e.link)}">${escapar(e.fuente)}</a></small></td><td>${medida(e)}</td><td>` +
        (tipo === "audio" ? `<audio controls preload="none" src="${escapar(e.url)}"></audio>` : `<img loading="lazy" height="160" src="${escapar(e.miniatura ?? e.url)}">`) +
        "</td></tr>",
    )
    .join("");
  const pagina = BUSQUEDA_OV.replace(/\.json$/, ".html");
  fs.writeFileSync(
    pagina,
    `<!DOCTYPE html><meta charset="utf-8"><title>Openverse: ${escapar(consulta)}</title><style>body{font-family:system-ui;margin:24px}td{padding:6px 10px;border-bottom:1px solid #eee}small{color:#777}</style>` +
      `<h2>Openverse (CC0): "${escapar(consulta)}"</h2><p>Elegí por número.</p><table>${filas}</table>`,
  );
  res.forEach((e, i) => console.log(`${String(i + 1).padStart(3)}. ${e.titulo}  (${medida(e)} · ${e.fuente}${e.autor ? ` · ${e.autor}` : ""})`));
  console.log(`${res.length} resultado(s) CC0 · para verlos o escucharlos: ${rel(pagina)}`);
}

async function openverseBajar() {
  const n = Number(posicionales()[2]);
  const { tipo, resultados } = leerJson(BUSQUEDA_OV, { resultados: [] });
  const elegido = resultados[n - 1];
  if (!elegido) throw new Error("Uso: openverse bajar <n>  (número de la última búsqueda)");
  const trabajo = opcion("--trabajo");
  const esImagen = tipo === "images";
  if (esImagen && !trabajo) throw new Error("Para una imagen hace falta --trabajo <ID>");
  if (trabajo && !fs.existsSync(path.join(RAIZ, "public/trabajos", trabajo))) throw new Error(`No existe public/trabajos/${trabajo}/`);

  // La licencia se vuelve a mirar ahora: la búsqueda puede venir de la caché (este pedido no gasta búsquedas)
  const { datos } = await pedirOpenverse(`/${tipo}/${elegido.id}/`);
  if (!openverseSirve(datos)) throw new Error("Ya no figura como CC0: no se baja");
  const e = resumirOpenverse(datos);
  const id = `openverse-${e.id}`;
  const registro = esImagen ? leerJson(REGISTRO_IMG, []) : leerRegistro();
  const previa = registro.find((x) => x.id === id && (!esImagen || x.trabajo === trabajo));
  if (previa) return console.log(`Ya estaba: ${previa.archivo}`);

  const r = await fetch(e.url, { headers: { "User-Agent": "suite-video/1.0" }, signal: AbortSignal.timeout(120000) });
  if (!r.ok) throw new Error(`No se pudo bajar (${r.status}): ${e.link}`);
  const mime = (r.headers.get("content-type") ?? "").split(";")[0].trim();
  if (Number(r.headers.get("content-length") ?? 0) > MAX_DESCARGA_MB * 1e6) throw new Error(`Pesa más de ${MAX_DESCARGA_MB} MB: bajarlo a mano de ${e.link}`);
  const ext = esImagen
    ? { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" }[mime]
    : { "audio/mpeg": ".mp3", "audio/mp3": ".mp3", "audio/wav": ".wav", "audio/x-wav": ".wav", "audio/ogg": ".ogg", "application/ogg": ".ogg", "audio/flac": ".flac", "audio/x-flac": ".flac" }[mime];
  if (!ext) throw new Error(`Tipo de archivo inesperado (${mime || "sin tipo"}): ${e.link}`);
  const nombre = `${slug(e.titulo.replace(/\.[a-z0-9]{2,4}$/i, "")).slice(0, 48) || "sin-titulo"}-${e.id.slice(0, 6)}${ext}`;
  const destino = esImagen ? path.join(RAIZ, "public/trabajos", trabajo, "img", nombre) : path.join(BIB, "sfx/openverse", nombre);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, Buffer.from(await r.arrayBuffer()));
  const comun = { titulo: e.titulo, autor: e.autor, link: e.link, linkExacto: true, sha256: sha256(destino), licencia: e.licencia, origen: e.fuente, agregado: hoy() };

  if (esImagen) {
    registro.push({ id, trabajo, archivo: rel(destino), ancho: e.ancho, alto: e.alto, ...comun });
    fs.writeFileSync(REGISTRO_IMG, JSON.stringify(registro, null, 2) + "\n");
    console.log(`Listo: ${rel(destino)} · ${e.licencia}`);
    return console.log("CC0 cubre los derechos de autor, no la imagen de personas, marcas u obras que aparezcan en la foto.");
  }
  if (!tieneAudio(destino)) {
    fs.rmSync(destino);
    throw new Error("Lo que bajó no es un audio válido");
  }
  registro.push({ id, tipo: "sfx", fuente: "openverse", archivo: posix(path.relative(BIB, destino)), duracionSeg: duracionDe(destino), ...comun, usos: [] });
  guardarRegistro(registro);
  sfxIndexar();
  console.log(`Listo: ${posix(destino)} · ${e.licencia}`);
  if (e.fuente === "freesound") console.log(`(es la escucha en MP3 128k de Freesound; el original, con cuenta gratis: ${e.link})`);
  console.log(`Para usarlo: node scripts/audio.mjs sfx usar openverse/${nombre} <trabajo>`);
}

// ---------- verificar ----------
function verificar() {
  let faltan = 0;
  let distintos = 0;
  for (const e of leerRegistro()) {
    const f = rutaDe(e);
    if (!fs.existsSync(f)) {
      faltan++;
      console.log(`Falta: ${e.id} (${e.archivo}) → ${e.link ?? "fuente: " + e.fuente}`);
    } else if (sha256(f) !== e.sha256) {
      distintos++;
      console.log(`⚠️  sha256 distinto: ${e.id} (${e.archivo})`);
    }
  }
  console.log(`Listo: ${faltan} faltan en esta PC, ${distintos} cambiados.`);
  if (distintos) process.exit(1);
}

// ---------- principal ----------
try {
  const [comando, sub] = args;
  if (comando === "importar") importar();
  else if (comando === "listar") listar();
  else if (comando === "catalogo") {
    generarCatalogo();
    console.log(posix(path.join(BIB, "catalogo.html")));
  } else if (comando === "usar") usar();
  else if (comando === "musicalizar") musicalizar();
  else if (comando === "favorito") marcar("favorito");
  else if (comando === "estilo") marcar("estilos");
  else if (comando === "nota") marcar("nota");
  else if (comando === "licencia") marcar("licencia");
  else if (comando === "verificar") verificar();
  else if (comando === "sfx" && sub === "indexar") sfxIndexar();
  else if (comando === "sfx" && sub === "buscar") sfxBuscar();
  else if (comando === "sfx" && sub === "oir") sfxOir();
  else if (comando === "sfx" && sub === "usar") sfxUsar();
  else if (comando === "openverse" && sub === "buscar") await openverseBuscar();
  else if (comando === "openverse" && sub === "bajar") await openverseBajar();
  else if (comando === "bandeja") {
    crearBandeja();
    console.log(`Bandeja lista: ${BANDEJA}`);
  } else console.log(fs.readFileSync(new URL(import.meta.url), "utf8").split("\nimport ")[0]);
} catch (e) {
  console.error(`Error: ${e.message}`);
  process.exit(1);
}
