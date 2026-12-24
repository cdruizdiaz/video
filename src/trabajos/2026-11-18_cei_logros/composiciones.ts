// Trabajo 2026-11-18_cei_logros — motion graphic para un reel del CEI que repasa las actividades del año: cada una con
// sus fotos y un check de "logrado", al ritmo de la música que mandó el usuario (117,5 bpm), y al final la lista entera
// tildada. 13,5 s (lo que dura la música), 9:16. Plantilla ChecklistLogros.
import pulsos from "../../../public/trabajos/2026-11-18_cei_logros/datos/pulsos.json";
import { PALETA_CEI as C } from "../../marcas/cei/marca";
import {
  type Actividad,
  ChecklistLogros,
  type ChecklistLogrosProps,
  duracionChecklist,
  type Foto,
} from "../../plantillas/ChecklistLogros/ChecklistLogros";
import type { ComposicionTrabajo } from "../tipos";

const ID = "2026-11-18_cei_logros";
// fotos preparadas en img/ (máx. 1600 px; la 5476 de la pileta venía de costado: girada 90°)
const foto = (n: number, aspecto: number, extra: Partial<Foto> = {}): Foto => ({
  src: `trabajos/${ID}/img/f${n}.jpg`,
  aspecto,
  ...extra,
});
const HUESO = C.hueso;

// Orden y fotos: los del pedido. Cada actividad con otro color del CEI (regla: no repetir colores entre placas).
const actividades: Actividad[] = [
  {
    titulo: "Halloween pajama party",
    fotos: [foto(5493, 4 / 3)],
    fondo: C.vino,
    tinta: HUESO,
    sello: C.calabaza,
    selloTinta: HUESO,
    renglones: 2,
  },
  {
    titulo: "Visit to the theater",
    fotos: [
      foto(5479, 1600 / 1050),
      foto(5477, 1600 / 1048),
      foto(5478, 1600 / 1079),
    ],
    fondo: C.royal,
    tinta: HUESO,
    sello: C.agosto,
    selloTinta: C.royal,
  },
  {
    titulo: "English breakfast",
    fotos: [foto(5487, 4 / 3), foto(5489, 4 / 3), foto(5488, 4 / 3)],
    fondo: C.calabaza,
    tinta: HUESO,
    sello: C.royal,
    selloTinta: HUESO,
  },
  {
    titulo: "Go swimming",
    fotos: [foto(5476, 1600 / 1068), foto(5475, 1600 / 1054)],
    fondo: C.cielo,
    tinta: C.royal,
    sello: C.royal,
    selloTinta: HUESO,
  },
  {
    titulo: "A trip to England",
    fotos: [foto(5492, 16 / 9), foto(5491, 16 / 9)],
    fondo: C.carbon,
    tinta: HUESO,
    sello: C.cielo,
    selloTinta: C.carbon,
  },
  {
    titulo: "Act like Shakespeare",
    fotos: [
      foto(5485, 1600 / 895),
      foto(5484, 1600 / 894),
      foto(5483, 1600 / 895),
    ],
    fondo: C.canela,
    tinta: HUESO,
    sello: C.vino,
    selloTinta: HUESO,
  },
  {
    titulo: "Go to the zoo",
    fotos: [
      foto(5481, 1600 / 1157),
      foto(5480, 1600 / 1131),
      foto(5482, 1600 / 1174),
    ],
    fondo: HUESO,
    tinta: C.royal,
    sello: C.calabaza,
    selloTinta: HUESO,
  },
];

// Cada actividad dura 3 pulsos: arranca en los pulsos 0, 3, 6… (scripts/pulsos.py → datos/pulsos.json, medidos sobre
// musica_original.wav). La música arranca con 0,33 s de silencio: se recorta (preparar_musica.sh → musica.wav) y los
// pulsos se corren lo mismo, así la primera actividad entra enseguida.
const RECORTE = 0.33;
const inicios = Array.from(
  { length: actividades.length + 1 },
  (_, i) => pulsos.pulsos[i * 3] - RECORTE,
);

const props: ChecklistLogrosProps = {
  actividades,
  inicios,
  duracionS: pulsos.duracion - RECORTE,
  musica: `trabajos/${ID}/audio/musica.wav`, // audio del video de WhatsApp que mandó el usuario, sin el silencio inicial
  lista: { fondo: C.royal, tinta: HUESO, caja: C.agosto, tilde: C.royal },
  contador: false, // v1: sin el "01 / 07" (pedido sobre el borrador B)
  centrarFotos: true, // v1: fotos centradas
  pegarFotos: true, // v2: fotos más cerca del título
};

export const composiciones: ComposicionTrabajo[] = [
  {
    id: "cei-logros-checklist",
    component: ChecklistLogros,
    durationInFrames: duracionChecklist(props),
    defaultProps: props,
    salida: "logros-checklist_9x16",
  },
];
