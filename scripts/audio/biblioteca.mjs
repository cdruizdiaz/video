// Funciones puras de la biblioteca de audio (música y efectos de cualquier fuente).
// Las usa scripts/audio.mjs; están aparte para poder testearlas (scripts/__tests__/audio.test.ts).

// Estilos que buscan las editoras (subcarpetas de la bandeja con el mismo nombre).
export const ESTILOS = ["acustico", "lofi", "indie-pop", "cinematografico"];

// Licencia de cada fuente: se copia al registro en cada tema/efecto importado.
export const LICENCIAS = {
  pixabay:
    "Pixabay Content License — https://pixabay.com/service/license-summary/ (uso comercial sin atribución; no revender ni redistribuir el tema suelto; puede tener Content ID del autor)",
  sonniss:
    "Sonniss GDC Game Audio Bundle License — https://sonniss.com/gdc-bundle-license/ (royalty-free, uso comercial, sin atribución; no redistribuir los sonidos sueltos; no usar para entrenar IA)",
  freesound: "Freesound CC0 — https://creativecommons.org/publicdomain/zero/1.0/ (dominio público; verificar en la página que sea CC0)",
  openverse: "CC0 1.0 (vía Openverse) — https://creativecommons.org/publicdomain/zero/1.0/ (dominio público, sin atribución)",
  youtube: "YouTube Audio Library — revisar en la biblioteca si el tema pide atribución",
  mixkit: "Mixkit Free License — https://mixkit.co/license/",
  otra: "SIN LICENCIA REGISTRADA — anotarla con: node scripts/audio.mjs licencia <id> \"…\"",
};

export const slug = (t) =>
  String(t)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Pixabay nombra las descargas "<autor>-<titulo-en-slug>-<id>.mp3"
 * (p. ej. "alexgrohl-sad-soul-chasing-a-feeling-185750.mp3").
 * Devuelve { fuente, idFuente, autor, titulo } o null si el nombre no tiene esa forma.
 */
export function leerNombrePixabay(nombreArchivo) {
  const base = nombreArchivo.replace(/\.[a-z0-9]+$/i, "");
  const m = base.match(/^([^-]+)-(.+)-(\d{4,})$/);
  if (!m) return null;
  const [, autor, tituloSlug, id] = m;
  const titulo = tituloSlug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return { fuente: "pixabay", idFuente: id, autor: autor.replace(/_/g, " "), titulo };
}

/** Lee la URL de un acceso directo de Windows (.url, el que se crea al arrastrar el link del navegador). */
export function leerAccesoDirecto(texto) {
  return texto.match(/^URL=(.+)$/m)?.[1]?.trim() ?? null;
}

/** El id numérico de Pixabay que trae una URL (…/music/beats-chill-185750/ → "185750"). */
export const idDeUrlPixabay = (url) => url.match(/pixabay\.com\/.*?-(\d{4,})\/?(?:[?#].*)?$/)?.[1] ?? null;

/** Fuente según la URL de la página del tema. */
export function fuenteDeUrl(url) {
  if (!url) return null;
  if (url.includes("pixabay.com")) return "pixabay";
  if (url.includes("freesound.org")) return "freesound";
  if (url.includes("youtube.com") || url.includes("studio.youtube")) return "youtube";
  if (url.includes("mixkit.co")) return "mixkit";
  return "otra";
}

/** Cliente de un ID de trabajo "AAAA-MM-DD_cliente_pieza". */
export const clienteDeTrabajo = (id) => id.split("_")[1] ?? id;

/**
 * Elige el tramo de un tema para un video de `duracion` segundos.
 * modo "final": termina con el final real del tema (lo más natural: cierre de verdad, sin fundido largo);
 * modo "inicio": desde el principio; modo número: desde ese segundo.
 * Con un segundo de inicio, se corre al compás más cercano (si hay compases) para que la música entre "en tiempo".
 * En modo "final" no se corre: importa más que el golpe final del tema caiga con el final del video
 * (la entrada a mitad de compás la disimula el fundido de entrada).
 * Devuelve { desde, hasta, recortaFinal } (recortaFinal = hace falta fundido de salida porque no termina el tema).
 */
export function elegirTramo({ duracionTema, duracion, modo = "final", compases = [] }) {
  if (duracionTema <= duracion) return { desde: 0, hasta: duracionTema, recortaFinal: false, corto: true };
  let desde;
  if (modo === "inicio") desde = 0;
  else if (typeof modo === "number") desde = modo;
  else desde = duracionTema - duracion;
  if (compases.length && typeof modo === "number") {
    // el compás más cercano que no deje el tramo corto
    const posibles = compases.filter((c) => c + duracion <= duracionTema + 0.05);
    if (posibles.length) desde = posibles.reduce((a, b) => (Math.abs(b - desde) < Math.abs(a - desde) ? b : a));
  }
  desde = Math.max(0, Math.min(desde, duracionTema - duracion));
  const hasta = desde + duracion;
  return { desde: r3(desde), hasta: r3(hasta), recortaFinal: hasta < duracionTema - 0.5, corto: false };
}

const r3 = (x) => Math.round(x * 1000) / 1000;

/** Avisos de repetición: el mismo tema ya usado para el cliente, o en cualquier trabajo en los últimos `dias`. */
export function avisosDeUso(entrada, trabajo, hoy = new Date(), dias = 60) {
  const avisos = [];
  const cliente = clienteDeTrabajo(trabajo);
  for (const u of entrada.usos ?? []) {
    if (u.trabajo === trabajo || u.prueba) continue; // las pruebas de musicalizar no cuentan
    if (clienteDeTrabajo(u.trabajo) === cliente) avisos.push(`ya se usó para ${cliente} en ${u.trabajo} (${u.fecha})`);
    else if ((hoy - new Date(u.fecha)) / 86400000 <= dias) avisos.push(`se usó hace poco en ${u.trabajo} (${u.fecha})`);
  }
  return avisos;
}

// Palabras en castellano → inglés para buscar efectos (los nombres de Sonniss, Pixabay y Mixkit están en inglés).
export const SINONIMOS = {
  golpe: ["hit", "impact", "punch"],
  impacto: ["impact", "hit"],
  viento: ["wind", "whoosh"],
  zumbido: ["whoosh", "swoosh"],
  transicion: ["whoosh", "swoosh", "transition", "riser"],
  subida: ["riser", "rise", "build"],
  bajada: ["downer", "drop"],
  puerta: ["door"],
  pasos: ["footsteps", "footstep", "steps"],
  lluvia: ["rain"],
  trueno: ["thunder"],
  agua: ["water"],
  fuego: ["fire"],
  explosion: ["explosion", "boom"],
  click: ["click", "ui"],
  boton: ["button", "click", "ui"],
  interfaz: ["ui", "interface"],
  notificacion: ["notification", "ui", "alert"],
  campana: ["bell", "chime"],
  brillo: ["shimmer", "sparkle", "magic"],
  magia: ["magic", "shimmer", "sparkle"],
  pop: ["pop", "bubble"],
  burbuja: ["bubble", "pop"],
  aplausos: ["applause", "clap"],
  risa: ["laugh"],
  publico: ["crowd"],
  multitud: ["crowd"],
  ciudad: ["city", "traffic", "urban"],
  transito: ["traffic"],
  auto: ["car", "vehicle"],
  bosque: ["forest"],
  pajaros: ["birds", "bird"],
  mar: ["ocean", "sea", "waves"],
  olas: ["waves", "ocean"],
  ambiente: ["ambience", "ambient", "atmosphere", "room tone"],
  oficina: ["office"],
  teclado: ["keyboard", "typing"],
  escribir: ["typing", "keyboard"],
  papel: ["paper"],
  camara: ["camera", "shutter"],
  foto: ["camera", "shutter"],
  reloj: ["clock", "tick"],
  corazon: ["heartbeat", "heart"],
  latido: ["heartbeat"],
  vidrio: ["glass"],
  metal: ["metal"],
  madera: ["wood"],
  tela: ["cloth", "fabric"],
  cocina: ["kitchen"],
  dinero: ["cash", "coin", "money"],
  moneda: ["coin"],
  error: ["error", "fail", "wrong"],
  exito: ["success", "win", "positive"],
  terror: ["horror", "scary"],
  suspenso: ["suspense", "tension", "drone"],
  tension: ["tension", "drone", "suspense"],
  glitch: ["glitch", "digital"],
  tecnologia: ["tech", "digital", "sci-fi", "scifi"],
  robot: ["robot", "mechanical"],
  dibujo: ["cartoon"],
  caricatura: ["cartoon"],
  salto: ["jump", "boing"],
  resorte: ["boing", "spring"],
};

const normalizar = (t) =>
  String(t)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/** Términos de búsqueda: cada palabra en castellano suma sus equivalentes en inglés. */
export function terminosDeBusqueda(consulta) {
  return normalizar(consulta)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((p) => [p, ...(SINONIMOS[p] ?? [])]);
}

/**
 * Puntaje de un efecto para una consulta: cada palabra de la consulta (o alguno de sus sinónimos) tiene que aparecer
 * en el nombre o la carpeta; pesa más en el nombre del archivo. 0 = no coincide.
 */
export function puntajeEfecto(efecto, grupos) {
  const nombre = normalizar(efecto.nombre);
  const carpeta = normalizar(efecto.carpeta ?? "");
  let total = 0;
  for (const grupo of grupos) {
    let mejor = 0;
    for (const t of grupo) {
      const re = new RegExp(`(^|[^a-z])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`);
      if (re.test(nombre)) mejor = Math.max(mejor, 3);
      else if (re.test(carpeta)) mejor = Math.max(mejor, 1);
    }
    if (!mejor) return 0;
    total += mejor;
  }
  return total;
}

/**
 * Tramos con voz [[a, b], …] a partir de los silencios que marca silencedetect
 * (inicios y fines de cada silencio; el último puede no tener fin si el audio termina en silencio).
 */
export function tramosDeVoz(inicios, fines, duracion) {
  const silencios = inicios.map((s, i) => [s, fines[i] ?? duracion]);
  const tramos = [];
  let t = 0;
  for (const [s, e] of silencios) {
    if (s - t > 0.05) tramos.push([r3(t), r3(s)]);
    t = e;
  }
  if (duracion - t > 0.05) tramos.push([r3(t), r3(duracion)]);
  return tramos;
}

/**
 * Expresión de ffmpeg (filtro volume, eval=frame) para el ducking: `bajo` dB mientras hay voz,
 * `bajo + sube` dB lejos de la voz, con una rampa de `rampa` segundos antes y después de cada tramo.
 */
export function expresionDucking(tramos, bajo, sube = 10, rampa = 0.3) {
  if (!tramos.length) return `${Math.pow(10, (bajo + sube) / 20).toFixed(5)}`;
  const pasos = tramos.map(([a, b]) => `st(0,min(ld(0),max(max(${a}-t,t-${b}),0)))`);
  return `st(0,1e6);${pasos.join(";")};pow(10,(${bajo}+${sube}*min(ld(0)/${rampa},1))/20)`;
}

/**
 * ¿Se puede usar este resultado de Openverse? Solo CC0 y nunca Jamendo (gratis solo para uso no comercial).
 * Se controla acá además de pedirlo en la búsqueda, y otra vez con los datos actuales antes de bajar.
 */
export const openverseSirve = (r) =>
  r?.license === "cc0" && ![r.source, r.provider].includes("jamendo") && !r.mature && /^https:\/\//.test(r.url ?? "");

/** Datos de un resultado de Openverse que interesan para elegir y registrar. */
export const resumirOpenverse = (r) => ({
  id: r.id,
  titulo: r.title || "sin título",
  autor: r.creator || undefined,
  fuente: r.source,
  link: r.foreign_landing_url,
  url: r.url,
  licencia: `CC0 ${r.license_version ?? "1.0"} — ${r.license_url ?? "https://creativecommons.org/publicdomain/zero/1.0/"}`,
  duracionSeg: r.duration ? Math.round(r.duration / 10) / 100 : undefined,
  ancho: r.width ?? undefined,
  alto: r.height ?? undefined,
  miniatura: r.thumbnail ?? undefined,
});
