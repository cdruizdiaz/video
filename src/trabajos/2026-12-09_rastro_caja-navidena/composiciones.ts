// Trabajo 2026-12-09_rastro_caja-navidena — reel 9:16 del armado de las cajas navideñas de RASTRO para sus clientes:
// los momentos más graciosos con frases completas y la voz original, tramos de armado en cámara rápida, las cajas
// terminadas, música de fondo que baja bajo la voz y placa final con frase y logo. Plantilla ReelDetras.
// Las tomas con voz salen de armar_tomas.py (frases completas alineadas palabra por palabra → tomas.generado.ts).
import type { ComposicionTrabajo } from "../tipos";
import { paletaRastro, rastro } from "../../marcas/rastro/marca";
import {
  duracionReelDetras,
  ReelDetras,
  type ReelDetrasProps,
  type TomaDetras,
} from "../../plantillas/ReelDetras/ReelDetras";
import { TOMAS } from "./tomas.generado";

const ID = "2026-12-09_rastro_caja-navidena";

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

const props: ReelDetrasProps = {
  tomas,
  // sin música (2ª revisión, 2026-12-09): la agrega RASTRO. Antes: audio/musica.wav, volFondo 0,6 / bajo la voz 0,12
  placa: {
    durS: 4,
    logo: rastro.logo,
    fondo: paletaRastro.papel,
    filtroLogo: rastro.logoFiltroSobreClaro,
    fuente: rastro.fuente,
    frase: "Estos *elfos navideños* les desean ¡felices fiestas!",
    // 4ª revisión: la "A" con fondo claro = figurita del manual (figurita-positivo.png), como en PlacaRastro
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
  // sin efectos de sonido (3ª revisión, 2026-12-09)
  // rojo de RASTRO (pedido 2026-12-09) en cápsula: el texto rojo solo no se leía sobre las cajas blancas
  estilo: { fuente: rastro.fuente, resalte: paletaRastro.bordo, resalteFondo: true },
};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "rastro-caja-navidena-9x16",
    component: ReelDetras,
    durationInFrames: duracionReelDetras(props),
    defaultProps: props,
    salida: "caja-navidena_9x16",
  },
];
