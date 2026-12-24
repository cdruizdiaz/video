// Trabajo 2026-11-20_animana_r4-noviembre — reel R4 de noviembre: "Manta Dukallpa" (baby alpaca), 9:16.
// Con todos los criterios de Animaná (src/marcas/animana/CRITERIOS.md) y el montaje del R2 aprobado (MontajeRecortes):
// fotos en seco, enteras o en recortes (franjas, ventanas y recuadros de varios tamaños) sobre la anterior, sin
// animar las imágenes; textos Gotham chicos en mayúsculas, blancos y lisos, en el centro y sobre zonas oscuras de la foto.
// Voz en off de la entrevista a Adriana (la voz aislada del R1), subtítulos Gotham a 460 px del borde, Adriana a cámara
// solo al final, música por debajo que sube en la placa.
// Guion: Clientes/Animaná/Noviembre/R4/animana estrategia noviembre v3.md.
import pulsos from "../../../public/trabajos/2026-11-20_animana_r4-noviembre/datos/pulsos.json";
import type { ComposicionTrabajo } from "../tipos";
import {
  duracionMontajeRecortes,
  MontajeRecortes,
  type Encuadre,
  type MontajeRecortesProps,
  type Recorte,
  type Rect,
  type Subtitulo,
  type Voz,
} from "../2026-11-20_animana_r2-noviembre/MontajeRecortes";

const ID = "2026-11-20_animana_r4-noviembre";
const r = (x: number) => Math.round(x * 1000) / 1000;
// Grilla v2 ("Soft Hourglass", lofcosmos: 71,8 bpm; pulsos.py lo lee al doble): B(k) = pulso k (el 0 es el golpe con
// que entra la batería, cuadro 0), M(k) = medio pulso después. Un cambio por pulso (~0,83 s): más lento que la v1.
const PULSOS = [0, ...pulsos.pulsos.filter((_, i) => i % 2 === 0)];
const B = (k: number) => r(PULSOS[k]);
const M = (k: number) => r((PULSOS[k] + PULSOS[k + 1]) / 2);

// Fotos de la sesión de la Dukallpa, achicadas a 3240 px y aclaradas con retocar.py (ret_)
const V = (n: string, extra: Partial<Encuadre> = {}): Encuadre => ({ src: `trabajos/${ID}/img/ret_${n}.jpg`, w: 2160, h: 3240, ...extra });
const H = (n: string, cx: number, extra: Partial<Encuadre> = {}): Encuadre => ({ src: `trabajos/${ID}/img/ret_${n}.jpg`, w: 3240, h: 2160, cx, ...extra });
const macro = (extra: Partial<Encuadre> = {}): Encuadre => ({ src: `trabajos/${ID}/img/2745.jpg`, w: 3240, h: 2160, ...extra });
const entera = (desde: number, foto: Encuadre): Recorte => ({ desde, foto });
// v2: rectángulos de varios tamaños: ventana a la foto del recorte (vent) o recuadro con su propia foto (cuadro)
const vent = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });
const cuadro = (x: number, y: number, w: number, h: number, foto: Encuadre): Rect => ({ x, y, w, h, foto });
const rects = (desde: number, foto: Encuadre, ...qs: Rect[]): Recorte => ({ desde, foto, rects: qs });
const recuadros = (desde: number, ...qs: Rect[]): Recorte => ({ desde, foto: qs[0].foto as Encuadre, rects: qs });
// Adriana a cámara (video de Fatou, ya recortado a vertical en el R1: crudos/adriana.mp4 y su sonrisa), solo al final
const ADRIANA_DUR = 3.2;
const ADRIANA = 25.6; // entra con "lo cual hace…" (tramo E de la voz)
const SONRISA_DUR = 1.2;

// Mientras hay texto, los recortes no cruzan la banda del centro (0,44–0,56 del alto): ahí queda la foto oscura.
const recortes: Recorte[] = [
  // 0–3,4 s · "Mirala de cerca." (sola hasta que entra la voz, a los 2 s) — macro de la trama; la cámara "se aleja"
  // en saltos secos; el texto siempre sobre la zona caramelo
  entera(B(0), macro({ cx: 0.2, cy: 0.42, zoom: 3.2 })),
  entera(B(1), macro({ cx: 0.2, cy: 0.45, zoom: 2.2 })),
  entera(B(2), macro({ cx: 0.15, cy: 0.5, zoom: 1.5 })),
  // v3: más simple (sin los dos recortes de abajo): solo la manta en una franja arriba
  rects(B(3), H("2811", 0.5), vent(0, 0, 1, 0.36)),
  // 3,4–10 s · "Manta Dukallpa · baby alpaca" — el bosque en la banda del texto; la manta en recortes de varios tamaños
  entera(B(4), V("2758", { zoom: 1.4, cx: 0.7, cy: 0.35 })),
  recuadros(M(4), cuadro(0.5, 0.07, 0.42, 0.3, V("2804", { cy: 0.35 }))),
  rects(B(5), H("2810", 0.5), vent(0, 0.6, 1, 0.4)),
  entera(B(6), H("2853", 0.7, { zoom: 1.4, cy: 0.5 })),
  rects(M(6), V("2606", { cy: 0.3 }), vent(0, 0, 0.55, 0.42)),
  recuadros(B(7), cuadro(0.2, 0.6, 0.6, 0.34, V("2817", { cy: 0.45 }))),
  entera(B(8), H("2762", 0.7, { zoom: 1.4, cy: 0.65 })),
  rects(M(8), V("2845", { cy: 0.3 }), vent(0.4, 0, 0.6, 0.4)),
  rects(B(9), H("2822", 0.55), vent(0, 0.62, 0.6, 0.38)),
  entera(B(10), H("2852", 0.7, { zoom: 1.4, cy: 0.35 })),
  recuadros(M(10), cuadro(0.06, 0.06, 0.5, 0.36, V("2773", { cy: 0.4 }))),
  rects(B(11), H("2808", 0.45), vent(0, 0.58, 1, 0.42)),
  entera(M(11), H("2849", 0.7, { zoom: 1.2, cy: 0.65 })),
  // 10–21,8 s · secuencia de la Dukallpa (sin texto): ahora los recortes sí pueden cruzar el centro
  entera(B(12), V("2751")),
  rects(B(13), V("2821"), vent(0.5, 0, 0.5, 1)),
  entera(B(14), V("2824")),
  recuadros(M(14), cuadro(0.15, 0.28, 0.7, 0.36, H("2811", 0.55, { zoom: 1.3 }))),
  entera(B(15), H("2755", 0.55)),
  rects(B(16), V("2827"), vent(0, 0, 1, 0.5)),
  entera(B(17), V("2769")),
  rects(M(17), V("2834"), vent(0, 0, 0.45, 1)),
  entera(B(18), H("2849", 0.45)),
  recuadros(B(19), cuadro(0.42, 0.52, 0.52, 0.4, H("2810", 0.5, { zoom: 1.4 }))),
  entera(B(20), V("2765")),
  rects(M(20), H("2762", 0.4), vent(0, 0.55, 1, 0.45)),
  entera(B(21), H("2779", 0.5)),
  rects(B(22), V("2767"), vent(0, 0, 1, 0.45)),
  entera(B(23), V("2766")),
  recuadros(M(23), cuadro(0.08, 0.07, 0.52, 0.36, H("2778", 0.5))),
  entera(B(24), H("2760", 0.3)),
  rects(B(25), V("2833"), vent(0.55, 0, 0.45, 1)),
  // 21,8–26 s · chica envuelta en la manta — "Un abrazo perfecto para las noches de verano"
  entera(B(26), H("2781", 0.3, { zoom: 1.4, cy: 0.5 })),
  rects(M(26), V("2804", { cy: 0.7, zoom: 1.2 }), vent(0, 0.6, 1, 0.4)),
  entera(B(27), H("2793", 0.62)), // la cara queda arriba del texto
  recuadros(M(27), cuadro(0.5, 0.06, 0.44, 0.34, V("elegida3", { cy: 0.35 }))),
  entera(B(28), V("2769", { zoom: 1.4, cx: 0.7, cy: 0.65 })),
  rects(M(28), H("2810", 0.5), vent(0, 0.62, 0.55, 0.38)),
  entera(B(29), H("2778", 0.3, { zoom: 1.4, cy: 0.65 })),
  rects(B(30), V("2766", { cy: 0.28, zoom: 1.3 }), vent(0, 0, 1, 0.4)),
  // Adriana a cámara, solo al final ("…lo cual hace que estos productos sean heredables"), y su sonrisa
  { desde: ADRIANA, foto: V("2804"), video: { src: `trabajos/${ID}/crudos/adriana.mp4`, desdeS: 0 } },
  { desde: r(ADRIANA + ADRIANA_DUR), foto: V("2804"), video: { src: `trabajos/${ID}/crudos/adriana_sonrie.mp4`, desdeS: 0 } },
];
const finRecortes = r(ADRIANA + ADRIANA_DUR + SONRISA_DUR);

// ---------- Voz en off (voz_completa.wav = entrevista con la voz aislada; tiempos de alin_*.json) ----------
// A+B: 01:50,6–02:04 ("Cuando hace frío… o de la alpaca", sin la pausa de 1,4 s después de "más suave y")
// C: 01:45–01:50 ("tienen la capacidad de respirar…"; fuera de 00:48–01:43, como pide el guion)
// D+E: 05:44,4–05:53,6 ("estas fibras naturales… sean heredables")
const VOZ = `trabajos/${ID}/audio/voz_completa.wav`;
const tramos: [number, number, number][] = [
  // [desde en el archivo, hasta, inicio en el reel]
  // v3: la voz entra en el segundo 1,5 ("Mirala de cerca" queda sola hasta ahí)
  [110.5, 114.97, 1.5],
  [116.25, 124.25, 6.05],
  [105.0, 110.3, 14.6],
  [344.42, 349.15, 20.5],
  [349.55, 353.6, 25.65],
];
const voces: Voz[] = tramos.map(([a, z, ini]) => ({ src: VOZ, desdeS: a, durS: r(z - a), inicioS: ini }));
const enReel = (t: number) => {
  const tr = tramos.find(([a, z]) => t >= a - 0.05 && t <= z + 0.05);
  if (!tr) throw new Error(`palabra fuera de los tramos de voz: ${t}`);
  return r(tr[2] + (t - tr[0]));
};
// Subtítulos: frases cortas por sentido; cada uno entra en su primera palabra (−0,03 s) y dura hasta el siguiente
// ⚠️ "vicuña": Whisper sin pista oye "aritumia"/"ampunia"; con pista, "vicuña" (son los cuatro camélidos)
const frases: [string, number, number][] = [
  ["Cuando hace frío", 110.58, 111.56],
  ["no hay nada más liviano,", 111.94, 113.68],
  ["más suave y más abrigado,", 113.9, 117.26],
  ["que la fibra de los camélidos,", 117.72, 119.4], // así lo pidió el usuario (v3)
  ["como son la fibra del guanaco,", 119.5, 121.32],
  ["de la vicuña, de la llama", 121.6, 123.04],
  ["o de la alpaca.", 123.34, 124.12],
  ["Tienen la capacidad de respirar,", 105.08, 106.76],
  ["entonces", 107.18, 107.74],
  ["se adaptan al frío y al calor.", 108.14, 110.16],
  ["Estas fibras naturales", 344.5, 345.52],
  ["son de una riqueza", 345.6, 346.66],
  ["y de una longevidad enorme,", 346.7, 349.06],
  ["lo cual hace que estos productos", 349.62, 351.38],
  ["sean heredables.", 351.54, 353.44],
];
const subtitulos: Subtitulo[] = frases.map(([texto, a, z], i) => {
  const desde = r(enReel(a) - 0.03);
  const siguiente = i + 1 < frases.length ? r(enReel(frases[i + 1][1]) - 0.03) : Infinity;
  const hasta = Math.min(siguiente, r(enReel(z) + 0.6), r(finRecortes - 0.05)); // nunca sobre la placa
  return { texto, desde, hasta };
});

const reel: MontajeRecortesProps = {
  recortes,
  finRecortes,
  textos: [
    { desde: 0, hasta: B(4) - 0.1, lineas: ["Mirala de cerca"] },
    { desde: B(4) + 0.1, hasta: B(12) - 0.1, lineas: ["Manta Dukallpa", "baby alpaca"] },
    { desde: B(26) + 0.2, hasta: ADRIANA - 0.1, lineas: ["Un abrazo perfecto", "para las noches de verano"] },
  ],
  // v2: "Soft Hourglass" (lofcosmos), desde 13,338 s: entra la batería (v1: "Jazz Aesthetic", lafrey_music)
  musica: `trabajos/${ID}/audio/musica.wav`,
  placaS: 2.2,
  voces,
  subtitulos,
};

export const composiciones: ComposicionTrabajo[] = [
  { id: "animana-r4-noviembre-reel", component: MontajeRecortes, durationInFrames: duracionMontajeRecortes(reel), defaultProps: reel, salida: "r4-noviembre_9x16" },
];
