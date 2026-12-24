// Trabajo 2026-11-27_ctpsfpc_r1-diciembre — reel del CTPSFPC, diciembre R1: el secreto profesional del traductor
// ("Lo que dice un documento queda entre el cliente y el traductor").
// Plantilla ReelCtpsfpc con los criterios del cliente (src/marcas/ctpsfpc/CRITERIOS.md). Pedidos 2026-11-27:
//  - la host a la vista en la apertura y el cierre; en el medio, motion graphics a pantalla completa (EscenasMG);
//  - solo las partes limpias de cada toma, sin trabas ni arranques fallidos;
//  - voz sin ruido de ciudad, pero no robótica (preparar_voz.sh);
//  - tomas en el orden de los archivos; sin música (la pone el cliente).
import transcripcion from "../../../public/trabajos/2026-11-27_ctpsfpc_r1-diciembre/datos/transcripcion.json";
import type { HablaSubtituladaProps, Toma } from "../../plantillas/HablaSubtitulada/HablaSubtitulada";
import { PALETA_CTPSFPC as P } from "../../marcas/ctpsfpc/marca";
import {
  type BloqueMG,
  duracionReelCtpsfpc,
  ReelCtpsfpc,
  type ReelCtpsfpcProps,
  type SimboloEnToma,
} from "../../plantillas/ReelCtpsfpc/ReelCtpsfpc";
import type { ComposicionTrabajo } from "../tipos";

const ID = "2026-11-27_ctpsfpc_r1-diciembre";
const CRUDOS = `trabajos/${ID}/crudos`;
const AUDIO = `trabajos/${ID}/audio`;
const CLIPS = ["IMG_0100", "IMG_0104", "IMG_0105", "IMG_0107", "IMG_0111"];

// ---------- Tomas (ms de cada clip; tramos limpios, tiempos de la alineación forzada) ----------
const tomas: Toma[] = [
  // host. "Lo que dice un documento queda entre el cliente y el traductor." Antes, dos arranques fallidos (3,7 y 4,7 s)
  { clip: "IMG_0100", desdeMs: 8150, hastaMs: 10900 },
  // host hasta "…del Colegio" (1,95 s) y después MG (pedido 2026-11-27 sobre el borrador A). "El Código de Ética del Colegio establece… la más absoluta reserva y confianza."
  { clip: "IMG_0104", desdeMs: 300, hastaMs: 8450 },
  // MG. "El traductor guarda estricto secreto profesional. No divulga nada sin la autorización expresa del cliente."
  // Es la segunda vez que lo dice (9,9 s): la primera (2,9 s) se cortó con risas
  { clip: "IMG_0105", desdeMs: 9800, hastaMs: 16050 },
  // MG. "Estará relevado de este deber solo en casos excepcionales previstos en el artículo 21 del Código mencionado."
  { clip: "IMG_0107", desdeMs: 1400, hastaMs: 6750 },
  // host. "Confiá tu documentación… Encontralo en nuestro buscador de traductores e intérpretes." (antes: "y…" suelto)
  { clip: "IMG_0111", desdeMs: 3100, hastaMs: 8400 },
];

// ---------- Motion graphics del medio (pedido 2026-11-27) ----------
// Una escena por idea, que entra en la palabra que la nombra (ms del clip); cada una cambia fondo y composición.
const bloquesMG: BloqueMG[] = [
  {
    clip: "IMG_0104",
    // arranca cuando ella termina de decir "El Código de Ética del Colegio" (fin de "Colegio": 1950 ms). En el
    // borrador A arrancaba con la toma (300) y la primera escena quedaba 3,5 s quieta (pedido 2026-11-27)
    desdeMs: 1950,
    hastaClip: "IMG_0107",
    escenas: [
      { clip: "IMG_0104", ms: 1950, fondo: "indigo", icono: "libro-etica", titulo: "Código de ética", bajada: "del Colegio" },
      { clip: "IMG_0104", ms: 3810, fondo: "marfil", icono: "dos-personas", titulo: "Traductor y cliente" }, // "traductor"
      { clip: "IMG_0104", ms: 6730, fondo: "chili", icono: "candado", titulo: "Absoluta reserva", bajada: "y confianza" }, // "absoluta"
      { clip: "IMG_0105", ms: 9800, fondo: "wisteria", icono: "sobre-cerrado", titulo: "Secreto profesional", bajada: "Estricto" },
      { clip: "IMG_0105", ms: 13100, fondo: "indigo", icono: "globo-no", titulo: "No divulga nada" }, // "No divulga"
      { clip: "IMG_0105", ms: 14240, fondo: "marfil", icono: "certifica", titulo: "Solo con autorización", bajada: "expresa del cliente" }, // "autorización"
      { clip: "IMG_0107", ms: 1400, fondo: "gris", icono: "alerta", titulo: "Casos excepcionales", bajada: "Lo relevan de este deber" },
      { clip: "IMG_0107", ms: 4840, fondo: "chili", icono: "articulo", titulo: "Artículo 21", bajada: "del código de ética" }, // "artículo"
    ],
  },
];

const Y_WEB = 230; // centro de la píldora, arriba de la cabeza (medido con grilla en IMG_0111)

// ---------- Cierre: la web sobre la host (pedido 2026-11-27 sobre el borrador B) ----------
// "cuando empieza a decir «Encontralo…» poné un motion graphic que diga traductoresantafe.org.ar": la píldora índigo
// con el globo que ya aprobó el cliente (que-pasa-con-tu-traduccion), arriba de la cabeza; se escribe al entrar y queda
// hasta el final de la toma. Entra en "Encontralo" (5660 ms del clip). El subtítulo sigue: la web no la dice en voz.
const simbolos: SimboloEnToma[] = [
  {
    clip: "IMG_0111",
    ms: 5660,
    x: 540,
    y: Y_WEB,
    d: 90,
    tipo: "web",
    texto: "traductoresantafe.org.ar",
    ancho: 700,
    fondo: P.indigo,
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
    grupos: [
      "Lo que dice",
      "un documento",
      "queda entre el cliente",
      "y el traductor.",
      // puntuación exacta del cliente (2026-11-27), incluidas mayúsculas: "código de ética", "profesional: no divulga",
      // "excepcionales, previstos", "código mencionado"
      "El código de ética",
      "del Colegio establece",
      "que la relación",
      "entre el traductor",
      "matriculado",
      "y su cliente",
      "se basa en",
      "la más absoluta",
      "reserva y confianza.",
      "El traductor guarda",
      "estricto",
      "secreto profesional:",
      "no divulga nada",
      "sin la autorización",
      "expresa del cliente.",
      "Estará relevado",
      "de este deber",
      "solo en casos",
      "excepcionales,",
      "previstos en",
      "el artículo 21",
      "del código mencionado.",
      "Confiá tu documentación",
      "a un traductor",
      "matriculado.",
      "Encontralo",
      "en nuestro buscador",
      "de traductores",
      "e intérpretes.",
    ],
  },
  placa: 120,
  sitio: "www.traductoresantafe.org.ar",
  bloquesMG,
  simbolos,
};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "ctpsfpc-r1-diciembre-reel",
    component: ReelCtpsfpc,
    durationInFrames: duracionReelCtpsfpc(reel),
    defaultProps: reel,
    salida: "r1-diciembre_9x16",
  },
];
