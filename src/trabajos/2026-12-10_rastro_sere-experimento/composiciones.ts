// Trabajo 2026-12-10_rastro_sere-experimento — reel 9:16: Sere cuenta que participa como voluntaria de un
// experimento del CONICET (IMAL, Santa Fe) con una pulsera que le mide el sueño. Mismo criterio que la caja navideña
// (2026-12-09): plantilla ReelDetras, frases completas, sin repetir lo que dice en las otras tomas, subtítulos Inter 400
// con cápsula bordó, gráficos en seco, sin música ni efectos, placa con logo y figurita.
// Las tomas salen de armar_tomas.py (frases alineadas palabra por palabra → tomas.generado.ts).
import type { ComposicionTrabajo } from "../tipos";
import { paletaRastro, rastro } from "../../marcas/rastro/marca";
import {
  duracionReelDetras,
  ReelDetras,
  type ReelDetrasProps,
  type TomaDetras,
} from "../../plantillas/ReelDetras/ReelDetras";
import { TOMAS } from "./tomas.generado";

const ID = "2026-12-10_rastro_sere-experimento";

type TomaGenerada = Omit<TomaDetras, "rotulo" | "subtitulos"> & {
  rotulo?: { texto: string; fondo: keyof typeof paletaRastro };
  subtitulos?: readonly { texto: string; desdeS: number; hastaS: number }[];
};

const tomas: TomaDetras[] = (TOMAS as readonly TomaGenerada[]).map(({ src, rotulo, subtitulos, ...resto }) => ({
  ...resto,
  src: `trabajos/${ID}/crudos/${src}.mp4`,
  subtitulos: subtitulos ? [...subtitulos] : undefined,
  rotulo: rotulo
    ? {
        texto: rotulo.texto,
        fondo: paletaRastro[rotulo.fondo],
        tinta: paletaRastro.papel,
        giro: rotulo.fondo === "bordo" ? -3 : 3,
      }
    : undefined,
}));

// Insertos (pedido 2026-12-13): videos de WhatsApp del gorro de electrodos, mudos y con zoom leve.
// Cada uno entra en una palabra de la voz (ancla = segundo del proxy de la toma con voz, 0,03 s antes de la palabra).
const crudo = (n: string) => `trabajos/${ID}/crudos/${n}.mp4`;
const COLOCACION = crudo("WA_gorro_colocacion"); // le ponen el gel en el gorro (53 s)
const PRIMER_PLANO = crudo("WA_gorro_primerplano"); // selfie con el gorro en el laboratorio (6,8 s)
const insertos: ReelDetrasProps["insertos"] = [
  // Gancho: recuadro en color sobre el blanco y negro, arriba a la izquierda, a media velocidad y con zoom muy leve; crece de 300 a 390 px de ancho
  {
    // a media velocidad (pedido 2026-12-13): colocación 12–13,1 s en cámara lenta suave con RIFE (hacer_proxies.sh)
    src: crudo("WA_gorro_colocacion_lento"),
    desdeS: 0,
    durS: 2.0,
    ancla: { src: crudo("IMG_9649"), s: 13.86 },
    modo: "recuadro",
    zoom: [1.0, 1.04], // menos zoom (antes 1,12)
    recuadro: { x: 120, y: 300, ancho: 300, giro: -3, borde: "none", radio: 0, crece: 1.3 }, // sin borde, esquinas rectas y creciendo (2026-12-13)
  },
  // "para ser voluntaria en una investigación de CONICET," → le ponen el gorro (dura hasta el inserto siguiente: sin hueco)
  { src: COLOCACION, desdeS: 2, durS: 3.07, ancla: { src: crudo("IMG_9648"), s: 14.39 } },
  // "en el IMAL, acá en Santa Fe." → el laboratorio con el gorro puesto (hasta el corte de la toma)
  { src: PRIMER_PLANO, desdeS: 4.6, durS: 2.04, ancla: { src: crudo("IMG_9648"), s: 17.85 } },
  // "asociado a la neurología" → el gorro de electrodos de cerca (termina antes del paneo brusco del celular, 2,3 s)
  { src: PRIMER_PLANO, desdeS: 0.4, durS: 1.8, ancla: { src: crudo("IMG_9648"), s: 23.43 } },
  // "porque esta semana fue de locos," → el compañero encima con la jeringa de gel
  { src: COLOCACION, desdeS: 36, durS: 1.8, ancla: { src: crudo("IMG_9648"), s: 34.01 } },
];

const props: ReelDetrasProps = {
  tomas,
  insertos,
  // sin música: la agrega RASTRO (criterio de la caja navideña)
  placa: {
    durS: 0, // sin placa final (pedido 2026-12-10); los demás datos quedan por si vuelve
    logo: rastro.logo,
    fondo: paletaRastro.papel,
    filtroLogo: rastro.logoFiltroSobreClaro,
    fuente: rastro.fuente,
    frase: "En RASTRO también le ponemos *cabeza* a la ciencia", // ⚠️ a confirmar
    // la "A" con fondo claro = figurita del manual (figurita-positivo.png), como en PlacaRastro
    // (geometría de logo.png 681×213 y de la figurita 577×641 a escala 0,34: ver src/plantillas/PlacaRastro)
    reemplazo: {
      src: "marcas/rastro/figurita-positivo.png",
      x: 105 - 126 * 0.34,
      y: 18 - 59 * 0.34,
      ancho: 577 * 0.34,
      alto: 641 * 0.34,
      quitarX: [100, 244],
      logoAncho: 681,
      logoAlto: 213,
      filtroLetras: "brightness(0)",
    },
    tinta: paletaRastro.tinta,
  },
  // sin efectos de sonido; resalte en rojo de RASTRO en cápsula (criterio de la caja navideña)
  estilo: { fuente: rastro.fuente, resalte: paletaRastro.bordo, resalteFondo: true },
};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "rastro-sere-experimento-9x16",
    component: ReelDetras,
    durationInFrames: duracionReelDetras(props),
    defaultProps: props,
    salida: "sere-experimento_9x16",
  },
];
