// Trabajo 2026-12-10_rastro_tbow-bts — reel 9:16 para el Instagram de RASTRO: detrás de escena de "The Book of Wishes"
// (CEI). Arranca con la selfie del auto (IMG_9566), sigue la voz en off (IMG_5740, la mejor toma de cada frase) con
// inserts del rodaje y de la serie, la mención @ceimarianapuygros y cierra con la selfie de la salida en blanco y negro
// (IMG_9577). Criterio RASTRO (caja navideña): ReelDetras, Inter 400 con cápsula bordó, sin música ni efectos.
// Las tomas salen de armar_tomas.py → tomas.generado.ts.
import type { ComposicionTrabajo } from "../tipos";
import { paletaRastro, rastro } from "../../marcas/rastro/marca";
import {
  duracionReelDetras,
  ReelDetras,
  type ReelDetrasProps,
  type TomaDetras,
} from "../../plantillas/ReelDetras/ReelDetras";
import { TOMAS } from "./tomas.generado";

const ID = "2026-12-10_rastro_tbow-bts";

type TomaGenerada = Omit<TomaDetras, "rotulo" | "subtitulos"> & {
  rotulo?: { texto: string; fondo: keyof typeof paletaRastro };
  subtitulos?: readonly { texto: string; desdeS: number; hastaS: number }[];
};

const tomas: TomaDetras[] = (TOMAS as readonly TomaGenerada[]).map(({ src, rotulo, subtitulos, voz, ...resto }) => ({
  ...resto,
  src: `trabajos/${ID}/crudos/${src}.mp4`,
  voz: voz ? { ...voz, src: `trabajos/${ID}/crudos/${voz.src}.mp4` } : undefined,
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

const props: ReelDetrasProps = {
  tomas,
  // sin música: la agrega RASTRO (criterio de la caja navideña)
  // voz (apertura, voz en off y cierre) montada con precisión de muestra por armar_tomas.py: sin clics en los cortes
  pistaVoz: `trabajos/${ID}/audio/voz_montada.wav`,
  // 4ª revisión: el final corta en seco al terminar "mi guion" (sin fundido)
  placa: {
    durS: 0, // sin placa final (criterio del sere-experimento); los demás datos quedan por si se pide
    logo: rastro.logo,
    fondo: paletaRastro.papel,
    filtroLogo: rastro.logoFiltroSobreClaro,
    fuente: rastro.fuente,
    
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
  // "Entrá al perfil del CEI y descubrí The Book of Wishes" (cuadros 911–999 del reel): motion graphic con el usuario
  mencion: {
    texto: "ceimarianapuygros",
    desdeS: 30.4,
    hastaS: 33.2,
    fondo: paletaRastro.papel,
    tinta: paletaRastro.tinta,
    acento: paletaRastro.bordo,
    // sin sonido de máquina de escribir (2ª revisión: "no funciona")
    // 4ª revisión: debajo de la cara de la profe (su cara va de y≈480 a 870, MediaPipe) y arriba de los subtítulos
    y: 1080,
  },
};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "rastro-tbow-bts-9x16",
    component: ReelDetras,
    durationInFrames: duracionReelDetras(props),
    defaultProps: props,
    salida: "tbow-bts_9x16",
  },
];
