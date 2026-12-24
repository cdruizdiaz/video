// "ReelPesebre": reel 9:16 del pesebre viviente de la Capilla San Benito. Encadena tomas verticales mudas con
// música; encima van las voces (tramos de audio de un clip, con subtítulos por frase) que bajan la música,
// un título de apertura, y al final una placa con un saludo. Sirve para los dos reels del trabajo.
// Zona segura de Instagram: nada en y < 270 y 110 px de margen a los lados.
import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadNunito } from "@remotion/google-fonts/NunitoSans";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";

const { fontFamily: CORMORANT } = loadCormorant("italic", { weights: ["500", "600"], subsets: ["latin"] });
const { fontFamily: NUNITO } = loadNunito("normal", { weights: ["600", "700"], subsets: ["latin"] });

// ---------- Constantes ----------
export const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.out(Easing.cubic);
// Imagen
const ZOOM_LENTO: [number, number] = [1.0, 1.06]; // acercamiento a lo largo de cada toma
// Audio
const RAMPA_VOZ = 4; // cuadros de fundido al entrar y salir de cada voz
const RAMPA_MUSICA = 10; // cuadros que tarda la música en bajar o subir
const FUNDIDO_FINAL = 36; // cuadros de fundido de la música al final
// Subtítulos
const SUBT_TAM = 60;
const SUBT_ANCHO = 860; // 1080 − 2 × 110
const SUBT_CENTRO_Y = 1420;
const SUBT_SOMBRA = "0 2px 4px rgba(0,0,0,0.7), 0 3px 22px rgba(0,0,0,0.65)";
const SUBT_ENTRA = 5; // cuadros de fundido de cada frase
const ADELANTO_SUBT = 0.03; // cada frase entra 0,03 s antes de su primera palabra
// Título y placa
const TITULO_CENTRO_Y = 1330;
const TITULO_TAM = 124;
const BAJADA_TAM = 34;
const TITULO_ENTRA = 16;
const TITULO_SALE = 10;
const TITULO_SUBE = 26; // px que sube al aparecer
const VELO_ABAJO = "linear-gradient(to top, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.34) 28%, rgba(0,0,0,0) 52%)";
const PLACA_ENTRA = 14; // cuadros del fundido desde la última toma
const ESTRELLA_TAM = 150;
// Rótulos (etiquetas de humor del detrás de escena): cada uno cambia de color, inclinación y entrada
const ROTULO_TAM = 54;
const ROTULO_SALE = 6; // cuadros de fundido al irse
const ROJO = "#B8322A"; // rojo navideño
const TINTA = "#2A1608";
const ROTULO_VARIANTES = [
  { fondo: "acento", texto: TINTA, giro: -5, entrada: "pop" },
  { fondo: "claro", texto: ROJO, giro: 4, entrada: "derecha" },
  { fondo: ROJO, texto: "claro", giro: -3, entrada: "arriba" },
  { fondo: TINTA, texto: "acento", giro: 6, entrada: "pop" },
] as const;

// ---------- Datos ----------
export type TomaPesebre = {
  clip: string; // nombre del proxy (sin extensión)
  desdeS: number;
  durS: number;
  origen?: string; // transform-origin del acercamiento lento (por defecto el centro, un poco arriba)
  archivo?: string; // otro archivo para la imagen (p. ej. el tramo estabilizado); desdeS es el segundo de ESE archivo
};
export type RotuloPesebre = {
  texto: string;
  enS: number;
  durS: number;
  x: number; // centro, en px (dejar 110 de margen a los lados)
  y: number; // centro, en px (nunca por encima de 270)
};
export type VozPesebre = {
  clip: string; // el audio sale de este proxy
  desdeS: number;
  hastaS: number;
  enS: number; // segundo del reel donde arranca
  gananciaDb?: number;
  subtitulos: { texto: string; desdeS: number; hastaS: number }[]; // tiempos del proxy
};
export type ReelPesebreProps = {
  carpeta: string; // carpeta de los proxies dentro de public/
  tomas: TomaPesebre[];
  fundido?: number; // cuadros de fundido encadenado entre tomas (0 = corte seco)
  voces: VozPesebre[];
  musica: { src: string; vol: number; volBajoVoz: number };
  titulo: { enS: number; durS: number; texto: string; bajada: string };
  placa: { durS: number; texto: string; bajada: string; fondo: string };
  rotulos?: RotuloPesebre[];
  estilo: { claro: string; acento: string };
};

const cuadros = (s: number) => Math.round(s * FPS);

export const duracionReelPesebre = (p: Pick<ReelPesebreProps, "tomas" | "placa">) =>
  p.tomas.reduce((n, t) => n + cuadros(t.durS), 0) + cuadros(p.placa.durS);

const dbAVolumen = (db: number) => Math.pow(10, db / 20);

// ---------- Piezas ----------
const Toma: React.FC<{ src: string; t: TomaPesebre; dura: number; entra: number }> = ({ src, t, dura, entra }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, dura], ZOOM_LENTO, clamp);
  const alfa = entra ? interpolate(frame, [0, entra], [0, 1], clamp) : 1;
  return (
    <AbsoluteFill style={{ opacity: alfa }}>
      <OffthreadVideo
        src={staticFile(src)}
        trimBefore={Math.max(0, cuadros(t.desdeS) - entra)}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transformOrigin: t.origen ?? "50% 40%",
          transform: `scale(${z})`,
        }}
      />
    </AbsoluteFill>
  );
};

const Subtitulo: React.FC<{ texto: string; dura: number; color: string }> = ({ texto, dura, color }) => {
  const frame = useCurrentFrame();
  const alfa =
    interpolate(frame, [0, SUBT_ENTRA], [0, 1], clamp) * interpolate(frame, [dura - SUBT_ENTRA, dura], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - SUBT_ANCHO) / 2,
        width: SUBT_ANCHO,
        top: SUBT_CENTRO_Y,
        transform: "translateY(-50%)",
        textAlign: "center",
        fontFamily: NUNITO,
        fontWeight: 700,
        fontSize: SUBT_TAM,
        lineHeight: 1.18,
        color,
        textShadow: SUBT_SOMBRA,
        textWrap: "balance",
        opacity: alfa,
      }}
    >
      {texto}
    </div>
  );
};

const Rotulo: React.FC<{ r: RotuloPesebre; n: number; dura: number; e: ReelPesebreProps["estilo"] }> = ({
  r,
  n,
  dura,
  e,
}) => {
  const frame = useCurrentFrame();
  const v = ROTULO_VARIANTES[n % ROTULO_VARIANTES.length];
  const color = (c: string) => (c === "acento" ? e.acento : c === "claro" ? e.claro : c);
  const entra = spring({ frame, fps: FPS, config: { damping: 11, stiffness: 190, mass: 0.6 } });
  const sale = interpolate(frame, [dura - ROTULO_SALE, dura], [1, 0], clamp);
  const mover =
    v.entrada === "pop"
      ? `scale(${entra})`
      : v.entrada === "derecha"
        ? `translateX(${(1 - entra) * 420}px)`
        : `translateY(${(1 - entra) * -260}px)`;
  return (
    <div
      style={{
        position: "absolute",
        left: r.x,
        top: r.y,
        transform: `translate(-50%, -50%) ${mover} rotate(${v.giro}deg)`,
        opacity: Math.min(1, entra * 2) * sale,
        padding: "14px 30px 12px",
        borderRadius: 16,
        background: color(v.fondo),
        color: color(v.texto),
        fontFamily: NUNITO,
        fontWeight: 700,
        fontSize: ROTULO_TAM,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        boxShadow: "0 6px 18px rgba(0,0,0,0.45)",
      }}
    >
      {r.texto}
    </div>
  );
};

const Estrella: React.FC<{ tam: number; color: string }> = ({ tam, color }) => (
  // estrella de Belén: cuatro puntas largas y cuatro cortas
  <svg width={tam} height={tam} viewBox="-50 -50 100 100">
    <path d="M0,-50 L5,-5 L50,0 L5,5 L0,50 L-5,5 L-50,0 L-5,-5 Z" fill={color} />
    <path d="M0,-22 L4,-4 L22,0 L4,4 L0,22 L-4,4 L-22,0 L-4,-4 Z" fill={color} transform="rotate(45)" />
  </svg>
);

const Titulo: React.FC<{ texto: string; bajada: string; dura: number; e: ReelPesebreProps["estilo"] }> = ({
  texto,
  bajada,
  dura,
  e,
}) => {
  const frame = useCurrentFrame();
  const sale = interpolate(frame, [dura - TITULO_SALE, dura], [1, 0], clamp);
  const a = interpolate(frame, [2, 2 + TITULO_ENTRA], [0, 1], { ...clamp, easing: suave });
  const b = interpolate(frame, [10, 10 + TITULO_ENTRA], [0, 1], { ...clamp, easing: suave });
  return (
    <>
      <AbsoluteFill style={{ background: VELO_ABAJO, opacity: a * sale }} />
      <div
        style={{
          position: "absolute",
          left: 110,
          width: 860,
          top: TITULO_CENTRO_Y,
          transform: "translateY(-50%)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: CORMORANT,
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: TITULO_TAM,
            lineHeight: 0.98,
            color: e.claro,
            textShadow: SUBT_SOMBRA,
            opacity: a * sale,
            transform: `translateY(${(1 - a) * TITULO_SUBE}px)`,
          }}
        >
          {texto}
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: NUNITO,
            fontWeight: 700,
            fontSize: BAJADA_TAM,
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            color: e.acento,
            textShadow: SUBT_SOMBRA,
            opacity: b * sale,
            transform: `translateY(${(1 - b) * TITULO_SUBE}px)`,
          }}
        >
          {bajada}
        </div>
      </div>
    </>
  );
};

const Placa: React.FC<{ p: ReelPesebreProps["placa"]; e: ReelPesebreProps["estilo"] }> = ({ p, e }) => {
  const frame = useCurrentFrame();
  const fondo = interpolate(frame, [0, PLACA_ENTRA], [0, 1], clamp);
  const estrella = interpolate(frame, [6, 30], [0, 1], { ...clamp, easing: suave });
  const a = interpolate(frame, [12, 32], [0, 1], { ...clamp, easing: suave });
  const b = interpolate(frame, [22, 42], [0, 1], { ...clamp, easing: suave });
  const brillo = 1 + 0.06 * Math.sin(frame / 7);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 38%, #3a2413 0%, ${p.fondo} 62%)`,
        opacity: fondo,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ opacity: estrella, transform: `scale(${(0.6 + 0.4 * estrella) * brillo}) rotate(${(1 - estrella) * -30}deg)` }}>
        <Estrella tam={ESTRELLA_TAM} color={e.acento} />
      </div>
      <div
        style={{
          marginTop: 50,
          width: 860,
          textAlign: "center",
          fontFamily: CORMORANT,
          fontStyle: "italic",
          fontWeight: 600,
          fontSize: 132,
          lineHeight: 1,
          color: e.claro,
          opacity: a,
          transform: `translateY(${(1 - a) * TITULO_SUBE}px)`,
        }}
      >
        {p.texto}
      </div>
      <div
        style={{
          marginTop: 40,
          fontFamily: NUNITO,
          fontWeight: 700,
          fontSize: 36,
          letterSpacing: "0.3em",
          textTransform: "uppercase",
          color: e.acento,
          opacity: b,
          transform: `translateY(${(1 - b) * TITULO_SUBE}px)`,
        }}
      >
        {p.bajada}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Composición ----------
export const ReelPesebre: React.FC<ReelPesebreProps> = (p) => {
  const total = duracionReelPesebre(p);
  const fundido = p.fundido ?? 0;
  const placaDura = cuadros(p.placa.durS);
  let acc = 0;
  const inicios = p.tomas.map((t) => {
    const ini = acc;
    acc += cuadros(t.durS);
    return ini;
  });
  const tramosVoz = p.voces.map((v) => [cuadros(v.enS), cuadros(v.enS + v.hastaS - v.desdeS)] as const);
  const volMusica = (f: number) => {
    // baja bajo cada voz (rampas) y se funde al final
    const bajo = Math.max(
      0,
      ...tramosVoz.map(([a, b]) =>
        Math.min(
          interpolate(f, [a - RAMPA_MUSICA, a], [0, 1], clamp),
          interpolate(f, [b, b + RAMPA_MUSICA], [1, 0], clamp),
        ),
      ),
    );
    const final = interpolate(f, [total - FUNDIDO_FINAL, total], [1, 0], clamp);
    return (p.musica.vol + (p.musica.volBajoVoz - p.musica.vol) * bajo) * final;
  };
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {p.tomas.map((t, i) => {
        const entra = i > 0 ? fundido : 0;
        const dura = cuadros(t.durS);
        return (
          <Sequence key={i} from={inicios[i] - entra} durationInFrames={dura + entra} name={`${t.clip} ${t.desdeS}`}>
            <Toma src={`${p.carpeta}/${t.archivo ?? t.clip}.mp4`} t={t} dura={dura + entra} entra={entra} />
          </Sequence>
        );
      })}
      <Audio src={staticFile(p.musica.src)} volume={volMusica} />
      {p.voces.map((v, i) => {
        const dura = cuadros(v.hastaS - v.desdeS);
        const g = dbAVolumen(v.gananciaDb ?? 0);
        return (
          <React.Fragment key={i}>
            <Sequence from={cuadros(v.enS)} durationInFrames={dura} name={`voz ${v.clip}`} layout="none">
              <Audio
                src={staticFile(`${p.carpeta}/${v.clip}.mp4`)}
                trimBefore={cuadros(v.desdeS)}
                volume={(f) =>
                  g *
                  interpolate(f, [0, RAMPA_VOZ], [0, 1], clamp) *
                  interpolate(f, [dura - RAMPA_VOZ, dura], [1, 0], clamp)
                }
              />
            </Sequence>
            {v.subtitulos.map((s, k) => {
              const desde = cuadros(v.enS + s.desdeS - v.desdeS - ADELANTO_SUBT);
              const hasta = cuadros(v.enS + s.hastaS - v.desdeS);
              return (
                <Sequence key={k} from={desde} durationInFrames={hasta - desde} name={s.texto}>
                  <Subtitulo texto={s.texto} dura={hasta - desde} color={p.estilo.claro} />
                </Sequence>
              );
            })}
          </React.Fragment>
        );
      })}
      <Sequence from={cuadros(p.titulo.enS)} durationInFrames={cuadros(p.titulo.durS)} name="título">
        <Titulo texto={p.titulo.texto} bajada={p.titulo.bajada} dura={cuadros(p.titulo.durS)} e={p.estilo} />
      </Sequence>
      {(p.rotulos ?? []).map((r, i) => (
        <Sequence key={i} from={cuadros(r.enS)} durationInFrames={cuadros(r.durS)} name={`rótulo ${r.texto}`}>
          <Rotulo r={r} n={i} dura={cuadros(r.durS)} e={p.estilo} />
        </Sequence>
      ))}
      {placaDura > 0 ? (
        <Sequence from={total - placaDura - PLACA_ENTRA} durationInFrames={placaDura + PLACA_ENTRA} name="placa">
          <Placa p={p.placa} e={p.estilo} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
