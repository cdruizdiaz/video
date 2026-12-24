// Cuentas puras de la plantilla Documental: línea de tiempo (tomas con fundidos encadenados), insertos anclados y
// volumen de la música (ducking bajo las tomas con voz). Sin React: se prueban en __tests__.

export const FPS = 30;
const FUNDIDO_DEFECTO_S = 0.8;
const RAMPA_MUSICA_S = 0.7; // lo que tarda la música en bajar y subir alrededor de la voz
const ENTRADA_MUSICA_S = 1.5;

export type Look = "calido" | "archivo" | "ninguno";

export type TomaDoc = {
  id?: string; // para anclar insertos
  src: string;
  desdeS: number;
  hastaS: number;
  entrada?: "corte" | "fundido" | "negro"; // cómo entra respecto de la toma anterior (por defecto, corte)
  entradaS?: number; // duración del fundido de entrada
  muda?: boolean;
  voz?: boolean; // toma con voz: la música baja mientras dura
  gananciaDb?: number;
  audioSrc?: string; // audio de otro archivo (voz limpia), mismos tiempos
  look?: Look;
  zoom?: [number, number]; // escala al empezar y al terminar (empuje lento)
  origen?: string;
  velocidad?: number;
};

export type InsertoDoc = {
  src: string;
  desdeS: number;
  hastaS: number;
  // dónde va: sobre la toma `toma` (id), cuando esa toma pasa por el segundo `aS` de su proxy; o en un segundo absoluto
  toma?: string;
  aS?: number;
  enS?: number;
  fundidoS?: number;
  conSonido?: boolean;
  volumen?: number;
  look?: Look;
  zoom?: [number, number];
  origen?: string;
  velocidad?: number;
};

// Voz en off: solo audio, anclada igual que un inserto (sobre una toma, en un segundo de su proxy)
export type VozDoc = { src: string; desdeS: number; hastaS: number; toma?: string; aS?: number; enS?: number; gananciaDb?: number };

export type DocumentalProps = {
  tomas: TomaDoc[];
  insertos?: InsertoDoc[];
  voces?: VozDoc[];
  musica?: { src: string; desdeS?: number; volumen: number; bajoVoz: number; salidaS?: number };
  cierreNegroS?: number;
  grano?: boolean;
  vineta?: boolean;
};

export type TomaEnLinea = TomaDoc & {
  desde: number; // cuadro de la línea de tiempo donde empieza
  dura: number;
  entrada: "corte" | "fundido" | "negro";
  fundeEntrada: number; // cuadros de fundido de imagen y audio al entrar
  fundeSalida: number; // cuadros de fundido de audio al salir (lo que dura el fundido de la toma siguiente)
  salidaNegro: number; // cuadros de fundido a negro al salir (si la siguiente entra "desde negro")
};
export type InsertoEnLinea = InsertoDoc & { desde: number; dura: number };
export type VozEnLinea = VozDoc & { desde: number; dura: number };

export const cuadros = (s: number) => Math.round(s * FPS);
const duraToma = (t: TomaDoc) => Math.max(1, Math.round(((t.hastaS - t.desdeS) * FPS) / (t.velocidad ?? 1)));

export const armarLinea = (
  p: DocumentalProps,
): { tomas: TomaEnLinea[]; insertos: InsertoEnLinea[]; voces: VozEnLinea[]; total: number } => {
  const tomas: TomaEnLinea[] = [];
  let fin = 0;
  p.tomas.forEach((t, i) => {
    const dura = duraToma(t);
    const entrada = i === 0 && t.entrada === "fundido" ? "negro" : (t.entrada ?? "corte");
    const previa = tomas[i - 1];
    let fu = entrada === "corte" ? 0 : cuadros(t.entradaS ?? FUNDIDO_DEFECTO_S);
    // un fundido no puede durar más que media toma (ni que media toma anterior)
    fu = Math.min(fu, Math.floor(dura / 2), previa ? Math.floor(previa.dura / 2) : fu);
    const desde = entrada === "fundido" ? fin - fu : fin;
    if (previa) {
      if (entrada === "fundido") previa.fundeSalida = fu;
      if (entrada === "negro") {
        previa.salidaNegro = fu;
        previa.fundeSalida = fu;
      }
    }
    tomas.push({ ...t, desde, dura, entrada, fundeEntrada: fu, fundeSalida: 0, salidaNegro: 0 });
    fin = desde + dura;
  });
  const total = fin;
  const anclar = (x: { src: string; toma?: string; aS?: number; enS?: number }) => {
    if (x.toma === undefined) return cuadros(x.enS ?? 0);
    const t = tomas.find((y) => y.id === x.toma);
    if (!t) throw new Error(`${x.src}: no existe la toma "${x.toma}"`);
    return t.desde + Math.round((((x.aS ?? t.desdeS) - t.desdeS) * FPS) / (t.velocidad ?? 1));
  };
  const insertos: InsertoEnLinea[] = [];
  for (const ins of p.insertos ?? []) {
    const desde = anclar(ins);
    const dura = Math.min(duraToma(ins as TomaDoc), total - desde);
    if (dura > 0 && desde >= 0) insertos.push({ ...ins, desde, dura });
  }
  const voces: VozEnLinea[] = [];
  for (const v of p.voces ?? []) {
    const desde = anclar(v);
    const dura = Math.min(cuadros(v.hastaS - v.desdeS), total - desde);
    if (dura > 0 && desde >= 0) voces.push({ ...v, desde, dura });
  }
  return { tomas, insertos, voces, total };
};

export const duracionDocumental = (p: DocumentalProps) => armarLinea(p).total;

// Volumen de la música en el cuadro f: `volumen` cuando nadie habla, `bajoVoz` durante las tomas con voz, con rampas.
export const volumenMusica = (f: number, p: DocumentalProps, tomas: { desde: number; dura: number; voz?: boolean }[], total: number) => {
  const m = p.musica;
  if (!m) return 0;
  const rampa = cuadros(RAMPA_MUSICA_S);
  let cerca = 0; // 0 = lejos de la voz, 1 = dentro de una toma con voz
  for (const t of tomas) {
    if (!t.voz) continue;
    const a = t.desde;
    const b = t.desde + t.dura;
    const k = f < a ? 1 - (a - f) / rampa : f > b ? 1 - (f - b) / rampa : 1;
    if (k > cerca) cerca = k;
  }
  cerca = Math.max(0, Math.min(1, cerca));
  const base = m.volumen + (m.bajoVoz - m.volumen) * cerca;
  const entra = Math.min(1, f / cuadros(ENTRADA_MUSICA_S));
  const salida = cuadros(m.salidaS ?? 3);
  const sale = Math.max(0, Math.min(1, (total - f) / salida));
  return base * entra * sale;
};
