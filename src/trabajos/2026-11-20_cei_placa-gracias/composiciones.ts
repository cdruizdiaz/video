// Trabajo 2026-11-20_cei_placa-gracias: placa final de agradecimiento del CEI (9:16, 7 s, sin audio). Ver TRABAJO.md.
import type { ComposicionTrabajo } from "../tipos";
import { PlacaGracias } from "./PlacaGracias";

export const composiciones: ComposicionTrabajo[] = [
  { id: "cei-placa-gracias", component: PlacaGracias, durationInFrames: 210, defaultProps: {}, salida: "placa-gracias_9x16" },
];
