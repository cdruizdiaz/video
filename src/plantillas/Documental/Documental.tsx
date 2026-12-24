// Plantilla "Documental": montaje 16:9 (o el formato de la composición) de estética documental, sin gráficos.
//  - Pista principal de tomas (testimonios, escenas) que entran por corte, fundido encadenado o fundido a negro;
//    el audio se cruza con el mismo fundido.
//  - Insertos mudos encima (b-roll, archivo casero), anclados a un momento de una toma (segundo del proxy) para que
//    sobrevivan a un re-armado; entran y salen con fundido. Con `conSonido` dejan oír su ambiente, bajito.
//  - Voces en off (solo audio) ancladas igual que los insertos.
//  - Looks de color por clip (filtro SVG): "calido" para cámara profesional, "archivo" para la videocámara casera.
//  - Música de fondo que baja sola bajo las tomas con voz (ducking por tramos) y fundido final a negro.
// Tiempos en segundos del proxy; acá se pasan a cuadros. Las cuentas puras están en `calculos.ts`.
import React from "react";
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import {
  FPS,
  armarLinea,
  cuadros,
  duracionDocumental,
  volumenMusica,
  type DocumentalProps,
  type Look,
  type TomaEnLinea,
} from "./calculos";

export { duracionDocumental, FPS };
export type { DocumentalProps, InsertoDoc, TomaDoc, Look } from "./calculos";

// ---------- Constantes ----------
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const RAMPA_AUDIO = 3; // cuadros de fundido de audio en los cortes secos (evita clics)
const FUNDIDO_INSERTO_S = 0.5;
const VOL_AMBIENTE_INSERTO = 0.12;
const GRANO_OPACIDAD = 0.05;
const VINETA = "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,0.22) 100%)";

// Matrices de color (feColorMatrix, 4×5). "calido": sube apenas el rojo, baja el azul, un poco de contraste y
// negros levantados (película); "archivo": la videocámara casera, apenas más cálida y lavada.
const LOOKS: Record<Exclude<Look, "ninguno">, { matriz: string; saturacion: number; pendiente: number; base: number }> = {
  calido: { matriz: "1.045 0 0 0 0.006  0 1.0 0 0 0.002  0 0 0.93 0 0.004  0 0 0 1 0", saturacion: 1.06, pendiente: 1.04, base: -0.012 },
  archivo: { matriz: "1.03 0 0 0 0.012  0 1.0 0 0 0.008  0 0 0.95 0 0.008  0 0 0 1 0", saturacion: 0.96, pendiente: 0.97, base: 0.02 },
};

const Filtros: React.FC = () => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <defs>
      {(Object.keys(LOOKS) as (keyof typeof LOOKS)[]).map((k) => (
        <filter key={k} id={`look-${k}`} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={LOOKS[k].matriz} />
          <feColorMatrix type="saturate" values={String(LOOKS[k].saturacion)} />
          <feComponentTransfer>
            <feFuncR type="linear" slope={LOOKS[k].pendiente} intercept={LOOKS[k].base} />
            <feFuncG type="linear" slope={LOOKS[k].pendiente} intercept={LOOKS[k].base} />
            <feFuncB type="linear" slope={LOOKS[k].pendiente} intercept={LOOKS[k].base} />
          </feComponentTransfer>
        </filter>
      ))}
      <filter id="grano">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
    </defs>
  </svg>
);

const filtroDe = (look: Look | undefined) => (look && look !== "ninguno" ? `url(#look-${look})` : undefined);

const Clip: React.FC<{
  src: string;
  desdeS: number;
  dura: number;
  look?: Look;
  zoom?: [number, number];
  origen?: string;
  velocidad?: number;
}> = ({ src, desdeS, dura, look, zoom, origen, velocidad }) => {
  const f = useCurrentFrame();
  const z = zoom ? interpolate(f, [0, dura], zoom, clamp) : 1;
  return (
    <AbsoluteFill style={{ filter: filtroDe(look), overflow: "hidden" }}>
      <OffthreadVideo
        src={staticFile(src)}
        trimBefore={cuadros(desdeS)}
        playbackRate={velocidad ?? 1}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: origen ?? "50% 45%" }}
      />
    </AbsoluteFill>
  );
};

const Toma: React.FC<{ t: TomaEnLinea }> = ({ t }) => {
  const f = useCurrentFrame();
  const entra = t.entrada === "corte" ? 1 : interpolate(f, [0, Math.max(1, t.fundeEntrada)], [0, 1], clamp);
  const sale = t.salidaNegro > 0 ? interpolate(f, [t.dura - t.salidaNegro, t.dura], [1, 0], clamp) : 1;
  return (
    <AbsoluteFill style={{ opacity: entra * sale }}>
      <Clip src={t.src} desdeS={t.desdeS} dura={t.dura} look={t.look} zoom={t.zoom} origen={t.origen} velocidad={t.velocidad} />
    </AbsoluteFill>
  );
};

export const Documental: React.FC<DocumentalProps> = (p) => {
  const f = useCurrentFrame();
  const { tomas, insertos, voces, total } = armarLinea(p);
  const conVoz = [...tomas, ...voces.map((v) => ({ desde: v.desde, dura: v.dura, voz: true }))];
  const cierre = cuadros(p.cierreNegroS ?? 0);
  const negroFinal = cierre > 0 ? interpolate(f, [total - cierre, total], [0, 1], clamp) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Filtros />
      {tomas.map((t, i) => (
        <Sequence key={`v${i}`} from={t.desde} durationInFrames={t.dura} premountFor={FPS}>
          <Toma t={t} />
        </Sequence>
      ))}
      {insertos.map((ins, i) => {
        const fu = Math.min(cuadros(ins.fundidoS ?? FUNDIDO_INSERTO_S), Math.floor(ins.dura / 2));
        return (
          <Sequence key={`i${i}`} from={ins.desde} durationInFrames={ins.dura} premountFor={FPS}>
            <InsertoCapa dura={ins.dura} fundido={fu}>
              <Clip src={ins.src} desdeS={ins.desdeS} dura={ins.dura} look={ins.look} zoom={ins.zoom} origen={ins.origen} velocidad={ins.velocidad} />
            </InsertoCapa>
            {ins.conSonido ? (
              <Audio
                src={staticFile(ins.src)}
                trimBefore={cuadros(ins.desdeS)}
                volume={(k) => (ins.volumen ?? VOL_AMBIENTE_INSERTO) * interpolate(k, [0, fu + 1, ins.dura - fu - 1, ins.dura], [0, 1, 1, 0], clamp)}
              />
            ) : null}
          </Sequence>
        );
      })}
      {/* Grano y viñeta muy leves: unifican cámara, celular y videocámara */}
      {p.grano === false ? null : (
        <AbsoluteFill style={{ filter: "url(#grano)", opacity: GRANO_OPACIDAD, mixBlendMode: "overlay", transform: `translate(${(f * 37) % 11}px, ${(f * 53) % 13}px) scale(1.03)` }} />
      )}
      {p.vineta === false ? null : <AbsoluteFill style={{ background: VINETA }} />}
      <AbsoluteFill style={{ backgroundColor: "black", opacity: negroFinal }} />

      {/* Audio de las tomas */}
      {tomas.map((t, i) =>
        t.muda ? null : (
          <Sequence key={`a${i}`} from={t.desde} durationInFrames={t.dura}>
            <Audio
              src={staticFile(t.audioSrc ?? t.src)}
              trimBefore={cuadros(t.desdeS)}
              playbackRate={t.velocidad ?? 1}
              volume={(k) =>
                Math.pow(10, (t.gananciaDb ?? 0) / 20) *
                interpolate(k, [0, Math.max(RAMPA_AUDIO, t.fundeEntrada)], [0, 1], clamp) *
                interpolate(k, [t.dura - Math.max(RAMPA_AUDIO, t.fundeSalida), t.dura], [1, 0], clamp)
              }
            />
          </Sequence>
        ),
      )}
      {voces.map((v, i) => (
        <Sequence key={`o${i}`} from={v.desde} durationInFrames={v.dura}>
          <Audio
            src={staticFile(v.src)}
            trimBefore={cuadros(v.desdeS)}
            volume={(k) => Math.pow(10, (v.gananciaDb ?? 0) / 20) * interpolate(k, [0, RAMPA_AUDIO, v.dura - RAMPA_AUDIO, v.dura], [0, 1, 1, 0], clamp)}
          />
        </Sequence>
      ))}
      {p.musica ? (
        <Audio src={staticFile(p.musica.src)} trimBefore={cuadros(p.musica.desdeS ?? 0)} volume={(k) => volumenMusica(k, p, conVoz, total)} />
      ) : null}
    </AbsoluteFill>
  );
};

const InsertoCapa: React.FC<{ dura: number; fundido: number; children: React.ReactNode }> = ({ dura, fundido, children }) => {
  const f = useCurrentFrame();
  const o = fundido <= 0 ? 1 : interpolate(f, [0, fundido, dura - fundido, dura], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
