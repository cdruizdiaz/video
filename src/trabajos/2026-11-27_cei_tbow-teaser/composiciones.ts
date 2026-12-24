// Trabajo 2026-11-27_cei_tbow-teaser: teaser de "The book of wishes" para historia de IG. Ver TRABAJO.md.
import planos from "../../../public/trabajos/2026-11-27_cei_tbow-teaser/datos/planos.json";
import pulsosTema from "../../../public/trabajos/2026-11-27_cei_tbow-teaser/datos/pulsos_hiphop.json";
import type { ComposicionTrabajo } from "../tipos";
import { duracionTeaser, type Movimiento, Teaser, type TeaserProps, type TomaTeaser } from "./Teaser";

const ID = "2026-11-27_cei_tbow-teaser";
const FPS = 30;
const DURACION = 450;

// "Energetic Hip Hop" (skilsel, 129,2 bpm, pulsos_hiphop.json). El tema arranca en 2,169 s (preparar_audio.sh):
// su entrada fuerte (3,669 s) cae en el cuadro 45.
const MUSICA_DESDE = 2.169;
const PULSOS = pulsosTema.pulsos.map((t) => Math.round((t - MUSICA_DESDE) * FPS)).filter((c) => c >= 0 && c < DURACION);
const DROP = 45;

// v3–v4: tomas de 1 pulso o medio pulso (½), muchas y distintas, para que no adelante la historia.
// [número de plano en datos/planos.json (hoja_planos.py → revision/planos.png), pulsos]
// Las 3 primeras (antes de la entrada fuerte) van de 0 al pulso 16, 30 y 45.
const INTRO: number[] = [6, 27, 0]; // tapa del libro · la profe en la puerta con el rollo · manos con el libro abierto
const MONTAJE: [number, number][] = [
  [7, 1], // los chicos con el libro "The End"
  [25, 1], // chicos amontonados frente al mural
  [43, 0.5], // mano dibujando
  [47, 0.5], // "MOVIE"
  [4, 1], // chico con el libro
  [56, 1], // nena de anteojos
  [62, 0.5], // nene con las manos en la cara
  [61, 0.5], // nena de rulos pensando
  [26, 1], // dos chicos de cerca
  [3, 1], // la profe con el libro
  [51, 0.5], // "Interactive screen"
  [45, 0.5], // "Air conditioner"
  [12, 1], // chico de remera azul
  [33, 1], // chica que se ríe
  [72, 0.5], // la mesa larga
  [28, 0.5], // grupo sentado
  [63, 1], // tres chicos en la mesa
  [75, 1], // nena de anteojos, "wow"
  [40, 0.5], // "Rooms"
  [49, 0.5], // mano escribiendo
  [16, 1], // chico de camiseta azul
  [36, 1], // chico de chomba azul
  [58, 0.5], // nena de rulos
  [57, 0.5], // nene de remera de tiburón
  [53, 1], // chicos leyendo el libro
  [1, 0.5], // chicos con la tablet
  [9, 0.5], // la profe en el aula
  [22, 1], // chicos con el libro en la mesa
  [54, 1], // la profe leyendo el libro
  // v4: sin placa aparte, las tomas siguen debajo de "Stay tuned" hasta el final
  [11, 1], // chica de remera de rayas
  [37, 1], // grupo frente al Big Ben
  [59, 1], // nena de anteojos mirando arriba
  [42, 1], // "MOVIE"
  [29, 1], // la profe en la mesa
  [24, 1], // las dos profes
];
const ULTIMA = 5; // la profe con el libro en la mesa, del último pulso al final
const MOVS: Movimiento[] = ["acercar", "izquierda", "alejar", "subir", "derecha", "giro"];

// cuadro de la posición "pulso k" desde la entrada fuerte (k puede ser x,5: medio pulso)
const pulsosDesdeDrop = PULSOS.filter((c) => c >= DROP);
const cuadroEnPulso = (k: number) => {
  const i = Math.floor(k);
  const a = pulsosDesdeDrop[i];
  return k === i ? a : Math.round((a + pulsosDesdeDrop[i + 1]) / 2);
};
const COMPASES = pulsosTema.compases.map((t) => Math.round((t - MUSICA_DESDE) * FPS));

const toma = (n: number, desde: number, hasta: number, i: number): TomaTeaser => {
  const pl = planos[n];
  const frames = hasta - desde;
  const medio = (pl.desde + pl.hasta) / 2;
  const inicio = Math.max(pl.desde, Math.min(medio - frames / FPS / 2, pl.hasta - frames / FPS));
  return {
    video: `trabajos/${ID}/crudos/${pl.video}.mp4`,
    desde: Math.round(inicio * 1000) / 1000,
    frames,
    mov: MOVS[i % MOVS.length],
    latigo: COMPASES.includes(desde) && desde > 0,
  };
};

const armarTomas = (): TomaTeaser[] => {
  const limites = [0, ...PULSOS.filter((c) => c > 0 && c < DROP).slice(-2), DROP]; // 0, 16, 30, 45
  const tomas = INTRO.map((n, i) => toma(n, limites[i], limites[i + 1], i));
  let k = 0;
  MONTAJE.forEach(([n, pulsos], j) => {
    const a = cuadroEnPulso(k);
    k += pulsos;
    tomas.push(toma(n, a, cuadroEnPulso(k), INTRO.length + j));
  });
  tomas.push(toma(ULTIMA, cuadroEnPulso(k), DURACION, INTRO.length + MONTAJE.length));
  return tomas;
};

const tomas = armarTomas();
const pulsoTras = (c: number) => PULSOS.find((x) => x > c) as number;
// "Stay tuned" en el pulso de los 10 s (cuadro 302, pedido del 2026-11-27), "tuned" en el pulso siguiente
const STAY = PULSOS.find((c) => c >= 300) as number;

const props: TeaserProps = {
  audio: `trabajos/${ID}/audio/teaser_mezcla_v2.wav`, // preparar_audio.sh
  tomas,
  pulsos: PULSOS,
  texto: ["Something's", "coming"],
  textoEn: [DROP, cuadroEnPulso(2)], // "Something's" en la entrada fuerte, "coming" dos pulsos después
  cierre: ["Stay", "tuned"], // encima de los videos (v3: placa aparte desde el cuadro 356)
  cierreEn: [STAY, pulsoTras(STAY)],
  duracion: DURACION,
};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "cei-tbow-teaser",
    component: Teaser,
    durationInFrames: duracionTeaser(props),
    defaultProps: props,
    salida: "teaser_9x16",
  },
];
