// Trabajo 2026-11-19_cei_tbow-r2-plan: montaje con tomas superpuestas para el tramo del R2 de "The book of wishes" en
// que los chicos empiezan a idear el plan. Ver TRABAJO.md.
// Tramos elegidos con analizar.py (foco, brillo, movimiento de cámara y temblor por cuadro → datos/analisis.json) y
// las hojas de contacto: solo partes con la cámara quieta o en movimiento suave (sin barridos ni sacudidas).
// Tiempos en segundos de cada toma (los proxies conservan los tiempos del original).
import { duracionMontajePlan, MontajePlan, type MontajePlanProps } from "./MontajePlan";
import type { ComposicionTrabajo } from "../tipos";

const ID = "2026-11-19_cei_tbow-r2-plan";

// v2: solo planos detalle (sin C0074, el grupo entero), con color corregido.
// v3: arranca con una toma sola (una mano empieza a dibujar) y después entran las superposiciones.
// v4: cada tramo es el más quieto de su toma (trayectorias.py) y se fija como trípode (fijar_tramos.py →
// estab/<toma>_<desde>.mp4, solo ese tramo): sin la "flotación" de la estabilización suavizada. Las ideas entran en
// un círculo de borde difuminado, sin giro. El primer plano arranca en el segundo 1 de C0068.
type Tramo = [toma: string, desde: number, hasta: number];
const archivo = (toma: string, desde: number) => `${toma}_${desde.toFixed(1)}`;
const prot = ([toma, desde, hasta]: Tramo) => ({ toma: archivo(toma, desde), desdeS: 0, hastaS: hasta - desde });
const idea = ([toma, desde, hasta]: Tramo, inicioS: number, lado: 1 | -1, opacidad: number) => ({
  toma: archivo(toma, desde),
  desdeS: 0,
  durS: hasta - desde,
  inicioS,
  lado,
  opacidad,
});

// Tramos que procesa fijar_tramos.py (mantener en sincronía: ver TRABAJO.md → Cómo rehacerlo)
const props: MontajePlanProps = {
  carpeta: `trabajos/${ID}/estab`,
  protagonistas: [
    prot(["C0068", 1.0, 4.0]), // sola: una mano empieza a dibujar en azul sobre el papel en blanco
    prot(["C0072", 17.0, 20.0]), // manos escribiendo en rosa junto a TABLETS
    prot(["C0070", 2.6, 4.4]), // Big Ben
    prot(["C0068", 6.0, 8.1]), // "ROOMS" y la pantalla verde, varias manos
    prot(["C0073", 17.0, 19.4]), // manos dibujando el aire acondicionado
    prot(["C0076", 0.4, 2.6]), // "ROOMS!!" + interactive screen
    prot(["C0078", 4.4, 6.1]), // "¡Big Ben!"
    prot(["C0075", 0.2, 3.4]), // Air Conditioner: cierre sin superposiciones
  ],
  // entran a los 2,6 s (antes, la primera toma sola)
  ideas: [
    idea(["C0071", 1.4, 4.0], 2.6, 1, 0.36), // mano sobre TABLETS
    idea(["C0078", 1.0, 2.4], 5.0, -1, 0.36), // MOVIE
    idea(["C0069", 8.2, 10.2], 6.2, -1, 0.32), // escribiendo MOVIE
    idea(["C0077", 0.0, 1.4], 7.9, 1, 0.42), // interactive screen
    idea(["C0072", 6.0, 9.0], 8.8, 1, 0.38), // escribiendo junto a TABLETS
    idea(["C0077", 5.2, 7.4], 10.6, -1, 0.36), // TABLETS
    idea(["C0073", 22.6, 24.0], 12.3, 1, 0.4), // interactive screen con manos
    idea(["C0068", 10.6, 12.0], 13.3, -1, 0.4), // dibujando la pantalla
    idea(["C0072", 20.2, 21.4], 14.4, 1, 0.36), // última pasada
  ],
};

export const composiciones: ComposicionTrabajo[] = [
  { id: "cei-tbow-r2-plan", component: MontajePlan, durationInFrames: duracionMontajePlan(props), defaultProps: props, salida: "plan_9x16" },
];
