// Trabajo 2026-12-22_produ-familiar_documental — documental familiar 16:9, emotivo y nostálgico. Sin subtítulos ni gráficos.
// Guion: guion_documental.md. Cortes de voz con alineación forzada (datos/alineado) + silencios (datos/frases_t.json).
// Looks: "calido" en la cámara profesional (toma de apertura, testimonios, inserts); "archivo" en la videocámara casera.
import type { ComposicionTrabajo } from "../tipos";
import { Documental, duracionDocumental, type DocumentalProps, type InsertoDoc, type TomaDoc } from "../../plantillas/Documental/Documental";

const ID = "2026-12-22_produ-familiar_documental";
const src = (n: string) => `trabajos/${ID}/crudos/${n}.mp4`;

// Ganancia por testimonio para igualar las voces (medidas con ebur128: -9,3 a -13,9 LUFS → todas a ~-14)
const GANANCIA: Record<string, number> = {
  t01: -4.7, t02: -4.6, t03: -4.7, t04: -2.6, t05: -3.9, t06: -3.3, t07: -1.5, t08: -2.3, t09: -1.3, t10: -1.9,
  t11: -2.4, t12: -0.9, t13: -1.5, t14: -2.6, t15: -1.8, t16: -1.2, t17: -2.5, t18: -0.1, t19: -0.2,
};
const AMBIENTE_APERTURA_DB = -16; // la toma de apertura tiene las indicaciones del rodaje: queda apenas de fondo
const ARCHIVO_DB = -5; // videocámara con su sonido

type Op = Partial<TomaDoc>;
// Fundidos SOLO en la toma de apertura (pedido del 2026-12-22); en el resto, cortes secos.
// testimonio en tramos (se saltean las trabas y pausas largas). Cada corte interno va tapado por un inserto (`cubre`).
const grupos: Record<string, TomaDoc[]> = {};
const persona = (grupo: string, tramos: [number, number][], op: Op = {}): TomaDoc[] => {
  const clip = grupo.slice(0, 3);
  const ts = tramos.map(([desdeS, hastaS], k): TomaDoc => ({
    id: `${grupo}-${k + 1}`, src: src(clip), desdeS, hastaS, voz: true, look: "calido", gananciaDb: GANANCIA[clip], entrada: "corte", ...op,
  }));
  grupos[grupo] = ts;
  return ts;
};
// videocámara casera en la pista principal, con su sonido
const vc = (id: string, clip: string, desdeS: number, hastaS: number, op: Op = {}): TomaDoc => ({
  id, src: src(`vc_${clip}`), desdeS, hastaS, voz: true, look: "archivo", gananciaDb: ARCHIVO_DB, entrada: "corte", ...op,
});
// tramo de la toma de apertura (la familia va entrando): fundidos encadenados entre entradas
const ap = (desdeS: number, hastaS: number, op: Op = {}): TomaDoc => ({
  src: src("toma_C0006"), desdeS, hastaS, look: "calido", gananciaDb: AMBIENTE_APERTURA_DB, entrada: "fundido", entradaS: 0.7, ...op,
});
const ZOOM_INSERTO: [number, number] = [1.02, 1.06];
// inserts SOLOS entre testimonios (respiro, para la música): con su ambiente muy bajo
const solo = (clip: string, desdeS: number, hastaS: number, op: Op = {}): TomaDoc => {
  const casero = clip.startsWith("vc_");
  return { id: `solo-${clip}-${desdeS}`, src: src(clip), desdeS, hastaS, look: casero ? "archivo" : "calido", gananciaDb: casero ? -10 : -16, entrada: "corte", zoom: casero ? undefined : ZOOM_INSERTO, ...op };
};
// inserto mudo sobre la toma `toma`, desde el segundo `aS` de su proxy; entra y sale por corte
const ins = (toma: string, aS: number, clip: string, desdeS: number, hastaS: number, op: Partial<InsertoDoc> = {}): InsertoDoc => {
  const casero = clip.startsWith("vc_");
  return { toma, aS, src: src(clip), desdeS, hastaS, fundidoS: 0, look: casero ? "archivo" : "calido", zoom: casero ? undefined : ZOOM_INSERTO, ...op };
};

const tomas: TomaDoc[] = [
  // ── 0 · APERTURA (C0006): la terraza vacía y la familia que va entrando, en orden (127 s → ~66 s), con fundidos
  ap(7.5, 16.6, { entrada: "negro", entradaS: 1.2 }), // vacío → entra Raúl
  ap(17.3, 22.2), // Chichi
  ap(23.2, 27.0),
  ap(28.2, 33.0),
  ap(34.2, 37.6),
  ap(38.2, 41.8),
  ap(43.0, 45.6),
  ap(47.2, 50.4),
  ap(53.4, 57.2),
  ap(60.2, 63.2),
  ap(67.0, 70.2),
  ap(73.2, 77.6),
  ap(79.4, 81.6),
  ap(86.0, 88.8),
  ap(89.6, 93.2),
  ap(94.2, 98.2),
  ap(100.4, 105.0),
  ap(108.2, 118.9, { id: "ap-final" }), // llegan los más chicos; encima, la voz de Chichi
  // "Abuela, ¿estás contenta?" — "Querida, era lo que yo anhelaba" (videocámara)
  vc("contenta", "00141", 0.0, 6.6, { entrada: "fundido", entradaS: 0.9 }),

  // ── 1 · UN LINDO RECUERDO
  ...persona("t09q", [[2.0, 4.75]]), // "Contanos un lindo recuerdo que tengas de la familia"
  ...persona("t17", [[18.1, 19.4], [20.68, 23.5], [25.95, 27.06], [38.3, 40.1], [45.2, 48.34], [50.68, 53.28], [54.56, 55.44], [58.12, 60.82], [62.16, 63.28], [65.26, 70.85]]),
  ...persona("t14", [[24.34, 32.64], [34.06, 36.1], [37.96, 40.46], [42.12, 43.4], [46.02, 48.8], [56.76, 61.0]]), // la Navidad en lo de la abuela Onelia
  solo("vc_00156", 0.4, 3.6),
  solo("vc_00151", 12.6, 15.2),
  ...persona("t09", [[14.02, 19.5], [20.7, 26.96], [28.56, 31.0], [35.78, 42.04], [43.85, 45.8], [46.84, 48.95]]), // los domingos al campo
  ...persona("t16", [[20.58, 27.4], [28.7, 34.14], [35.7, 60.44], [66.22, 68.85]]), // los shows de Navidad, Ráfaga
  solo("vc_00161", 0.3, 3.6),
  solo("ins_C0009", 0.2, 2.9),
  ...persona("t07", [[17.88, 37.76], [38.92, 40.42]]), // la escapada al arroyo
  ...persona("t15", [[16.56, 22.5], [24.2, 37.24], [39.7, 42.56], [44.34, 48.28], [55.05, 56.98], [57.92, 63.9]]), // las juntadas; gracias a Chichi y a Raúl

  // ── 2 · UNA FRASE, UNA ENSEÑANZA
  solo("vc_00492", 7.5, 10.1),
  vc("palabras", "00172", 0.2, 5.0), // "Unas palabras a la cámara" — "Agradezco la atención"
  ...persona("t06", [[9.25, 15.0], [20.9, 23.9]]), // Leo lee la pregunta — "Peinate, abuelo"
  { id: "pelada", src: src("ins_C0022"), desdeS: 1.2, hastaS: 4.1, look: "calido", gananciaDb: -8, entrada: "corte", zoom: ZOOM_INSERTO },
  ...persona("t08", [[27.3, 38.36], [39.6, 48.6]]), // lo único importante es ser buena persona
  solo("vc_00168", 1.0, 4.4),
  solo("ins_C0026", 3.9, 6.8),

  // ── 3 · UN DESEO, UN FRASCO PARA EL FUTURO
  ...persona("t10", [[22.08, 24.6], [26.22, 33.64], [37.84, 47.1], [48.34, 49.5]]), // que no se pierda el vínculo
  ...persona("t18", [[11.56, 21.18], [22.32, 25.56], [27.14, 43.0], [73.64, 83.8]]), // lee lo del frasco; colonistas y bosteros; una etapa muy linda
  solo("vc_00153", 0.4, 3.4),
  solo("vc_00495", 39.5, 43.0),
  ...persona("t19", [[17.5, 23.2], [26.82, 29.9], [31.44, 37.7], [38.72, 49.6], [60.6, 68.0]]), // los domingos, los ravioles de mami y papi
  ...persona("t11", [[23.54, 30.88], [32.6, 43.0]]), // Raúl: el cariño de todos… unidos siempre
  ...persona("t13", [[22.2, 47.6], [57.9, 64.8]]), // Chichi: la familia que formé con Raúl… esa bendición
  solo("ins_C0021", 3.9, 6.5),
  solo("vc_00145", 7.5, 9.7),
  vc("papa", "00485", 9.85, 14.1), // "poder estar haciendo este evento con mi papá, a esta altura de la vida"

  // ── 4 · LOS QUE SOLO SALUDAN O AGRADECEN (sin pregunta), al final
  ...persona("t05", [[0.3, 14.86], [16.06, 19.9]]),
  ...persona("t04", [[13.58, 21.45]]),
  ...persona("t03", [[0.06, 3.7], [4.98, 18.05]]),
  ...persona("t12", [[2.55, 5.46], [6.78, 17.9], [18.96, 23.08], [25.06, 35.04], [36.94, 51.18], [51.9, 57.46], [62.48, 68.4]]),
  ...persona("t02", [[0.0, 5.9]]), // "¡Familia, los quiero mucho!"
  ...persona("t01", [[0.0, 3.2]]),
  // cierre: vuelve la toma de la apertura, todos saludan (con fundido, como la apertura)
  ap(119.6, 123.9, { entradaS: 0.9, gananciaDb: -8 }),
];

// inserto que tapa el testimonio `grupo` desde el segundo `a` hasta el `b` de su proxy (cruzando los cortes que haya en el medio)
const cubre = (grupo: string, a: number, b: number, clip: string, desdeS: number): InsertoDoc => {
  const ts = grupos[grupo];
  const pos = (x: number) => {
    let acc = 0;
    for (const t of ts) {
      if (x <= t.desdeS) return acc;
      if (x < t.hastaS) return acc + (x - t.desdeS);
      acc += t.hastaS - t.desdeS;
    }
    return acc;
  };
  const pieza = ts.find((t) => a < t.hastaS) ?? ts[ts.length - 1];
  const dura = Math.round((pos(b) - pos(a)) * 100) / 100;
  return ins(pieza.id as string, Math.max(a, pieza.desdeS), clip, desdeS, desdeS + dura);
};

const insertos: InsertoDoc[] = [
  cubre("t17", 18.9, 26.6, "ins_C0020", 15.2),
  cubre("t17", 26.6, 45.6, "vc_00140", 0.3),
  cubre("t17", 47.9, 58.6, "ins_C0015", 8.0),
  cubre("t17", 60.3, 65.8, "ins_C0010", 0.4),
  cubre("t14", 30.9, 38.6, "ins_C0017", 0.5),
  cubre("t14", 39.3, 46.6, "vc_00159", 4.5),
  cubre("t14", 47.4, 58.0, "vc_00163", 1.0),
  cubre("t09", 17.6, 22.6, "vc_00165", 0.1),
  cubre("t09", 24.6, 29.9, "ins_C0012", 0.3),
  cubre("t09", 29.9, 37.4, "ins_C0025m", 4.2),
  cubre("t09", 41.0, 47.6, "ins_C0024", 0.9),
  cubre("t16", 25.4, 30.0, "ins_C0021", 0.5),
  cubre("t16", 32.4, 37.6, "vc_00167", 0.3),
  cubre("t16", 44.0, 48.0, "vc_00489", 0.5),
  cubre("t16", 59.6, 67.6, "ins_C0021m", 4.4),
  cubre("t07", 20.3, 22.1, "vc_00493", 0.1),
  cubre("t07", 35.9, 39.6, "ins_C0011m", 0.15),
  cubre("t15", 20.4, 25.6, "vc_00490", 0.5),
  cubre("t15", 27.0, 30.5, "vc_00497", 27.8),
  cubre("t15", 34.9, 40.3, "vc_00145", 4.5),
  cubre("t15", 40.3, 45.4, "vc_00148", 0.5),
  cubre("t15", 47.4, 58.6, "ins_C0019", 2.0),
  cubre("t06", 14.2, 21.7, "vc_00155", 1.3),
  cubre("t08", 30.2, 34.0, "ins_C0023", 0.5),
  cubre("t08", 36.6, 40.3, "ins_C0008", 0.7),
  cubre("t10", 23.4, 27.6, "vc_00140", 15.5),
  cubre("t10", 31.9, 39.3, "ins_C0019", 15.6),
  cubre("t10", 45.5, 49.0, "ins_C0015", 1.0),
  cubre("t18", 19.9, 22.9, "vc_00484", 0.2),
  cubre("t18", 24.6, 28.0, "ins_C0025", 0.2),
  cubre("t18", 34.2, 37.2, "vc_00483", 0.4),
  cubre("t18", 41.8, 74.9, "ins_C0003", 0.5),
  cubre("t19", 21.4, 28.0, "ins_C0025", 2.2),
  cubre("t19", 28.9, 33.0, "ins_C0009", 3.0),
  cubre("t19", 36.6, 41.6, "vc_00497", 10.0),
  cubre("t19", 47.6, 62.0, "ins_C0020", 0.8),
  cubre("t11", 29.4, 33.6, "ins_C0026", 7.4),
  cubre("t13", 30.0, 33.5, "vc_00146", 5.5),
  cubre("t13", 45.9, 59.2, "ins_C0026", 0.8),
  cubre("t05", 5.4, 9.4, "ins_C0019", 8.8),
  cubre("t05", 12.6, 17.2, "ins_C0020", 9.0),
  cubre("t04", 16.5, 20.0, "ins_C0024", 5.5),
  cubre("t03", 2.3, 6.3, "ins_C0021", 6.7),
  cubre("t03", 10.6, 14.1, "ins_C0015", 14.5),
  cubre("t12", 4.2, 8.4, "ins_C0021m", 0.4),
  cubre("t12", 16.0, 20.2, "ins_C0019", 20.6),
  cubre("t12", 21.6, 26.6, "ins_C0025m", 0.3),
  cubre("t12", 33.4, 38.4, "ins_C0017", 6.6),
  cubre("t12", 49.4, 53.0, "ins_C0024", 9.8),
  cubre("t12", 55.9, 64.0, "ins_C0016", 0.3),
];

const props: DocumentalProps = {
  tomas,
  insertos,
  // Chichi, sobre la familia ya reunida: "para mí hoy es un día que no tengo palabras… somos una familia de 27 hasta ahora"
  voces: [{ src: src("t13"), desdeS: 48.1, hastaS: 57.42, toma: "ap-final", aS: 109.2, gananciaDb: GANANCIA.t13 + 1 }],
  // temas elegidos por la familia (preparar_musica.sh); baja sola bajo las voces y sube en la apertura y en los inserts solos
  musica: { src: `trabajos/${ID}/audio/musica.m4a`, volumen: 0.5, bajoVoz: 0.13, salidaS: 4 },
  cierreNegroS: 2.5,
};

// Solo la apertura (pedido del 2026-12-22): la toma C0006 con sus fundidos, sin música, sin voz en off y sin color (ni grano ni viñeta); sonido original.
const apertura: DocumentalProps = {
  tomas: tomas
    .slice(0, tomas.findIndex((x) => x.id === "ap-final") + 1)
    .map((x) => ({ ...x, look: "ninguno" as const, gananciaDb: 0 })),
  grano: false,
  vineta: false,
};

// La apertura en 4K (pedido del 2026-12-22): misma línea, con la copia 4K de la toma (`toma_C0006_4k`, hacer_proxies.sh). Render con --scale=2.
const apertura4k: DocumentalProps = {
  ...apertura,
  tomas: apertura.tomas.map((x) => ({ ...x, src: x.src.replace("toma_C0006.mp4", "toma_C0006_4k.mp4") })),
};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "produ-familiar-apertura-16x9-4k",
    component: Documental,
    durationInFrames: duracionDocumental(apertura4k),
    defaultProps: apertura4k,
    salida: "apertura_16x9",
    width: 1920,
    height: 1080,
  },
  {
    id: "produ-familiar-apertura-16x9",
    component: Documental,
    durationInFrames: duracionDocumental(apertura),
    defaultProps: apertura,
    salida: "apertura_16x9",
    width: 1920,
    height: 1080,
  },
  {
    id: "produ-familiar-documental-16x9",
    component: Documental,
    durationInFrames: duracionDocumental(props),
    defaultProps: props,
    salida: "documental_16x9",
    width: 1920,
    height: 1080,
  },
];
