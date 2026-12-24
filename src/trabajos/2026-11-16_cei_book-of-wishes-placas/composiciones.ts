// Trabajo 2026-11-16_cei_book-of-wishes-placas: placas de cierre de los 4 episodios de "The book of wishes" (CEI).
import type { ComposicionTrabajo } from "../tipos";
import { DURACION_CALIDA, fotosEp1, PlacaCalida } from "./PlacaCalida";
import {
  DURACION,
  PlacaLibroDeseos,
  type PropsPlaca,
} from "./PlacaLibroDeseos";

const EPISODIOS: PropsPlaca[] = [
  { episodio: 1, nombre: "The beginning", siguiente: "Building a dream" },
  { episodio: 2, nombre: "Building a dream", siguiente: "Dear future" },
  { episodio: 3, nombre: "Dear future", siguiente: "The story continues" },
  { episodio: 4, nombre: "The story continues" }, // último: cierra con "The End…"
];

export const composiciones: ComposicionTrabajo[] = EPISODIOS.map((p) => ({
  id: `cei-book-of-wishes-ep${p.episodio}`,
  component: PlacaLibroDeseos,
  durationInFrames: DURACION,
  defaultProps: p,
  salida: `placa-ep${p.episodio}_9x16`,
}));

// Placa "cálida" (2026-11-19, pedido sobre el R1): papel, fotos del episodio, sin dorados ni brillos
composiciones.push({
  id: "cei-book-of-wishes-ep1-calida",
  component: PlacaCalida,
  durationInFrames: DURACION_CALIDA,
  defaultProps: {
    episodio: 1,
    nombre: "The beginning",
    siguiente: "Building a dream",
    fotos: fotosEp1,
  },
  salida: "placa-ep1_9x16",
});

// Placa del episodio 1 sola (2026-11-19, pedido sobre el R1): el diseño de la v3 sin el trazo oscuro, con la mitad
// de brillo y sin la tapa que se cierra (está cerrada desde el primer cuadro; el contenido se anima igual)
composiciones.push({
  id: "cei-book-of-wishes-ep1-sola",
  component: PlacaLibroDeseos,
  durationInFrames: DURACION,
  defaultProps: {
    ...EPISODIOS[0],
    sinContorno: true,
    brillo: 0.5,
    tapaDesde: 0,
  },
  salida: "placa-ep1_9x16",
});
