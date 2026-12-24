// Trabajo 2026-11-20_animana_r2-noviembre — reel R2 de noviembre: "Chaleco Tulipán" (lino reversible), 13 s (v4; 10 s en la v3), 9:16.
// v3 (correcciones del cliente, 2026-11-20): montaje rápido con recortes al estilo de la referencia
// "R4 Final Chal amathilde.mp4": cada foto entra en seco, entera o en franjas horizontales sobre la anterior (a veces se
// completa, a veces la tapa otra), un cambio cada medio pulso. Sin animar las imágenes y sin collages fijos de 3 fotos.
// Textos: el 1º con entrada desde el cuadro 0, el 2º a los 3 s y el 3º a los 7 s; blancos y lisos.
// Guion: Clientes/Animaná/Noviembre/R2/animana estrategia noviembre v3.md (mismo orden, comprimido a 10 s).
// Música: "Whispers in the rain" (lp-studio, lo-fi) desde 10,566 s del tema, donde entra la batería.
import pulsos from "../../../public/trabajos/2026-11-20_animana_r2-noviembre/datos/pulsos.json";
import type { ComposicionTrabajo } from "../tipos";
import { duracionMontajeRecortes, MontajeRecortes, type Encuadre, type MontajeRecortesProps, type Recorte } from "./MontajeRecortes";

const ID = "2026-11-20_animana_r2-noviembre";
// Grilla de pulsos (83,4 bpm): el primero (0,39 s) se extrapola hacia atrás; b(k) = pulso k, m(k) = medio pulso después
const P = [Math.round((2 * pulsos.pulsos[0] - pulsos.pulsos[1]) * 1000) / 1000, ...pulsos.pulsos];
const b = (k: number) => P[k];
const m = (k: number) => Math.round(((P[k] + P[k + 1]) / 2) * 1000) / 1000;

// Fotos del iPhone retocadas (ret_, 4032×3024) y de estudio (1575×2362 verticales o 2362×1575)
const ip = (n: number, cx: number, extra: Partial<Encuadre> = {}): Encuadre => ({ src: `trabajos/${ID}/img/ret_${n}.jpg`, w: 4032, h: 3024, cx, ...extra });
const ev = (n: string, extra: Partial<Encuadre> = {}): Encuadre => ({ src: `trabajos/${ID}/img/${n}.jpg`, w: 1575, h: 2362, ...extra });
const eh = (n: string, cx: number, extra: Partial<Encuadre> = {}): Encuadre => ({ src: `trabajos/${ID}/img/${n}.jpg`, w: 2362, h: 1575, cx, ...extra });
// v5: las tres primeras (palmeras, bajo "Una cara para el sol") con el color de colorear.py: más contraste y saturación
const col = (n: number, cx: number, extra: Partial<Encuadre> = {}): Encuadre => ({ ...ip(n, cx, extra), src: `trabajos/${ID}/img/col_${n}.jpg` });
const entera = (desde: number, foto: Encuadre): Recorte => ({ desde, foto });
const franjas = (desde: number, foto: Encuadre, bandas: [number, number][]): Recorte => ({ desde, foto, bandas });

// Las franjas dejan libre la banda del texto (0,44–0,56 del alto) cuando hay texto en pantalla
const recortes: Recorte[] = [
  // "Una cara para el sol." — entre las palmeras; arranca con ella mirando a cámara
  entera(0, col(5587, 0.5, { zoom: 1.3, cy: 0.6 })), // la cara arriba del texto
  franjas(m(0), col(5622, 0.6, { zoom: 1.3, cy: 0.6 }), [[0, 0.32], [0.68, 1]]),
  entera(b(1), col(5622, 0.6, { zoom: 1.3, cy: 0.6 })),
  franjas(m(1), col(5597, 0.61, { zoom: 1.3, cy: 0.6 }), [[0.6, 1]]),
  entera(b(2), col(5597, 0.61, { zoom: 1.3, cy: 0.6 })),
  // la arena
  franjas(m(2), ip(5792, 0.3), [[0, 0.4]]),
  entera(b(3), ip(5792, 0.3)),
  franjas(m(3), ip(5811, 0.6), [[0.66, 1]]),
  // "Otra para cuando baja." (3 s)
  franjas(b(4), ip(5802, 0.3), [[0, 0.34]]),
  entera(m(4), ip(5850, 0.4)),
  franjas(b(5), ip(5796, 0.33), [[0, 0.3], [0.7, 1]]),
  // el Entero Helena (el lado blanco)
  entera(m(5), ip(5935, 0.43, { zoom: 1.35, cy: 0.7 })),
  franjas(b(6), ip(5934, 0.45, { zoom: 1.3, cy: 0.35 }), [[0, 0.38]]),
  entera(m(6), ip(5934, 0.42, { zoom: 1.35, cy: 0.7 })),
  // detalle del botón y del lino
  franjas(b(7), ev("RosaOscuro1147"), [[0.62, 1]]),
  entera(m(7), ev("RosaOscuro1147")),
  franjas(b(8), eh("Camel1784", 0.45), [[0, 0.36]]),
  franjas(m(8), eh("RosaOscuro1155", 0.4), [[0.64, 1]]),
  // "Chaleco Tulipán · lino reversible" (7 s): el texto blanco sobre el chaleco negro
  entera(b(9), ev("Negro2423")),
  franjas(b(10), ev("Camel1766", { cy: 0.3 }), [[0, 0.4]]),
  franjas(m(10), eh("Verde1927", 0.5), [[0.62, 1]]),
  entera(b(11), eh("Negro2420", 0.55)),
  franjas(b(12), eh("RosaOscuro1155", 0.4), [[0.62, 1]]), // detalle de botones abajo (no una cabeza sobre otro cuerpo)
  // v4: el producto se luce solo (sin texto ni recortes), cada foto entera un pulso o medio
  entera(b(13), ev("Camel1766", { cy: 0.45 })),
  entera(b(14), ev("RosaOscuro1129", { cy: 0.45 })),
  entera(b(15), eh("Verde2139", 0.5)), // el lado blanco del reversible
  entera(m(15), eh("Verde1927", 0.5)),
];

const reel: MontajeRecortesProps = {
  recortes,
  finRecortes: b(16), // 11,84 s
  textos: [
    { desde: 0, hasta: 2.75, lineas: ["Una cara para el sol"] },
    { desde: 3.0, hasta: 5.3, lineas: ["Otra para cuando baja"] },
    { desde: 7.0, hasta: b(13) - 0.1, lineas: ["Chaleco Tulipán", "lino reversible"] },
  ],
  musica: `trabajos/${ID}/audio/musica.wav`,
  placaS: Math.round((13 - b(16)) * 1000) / 1000, // hasta los 13 s (v4)
};

export const composiciones: ComposicionTrabajo[] = [
  { id: "animana-r2-noviembre-reel", component: MontajeRecortes, durationInFrames: duracionMontajeRecortes(reel), defaultProps: reel, salida: "r2-noviembre_9x16" },
];
