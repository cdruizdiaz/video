// Trabajo 2026-12-11_cei_tbow-20-anios: cierre "20 years of CEI" del último reel de The book of wishes. Ver TRABAJO.md.
import fotos from "../../../public/trabajos/2026-12-11_cei_tbow-20-anios/datos/fotos.json";
import type { ComposicionTrabajo } from "../tipos";
import { VeinteCollage, VeinteMezcla, VeinteMuro, type VeinteProps } from "./Veinte";

const DURACION = 450; // 15 s

// "years of CEI" entra en el cuadro 170; desde los 7,7 s la palabra rota cada ~1 s y vuelve a CEI.
const props: VeinteProps = {
  fotos,
  palabras: ["CEI", "learning", "love", "friendship", "laughter", "memories", "CEI"],
  cambios: [170, 232, 264, 296, 328, 360, 392],
};

export const composiciones: ComposicionTrabajo[] = [
  { id: "cei-20-anios-collage", component: VeinteCollage, durationInFrames: DURACION, defaultProps: props, salida: "20-anios-collage_9x16" },
  { id: "cei-20-anios-muro", component: VeinteMuro, durationInFrames: DURACION, defaultProps: props, salida: "20-anios-muro_9x16" },
  // Mezcla (2026-12-11): el primer "CEI" se llega a leer y enseguida arranca la rotación.
  {
    id: "cei-20-anios-mezcla",
    component: VeinteMezcla,
    durationInFrames: DURACION,
    defaultProps: { ...props, cambios: [172, 206, 238, 270, 302, 334, 366] },
    salida: "20-anios_9x16",
  },
];
