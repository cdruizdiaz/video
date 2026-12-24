// Trabajo 2026-12-21_rastro_bts-produ — TikTok 9:16 de RASTRO: detrás de escena del día de producción.
// Sin subtítulos, sin gráficos, sin música (la agrega RASTRO). Hilo: "acompáñame a buscar el micro que perdimos".
// Las tomas con voz se cortan en los silencios medidos con silencedetect; los inserts van mudos (criterio general).
import type { ComposicionTrabajo } from "../tipos";
import { paletaRastro, rastro } from "../../marcas/rastro/marca";
import { duracionReelDetras, ReelDetras, type ReelDetrasProps, type TomaDetras } from "../../plantillas/ReelDetras/ReelDetras";

const ID = "2026-12-21_rastro_bts-produ";

// [clip, desde, hasta, opciones]: v = con voz; m = insert mudo. Ganancias para igualar las voces (~-28 dB de media).
type Op = Partial<Pick<TomaDetras, "plano" | "origen" | "gananciaDb">>;
const v = (clip: string, desdeS: number, hastaS: number, op: Op = {}): TomaDetras => ({
  src: `trabajos/${ID}/crudos/IMG_${clip}.mp4`, desdeS, hastaS, plano: "original", ...op,
});
const m = (clip: string, desdeS: number, hastaS: number, op: Op = {}): TomaDetras => ({ ...v(clip, desdeS, hastaS, op), muda: true });

const tomas: TomaDetras[] = [
  // 1 · Arranque: "Hoy, producción para Rastro" (abre el perchero) → "Estamos todas listas menos Paula"
  v("0219", 0.45, 2.4),
  v("5485", 0.25, 2.75, { gananciaDb: 4 }),
  v("5485", 4.0, 5.5, { gananciaDb: 4 }),
  // 2 · Montaje rápido del estudio (mudo)
  m("0272", 1.2, 1.8),
  m("0236", 2.9, 3.5),
  m("0211", 2.0, 2.65),
  m("4190", 2.2, 2.8),
  m("0208", 0.2, 0.85),
  m("4204", 0.3, 0.95),
  // 3 · "Agarrá los lentes, ponete tus accesorios y vamos con eso" (con aire al final: 1ª revisión)
  v("0246", 3.31, 6.1),
  m("0249", 4.9, 6.0),
  // 4 · El micro perdido (≈ segundo 13,5): "Acompáñame a buscar el micro que perdimos… ¿Dónde estará?"
  //     audio limpio con DeepFilterNet (limpiar_voz.sh) y arranque en 0,36 (en 0,25 hay un clic de la grabación)
  v("0270_limpio", 0.36, 3.57, { gananciaDb: 4 }),
  v("0270_limpio", 4.8, 5.45, { gananciaDb: 4, plano: "abierto", origen: "55% 35%" }),
  // 5 · Risas del rodaje
  m("4197", 4.4, 5.1),
  v("0238", 27.2, 30.65, { gananciaDb: 6 }),
  v("4192", 4.65, 6.45, { gananciaDb: 4 }),
  // 6 · La causa: "Chicas, tenemos los micrófonos puestos… Sacátelos ahora"
  v("0238", 251.2, 253.09),
  v("0238", 256.89, 258.65, { plano: "cerrado", origen: "45% 42%" }),
  // 7 · La búsqueda
  v("0271", 7.6, 10.26),
  v("0271", 15.02, 17.45),
  v("0271", 18.8, 20.25),
  v("0271", 22.27, 24.65),
  // 8 · Apareció
  v("0274", 11.18, 13.08),
  v("0274", 15.62, 17.3),
  // 9 · Cierre: el papelito "RASTRO" — "Uno hace lo que puede" — y a la pared
  v("0284", 3.9, 5.5, { gananciaDb: 5 }),
  m("4214", 2.8, 4.0),
];

const props: ReelDetrasProps = {
  tomas,
  placa: { durS: 0, logo: rastro.logo, fondo: paletaRastro.papel, fuente: rastro.fuente, tinta: paletaRastro.tinta },
  estilo: { fuente: rastro.fuente, resalte: paletaRastro.bordo, resalteFondo: true },
};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "rastro-bts-produ-9x16",
    component: ReelDetras,
    durationInFrames: duracionReelDetras(props),
    defaultProps: props,
    salida: "bts-produ_9x16",
  },
];
