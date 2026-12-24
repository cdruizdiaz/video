// Trabajo 2026-11-19_cei_tbow-r1: correcciones al reel R1 de "The book of wishes" (CEI). Ver TRABAJO.md.
// Tiempos del 1er pedido = tiempos del video ORIGINAL; los de la corrección v2 = del reel v1 (línea nueva). Acá todo va en cuadros de la línea nueva (original − RECORTE).
import subtitulosSinClip1 from "../../../public/trabajos/2026-11-19_cei_tbow-r1/datos/subtitulos.json";
import type { ComposicionTrabajo } from "../tipos";
import { duracionR1Libro, PLACAS_R1_V10, ReelR1Libro, type ReelR1LibroProps } from "./PlacasLibro";

const ID = "2026-11-19_cei_tbow-r1";
// v9 (2026-11-24): vuelve el primer clip (libros abiertos, 1,033 s): "dejá el primer plano original porque si no arranca
// muy rápido". Hasta la v8 se sacaba (RECORTE = 31); los subtítulos de subtitulos.py siguen en esa línea → + CLIP1.
const RECORTE = 0;
const CLIP1 = 31;
const subtitulos = subtitulosSinClip1.map((x) => ({ ...x, desde: x.desde + CLIP1, hasta: x.hasta + CLIP1 }));
const nuevo = (cuadroOriginal: number) => cuadroOriginal - RECORTE;
const s = (seg: number) => nuevo(Math.round(seg * 30));

// v4 (2026-11-19): el video nuevo de la cliente (Este.mov), con su propio pase de página hacia la placa al final.
// Mismos cortes y mismo audio que el anterior (verificado: correlación 1,0, sin desfase), salvo el final.
// v8 (2026-11-23): "nuevo r1.mov" (retoques de la cliente: color, música en 12–18 s y 73–79 s, sin su pase de página
// ni la placa: desde 78,83 s es negro con la música). Mismos cortes y voz en los mismos tiempos hasta la última toma, que
// ahora termina en 78,83 s. Se suman la apertura "Chapter I" y el cierre "Coming soon / Chapter II" (PlacasLibro.tsx).
const FIN_ULTIMA_TOMA = nuevo(2365); // 78,83 s del original: corte a negro
const props: ReelR1LibroProps = {
  video: `trabajos/${ID}/crudos/nuevo_hq.mp4`,
  // el audio del video nuevo sin los clics que quedan (limpiar_audio.py nuevo)
  audio: `trabajos/${ID}/audio/nuevo_limpio.wav`,
  recorte: RECORTE,
  finVideo: FIN_ULTIMA_TOMA,
  finAudio: nuevo(2544), // la música sigue debajo de la placa de cierre hasta el final (84,8 s)
  finSubtitulos: FIN_ULTIMA_TOMA, // el último se achica con la toma al meterse en el libro
  // cierre: hojeo; la toma ya pasó de canto cuando corta a negro
  cierreDesde: FIN_ULTIMA_TOMA - 28, // la toma (con su subtítulo) se da vuelta como hoja y sigue corriendo mientras se ve
  // v9 (2026-11-24): "no le pongas los efectos de sonido a la apertura ni al cierre" → sin sfx
  zocalos: [
    // "segundo 5": la teacher entra en el corte de 4,67 s; sale en seco con el corte de 8,07 s (cuadro 242)
    {
      nombre: "Present Marian",
      cargo: "Headmaster of CEI 2026",
      desde: s(5.0),
      hasta: nuevo(242),
    },
    // "segundo 25": la chica (Marian en 2006) aparece al terminar el paso por la puerta; sale en seco con el corte de
    // 27,93 s (cuadro 838)
    {
      nombre: "Past Marian",
      cargo: "Headmaster of CEI 2006",
      desde: s(25.4),
      hasta: nuevo(838),
    },
  ],
  // lista de logros → chicos con el libro (1:10): se deja el fundido a negro de la cliente (cuadros 2148–2153), sin
  // nuestra transición de foto (pedido del 2026-11-19 sobre la v4)
  subtitulos, // subtitulos.py (alineación forzada en inglés) → datos/subtitulos.json (sin el clip 1) + CLIP1
  fundidoAudio: 24,
  // v10 (2026-11-24): placas nuevas, más simples (BOW Chapter 1 / CS 1); el libro 3D y la animación quedan igual
  placas: PLACAS_R1_V10,
};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "cei-tbow-r1",
    component: ReelR1Libro,
    durationInFrames: duracionR1Libro(props),
    defaultProps: props,
    salida: "r1_9x16",
  },
  // 2026-11-25: los mismos sin la apertura (el cierre queda igual)
  {
    id: "cei-tbow-r1-sin-apertura",
    component: ReelR1Libro,
    durationInFrames: duracionR1Libro({ ...props, sinApertura: true }),
    defaultProps: { ...props, sinApertura: true },
    salida: "r1-sin-apertura_9x16",
  },
];
