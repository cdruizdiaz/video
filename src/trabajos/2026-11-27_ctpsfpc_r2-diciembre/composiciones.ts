// Trabajo 2026-11-27_ctpsfpc_r2-diciembre — reel del CTPSFPC, diciembre R2: la traducción con firma digital
// ("Una traducción con firma digital tiene la misma validez jurídica que una con firma ológrafa").
// Plantilla ReelCtpsfpc con los criterios del cliente (src/marcas/ctpsfpc/CRITERIOS.md). Pedidos 2026-11-27:
//  - la host a la vista en la apertura y el cierre; en el medio, motion graphics a pantalla completa (EscenasMG);
//  - solo las partes limpias de cada toma, sin trabas ni arranques fallidos;
//  - voz sin ruido de ciudad, pero no robótica (preparar_voz.sh);
//  - tomas en el orden de los archivos; sin música (la pone el cliente).
import transcripcion from "../../../public/trabajos/2026-11-27_ctpsfpc_r2-diciembre/datos/transcripcion.json";
import type { HablaSubtituladaProps, Toma } from "../../plantillas/HablaSubtitulada/HablaSubtitulada";
import {
  type BloqueDocumento,
  duracionReelCtpsfpc,
  ReelCtpsfpc,
  type ReelCtpsfpcProps,
} from "../../plantillas/ReelCtpsfpc/ReelCtpsfpc";
import type { ComposicionTrabajo } from "../tipos";

const ID = "2026-11-27_ctpsfpc_r2-diciembre";
const CRUDOS = `trabajos/${ID}/crudos`;
const AUDIO = `trabajos/${ID}/audio`;
const CLIPS = ["IMG_0115", "IMG_0117", "IMG_0120", "IMG_0123", "IMG_0124"];

// ---------- Tomas (ms de cada clip; tramos limpios, tiempos de la alineación forzada) ----------
const tomas: Toma[] = [
  // host. Apertura sumada el 2026-11-27 (faltaba en la carpeta): "¿Hiciste una traducción con firma digital de un
  // documento firmado también digitalmente? No los imprimas." Antes, un "Valeu" suelto (1,6 s)
  // el principio con el movimiento de cámara: ella se asoma agachada, baja y aparece (pedido 2026-11-27, "dejá el
  // movimiento de cámara del principio y cuando la chica está agachada y luego aparece"). Sin voz: ahí dice "Valeu"
  { clip: "IMG_0115", desdeMs: 500, hastaMs: 2700, gananciaDb: -60 },
  { clip: "IMG_0115", desdeMs: 2700, hastaMs: 8150 },
  // MG desde el corte (es el segundo video ahora). "Una traducción con firma digital tiene la misma validez jurídica que una con firma ológrafa."
  { clip: "IMG_0117", desdeMs: 1550, hastaMs: 6000 },
  // MG. "pero solo el archivo digital que contiene la documentación firmada digitalmente tiene valor jurídico de original."
  { clip: "IMG_0120", desdeMs: 2600, hastaMs: 7950 },
  // MG. "La copia impresa, no." La segunda vez que lo dice (11,5 s; "de nuevo la copia"), la que ella repitió
  { clip: "IMG_0120", desdeMs: 11400, hastaMs: 12600 },
  // MG. "¿El organismo te pide el documento en papel? Consultá con tu traductor por la modalidad con firma ológrafa."
  // Antes: "Dale. ¿El organismo te pide?" (arranque fallido)
  { clip: "IMG_0123", desdeMs: 4550, hastaMs: 9550 },
  // host. "Guardá este video y compartilo con quien lo necesite." Antes, dos intentos trabados
  { clip: "IMG_0124", desdeMs: 8750, hastaMs: 11400 },
];

// ---------- Motion graphics del medio ----------
// Borrador B: escenas como las del R1 (EscenasMG con cadena) → "es muy parecido al R1, dale otra vibra".
// Borrador C: comparación DIGITAL / EN PAPEL en pantalla partida (ComparacionMG) → "está un poco mezclado, no dividas
// la pantalla. Dame una opción más" (2026-11-27).
// Borrador D: UN DOCUMENTO QUE SE TRANSFORMA (DocumentoMG), un plano continuo sin barridos: pantalla con firma digital →
// sello ORIGINAL → la copia impresa tachada → hoja de papel → el traductor → la lapicera firma. Una palabra gigante de
// fondo (DIGITAL / COPIA / PAPEL) y el titular de cada paso escrito letra por letra. Entra entero con el corte.
const documentos: BloqueDocumento[] = [
  {
    // desde el 2026-11-27 el segundo video es IMG_0117 (se sumó IMG_0115 de apertura): el bloque arranca ahí, entero
    // con el corte, con el paso "igual" (digital = ológrafa)
    clip: "IMG_0117",
    desdeMs: 1550,
    hastaClip: "IMG_0123",
    entraPorCorte: true,
    pasos: [
      // "Una traducción con firma digital tiene la misma validez jurídica que una con firma ológrafa."
      { clip: "IMG_0117", ms: 1550, estado: "igual", titulo: "Misma validez jurídica", palabra: "VALIDEZ" },
      { clip: "IMG_0120", ms: 2600, estado: "digital", titulo: "Archivo digital", palabra: "DIGITAL" }, // "pero solo el archivo digital…"
      { clip: "IMG_0120", ms: 6370, estado: "original", titulo: "Valor de original", palabra: "DIGITAL" }, // "tiene valor jurídico de original"
      { clip: "IMG_0120", ms: 11400, estado: "copia", titulo: "La copia impresa, no", palabra: "COPIA" },
      { clip: "IMG_0123", ms: 4550, estado: "papel", titulo: "¿Te lo piden en papel?", palabra: "PAPEL" },
      { clip: "IMG_0123", ms: 6590, estado: "consulta", titulo: "Consultá con tu traductor", palabra: "PAPEL" },
      { clip: "IMG_0123", ms: 8150, estado: "firma", titulo: "Firma ológrafa", palabra: "PAPEL" }, // "por la modalidad con firma ológrafa"
    ],
  },
];

const reel: ReelCtpsfpcProps = {
  marca: "ctpsfpc",
  carpetaVideos: CRUDOS,
  cruceAudio: 1,
  // voz: pasa-altos + DeepFilterNet 15 dB, cada clip a -19 LUFS (preparar_voz.sh)
  audios: Object.fromEntries(CLIPS.map((c) => [c, `${AUDIO}/voz/${c}.wav`])),
  tomas,
  transcripcion: transcripcion as HablaSubtituladaProps["transcripcion"],
  velocidad: 1,
  logoSuperior: false,
  zoomLento: false,
  subtitulos: {
    estilo: "reel",
    fuente: `"Be Vietnam Pro CTPSFPC", sans-serif`,
    peso: 600,
    tamano: 72,
    sinBorde: true,
    sombra: "0 3px 18px rgba(0, 0, 0, 0.45)",
    y: 1500,
    seco: true,
    colaMs: 0,
    // puntuación exacta del cliente (2026-11-27), incluidas mayúsculas: "Pero solo…", "…de original; la copia impresa, no."
    grupos: [
      "¿Hiciste una traducción",
      "con firma digital",
      "de un documento firmado",
      "también digitalmente?",
      "No los imprimas.",
      "Una traducción",
      "con firma digital",
      "tiene la misma",
      "validez jurídica",
      "que una con",
      "firma ológrafa.",
      "Pero solo",
      "el archivo digital",
      "que contiene",
      "la documentación",
      "firmada digitalmente",
      "tiene valor jurídico",
      "de original;",
      "la copia impresa, no.",
      "¿El organismo te pide",
      "el documento en papel?",
      "Consultá",
      "con tu traductor",
      "por la modalidad",
      "con firma ológrafa.",
      "Guardá este video",
      "y compartilo",
      "con quien lo necesite.",
    ],
  },
  placa: 120,
  sitio: "www.traductoresantafe.org.ar",
  documentos,
};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "ctpsfpc-r2-diciembre-reel",
    component: ReelCtpsfpc,
    durationInFrames: duracionReelCtpsfpc(reel),
    defaultProps: reel,
    salida: "r2-diciembre_9x16",
  },
];
