// Trabajo 2026-11-18_bonete_placa-cierre — placa de cierre de los reels de Bonete (plantilla PlacaBonete):
// "el bonete se posa" (letras que suben, el triángulo rojo baja desde su contorno, punto que late, eslogan que
// se abre). Muda, 3,5 s, 9:16. Dos versiones: fondo azul y fondo blanco.
import {
  BONETE_AZUL,
  BONETE_BLANCO,
  BONETE_ROJO,
} from "../../marcas/bonete/marca";
import {
  DURACION_PLACA,
  PlacaBonete,
  type PlacaBoneteProps,
} from "../../plantillas/PlacaBonete/PlacaBonete";
import type { ComposicionTrabajo } from "../tipos";

// [variante, props] — para sumar un color, agregar una fila
const VARIANTES: [string, PlacaBoneteProps][] = [
  [
    "azul",
    { fondo: BONETE_AZUL, tinta: BONETE_BLANCO, rojo: BONETE_ROJO, fondoOpacidad: 0.08, ecoOpacidad: 0.14 },
  ],
  [
    "blanco",
    { fondo: BONETE_BLANCO, tinta: BONETE_AZUL, rojo: BONETE_ROJO, fondoOpacidad: 0.08, ecoOpacidad: 0.14 },
  ],
];

export const composiciones: ComposicionTrabajo[] = VARIANTES.map(
  ([variante, props]): ComposicionTrabajo => ({
    id: `bonete-placa-cierre-${variante}`,
    component: PlacaBonete,
    durationInFrames: DURACION_PLACA,
    defaultProps: props,
    salida: `placa-cierre-${variante}_9x16`,
  }),
);
