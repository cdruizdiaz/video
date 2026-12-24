// Trabajo 2026-12-14_cei_tbow-r4: el R4 (último) de "The book of wishes": sin apertura (como las últimas entregas del
// R2 y el R3), doble subtítulo, audio de voces limpio + la música de la cliente (limpiar_audio.py), cierre en el libro
// 3D con la placa "The end.", el libro se cierra definitivamente y sigue la placa "20 years of CEI". Ver TRABAJO.md.
import fotos from "../../../public/trabajos/2026-12-11_cei_tbow-20-anios/datos/fotos.json";
import capas from "../../../public/trabajos/2026-12-14_cei_tbow-r4/datos/capas_placas.json";
import subtitulos from "../../../public/trabajos/2026-12-14_cei_tbow-r4/datos/subtitulos.json";
import { PALETA_CEI } from "../../marcas/cei/marca";
import type { ComposicionTrabajo } from "../tipos";
import { ReelR4, type ReelR4Props } from "./ReelR4";

const ID = "2026-12-14_cei_tbow-r4";
// "solo voces.mov": 748 cuadros (24,93 s); la música ("Solo musica.mp4") sigue hasta 44,7 s (1341 cuadros)
// v4 (2026-12-14, "sacá el primer video, que arranque desde el segundo"): se saca el primer plano (20 cuadros, 0,67 s),
// de la imagen y del audio (voces y música juntas); todos los cuadros de acá abajo son de la línea nueva
// v5 (2026-12-18, "dejale la intro de las dos chicas sentadas y poneles los gráficos"): vuelve el primer plano
// (RECORTE = 0) con los zócalos encima
const RECORTE = 0;
const TOP_INTRO = 1430; // abajo, sobre las piernas (el libro termina en y ≈ 1380)
const FIN_INTRO = 20; // corte (con destello) del primer plano al segundo
const FIN_ULTIMA_TOMA = 748 - RECORTE;
const FIN_MUSICA = 1341 - RECORTE;
// v2 (2026-12-14, "que se cierre directamente la tapa final, no que haya dos cierres"): sin hojeo ni placa "The end.";
// la última toma es la última página y la tapa se cierra sobre ella (termina de hablar en el cuadro 731)
const CIERRE_DESDE = FIN_ULTIMA_TOMA - 12;
const CIERRA_LIBRO = { desde: 12, dura: 36, directo: true }; // cuadros del cierre: la tapa gira de 12 a 48
const VEINTE_DESDE = CIERRE_DESDE + CIERRA_LIBRO.desde + CIERRA_LIBRO.dura + 10; // la cámara ya casi está de frente a la tapa

const props: ReelR4Props = {
  libro: {
    video: `trabajos/${ID}/crudos/r4_hq.mp4`, // sin audio, con 1 s de cola (último cuadro repetido) para la hoja que gira
    audio: `trabajos/${ID}/audio/r4_mezcla.wav`,
    recorte: RECORTE,
    // el cuadro 20 del original todavía es el primer plano fundiéndose a blanco: se arranca en el 21 (el destello ya
    // sobre la chica); la voz empieza enseguida ("We" en 0,70 s), así que el audio entra en 1 cuadro y no en 3
    // (v4, sin el primer plano: `saltaPrimerCuadro: true, fundidoEntrada: 1`)
    finVideo: FIN_ULTIMA_TOMA,
    finAudio: FIN_MUSICA,
    finSubtitulos: FIN_ULTIMA_TOMA,
    cierreDesde: CIERRE_DESDE,
    sinApertura: true,
    // v3 (2026-12-14): zócalos en el plano de las dos juntas (11,97–16,77 s; en los otros dos planos de las dos la
    // cabeza de la chica llega a y ≈ 255–330 y no hay lugar debajo de la zona segura). Entran con el corte y salen en
    // seco con el fundido a blanco. Cabezas medidas con grilla: Marian ≥ 480, la chica ≥ 420.
    // Letra de 44 px (a 60, la de la serie, los dos zócalos se pisan en el medio).
    // v5: también en la intro (0–0,67 s). Arriba no entran: a y = 270 el de la derecha pisa el pelo de la chica (su
    // cabeza llega a y ≈ 235–270) y más arriba se sale de la zona segura de Instagram (probado y descartado). Van
    // abajo, sobre las piernas, cada uno de su lado, ya desplegados (`seco`: el plano dura 20 cuadros y la entrada,
    // 22). Salen con el corte, cuando entra el primer subtítulo.
    zocalos: [
      { nombre: "Present Marian", izquierda: true, top: TOP_INTRO, tam: 44, seco: true, desde: 0, hasta: FIN_INTRO },
      { nombre: "Past Mariana", top: TOP_INTRO, tam: 44, seco: true, desde: 0, hasta: FIN_INTRO },
      { nombre: "Present Marian", izquierda: true, top: 270, tam: 44, desde: 359 - RECORTE, hasta: 503 - RECORTE },
      { nombre: "Past Mariana", top: 270, tam: 44, desde: 359 - RECORTE, hasta: 503 - RECORTE },
    ],
    subtitulos,
    fundidoAudio: 24,
    placas: {
      recursos: ID,
      capas, // capas_placas.py (The end.svg → bend)
      apertura: { pref: "bend", capitulo: "", nombre: "", y: 0 }, // sin apertura
      cierre: {
        pref: "bend",
        capitulo: "",
        nombre: "",
        y: 0,
        sinLibro: true,
        // como en el SVG: Filson Pro Heavy 60 px, líneas de base en 1234,58 y 1306,58
        lineas: [
          { texto: "20 years of CEI.", y: 1234.58, peso: 800, tam: 60 },
          { texto: "We are just getting started.", y: 1306.58, peso: 800, tam: 60 },
        ],
      },
    },
    cierreFinal: { ...CIERRA_LIBRO, color: PALETA_CEI.vino },
  },
  // la placa elegida (cei-20-anios-mezcla), con sus mismos tiempos; el final se acorta lo que haga falta
  veinte: {
    fotos,
    palabras: ["CEI", "learning", "love", "friendship", "laughter", "memories", "CEI"],
    cambios: [172, 206, 238, 270, 302, 334, 366],
  },
  veinteDesde: VEINTE_DESDE,
  // v4: sin efectos de sonido en los cambios de palabra (la v3 llevaba un soplido, `sfxPalabra`; se pidió sacarlos)
};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "cei-tbow-r4",
    component: ReelR4,
    durationInFrames: FIN_MUSICA,
    defaultProps: props,
    salida: "r4_9x16",
  },
];
