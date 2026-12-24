// Trabajo 2026-11-17_animana_r3-noviembre — reel R3 de noviembre: "Chaguar" (Cartera Aiken en la playa, ~28 s, 9:16).
// borrador-c (correcciones del cliente, 2026-11-18): ritmo claro y elegante. Un corte seco cada dos pulsos (1,39 s,
// donde caen los golpes de la batería), siempre las fotos tal cual son (nunca fondo liso ni desenfocado), sin franjas
// ni barridos de entrada. borrador-d: alterna fotos enteras con divisiones en rectángulos (2, 3, trío y trío invertido),
// todas en seco; cada foto llena por completo su parte de la pantalla (nada de recuadros sueltos sobre otra foto); las uniones no cruzan el texto del centro.
// Texto en el centro; "Chaguar." ya está escrito desde el primer cuadro.
// Música: "Peaceful Biome" (thatlofishow, Pixabay) desde 23,25 s del tema: ya con la batería y con un golpe en el cuadro 0.
import pulsos from "../../../public/trabajos/2026-11-17_animana_r3-noviembre/datos/pulsos.json";
import type { ComposicionTrabajo } from "../tipos";
import { CollageChaguar, duracionCollage, type CollageChaguarProps, type Encuadre, type Plano } from "./CollageChaguar";

const ID = "2026-11-17_animana_r3-noviembre";
// pulsos.py lee el tema a 172 bpm (doble tiempo); los golpes caen cada 4 de esos pulsos = 1,393 s, desde el 0
const CADA = 240 / pulsos.bpm;
const t = (n: number) => Math.round(n * CADA * 1000) / 1000; // n-ésimo corte

// Fotos del iPhone (4032×3024, horizontales) y la Aiken gris oscuro de estudio (2362×1575)
const f = (n: number, cx: number, extra: Partial<Encuadre> = {}): Encuadre => ({
  src: `trabajos/${ID}/img/f${n}.jpg`,
  w: 4032,
  h: 3024,
  cx,
  ...extra,
});
const aiken = (extra: Partial<Encuadre> = {}): Encuadre => ({
  src: `trabajos/${ID}/img/aiken_gris.jpg`,
  w: 2362,
  h: 1575,
  cx: 0.56,
  ...extra,
});
// ---------- Composiciones (todo en seco, el cuadro siempre cubierto por fotos reales, nítidas) ----------
// El texto ocupa ~830–1090 px de alto: las uniones entre rectángulos nunca lo cruzan.
type C = NonNullable<Plano["cajas"]>;
const caja = (foto: Encuadre, x: number, y: number, w: number, h: number) => ({ foto, x, y, w, h });
// Dos rectángulos: arriba angosto, abajo alto (el texto queda dentro de la foto de abajo)
const division2 = (a: Encuadre, b: Encuadre): C => [caja(a, 0, 0, 1080, 740), caja(b, 0, 740, 1080, 1180)];
// Tres franjas: la del medio aloja el texto
const division3 = (a: Encuadre, b: Encuadre, c: Encuadre): C => [
  caja(a, 0, 0, 1080, 700),
  caja(b, 0, 700, 1080, 520),
  caja(c, 0, 1220, 1080, 700),
];
// Arriba una foto ancha (con el texto), abajo dos verticales
const trio = (a: Encuadre, b: Encuadre, c: Encuadre): C => [
  caja(a, 0, 0, 1080, 1200),
  caja(b, 0, 1200, 540, 720),
  caja(c, 540, 1200, 540, 720),
];
// Arriba dos verticales, abajo una foto alta (con el texto)
const trioInvertido = (a: Encuadre, b: Encuadre, c: Encuadre): C => [
  caja(a, 0, 0, 540, 720),
  caja(b, 540, 0, 540, 720),
  caja(c, 0, 720, 1080, 1200),
];

// "anticipa": a mitad del plano (en el pulso) la foto del plano siguiente asoma en franjas horizontales encima, y en el
// golpe siguiente se completa entera (como en el borrador-a). Solo en algunas entradas. Las franjas
// nunca dejan tiras finitas de lo de abajo (< ~10 % del alto): si hay una unión cerca, el borde va sobre la unión.
type Paso = Omit<Plano, "desde"> & { anticipa?: [number, number][] };
const secuencia: Paso[] = [
  // "Chaguar.": macro de la trama de la Aiken con la mano
  { fondo: aiken({ cx: 0.55, cy: 0.42, zoom: 1.35, empuja: 0.03 }) },
  { fondo: aiken({ cx: 0.52, cy: 0.62, zoom: 2.3 }), anticipa: [[0.1, 0.32], [0.6, 0.82]] },
  // "Planta herbácea y silvestre…": 6398, 6748, 6744, 6746, 6753 (orden del guion)
  { fondo: f(6398, 0.33) },
  { cajas: division2(f(6748, 0.3, { cy: 0.4 }), f(6398, 0.35, { cy: 0.6, zoom: 1.3 })), anticipa: [[0, 0.26], [0.5, 0.74]] },
  { fondo: f(6744, 0.33) },
  { cajas: trio(f(6746, 0.4, { cy: 0.45 }), f(6744, 0.33, { cy: 0.65, zoom: 1.4 }), f(6748, 0.3, { cy: 0.7, zoom: 1.6 })) },
  {
    cajas: trioInvertido(f(6746, 0.4, { cy: 0.5 }), f(6748, 0.3, { cy: 0.72, zoom: 1.5 }), f(6753, 0.62, { cy: 0.55 })),
    anticipa: [[0.3, 0.62]],
  },
  { fondo: f(6753, 0.64) },
  // "Se teje en una práctica artesanal…": 5796, 5794, 6398, 6747, 5792, 6750
  { fondo: f(5796, 0.3) },
  { cajas: division3(f(5794, 0.55, { cy: 0.4 }), f(5796, 0.3, { cy: 0.55 }), f(6398, 0.35, { cy: 0.7, zoom: 1.4 })) },
  { cajas: division2(f(6398, 0.4, { cy: 0.4 }), f(5794, 0.65, { cy: 0.7, zoom: 1.5 })), anticipa: [[0, 0.385], [0.6, 0.85]] },
  { fondo: f(6747, 0.38) },
  { cajas: division2(f(6747, 0.4, { cy: 0.35 }), f(5792, 0.37, { cy: 0.55 })) },
  { fondo: f(6750, 0.5), anticipa: [[0.1, 0.4], [0.6, 0.9]] },
  // Plano final de la Aiken gris oscuro
  { fondo: aiken({ cx: 0.5, cy: 0.62, zoom: 1.5 }) },
  { cajas: division3(aiken({ cx: 0.5 }), aiken({ cx: 0.5, cy: 0.6, zoom: 2 }), aiken({ cx: 0.45, cy: 0.75, zoom: 1.8 })) },
  {
    cajas: trio(aiken({ cx: 0.5, cy: 0.5 }), aiken({ cx: 0.35, cy: 0.6, zoom: 2.4 }), aiken({ cx: 0.6, cy: 0.75, zoom: 2.4 })),
    anticipa: [[0, 0.3], [0.625, 1]], // la segunda franja arranca en la unión del trío (1200 px)
  },
  { fondo: aiken({ cx: 0.5, cy: 0.55, zoom: 1.8, empuja: 0.03 }) },
];
const planos: Plano[] = secuencia.flatMap(({ anticipa, ...p }, i) => {
  const siguiente = secuencia[i + 1]?.fondo;
  const plano: Plano = { ...p, desde: t(i) };
  if (!anticipa || !siguiente) return [plano];
  return [plano, { ...p, desde: Math.round((t(i) + CADA / 2) * 1000) / 1000, franjas: { foto: siguiente, bandas: anticipa } }];
});

const reel: CollageChaguarProps = {
  planos,
  finPlanos: t(secuencia.length), // 25,08 s
  textos: [
    { desde: 0, hasta: t(2) - 0.15, lineas: ["Chaguar."], estilo: "titulo", escribe: false },
    {
      desde: t(2) + 0.25,
      hasta: t(8) - 0.15,
      lineas: [
        "Planta herbácea y silvestre de la familia de las bromeliáceas que crece en las regiones semiáridas del Gran Chaco",
      ],
      estilo: "cuerpo",
      vel: 28,
    },
    {
      desde: t(8) + 0.25,
      hasta: t(14) - 0.15,
      lineas: ["Se teje en una práctica artesanal y ancestral, ligada a la cultura del pueblo Wichí"],
      estilo: "cuerpo",
      vel: 28,
    },
    {
      desde: t(14) + 0.25,
      hasta: t(18) - 0.1,
      lineas: ["Cartera Aiken · Cinturón Sol.", "| Conseguilos en la web"],
      estilo: "cta",
      vel: 30,
    },
  ],
  musica: `trabajos/${ID}/audio/musica.wav`, // "Peaceful Biome" (thatlofishow, Pixabay), desde 23,25 s, −14 LUFS
  placaS: 2 * CADA, // dos golpes de placa
};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "animana-r3-noviembre-reel",
    component: CollageChaguar,
    durationInFrames: duracionCollage(reel),
    defaultProps: reel,
    salida: "r3-noviembre_9x16",
  },
];
