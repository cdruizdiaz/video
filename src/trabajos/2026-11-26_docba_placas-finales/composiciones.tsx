// Trabajo 2026-11-26_docba_placas-finales — placas finales animadas de los reels de DOCBA, sueltas (sin video), para usar
// en otros montajes: la misma PlacaDocba de la plantilla ReelDocba (panel que sube + logotipo que se arma letra por letra +
// leyendas), en sus dos colores: naranja (fondo naranja, logo hueso: R1/R2) y clara (fondo hueso, logo naranja: R3/R4),
// con cada una de las tres leyendas usadas en los reels.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { ComposicionTrabajo } from "../tipos";
import { PlacaDocba } from "../../plantillas/ReelDocba/ReelDocba";

const DURACION = 120; // 4 s: la animación termina en el cuadro ~72 y queda quieta

type P = { leyenda?: string; direccion?: string; invertida?: boolean };
const Placa: React.FC<P> = (p) => (
  <AbsoluteFill>
    <PlacaDocba {...p} />
  </AbsoluteFill>
);

const DIRECCION = "BUENOS AIRES 864 · NUEVA CÓRDOBA";
const LEYENDAS: { clave: string; leyenda: string }[] = [
  { clave: "origen", leyenda: "DENOMINACIÓN DE ORIGEN CÓRDOBA" }, // R1 (la del manual)
  { clave: "fin-de-anio", leyenda: "RESERVÁ TU FIN DE AÑO EN DOCBA" }, // R2 y R3
  { clave: "horario", leyenda: "LUNES A SÁBADO · 8:30 A 21 HS" }, // R4
];

export const composiciones: ComposicionTrabajo[] = LEYENDAS.flatMap(({ clave, leyenda }) =>
  (["naranja", "clara"] as const).map((color) => ({
    id: `docba-placa-${clave}-${color}`,
    component: Placa,
    durationInFrames: DURACION,
    defaultProps: { leyenda, direccion: DIRECCION, invertida: color === "clara" },
    salida: `placa-${clave}-${color}_9x16`,
  })),
);
