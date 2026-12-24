// Trabajo 2026-11-17_animana_r1-noviembre — reel R1 de noviembre: Adriana Marina cuenta de dónde nace Animaná (~52 s, 9:16).
// Los cortes caen en el inicio de cada frase (tiempos de datos/palabras.json, alinear.py; s del reel = s del original − 50,22).
import subtitulos from "../../../public/trabajos/2026-11-17_animana_r1-noviembre/datos/subtitulos.json";
import type { ComposicionTrabajo } from "../tipos";
import { duracionReelAdriana, ReelAdriana, type ReelAdrianaProps, type Toma } from "./ReelAdriana";

const ID = "2026-11-17_animana_r1-noviembre";
const T0 = 50.22; // inicio del tramo en "Entrevista solo voz.mp4"
const v = (nombre: string, hasta: number, extra: Partial<Toma> = {}): Toma => ({
  tipo: "video",
  src: `trabajos/${ID}/crudos/${nombre}.mp4`,
  hasta,
  desdeS: 0.3,
  ...extra,
});
const f = (nombre: string, hasta: number, extra: Partial<Toma> = {}): Toma => ({
  tipo: "foto",
  src: `trabajos/${ID}/img/${nombre}.jpg`,
  hasta,
  ...extra,
});

const z = (nombre: string, hasta: number, entrada: Toma["entrada"] = "corte", extra: Partial<Toma> = {}): Toma =>
  v(`fz_${nombre}`, hasta, { desdeS: 0, entrada, ...extra });

// 6ª tanda: todo con corte seco, sin barridos (pedido del usuario).
// 5ª tanda (2026-11-17, pedido del cliente): "las imágenes la bajan muchísimo". Adriana a cámara solo lo justo para leer
// el zócalo (3 s); después, cortes secos y barridos con el material del video "pad_fatou_en_mode_argentine" que pasó el
// cliente (tienda 13:55–14:20, Adriana hablando 15:08, Catamarca 17:23–19:25; nunca la conductora), fotos de Adriana
// (Noviembre/R1/Adriana) y la Cartera Aiken en la playa (fotos del R3). Del documental queda solo el telar.
const tomas: Toma[] = [
  // "En esta raíz es que nace Animaná": 11ª tanda (2026-11-18, pedido del cliente: no le gusta la división) → el clip
  // vertical en blanco y negro que mandó el cliente (Noviembre/R1/1118.mp4, proxy entrevista_1118.mp4). Empieza en el
  // 50,13 s del original (medido por correlación del audio, 0,99) y termina justo antes de "que es una marca".
  // Antes: entrevista_sinlogo en su formato 16:9 entre dos fotos de producto (marco).
  v("entrevista_1118", 3.03, { desdeS: T0 - 50.13 }),
  z("perchero", 4.3), // "que es una marca de ropa" (percheros de la tienda)
  z("chales", 5.55), // (chales colgados)
  z("apiladas", 7.11), // "y de decoración" (mantas de cerca)
  z("llamas", 8.89), // "que reúne las fibras naturales"
  z("llama", 9.89), // "de los Andes"
  z("montanas", 11.37), // "de Argentina, Perú" (cerros de Belén, Catamarca)
  z("santamaria", 13.15), // "Bolivia, Chile" (valle de Santa María)
  z("adri", 15.95), // "con el mundo y trabajando con" (Adriana hablando, 15:08)
  // 10ª tanda: los collages del video de Fatou (18:12–18:18) rearmados en vertical, tres cuadros apilados (preparar_fatou.sh)
  z("tejedora", 17.33), // "las comunidades locales" (madeja en el devanador · tejedora sonriendo · telar a rayas)
  z("ollas", 19.05), // "sus artes ancestrales" (ollas de tinte al fuego · tejedora · lana roja en la olla)
  z("textil", 20.25), // "sus capacidades" (trama de colores)
  f("adriana_17585", 21.71, { entrada: "corte" }), // "de tejeduría" (el chal tejido sobre la camisa)
  z("alpaca", 23.57), // "respetando sus formas"
  z("vellon", 24.99), // "de hilar, de tejer" (esquila del vellón)
  v("telar_hombre", 26.57, { x: 50, entrada: "corte" }), // "de telares" (documental)
  z("mascara", 27.95), // "aprendiendo con ellos"
  z("adri_sonrie", 29.35), // "y haciendo una pequeña" (Adriana sonríe)
  z("trama", 30.55), // "intervención de diseño" (8ª tanda: vuelve la trama, como en el borrador G)
  z("barrido", 31.75), // (la tela pasa frente a la cámara: entrada a los productos)
  f("amathilde_azul", 34.27, { y: 40, entrada: "corte" }), // "para poder transformar"
  z("poncho", 35.77), // "estos productos en productos"
  f("adriana_17501", 37.61, { x: 40, entrada: "corte" }), // "que pueden acompañarnos" (Adriana con el chal)
  f("adriana_17486", 39.81, { x: 25, entrada: "corte" }), // "en las ciudades cosmopolitas"
  f("aiken_playa", 41.3, { x: 33, entrada: "corte" }), // "en el uso diario" (Cartera Aiken en la playa, fotos del R3)
  f("aiken_1", 42.91, { x: 55, entrada: "corte" }), // "de nuestra vida"
  f("dukallpa_1", 44.7, { y: 35, entrada: "corte" }), // "y mejorar nuestra calidad de vida"
  f("dukallpa_2", 46.43, { y: 30, empuja: "fuera", entrada: "corte" }), // "tanto en nuestro hogar"
  f("alpage_1", 48.7, { y: 35, entrada: "corte" }), // "como en nuestro cuerpo"
];

const reel: ReelAdrianaProps = {
  tomas,
  rotulos: [
    // 11ª tanda: en lugar del zócalo "Adriana Marina / fundadora de Animaná", solo "Archivo Animaná" en cursiva, breve.
    // 12ª tanda: arriba a la izquierda ("creo que va a quedar mejor"), a 150 px: sobre la pared lisa, por encima de la barra
    // del perchero y sin tocar el pelo de Adriana (a 230 px, la altura estándar, pisaba las dos)
    { desde: 0.4, hasta: 2.6, lineas: ["Archivo Animaná"], lado: "izquierda", arriba: true, arribaPx: 150, cursiva: true },
    { desde: 31.85, hasta: 34.2, lineas: ["Chal Amathilde"], lado: "izquierda" },
    { desde: 39.95, hasta: 42.8, lineas: ["Cartera Aiken"], lado: "izquierda" },
    { desde: 43.05, hasta: 46.3, lineas: ["Manta Dukallpa"], lado: "izquierda" },
    { desde: 46.6, hasta: 48.6, lineas: ["Chal Alpage"], lado: "izquierda" },
  ],
  subtitulos,
  voz: `trabajos/${ID}/audio/voz.wav`,
  musica: `trabajos/${ID}/audio/musica.wav`, // Mixkit 351 "Slow Pop" (Arulo), preparada a −14 LUFS
  musicaDb: -20,
  musicaPlacaDb: -6,
  cierreS: 3.2,
};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "animana-r1-noviembre-reel",
    component: ReelAdriana,
    durationInFrames: duracionReelAdriana(reel),
    defaultProps: reel,
    salida: "r1-noviembre_9x16",
  },
];
