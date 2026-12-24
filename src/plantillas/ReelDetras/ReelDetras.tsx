// Plantilla "ReelDetras": reel 9:16 de detrás de escena, dinámico y con humor. Encadena tomas de un mismo material:
//  - tomas con voz (velocidad 1): audio original, subtítulos palabra a palabra y cortes secos que alternan dos planos
//    (abierto apenas recortado / cerrado sobre la cara) para que cada salto se sienta como un "punch";
//  - tomas en cámara rápida (velocidad > 1): mudas, con un sello "x8" que titila y un rótulo opcional (pegatina en seco);
//  - tomas mudas a velocidad normal (planos de detalle) y gráficos que aparecen en seco, sin animación (pedido de RASTRO);
//  - música de fondo que se baja sola bajo la voz (ducking por tramos) y placa final con una frase y el logo.
//  - voz en off (prop `voz` de la toma): la imagen es un insert mudo y el audio y los subtítulos salen de otro archivo;
//    tomas seguidas de la misma locución sin fundido en el corte (`rampaEntrada/rampaSalida: false`).
//  - insertos (prop `insertos`): otro video mudo encima de la voz, a pantalla completa o en un recuadro que destaca
//    sobre la toma (con zoom leve), anclados a un momento de la voz para que sobrevivan a un re-armado de las tomas.
//  - mención animada (prop `mencion`): pastilla con un @usuario que entra con resorte y se escribe (motion graphic).
// Tiempos en segundos del proxy; acá se pasan a cuadros. Zona segura de Instagram: nada en y < 270, 110 px a los lados.
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  spring,
  useCurrentFrame,
} from "remotion";

// ---------- Constantes ----------
export const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
// Planos
const ZOOM_ABIERTO = 1.06;
const ZOOM_CERRADO = 1.32;
const ORIGEN_DEFECTO = "40% 28%"; // donde suele estar la cara en este tipo de material (medido con MediaPipe)
const EMPUJE = 0.04; // acercamiento lento extra a lo largo de cada toma con voz
// ajuste "contener" (material horizontal): fondo del mismo video, agrandado, desenfocado y oscurecido
const FONDO_CONTENER_ZOOM = 1.15;
const CONTENER_ZOOM = 1.12; // el cuadro horizontal un poco más grande (recorta 5 % a cada lado)
const FONDO_CONTENER_BLUR = 40;
const FONDO_CONTENER_BRILLO = 0.55;
// Audio
const RAMPA_VOZ = 2; // cuadros de fundido en cada corte de voz (evita clics)
const RAMPA_MUSICA = 8; // cuadros que tarda la música en bajar o subir
// Subtítulos
const SUBT_TAM = 64;
const SUBT_PESO = 400; // Inter de la marca, liviana (pedido 2026-12-09: "mucho más liviana")
const SUBT_ANCHO = 860; // 1080 − 2 × 110
const SUBT_CENTRO_Y = 1390;
const SUBT_SOMBRA = "0 2px 4px rgba(0,0,0,0.6), 0 3px 20px rgba(0,0,0,0.6)";
const ADELANTO_SUBT = 0.03; // cada trozo entra 0,03 s antes de su primera palabra
// Sello de cámara rápida y rótulos
const SELLO_Y = 300;
const SELLO_TAM = 44;
const ROTULO_Y = 420;
const ROTULO_TAM = 62;
// Placa final (gráficos en seco, sin animación de entrada: pedido 2026-12-09)
const LOGO_ANCHO = 520;
const FRASE_TAM = 58;
const FRASE_ANCHO = 820;
const FRASE_LOGO_HUECO = 90;
// Mención (@usuario): pastilla papel con círculo bordó; entra con resorte, el texto se escribe y sale achicándose
const MENCION_Y = 700; // centro de la pastilla (lejos de la zona de Instagram y de los subtítulos)
const MENCION_TAM = 54;
const MENCION_CIRCULO = 84;
const MENCION_ESCRIBE = 14; // cuadros que tarda en escribirse el usuario (sin teclas)
const MENCION_ESCRIBE_TECLAS = 40; // con sonido de máquina de escribir: más lento, ~13 letras por segundo
const MENCION_EMPIEZA = 6; // cuadro en que aparece la primera letra
// Destello (flash) en un corte: sube antes del corte y baja después, con un sonido que arranca un poco antes
const FLASH_ANTES = 3;
const FLASH_DESPUES = 7;
const FLASH_SONIDO_ANTES = 2;
const MENCION_SALIDA = 8; // cuadros de salida
// Insertos: zoom leve a lo largo del inserto; recuadro con borde claro, esquinas redondeadas y sombra (aparece en seco)
const INSERTO_ZOOM: [number, number] = [1.0, 1.08];
const RECUADRO_BORDE = 10;
const RECUADRO_RADIO = 22;
const RECUADRO_SOMBRA = "0 18px 50px rgba(0,0,0,0.55)";
const RECUADRO_PROPORCION = 1920 / 1080; // alto / ancho (material vertical)

// ---------- Datos ----------
// desdeS: segundo del proxy de la 1ª palabra; hastaS (opcional): hasta cuándo queda (si no, hasta el siguiente o el fin de la toma)
export type SubtituloDetras = { texto: string; desdeS: number; hastaS?: number };
export type RotuloDetras = {
  texto: string;
  fondo: string;
  tinta: string;
  giro?: number;
};
type Plano = "abierto" | "cerrado" | "original";
export type TomaDetras = {
  src: string; // proxy dentro de public/
  desdeS: number;
  hastaS: number;
  velocidad?: number; // 1 por defecto; > 1 = cámara rápida, muda y con sello "xN"
  muda?: boolean; // toma a velocidad normal sin voz (planos de detalle): suena solo la música
  plano?: Plano; // por defecto alterna abierto/cerrado en las tomas con voz; "original" = el cuadro entero, sin zoom
  origen?: string; // transform-origin del zoom
  blancoYNegro?: boolean; // la toma en blanco y negro (p. ej. un gancho repetido al principio)
  encuadre?: string; // object-position del recorte (material horizontal en 9:16), p. ej. "30% 50%"
  // "contener": el cuadro entero (material horizontal) centrado sobre el mismo video desenfocado de fondo
  ajuste?: "contener";
  // paneo del recorte: [segundo del proxy, object-position x en %] (p. ej. seguir una cara en material horizontal)
  paneo?: readonly (readonly [number, number])[];
  // girar el cuadro 90° (horizontal 1920×1080 → llena justo el 9:16 sin recortar)
  giro?: 90 | -90;
  // destello blanco en el corte de entrada a esta toma, con un sonido opcional (p. ej. obturador de cámara)
  flash?: { sonido?: string; vol?: number };
  // voz en off: el audio (y los tiempos de los subtítulos) salen de `src` desde `desdeS`; la imagen es la toma, muda
  voz?: { src: string; desdeS: number; rampaEntrada?: boolean; rampaSalida?: boolean };
  subtitulos?: SubtituloDetras[];
  rotulo?: RotuloDetras;
  gananciaDb?: number; // ajuste de la voz en dB (0 = original), para igualar tomas grabadas a distinta distancia
};
export type InsertoDetras = {
  src: string; // proxy mudo dentro de public/ (1080×1920)
  desdeS: number; // segundo del proxy del inserto en que arranca
  durS: number; // cuánto dura en el reel (puede cruzar cortes de la voz)
  ancla: { src: string; s: number }; // entra cuando la toma con ese src llega al segundo s de su proxy
  modo?: "pantalla" | "recuadro"; // pantalla completa (por defecto) o recuadro sobre la toma
  zoom?: [number, number]; // escala al entrar y al salir (por defecto INSERTO_ZOOM)
  recuadro?: {
    x: number; // esquina sup. izq. en px
    y: number;
    ancho: number;
    giro?: number;
    borde?: string; // color del borde; "none" = sin borde
    radio?: number; // esquinas redondeadas en px (por defecto RECUADRO_RADIO; 0 = rectas)
    crece?: number; // escala del recuadro al final (crece desde la esquina sup. izq., que no se mueve); 1 por defecto
  };
};
export type ReelDetrasProps = {
  tomas: TomaDetras[];
  insertos?: InsertoDetras[];
  musica?: { src: string; volFondo: number; volBajoVoz: number }; // sin música: la agrega el cliente en su edición
  placa: {
    durS: number; // 0 = sin placa final
    logo: string;
    fondo: string;
    filtroLogo?: string;
    fuente: string;
    frase?: string; // texto sobre el logo (*palabra* = resaltada)
    // reemplaza una franja del logo por otra imagen (RASTRO: la "A" chica por la figurita del manual con fondo claro).
    // Coordenadas en px del archivo del logo; filtroLetras se aplica al resto del logo en lugar de filtroLogo.
    reemplazo?: {
      src: string;
      x: number;
      y: number;
      ancho: number;
      alto: number;
      quitarX: [number, number];
      logoAncho: number;
      logoAlto: number;
      filtroLetras?: string;
    };
    tinta?: string;
  };
  sonidoCorteRapido?: { src: string; vol: number }; // al entrar a cada tramo de cámara rápida
  estilo: { fuente: string; resalte: string; resalteFondo?: boolean }; // resalteFondo: la palabra resaltada va en una cápsula del color (texto blanco)
  // pista de voz ya montada con precisión de muestra (fuera de Remotion, con fundidos de milisegundos): si está, las
  // tomas no suenan por su cuenta. Evita los clics de los fundidos por cuadro en cortes dentro de una frase.
  pistaVoz?: string;
  fundidoFinal?: number; // cuadros de fundido a negro al final del reel (0 o nada = corte seco)
  // @usuario animado; desdeS/hastaS en segundos del reel
  mencion?: {
    texto: string;
    desdeS: number;
    hastaS: number;
    fondo: string;
    tinta: string;
    acento: string;
    teclas?: { srcs: string[]; vol: number }; // un golpe de máquina de escribir por letra (se alternan los archivos)
    y?: number; // centro vertical de la pastilla (por defecto MENCION_Y): moverla si tapa una cara
  };
};

const velocidadDe = (t: TomaDetras) => t.velocidad ?? 1;
const conVoz = (t: TomaDetras) => !t.muda && velocidadDe(t) === 1;
export const framesToma = (t: TomaDetras) =>
  Math.round(((t.hastaS - t.desdeS) / velocidadDe(t)) * FPS);
export const iniciosTomas = (tomas: TomaDetras[]) => {
  let acc = 0;
  return tomas.map((t) => {
    const i = acc;
    acc += framesToma(t);
    return i;
  });
};
export const duracionReelDetras = (
  p: Pick<ReelDetrasProps, "tomas" | "placa">,
) =>
  p.tomas.reduce((s, t) => s + framesToma(t), 0) +
  Math.round(p.placa.durS * FPS);

// Tramos (en cuadros del reel) donde suena una voz: la música baja ahí
export const tramosVoz = (tomas: TomaDetras[]): [number, number][] => {
  const inicios = iniciosTomas(tomas);
  const tramos: [number, number][] = [];
  tomas.forEach((t, i) => {
    if (!conVoz(t)) return;
    const a = inicios[i];
    const b = a + framesToma(t);
    const ult = tramos[tramos.length - 1];
    if (ult && ult[1] === a) ult[1] = b;
    else tramos.push([a, b]);
  });
  return tramos;
};

// Voz en off: tramos de tomas seguidas de la misma locución sin corte de voz (rampaEntrada === false en las que siguen).
// Cada tramo suena como UN solo audio: si cada toma arrancara su audio, el redondeo a cuadros saltearía o repetiría
// unos milisegundos de voz en cada corte de imagen (se oye como un glitch).
export const tramosVozEnOff = (tomas: TomaDetras[]) => {
  const tramos: { i: number; cuadros: number }[] = [];
  tomas.forEach((t, i) => {
    if (!t.voz) return;
    const ult = tramos[tramos.length - 1];
    if (t.voz.rampaEntrada === false && ult && i > 0 && tomas[i - 1].voz) ult.cuadros += framesToma(t);
    else tramos.push({ i, cuadros: framesToma(t) });
  });
  return tramos;
};

// Cuadro del reel en que entra un inserto: el de su ancla dentro de la toma que la contiene
export const inicioInserto = (tomas: TomaDetras[], ancla: InsertoDetras["ancla"]) => {
  const inicios = iniciosTomas(tomas);
  const i = tomas.findIndex((t) => t.src === ancla.src && t.desdeS <= ancla.s && ancla.s < t.hastaS);
  if (i < 0) throw new Error(`Inserto: ninguna toma de ${ancla.src} contiene el segundo ${ancla.s}`);
  return inicios[i] + Math.round(((ancla.s - tomas[i].desdeS) / velocidadDe(tomas[i])) * FPS);
};

// Plano de cada toma: alterna abierto/cerrado entre tomas con voz seguidas
export const planosTomas = (tomas: TomaDetras[]) => {
  let ultimo: "abierto" | "cerrado" = "cerrado";
  return tomas.map((t): Plano => {
    if (t.plano === "original") return "original";
    if (!conVoz(t)) {
      ultimo = "cerrado"; // después de un tramo rápido, la voz vuelve en plano abierto
      return "abierto" as const;
    }
    const p = t.plano ?? (ultimo === "abierto" ? "cerrado" : "abierto");
    ultimo = p;
    return p;
  });
};

// ---------- Piezas ----------
const Inserto: React.FC<{ ins: InsertoDetras; dura: number }> = ({ ins, dura }) => {
  const frame = useCurrentFrame();
  const [z0, z1] = ins.zoom ?? INSERTO_ZOOM;
  const z = interpolate(frame, [0, dura], [z0, z1], clamp);
  const video = (
    <OffthreadVideo
      src={staticFile(ins.src)}
      trimBefore={Math.round(ins.desdeS * FPS)}
      muted
      style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})` }}
    />
  );
  if (ins.modo !== "recuadro") {
    return <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>{video}</AbsoluteFill>;
  }
  const r = ins.recuadro ?? { x: 110, y: 300, ancho: 320 };
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: r.x,
          top: r.y,
          width: r.ancho,
          height: r.ancho * RECUADRO_PROPORCION,
          overflow: "hidden",
          border: r.borde === "none" ? undefined : `${RECUADRO_BORDE}px solid ${r.borde ?? "#fff"}`,
          borderRadius: r.radio ?? RECUADRO_RADIO,
          boxShadow: RECUADRO_SOMBRA,
          transform: `rotate(${r.giro ?? 0}deg) scale(${interpolate(frame, [0, dura], [1, r.crece ?? 1], clamp)})`,
          transformOrigin: "0 0",
          background: "#000",
        }}
      >
        {video}
      </div>
    </AbsoluteFill>
  );
};

const VideoToma: React.FC<{
  t: TomaDetras;
  plano: Plano;
  dura: number;
}> = ({ t, plano, dura }) => {
  const frame = useCurrentFrame();
  const base =
    plano === "original" ? 1 : plano === "cerrado" ? ZOOM_CERRADO : ZOOM_ABIERTO;
  const z =
    base +
    (conVoz(t) && plano !== "original"
      ? interpolate(frame, [0, dura], [0, EMPUJE], clamp)
      : 0);
  const filtro = t.blancoYNegro ? "grayscale(1)" : undefined;
  if (t.giro) {
    // el cuadro horizontal (16:9) girado 90° mide justo 1080×1920
    return (
      <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
        <div
          style={{
            position: "absolute",
            width: 1920,
            height: 1080,
            left: (1080 - 1920) / 2,
            top: (1920 - 1080) / 2,
            transform: `rotate(${t.giro}deg) scale(${z})`,
          }}
        >
          <OffthreadVideo
            src={staticFile(t.src)}
            trimBefore={Math.round(t.desdeS * FPS)}
            playbackRate={velocidadDe(t)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: filtro }}
          />
        </div>
      </AbsoluteFill>
    );
  }
  if (t.ajuste === "contener") {
    const comun = {
      src: staticFile(t.src),
      trimBefore: Math.round(t.desdeS * FPS),
      playbackRate: velocidadDe(t),
      muted: true,
    };
    return (
      <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
        <OffthreadVideo
          {...comun}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${FONDO_CONTENER_ZOOM})`,
            filter: `blur(${FONDO_CONTENER_BLUR}px) brightness(${FONDO_CONTENER_BRILLO})${filtro ? ` ${filtro}` : ""}`,
          }}
        />
        <OffthreadVideo
          {...comun}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            transform: `scale(${(z / base) * CONTENER_ZOOM})`,
            filter: filtro,
          }}
        />
      </AbsoluteFill>
    );
  }
  const posicion = t.paneo
    ? `${interpolate(
        t.desdeS + (frame / FPS) * velocidadDe(t),
        t.paneo.map((q) => q[0]),
        t.paneo.map((q) => q[1]),
        clamp,
      )}% 50%`
    : t.encuadre;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
      <OffthreadVideo
        src={staticFile(t.src)}
        trimBefore={Math.round(t.desdeS * FPS)}
        playbackRate={velocidadDe(t)}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${z})`,
          objectPosition: posicion,
          transformOrigin: t.origen ?? ORIGEN_DEFECTO,
          filter: filtro,
        }}
      />
    </AbsoluteFill>
  );
};

const Subtitulos: React.FC<{
  t: TomaDetras;
  dura: number;
  e: ReelDetrasProps["estilo"];
}> = ({ t, dura, e }) => {
  const frame = useCurrentFrame();
  const subs = t.subtitulos ?? [];
  const base = t.voz?.desdeS ?? t.desdeS; // los tiempos de los subtítulos son del audio
  const inicios = subs.map((s) =>
    Math.max(0, Math.round((s.desdeS - ADELANTO_SUBT - base) * FPS)),
  );
  let i = -1;
  inicios.forEach((a, k) => {
    if (frame >= a) i = k;
  });
  if (i < 0) return null;
  const hasta = subs[i].hastaS;
  const fin = Math.min(
    i + 1 < subs.length ? inicios[i + 1] : dura,
    hasta === undefined ? dura : Math.round((hasta - base) * FPS),
  );
  if (frame >= fin) return null;
  // *palabra* = resaltada
  const partes = subs[i].texto.split(/(\*[^*]+\*)/).filter(Boolean);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: (1080 - SUBT_ANCHO) / 2,
          width: SUBT_ANCHO,
          top: SUBT_CENTRO_Y,
          transform: "translateY(-50%)",
          textAlign: "center",
          fontFamily: e.fuente,
          fontWeight: SUBT_PESO,
          fontSize: SUBT_TAM,
          lineHeight: 1.18,
          color: "#fff",
          textShadow: SUBT_SOMBRA,
        }}
      >
        {partes.map((p, k) =>
          p.startsWith("*") ? (
            <span
              key={k}
              style={
                e.resalteFondo
                  ? {
                      background: e.resalte,
                      color: "#fff",
                      padding: "0 0.12em",
                      borderRadius: 6,
                      textShadow: "none",
                      boxDecorationBreak: "clone",
                      WebkitBoxDecorationBreak: "clone",
                    }
                  : { color: e.resalte }
              }
            >
              {p.slice(1, -1)}
            </span>
          ) : (
            <span key={k}>{p}</span>
          ),
        )}
      </div>
    </AbsoluteFill>
  );
};

const SelloRapido: React.FC<{ velocidad: number; fuente: string }> = ({
  velocidad,
  fuente,
}) => {
  const frame = useCurrentFrame();
  const parpadeo = Math.floor(frame / 8) % 2 === 0 ? 1 : 0.55;
  return (
    <div
      style={{
        position: "absolute",
        right: 110,
        top: SELLO_Y,
        fontFamily: fuente,
        fontWeight: 800,
        fontSize: SELLO_TAM,
        color: "#fff",
        opacity: parpadeo,
        textShadow: SUBT_SOMBRA,
        letterSpacing: 1,
      }}
    >
      ▶▶ x{velocidad}
    </div>
  );
};

const Rotulo: React.FC<{ r: RotuloDetras; fuente: string }> = ({ r, fuente }) => {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: ROTULO_Y,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          padding: "18px 38px 22px",
          maxWidth: 860,
          background: r.fondo,
          color: r.tinta,
          fontFamily: fuente,
          fontWeight: 800,
          fontSize: ROTULO_TAM,
          lineHeight: 1.05,
          textAlign: "center",
          borderRadius: 14,
          boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
          transform: `rotate(${r.giro ?? -3}deg)`,
        }}
      >
        {r.texto}
      </div>
    </div>
  );
};

const FundidoNegro: React.FC<{ cuadros: number }> = ({ cuadros }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{ background: "#000", opacity: interpolate(frame, [0, cuadros - 1], [0, 1], clamp) }}
    />
  );
};

const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, FLASH_ANTES, FLASH_ANTES + FLASH_DESPUES], [0, 1, 0], clamp);
  return <AbsoluteFill style={{ background: "#fff", opacity: o }} />;
};

const Mencion: React.FC<{
  m: NonNullable<ReelDetrasProps["mencion"]>;
  fuente: string;
}> = ({ m, fuente }) => {
  const frame = useCurrentFrame();
  const dura = Math.round((m.hastaS - m.desdeS) * FPS);
  const entra = spring({ frame, fps: FPS, config: { damping: 12, stiffness: 160 } });
  const circulo = spring({ frame: frame - 4, fps: FPS, config: { damping: 9, stiffness: 200 } });
  const sale = interpolate(frame, [dura - MENCION_SALIDA, dura], [1, 0], clamp);
  const escribe = m.teclas ? MENCION_ESCRIBE_TECLAS : MENCION_ESCRIBE;
  const cuadroLetra = (k: number) => MENCION_EMPIEZA + Math.round((k * escribe) / m.texto.length); // aparece la letra k+1
  let letras = 0;
  for (let k = 0; k < m.texto.length; k++) if (frame >= cuadroLetra(k)) letras = k + 1;
  const cursor = frame < MENCION_EMPIEZA + escribe + 12 && Math.floor(frame / 6) % 2 === 0;
  return (
    <AbsoluteFill>
      {m.teclas
        ? [...m.texto].map((_, k) => (
            <Sequence key={k} from={cuadroLetra(k)} durationInFrames={6}>
              <Audio src={staticFile(m.teclas!.srcs[k % m.teclas!.srcs.length])} volume={() => m.teclas!.vol} />
            </Sequence>
          ))
        : null}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: m.y ?? MENCION_Y,
          display: "flex",
          justifyContent: "center",
          transform: `translateY(-50%) translateY(${(1 - entra) * 60}px) scale(${(0.6 + 0.4 * entra) * (0.85 + 0.15 * sale)})`,
          opacity: Math.min(entra * 1.5, 1) * sale,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 22,
            padding: "14px 40px 14px 14px",
            background: m.fondo,
            borderRadius: 999,
            boxShadow: "0 12px 34px rgba(0,0,0,0.35)",
            maxWidth: 900,
          }}
        >
          <div
            style={{
              width: MENCION_CIRCULO,
              height: MENCION_CIRCULO,
              borderRadius: "50%",
              background: m.acento,
              color: m.fondo,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: fuente,
              fontWeight: 700,
              fontSize: MENCION_TAM,
              transform: `scale(${circulo}) rotate(${(1 - circulo) * -90}deg)`,
            }}
          >
            @
          </div>
          <div
            style={{
              fontFamily: fuente,
              fontWeight: 500,
              fontSize: MENCION_TAM,
              color: m.tinta,
              whiteSpace: "nowrap",
            }}
          >
            {m.texto.slice(0, letras)}
            <span style={{ opacity: cursor ? 1 : 0, color: m.acento }}>|</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const LogoConReemplazo: React.FC<{
  logo: string;
  r: NonNullable<ReelDetrasProps["placa"]["reemplazo"]>;
}> = ({ logo, r }) => (
  <svg
    viewBox={`0 0 ${r.logoAncho} ${r.logoAlto}`}
    width={LOGO_ANCHO}
    height={(LOGO_ANCHO * r.logoAlto) / r.logoAncho}
    style={{ overflow: "visible" }}
  >
    <defs>
      <clipPath id="logoSinFranja">
        <rect x={0} y={0} width={r.quitarX[0]} height={r.logoAlto} />
        <rect x={r.quitarX[1]} y={0} width={r.logoAncho - r.quitarX[1]} height={r.logoAlto} />
      </clipPath>
    </defs>
    <g clipPath="url(#logoSinFranja)" style={{ filter: r.filtroLetras }}>
      <image href={staticFile(logo)} width={r.logoAncho} height={r.logoAlto} />
    </g>
    <image href={staticFile(r.src)} x={r.x} y={r.y} width={r.ancho} height={r.alto} />
  </svg>
);

const Placa: React.FC<{ p: ReelDetrasProps["placa"]; resalte: string }> = ({ p, resalte }) => {
  const partes = (p.frase ?? "").split(/(\*[^*]+\*)/).filter(Boolean);
  return (
    <AbsoluteFill
      style={{
        background: p.fondo,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: FRASE_LOGO_HUECO,
      }}
    >
      {p.frase ? (
        <div
          style={{
            width: FRASE_ANCHO,
            textAlign: "center",
            fontFamily: p.fuente,
            fontWeight: 400,
            fontSize: FRASE_TAM,
            lineHeight: 1.2,
            color: p.tinta ?? "#0d0d0d",
          }}
        >
          {partes.map((x, k) =>
            x.startsWith("*") ? (
              <span key={k} style={{ color: resalte, fontWeight: 600 }}>
                {x.slice(1, -1)}
              </span>
            ) : (
              <span key={k}>{x}</span>
            ),
          )}
        </div>
      ) : null}
      {p.reemplazo ? (
        <LogoConReemplazo logo={p.logo} r={p.reemplazo} />
      ) : (
        <Img src={staticFile(p.logo)} style={{ width: LOGO_ANCHO, filter: p.filtroLogo }} />
      )}
    </AbsoluteFill>
  );
};

// ---------- Composición ----------
export const ReelDetras: React.FC<ReelDetrasProps> = (p) => {
  const inicios = iniciosTomas(p.tomas);
  const planos = planosTomas(p.tomas);
  const finTomas = p.tomas.reduce((s, t) => s + framesToma(t), 0);
  const total = duracionReelDetras(p);
  const voz = tramosVoz(p.tomas);
  const volMusica = (f: number) => {
    // f en cuadros del reel; baja bajo cada tramo de voz con una rampa corta a cada lado
    const m = p.musica;
    if (!m) return 0;
    let v = m.volFondo;
    for (const [a, b] of voz) {
      const bajo = interpolate(
        f,
        [a - RAMPA_MUSICA, a, b, b + RAMPA_MUSICA],
        [0, 1, 1, 0],
        clamp,
      );
      v = Math.min(
        v,
        m.volFondo + (m.volBajoVoz - m.volFondo) * bajo,
      );
    }
    return v;
  };

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {p.tomas.map((t, i) => {
        const dura = framesToma(t);
        return (
          <Sequence
            key={`v${i}`}
            from={inicios[i]}
            durationInFrames={dura}
            premountFor={30}
          >
            <VideoToma t={t} plano={planos[i]} dura={dura} />
            {conVoz(t) ? (
              <>
                {/* la voz en off (t.voz) suena aparte, un audio por tramo: ver tramosVozEnOff */}
                {t.voz || p.pistaVoz ? null : (
                  <Audio
                    src={staticFile(t.src)}
                    trimBefore={Math.round(t.desdeS * FPS)}
                    volume={(f) =>
                      Math.pow(10, (t.gananciaDb ?? 0) / 20) *
                      interpolate(f, [0, RAMPA_VOZ, dura - RAMPA_VOZ, dura], [0, 1, 1, 0], clamp)
                    }
                  />
                )}
                {p.insertos?.length ? null : <Subtitulos t={t} dura={dura} e={p.estilo} />}
              </>
            ) : (
              <>
                {velocidadDe(t) > 1 ? (
                  <SelloRapido
                    velocidad={velocidadDe(t)}
                    fuente={p.estilo.fuente}
                  />
                ) : null}
                {t.rotulo ? (
                  <Rotulo r={t.rotulo} fuente={p.estilo.fuente} />
                ) : null}
                {p.sonidoCorteRapido && (i === 0 || conVoz(p.tomas[i - 1])) ? (
                  <Audio
                    src={staticFile(p.sonidoCorteRapido.src)}
                    volume={() => p.sonidoCorteRapido?.vol ?? 0}
                  />
                ) : null}
              </>
            )}
          </Sequence>
        );
      })}
      {(p.insertos ?? []).map((ins, k) => {
        const dura = Math.round(ins.durS * FPS);
        return (
          <Sequence key={`ins${k}`} from={inicioInserto(p.tomas, ins.ancla)} durationInFrames={dura} premountFor={30}>
            <Inserto ins={ins} dura={dura} />
          </Sequence>
        );
      })}
      {/* con insertos, los subtítulos van en una capa aparte, encima */}
      {p.insertos?.length
        ? p.tomas.map((t, i) =>
            conVoz(t) ? (
              <Sequence key={`s${i}`} from={inicios[i]} durationInFrames={framesToma(t)}>
                <Subtitulos t={t} dura={framesToma(t)} e={p.estilo} />
              </Sequence>
            ) : null,
          )
        : null}
      {p.pistaVoz ? <Audio src={staticFile(p.pistaVoz)} /> : null}
      {p.fundidoFinal ? (
        <Sequence from={finTomas - p.fundidoFinal} durationInFrames={p.fundidoFinal}>
          <FundidoNegro cuadros={p.fundidoFinal} />
        </Sequence>
      ) : null}
      {(p.pistaVoz ? [] : tramosVozEnOff(p.tomas)).map(({ i, cuadros: dura }) => {
        const t = p.tomas[i];
        return (
          <Sequence key={`vo${i}`} from={inicios[i]} durationInFrames={dura}>
            <Audio
              src={staticFile(t.voz!.src)}
              trimBefore={Math.round(t.voz!.desdeS * FPS)}
              volume={(f) =>
                Math.pow(10, (t.gananciaDb ?? 0) / 20) *
                interpolate(f, [0, RAMPA_VOZ, dura - RAMPA_VOZ, dura], [0, 1, 1, 0], clamp)
              }
            />
          </Sequence>
        );
      })}
      {p.tomas.map((t, i) =>
        t.flash && i > 0 ? (
          <React.Fragment key={`f${i}`}>
            <Sequence from={inicios[i] - FLASH_ANTES} durationInFrames={FLASH_ANTES + FLASH_DESPUES}>
              <Flash />
            </Sequence>
            {t.flash.sonido ? (
              <Sequence from={inicios[i] - FLASH_SONIDO_ANTES}>
                <Audio src={staticFile(t.flash.sonido)} volume={() => t.flash?.vol ?? 1} />
              </Sequence>
            ) : null}
          </React.Fragment>
        ) : null,
      )}
      {p.mencion ? (
        <Sequence
          from={Math.round(p.mencion.desdeS * FPS)}
          durationInFrames={Math.round((p.mencion.hastaS - p.mencion.desdeS) * FPS)}
        >
          <Mencion m={p.mencion} fuente={p.estilo.fuente} />
        </Sequence>
      ) : null}
      {total > finTomas ? ( // placa.durS: 0 = sin placa final
        <Sequence from={finTomas} durationInFrames={total - finTomas}>
          <Placa p={p.placa} resalte={p.estilo.resalte} />
        </Sequence>
      ) : null}
      {p.musica ? <Audio src={staticFile(p.musica.src)} volume={volMusica} /> : null}
    </AbsoluteFill>
  );
};
