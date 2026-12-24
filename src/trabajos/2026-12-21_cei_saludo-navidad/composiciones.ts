// Trabajo 2026-12-21_cei_saludo-navidad: saludo de Navidad a cámara, recortado y con subtítulos del CEI. Ver TRABAJO.md.
import type { ComposicionTrabajo } from "../tipos";
import { BloomieSaludo, DURACION_BLOOMIE_SALUDO } from "./BloomieSaludo";
import { DURACION_PLACA, PlacaBloomie } from "./PlacaBloomie";
import { DURACION, SaludoNavidad } from "./SaludoNavidad";

export const composiciones: ComposicionTrabajo[] = [
  { id: "cei-saludo-navidad", component: SaludoNavidad, durationInFrames: DURACION, defaultProps: {}, salida: "saludo-navidad_9x16" },
  // Pieza bloomie-saludo (v4+): placa de Bloomie + transición animada de discos + saludo
  { id: "cei-bloomie-saludo", component: BloomieSaludo, durationInFrames: DURACION_BLOOMIE_SALUDO, defaultProps: {}, salida: "bloomie-saludo_9x16" },
  // Placa de Bloomie animada por capas; sola (v1–v3 se unían al saludo con ffmpeg: unir_bloomie.sh)
  { id: "cei-saludo-navidad-placa-bloomie", component: PlacaBloomie, durationInFrames: DURACION_PLACA, defaultProps: {}, salida: "bloomie-saludo_9x16" },
];
