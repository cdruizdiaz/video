// Trabajo 2026-12-18_capilla-san-benito_pesebre — dos reels 9:16 del pesebre viviente de la Capilla San Benito.
//  - "reyes": abre con los Reyes Magos ("Yo traje oro / incienso / mirra", C0321) y sigue un montaje alegre de los
//    chicos, con un corte por compás de la música.
//  - "historia": la obra en orden, con tres tramos del relato como voz sobre las imágenes y fundidos encadenados.
// Tiempos de las frases: alineación forzada (scripts/alinear.py → datos/alin_*.json).
import type { ComposicionTrabajo } from "../tipos";
import pulsos from "../../../public/trabajos/2026-12-18_capilla-san-benito_pesebre/datos/pulsos_1021.json";
import tomasObra from "../../../public/trabajos/2026-12-18_capilla-san-benito_pesebre/datos/tomas_obra.json";
import {
  duracionReelPesebre,
  FPS,
  ReelPesebre,
  type ReelPesebreProps,
  type TomaPesebre,
} from "./ReelPesebre";

const ID = "2026-12-18_capilla-san-benito_pesebre";
const carpeta = `trabajos/${ID}/crudos`;
const estilo = { claro: "#FFF6E4", acento: "#F0C674" }; // marfil cálido y dorado (sin kit de marca todavía)
const placa = { durS: 3, texto: "¡Feliz Navidad!", bajada: "Capilla San Benito", fondo: "#170D07" };
const titulo = { texto: "Pesebre viviente", bajada: "Capilla San Benito" };

// ---------- Reel "reyes" ----------
const APERTURA_S = 6.5; // C0321 6,4–12,9: las tres frases
const MUSICA_DESDE_S = 0.79; // recorte de la música (preparar_musica.sh): el compás de 7,29 s cae en el corte de 6,5 s
// [clip, desde, compases que dura]
const MONTAJE: [string, number, number][] = [
  ["c0322", 1.3, 2], // los tres Reyes juntos (título)
  ["c0326", 0.4, 1], // angelito saluda
  ["c0324", 2.9, 1], // pastoras saludan
  ["c0325", 2.2, 1], // ángeles con cintas
  ["c0319", 8.6, 1], // angelitos saludan
  ["c0327", 3.2, 1], // ángel de espaldas se da vuelta
  ["c0330", 2.9, 1], // pastorcitos esperando
  ["c0336", 1.0, 1], // la Anunciación
  ["c0349", 19.0, 1], // José y María con el Niño
  ["c0353", 19.5, 1], // baile de los ángeles
  ["c0355", 9.0, 1], // la estrella guía a los Reyes
  ["c0356", 4.2, 1], // un Rey llega al pesebre
  ["c0358", 36.0, 1], // el Niño en alto
  ["c0365", 3.8, 1], // aplausos
  ["c0373", 0.3, 2], // corazón "Donde nace Jesús, florece el Amor"
];
const compases = (pulsos.compases as number[]).map((s) => s - MUSICA_DESDE_S).filter((s) => s >= APERTURA_S - 0.05);
const cuadro = (s: number) => Math.round(s * FPS);
let compas = 0;
const tomasMontaje: TomaPesebre[] = MONTAJE.map(([clip, desdeS, n]) => {
  const desde = cuadro(compases[compas]);
  compas += n;
  return { clip, desdeS, durS: (cuadro(compases[compas]) - desde) / FPS };
});

const reyes: ReelPesebreProps = {
  carpeta,
  tomas: [{ clip: "c0321", desdeS: 6.4, durS: APERTURA_S, origen: "50% 30%" }, ...tomasMontaje],
  voces: [
    {
      clip: "c0321",
      desdeS: 6.4,
      hastaS: 12.9,
      enS: 0,
      subtitulos: [
        { texto: "Yo traje oro.", desdeS: 6.52, hastaS: 8.0 },
        { texto: "Yo traje incienso.", desdeS: 8.6, hastaS: 10.3 },
        { texto: "Yo traje mirra.", desdeS: 10.72, hastaS: 12.7 },
      ],
    },
  ],
  musica: { src: `trabajos/${ID}/audio/musica_reyes.wav`, vol: 0.6, volBajoVoz: 0.1 },
  titulo: { ...titulo, enS: APERTURA_S, durS: tomasMontaje[0].durS },
  placa,
  estilo,
};

// ---------- Reel "historia" ----------
const historia: ReelPesebreProps = {
  carpeta,
  fundido: 8,
  tomas: [
    { clip: "c0337", desdeS: 4.0, durS: 2.7 }, // el ángel anuncia (título)
    { clip: "c0338", desdeS: 6.3, durS: 4.4 }, // María reza — voz A
    { clip: "c0336", desdeS: 0.8, durS: 3.7 }, // María y el ángel
    { clip: "c0340", desdeS: 2.0, durS: 2.3 }, // la Visitación
    { clip: "c0342", desdeS: 5.5, durS: 2.3 }, // José y el ángel
    { clip: "c0344", desdeS: 26.5, durS: 2.4 }, // camino a Belén
    { clip: "c0348", desdeS: 0.5, durS: 3.0 }, // el pesebre — voz B
    { clip: "c0349", desdeS: 18.0, durS: 3.0 }, // José y María con el Niño
    { clip: "c0350", desdeS: 5.5, durS: 2.7 }, // el pesebre bajo la cruz
    { clip: "c0353", desdeS: 19.0, durS: 2.3 }, // baile de los ángeles
    { clip: "c0351", desdeS: 7.6, durS: 2.2 }, // los pastores escuchan
    { clip: "c0355", desdeS: 9.0, durS: 2.6 }, // la estrella y los Reyes
    { clip: "c0356", desdeS: 4.0, durS: 2.9 }, // los Reyes llegan — voz C
    { clip: "c0358", desdeS: 14.5, durS: 3.0 }, // el pesebre completo
    { clip: "c0360", desdeS: 4.0, durS: 2.5 }, // las familias filman
    { clip: "c0364", desdeS: 0.3, durS: 2.6 }, // los chicos sentados junto al pesebre
    { clip: "c0358", desdeS: 36.0, durS: 3.2 }, // el Niño en alto
    { clip: "c0373", desdeS: 0.3, durS: 3.0 }, // corazón "Donde nace Jesús, florece el Amor"
  ],
  voces: [
    {
      clip: "c0338",
      desdeS: 6.3,
      hastaS: 14.2,
      enS: 2.7,
      subtitulos: [
        { texto: "María escuchó a Dios.", desdeS: 6.4, hastaS: 8.5 },
        { texto: "Las cosas más importantes de la vida", desdeS: 8.92, hastaS: 11.45 },
        { texto: "comienzan cuando aprendemos a escuchar.", desdeS: 11.72, hastaS: 14.15 },
      ],
    },
    {
      clip: "c0350",
      desdeS: 1.15,
      hastaS: 9.3,
      enS: 17.9,
      subtitulos: [
        { texto: "Y sigue eligiendo lugares sencillos para nacer:", desdeS: 1.28, hastaS: 4.35 },
        { texto: "como nuestra familia,", desdeS: 4.62, hastaS: 5.95 },
        { texto: "como nuestra comunidad,", desdeS: 6.12, hastaS: 7.65 },
        { texto: "como nuestro corazón.", desdeS: 7.94, hastaS: 9.25 },
      ],
    },
    {
      clip: "c0359",
      desdeS: 2.3,
      hastaS: 16.25,
      enS: 33.7,
      subtitulos: [
        { texto: "En esta Navidad comenzamos un camino.", desdeS: 2.4, hastaS: 5.2 },
        { texto: "Jesús quiere seguir naciendo en cada uno:", desdeS: 5.66, hastaS: 8.7 },
        { texto: "en nuestra palabra, en nuestros gestos,", desdeS: 9.12, hastaS: 12.0 },
        { texto: "en nuestra familia,", desdeS: 12.32, hastaS: 13.5 },
        { texto: "especialmente en nuestro corazón.", desdeS: 13.8, hastaS: 16.2 },
      ],
    },
  ],
  musica: { src: `trabajos/${ID}/audio/musica_historia.wav`, vol: 0.55, volBajoVoz: 0.11 },
  titulo: { ...titulo, enS: 0, durS: 2.6 },
  placa,
  estilo,
};

// ---------- Reel "detras" (2026-12-20): el detrás de escena, con humor ----------
// Abre con las tomas fallidas de los Reyes (C0321 entero: "más fuerte, que hay mucho ruido") hasta la que sale bien,
// y sigue la voz de quien filma arreando pastores y pidiendo saludos. Se priorizaron los tramos más quietos
// (datos/estabilidad.json); sin estabilizar. Tiempos de las frases: scripts/alinear.py (datos/alin_*.json).
const D_TOMAS: [string, number, number][] = [
  ["c0321", 0.3, 12.6], // tomas 1, 2 y 3 de los Reyes
  ["c0322", 1.4, 3.0], // los tres Reyes juntos (título)
  ["c0320", 1.1, 4.5], // "¿qué trajeron?" "Yo compré mucho oro"
  ["c0328", 0.0, 3.0], // "¡Vengan, pastores!"
  ["c0325", 0.8, 2.2], // ángeles con cintas: "sonriendo, sonriendo"
  ["c0326", 1.3, 3.2], // angelito saluda: "¡Ay, hermoso!"
  ["c0324", 3.6, 2.9], // pastoras saludan
  ["c0327", 1.9, 2.4], // ángel se da vuelta
  ["c0330", 0.3, 2.0], // pastorcitos esperando
  ["c0368", 0.2, 2.2], // las familias con los celulares
  ["c0370", 0.8, 2.0], // un papá filma
  ["c0372", 0.6, 4.0], // baile después de la obra
];
const dTomas: TomaPesebre[] = D_TOMAS.map(([clip, desdeS, durS]) => ({ clip, desdeS, durS }));
dTomas[0].origen = "50% 30%";
const dInicio = (i: number) => D_TOMAS.slice(0, i).reduce((s, t) => s + cuadro(t[2]), 0) / FPS; // segundo del reel
// voz de una toma: [desde, hasta] del clip → cae sola en su lugar del reel
const dVoz = (
  i: number,
  desdeS: number,
  hastaS: number,
  gananciaDb: number,
  subtitulos: [string, number, number][],
) => ({
  clip: D_TOMAS[i][0],
  desdeS,
  hastaS,
  enS: dInicio(i) + desdeS - D_TOMAS[i][1],
  gananciaDb,
  subtitulos: subtitulos.map(([texto, a, b]) => ({ texto, desdeS: a, hastaS: b })),
});

const detras: ReelPesebreProps = {
  carpeta,
  tomas: dTomas,
  voces: [
    dVoz(0, 0.3, 12.9, 1.5, [
      ["Yo traje oro.", 0.5, 1.56],
      ["Más fuerte, porque hay mucho ruido.", 1.66, 2.95],
      ["¡Yo traje oro!", 3.2, 4.4],
      // 4,4–6,0: indicación de quien filma, no se entiende bien → sin subtítulo (a confirmar)
      ["Yo traje oro.", 6.52, 8.0],
      ["Yo traje incienso.", 8.6, 10.3],
      ["Yo traje mirra.", 10.72, 12.7],
    ]),
    dVoz(2, 1.1, 5.6, 1.5, [
      ["A ver, ¿qué trajeron?", 1.34, 2.42],
      ["Yo compré mucho oro.", 3.0, 4.16],
      ["¿Mucho oro, vos?", 4.58, 5.4],
    ]),
    dVoz(3, 0.0, 2.6, 0, [["¡Vengan, pastores, pastores!", 0.04, 2.36]]),
    dVoz(4, 0.8, 3.0, -2, [["Sonriendo, sonriendo, sonriendo…", 0.92, 2.76]]),
    dVoz(5, 3.7, 4.5, -2, [["¡Ay, hermoso!", 3.94, 4.48]]),
    dVoz(6, 3.6, 6.5, -1, [["Perfecto, y ahora solo salúdenme un ratito.", 3.66, 5.74]]),
    dVoz(7, 2.2, 3.4, -3, [["¡Y saludame!", 2.64, 3.3]]),
  ],
  musica: { src: `trabajos/${ID}/audio/musica_detras.wav`, vol: 0.6, volBajoVoz: 0.15 },
  titulo: { texto: "Pesebre viviente", bajada: "Detrás de escena", enS: dInicio(1), durS: D_TOMAS[1][2] },
  rotulos: [
    { texto: "Toma 1", enS: 0.15, durS: 1.3, x: 300, y: 1240 },
    { texto: "Toma 2", enS: 2.85, durS: 1.3, x: 780, y: 1240 },
    { texto: "Toma 3", enS: 6.1, durS: 1.4, x: 300, y: 1240 },
    { texto: "¡Quedó!", enS: 11.2, durS: 1.4, x: 760, y: 1230 },
    { texto: "Operativo pastores", enS: dInicio(3) + 0.3, durS: 2.6, x: 540, y: 1230 },
    { texto: "Concentración total", enS: dInicio(8) + 0.2, durS: 1.7, x: 540, y: 1420 },
    { texto: "Los paparazzi", enS: dInicio(9) + 0.3, durS: 3.6, x: 380, y: 1420 },
    { texto: "El after", enS: dInicio(11) + 0.4, durS: 3.2, x: 760, y: 1400 },
  ],
  placa,
  estilo,
};

// ---------- Reel "obra" (2026-12-20): el pesebre en sí, solo tomas quietas y estabilizadas ----------
// Las tomas salen de datos/tomas_obra.json (tramos más quietos de cada clip según datos/estabilidad.json) y la
// imagen es el archivo estabilizado que hace estabilizar.mjs (est_<clip>_<décimas>.mp4, con 0,5 s de margen).
const MARGEN_EST_S = 0.5; // igual que en estabilizar.mjs
const obraTomas: TomaPesebre[] = (tomasObra as { clip: string; desdeS: number; durS: number }[]).map((t) => ({
  clip: t.clip,
  archivo: `est_${t.clip}_${String(Math.round(t.desdeS * 10)).padStart(3, "0")}`,
  desdeS: t.desdeS - Math.max(0, t.desdeS - MARGEN_EST_S),
  durS: t.durS,
}));
const obra: ReelPesebreProps = {
  ...historia,
  tomas: obraTomas,
  voces: [
    { ...historia.voces[0], enS: 3.0 }, // sobre María rezando y el ángel
    { ...historia.voces[1], enS: 19.2 }, // sobre el pesebre
    { ...historia.voces[2], enS: 37.0 }, // sobre el pesebre completo, hasta el corazón
  ],
  titulo: { ...titulo, enS: 0, durS: 2.8 },
};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "sanbenito-pesebre-detras",
    component: ReelPesebre,
    durationInFrames: duracionReelPesebre(detras),
    defaultProps: detras,
    salida: "detras_9x16",
  },
  {
    id: "sanbenito-pesebre-obra",
    component: ReelPesebre,
    durationInFrames: duracionReelPesebre(obra),
    defaultProps: obra,
    salida: "obra_9x16",
  },
  {
    id: "sanbenito-pesebre-reyes",
    component: ReelPesebre,
    durationInFrames: duracionReelPesebre(reyes),
    defaultProps: reyes,
    salida: "reyes_9x16",
  },
  {
    id: "sanbenito-pesebre-historia",
    component: ReelPesebre,
    durationInFrames: duracionReelPesebre(historia),
    defaultProps: historia,
    salida: "historia_9x16",
  },
];
