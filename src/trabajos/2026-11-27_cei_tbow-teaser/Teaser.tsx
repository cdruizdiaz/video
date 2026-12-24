// Teaser de "The book of wishes" (historia de IG del CEI), estilo tráiler.
// v4: sin placa aparte: "Stay tuned" cae encima de los videos en el pulso de los 10 s (cuadro 302) y las tomas siguen hasta el final.
// v3: video desde el primer cuadro (el golpe de intro suena sobre las primeras tomas, con un resplandor cálido),
// cortes de 1 pulso o medio pulso de la música, cada toma con su movimiento de cámara (acercar, alejar, paneo,
// subir, giro) + golpe de zoom al entrar, latigazo con desenfoque en cada comienzo de compás.
// Los textos golpean EN el pulso (cada palabra cae justo en un pulso) y el bloque late en cada pulso.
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
import { PALETA_CEI } from "../../marcas/cei/marca";
import { cargarFuentesCei, NEW_SPIRIT } from "../../marcas/cei/fuentes";

cargarFuentesCei();

// ---------- Constantes de animación ----------
const FPS = 30;
const RESPLANDOR_PICO = 3; // cuadro del golpe de intro (el sonido pega a los 0,08 s)
const RESPLANDOR_FIN = 22;
const RESPLANDOR_ALFA = 0.75;
// tomas
const BASE = 1.14; // escala de base (deja margen para paneos y giros)
const MOV = 0.1; // cuánto se mueve la escala en "acercar"/"alejar"
const PANEO = 55; // px de paneo / subida a lo largo de la toma
const GIRO = 2.2; // grados del giro a lo largo de la toma
const GOLPE_ZOOM = 0.09; // zoom extra al entrar en cada toma
const GOLPE_FRAMES = 6;
const LATIGO_FRAMES = 5; // latigazo al comienzo de compás
const LATIGO_PX = 340;
const LATIGO_BLUR = 22;
const DESTELLO = { normal: 0.12, compas: 0.5, frames: 3 };
const ETALON = "contrast(1.1) saturate(1.08)";
// textos
const TEXTO_Y = 1450;
const TEXTO_TAM = 124;
const CAE_ANTES = 4; // la palabra empieza a caer 4 cuadros antes del pulso y aterriza en el pulso
const CAE_ESCALA = 2.3;
const CAE_BLUR = 16;
const LATIDO_ESCALA = 0.06; // el bloque de texto late en cada pulso
const LATIDO_GIRO = 1.1;
const LATIDO_FRAMES = 6;
const OLA_AMPLITUD = 6;
const OLA_PERIODO = 7;
const OLA_DESFASE = 3;
const SALIDA_PASO = 0.7; // cuadros entre letras al irse (terminan justo antes de que caiga "Stay tuned")
const SALIDA_FRAMES = 6;
const SALIDA_SUBE = -80;
// cierre "Stay tuned" (v4: encima de los videos, en el mismo lugar que el primer texto, un poco más grande)
const CIERRE_TAM = 150;
const CIERRE_Y = 1400;
const RAYA_ANCHO = 380;
const FUNDIDO_FINAL = 12; // a negro, al final

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type Movimiento = "acercar" | "alejar" | "izquierda" | "derecha" | "subir" | "giro";
export type TomaTeaser = { video: string; desde: number; frames: number; mov: Movimiento; latigo: boolean };
export type TeaserProps = {
  audio: string;
  tomas: TomaTeaser[]; // desde el cuadro 0 hasta el final (v4: sin placa aparte)
  pulsos: number[]; // cuadros de los pulsos de la música (redondeados)
  texto: [string, string];
  textoEn: [number, number]; // cuadro (pulso) en que aterriza cada palabra
  cierre: [string, string]; // v4: "Stay tuned" encima de los videos, reemplaza a "Something's coming"
  cierreEn: [number, number]; // cuadro (pulso) en que aterriza cada palabra; el primer texto se va justo antes
  duracion: number;
};

export const duracionTeaser = (p: TeaserProps) => p.duracion;
const ultimoPulso = (pulsos: number[], f: number, desde = -Infinity) => {
  const antes = pulsos.filter((x) => x <= f && x >= desde);
  return { cuadro: antes.length ? antes[antes.length - 1] : undefined, n: antes.length };
};

const Toma: React.FC<{ t: TomaTeaser }> = ({ t }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, t.frames], [0, 1], clamp);
  const golpe = interpolate(f, [0, GOLPE_FRAMES], [GOLPE_ZOOM, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  let escala = BASE;
  let x = 0;
  let y = 0;
  let rot = 0;
  if (t.mov === "acercar") escala = BASE + MOV * k;
  if (t.mov === "alejar") escala = BASE + MOV * (1 - k);
  if (t.mov === "izquierda") x = PANEO * (1 - 2 * k);
  if (t.mov === "derecha") x = -PANEO * (1 - 2 * k);
  if (t.mov === "subir") y = PANEO * (1 - 2 * k);
  if (t.mov === "giro") {
    rot = -GIRO + 2 * GIRO * k;
    escala = BASE + 0.04 + MOV * 0.5 * k;
  }
  const lat = t.latigo ? interpolate(f, [0, LATIGO_FRAMES], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  const destello = interpolate(f, [0, DESTELLO.frames], [t.latigo ? DESTELLO.compas : DESTELLO.normal, 0], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate(${x + lat * LATIGO_PX}px, ${y}px) rotate(${rot}deg) scale(${escala + golpe})`,
          filter: `${ETALON}${lat > 0.01 ? ` blur(${lat * LATIGO_BLUR}px)` : ""}`,
        }}
      >
        <OffthreadVideo
          src={staticFile(t.video)}
          trimBefore={Math.round(t.desde * FPS)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "white", opacity: destello }} />
    </AbsoluteFill>
  );
};

// Palabra que cae y aterriza justo en el pulso "en"; con salida letra por letra que termina en "salidaFin"
const Palabra: React.FC<{ texto: string; en: number; color: string; y: number; tam: number; salidaFin?: number; ola?: boolean }> = ({
  texto,
  en,
  color,
  y,
  tam,
  salidaFin,
  ola,
}) => {
  const f = useCurrentFrame();
  const a = f - (en - CAE_ANTES);
  const escala = interpolate(a, [0, CAE_ANTES, CAE_ANTES + 3], [CAE_ESCALA, 0.93, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const blur = interpolate(a, [0, CAE_ANTES], [CAE_BLUR, 0], clamp);
  const op = interpolate(a, [0, 2], [0, 1], clamp);
  const letras = texto.split("");
  const inicioSalida = salidaFin === undefined ? Infinity : salidaFin - SALIDA_FRAMES - (letras.length - 1) * SALIDA_PASO;
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        width: "100%",
        textAlign: "center",
        fontFamily: `"${NEW_SPIRIT}", serif`,
        fontWeight: 500,
        fontSize: tam,
        lineHeight: 1,
        color,
        textShadow: "0 4px 28px rgba(7,27,43,0.75)",
        opacity: op,
        filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
        transform: `scale(${escala})`,
      }}
    >
      {letras.map((c, i) => {
        const b = f - inicioSalida - i * SALIDA_PASO;
        const sal = interpolate(b, [0, SALIDA_FRAMES], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
        const onda = ola && a > CAE_ANTES ? Math.sin((f - i * OLA_DESFASE) / OLA_PERIODO) * OLA_AMPLITUD : 0;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              whiteSpace: "pre",
              opacity: 1 - sal,
              filter: sal > 0.01 ? `blur(${sal * 12}px)` : undefined,
              transform: `translateY(${onda + sal * SALIDA_SUBE}px)`,
            }}
          >
            {c}
          </span>
        );
      })}
    </div>
  );
};

export const Teaser: React.FC<TeaserProps> = (p) => {
  const f = useCurrentFrame();
  const resplandor = interpolate(f, [0, RESPLANDOR_PICO, RESPLANDOR_FIN], [0, RESPLANDOR_ALFA, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  // el bloque de texto late en cada pulso desde que aterriza la primera palabra
  const lp = ultimoPulso(p.pulsos, f, p.textoEn[0] + 1);
  const latido = lp.cuadro === undefined ? 0 : interpolate(f - lp.cuadro, [0, LATIDO_FRAMES], [1, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  const giro = latido * LATIDO_GIRO * (lp.n % 2 === 0 ? 1 : -1);
  const raya = spring({ frame: Math.max(0, f - p.cierreEn[1]), fps: FPS, config: { damping: 14, stiffness: 140 } });
  const fundido = interpolate(f, [p.duracion - FUNDIDO_FINAL, p.duracion - 1], [0, 1], clamp);
  const bloque = { transformOrigin: `50% ${TEXTO_Y + TEXTO_TAM}px`, transform: `scale(${1 + latido * LATIDO_ESCALA}) rotate(${giro}deg)` };
  let desde = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {p.tomas.map((t, i) => {
        const s = desde;
        desde += t.frames;
        return (
          <Sequence key={i} from={s} durationInFrames={t.frames}>
            <Toma t={t} />
          </Sequence>
        );
      })}
      {/* golpe de intro: resplandor cálido sobre las primeras tomas */}
      <AbsoluteFill
        style={{
          opacity: resplandor,
          mixBlendMode: "screen",
          background: `radial-gradient(circle at 50% 50%, ${PALETA_CEI.agosto} 0%, ${PALETA_CEI.vino}88 35%, rgba(0,0,0,0) 70%)`,
        }}
      />
      {/* viñeta de tráiler + velo abajo para que el texto se lea */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 42%, rgba(0,0,0,0) 55%, rgba(7,27,43,0.6) 100%)" }} />
      <AbsoluteFill
        style={{
          opacity: interpolate(f, [p.textoEn[0] - CAE_ANTES, p.textoEn[0]], [0, 1], clamp),
          background: "linear-gradient(to top, rgba(7,27,43,0.75) 0%, rgba(7,27,43,0.45) 30%, rgba(7,27,43,0) 50%)",
        }}
      />
      <Sequence durationInFrames={p.cierreEn[0]}>
        <AbsoluteFill style={bloque}>
          <Palabra texto={p.texto[0]} en={p.textoEn[0]} color={PALETA_CEI.hueso} y={TEXTO_Y} tam={TEXTO_TAM} salidaFin={p.cierreEn[0] - CAE_ANTES} />
          <Palabra texto={p.texto[1]} en={p.textoEn[1]} color={PALETA_CEI.agosto} y={TEXTO_Y + TEXTO_TAM * 1.08} tam={TEXTO_TAM} salidaFin={p.cierreEn[0] - CAE_ANTES} ola />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={p.cierreEn[0] - CAE_ANTES}>
        <AbsoluteFill style={bloque}>
          <Palabra texto={p.cierre[0]} en={CAE_ANTES} color={PALETA_CEI.hueso} y={CIERRE_Y} tam={CIERRE_TAM} />
          <Palabra texto={p.cierre[1]} en={p.cierreEn[1] - p.cierreEn[0] + CAE_ANTES} color={PALETA_CEI.agosto} y={CIERRE_Y + CIERRE_TAM * 1.02} tam={CIERRE_TAM} ola />
          <div
            style={{
              position: "absolute",
              top: CIERRE_Y + CIERRE_TAM * 2.2,
              left: (1080 - RAYA_ANCHO * raya) / 2,
              width: RAYA_ANCHO * raya,
              height: 6,
              borderRadius: 3,
              backgroundColor: PALETA_CEI.vino,
              boxShadow: `0 0 0 1px ${PALETA_CEI.agosto}66`,
            }}
          />
        </AbsoluteFill>
      </Sequence>
      <AbsoluteFill style={{ backgroundColor: "black", opacity: fundido }} />
      <Audio src={staticFile(p.audio)} />
    </AbsoluteFill>
  );
};
