// Trabajo 2026-11-24_cei_tbow-r3: el R3 de "The book of wishes" (episodio 3) con la apertura y el cierre en el libro 3D
// del R1 (PlacasLibro.tsx del trabajo 2026-11-19_cei_tbow-r1), con las placas nuevas de este episodio. Ver TRABAJO.md.
import capas from "../../../public/trabajos/2026-11-24_cei_tbow-r3/datos/capas_placas.json";
import subtitulos from "../../../public/trabajos/2026-11-24_cei_tbow-r3/datos/subtitulos.json";
import {
  duracionR1Libro,
  ReelR1Libro,
  type ReelR1LibroProps,
} from "../2026-11-19_cei_tbow-r1/PlacasLibro";
import type { ComposicionTrabajo } from "../tipos";

const ID = "2026-11-24_cei_tbow-r3";
// r3.mov (74,83 s): desde el cuadro 2042 (68,07 s) es negro con la música hasta el final (cuadro 2245)
const FIN_ULTIMA_TOMA = 2042;
const props: ReelR1LibroProps = {
  video: `trabajos/${ID}/crudos/r3_hq.mp4`,
  recorte: 0, // el video entero, desde su primer plano, dentro del libro
  finVideo: FIN_ULTIMA_TOMA,
  finAudio: 2245, // la música sigue debajo de la placa de cierre hasta el final
  finSubtitulos: FIN_ULTIMA_TOMA,
  cierreDesde: FIN_ULTIMA_TOMA - 28, // la última toma se da vuelta como hoja
  // sin efectos de sonido en la apertura ni en el cierre (como el R1 v9 y el R2 v2)
  zocalos: [],
  // doble subtítulo del CEI (subtitulos.py: alineación forzada en inglés), en cuadros de r3.mov
  subtitulos,
  fundidoAudio: 24,
  // placas nuevas, más simples (TBOW/nuevas placas: BOW Chapter 3 y CS 3), como el R1 v10 y el R2 v2
  placas: {
    recursos: ID,
    capas, // capas_placas.py (BOW Chapter 3 → bow3, CS 3 → bcs3)
    // en el SVG dice "Chapter Ill" (I + eles): se escribe "Chapter III"
    apertura: {
      pref: "bow3",
      capitulo: "Chapter III",
      nombre: "DEAR FUTURE",
      y: 788.56,
    },
    // en el SVG dice "Chapter Illl" y "THE END ?": se escribe "Chapter IV" y "THE END?"
    cierre: {
      pref: "bcs3",
      capitulo: "Chapter IV",
      nombre: "THE END?",
      y: 747.71,
    },
    libro: { dx: -8, dy: -70 },
  },
};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "cei-tbow-r3",
    component: ReelR1Libro,
    durationInFrames: duracionR1Libro(props),
    defaultProps: props,
    salida: "r3_9x16",
  },
  // 2026-11-25: los mismos sin la apertura (el cierre queda igual)
  {
    id: "cei-tbow-r3-sin-apertura",
    component: ReelR1Libro,
    durationInFrames: duracionR1Libro({ ...props, sinApertura: true }),
    defaultProps: { ...props, sinApertura: true },
    salida: "r3-sin-apertura_9x16",
  },
];
