// Trabajo 2026-11-24_cei_tbow-r2: el R2 de "The book of wishes" (episodio 2) con la apertura y el cierre en el libro 3D
// del R1 v8 (PlacasLibro.tsx del trabajo 2026-11-19_cei_tbow-r1), con las placas de este episodio. Ver TRABAJO.md.
import capas from "../../../public/trabajos/2026-11-24_cei_tbow-r2/datos/capas_placas.json";
import subtitulos from "../../../public/trabajos/2026-11-24_cei_tbow-r2/datos/subtitulos.json";
import {
  duracionR1Libro,
  ReelR1Libro,
  type ReelR1LibroProps,
} from "../2026-11-19_cei_tbow-r1/PlacasLibro";
import type { ComposicionTrabajo } from "../tipos";

const ID = "2026-11-24_cei_tbow-r2";
// r2.mov (73,87 s): desde el cuadro 2064 (68,8 s) es negro con la música hasta el final (cuadro 2216)
const FIN_ULTIMA_TOMA = 2064;
const props: ReelR1LibroProps = {
  video: `trabajos/${ID}/crudos/r2_hq.mp4`,
  recorte: 0, // el video entero, desde su primer plano, dentro del libro
  finVideo: FIN_ULTIMA_TOMA,
  finAudio: 2216, // la música sigue debajo de la placa de cierre hasta el final
  finSubtitulos: FIN_ULTIMA_TOMA,
  cierreDesde: FIN_ULTIMA_TOMA - 28, // la última toma se da vuelta como hoja
  // v2 (2026-11-24): sin efectos de sonido en la apertura ni en el cierre, como el R1 v9
  // "CEI 2016" arriba a la izquierda hasta el minuto 1, antes de la transición: entra cuando el video ya llena la
  // pantalla (fin de la apertura: cuadro 158 − 91 del inicio del reel) y sale en seco con el corte a la última toma
  // (cuadro 1798, 59,93 s)
  // 2026-12-07: top 270 (antes 150): fuera del 14 % de arriba que tapa la interfaz de Instagram
  zocalos: [
    // 2026-12-07: sale en seco a los 40 s, cuando se abre el papel (cuadro 1202); antes seguía hasta 1798
    { nombre: "CEI 2016", izquierda: true, top: 270, desde: 67, hasta: 1202 },
    // 2026-12-07: "CEI 2026" en la toma de los chicos con el libro: entra al terminar el fundido desde el Big Ben
    // (cuadro 1860) y sale en seco donde arranca la transición oscura a Marian (1965)
    { nombre: "CEI 2026", izquierda: true, top: 270, desde: 1860, hasta: 1965 },
  ],
  // doble subtítulo del CEI (subtitulos.py: alineación forzada en inglés), en cuadros de r2.mov
  subtitulos,
  fundidoAudio: 24,
  // v2 (2026-11-24): placas nuevas, más simples (TBOW/nuevas placas: BOW Chapter 2 y CS 2), como el R1 v9. Mismos textos,
  // 131,7 px más arriba; el libro 3D se corre como el dibujado (8 px a la izquierda, 70 px arriba)
  placas: {
    recursos: ID,
    capas, // capas_placas.py bow2 bcs2
    apertura: {
      pref: "bow2",
      capitulo: "Chapter II",
      nombre: "BUILDING A DREAM",
      y: 788.56,
    },
    // en el SVG dice "Chapter Ill" (I + eles): se escribe "Chapter III"
    cierre: {
      pref: "bcs2",
      capitulo: "Chapter III",
      nombre: "DEAR FUTURE",
      y: 747.71,
    },
    libro: { dx: -8, dy: -70 },
  },

};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "cei-tbow-r2",
    component: ReelR1Libro,
    durationInFrames: duracionR1Libro(props),
    defaultProps: props,
    salida: "r2_9x16",
  },
  // 2026-11-25: los mismos sin la apertura (el cierre queda igual)
  {
    id: "cei-tbow-r2-sin-apertura",
    component: ReelR1Libro,
    durationInFrames: duracionR1Libro({ ...props, sinApertura: true }),
    defaultProps: { ...props, sinApertura: true },
    salida: "r2-sin-apertura_9x16",
  },
];
