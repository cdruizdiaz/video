// Trabajo 2026-11-19_cei_tbow-r2-plan: montaje "los chicos idean el plan" para el R2 de The book of wishes (CEI).
// Dos capas:
//  - protagonistas: las tomas más nítidas y luminosas, a pantalla completa, encadenadas con fundidos cruzados y un
//    acercamiento lento;
//  - ideas: tomas más blandas que cruzan la pantalla de un lado al otro, más chicas, con bordes esfumados y poca
//    opacidad (más opacidad cuanto mejor la toma), como pensamientos que pasan por encima.
import React from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";

// ---------- Constantes de animación ----------
const FPS = 30;
const CRUCE = 14; // cuadros del fundido cruzado entre protagonistas
const ACERCA = 0.03; // acercamiento de cada protagonista a lo largo de su toma (v4: más leve, que no se note "digital")
const IDEA_ESCALA = 0.86;
const IDEA_RECORRIDO = 430; // px de cada lado del centro
const IDEA_GIRO = 0; // grados (v4: sin giro)
const IDEA_SUBE = 60; // px de deriva vertical
const IDEA_FUNDIDO = 0.3; // fracción de la idea que tarda en aparecer y en irse
// v4: círculo con borde muy difuminado, dentro del cuadro (radio 500 px < media del ancho): nunca se ve el rectángulo
const IDEA_MASCARA = "radial-gradient(circle 500px at 50% 50%, #000 0%, #000 45%, rgba(0,0,0,0.55) 72%, transparent 100%)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type Protagonista = { toma: string; desdeS: number; hastaS: number };
export type Idea = { toma: string; desdeS: number; durS: number; inicioS: number; lado: 1 | -1; opacidad: number };
export type MontajePlanProps = { carpeta: string; protagonistas: Protagonista[]; ideas: Idea[] };

const cuadros = (s: number) => Math.round(s * FPS);
const src = (carpeta: string, toma: string) => staticFile(`${carpeta}/${toma}.mp4`);

export const iniciosProtagonistas = (ps: Protagonista[]) => {
  let t = 0;
  return ps.map((p) => {
    const ini = t;
    t += cuadros(p.hastaS - p.desdeS) - CRUCE;
    return ini;
  });
};
export const duracionMontajePlan = (p: MontajePlanProps) => {
  const ini = iniciosProtagonistas(p.protagonistas);
  const u = p.protagonistas[p.protagonistas.length - 1];
  return ini[ini.length - 1] + cuadros(u.hastaS - u.desdeS);
};

const CapaProtagonista: React.FC<{ carpeta: string; p: Protagonista; dur: number; primera: boolean }> = ({ carpeta, p, dur, primera }) => {
  const f = useCurrentFrame();
  const entra = primera ? 1 : interpolate(f, [0, CRUCE], [0, 1], clamp);
  const escala = 1 + ACERCA * interpolate(f, [0, dur], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: entra }}>
      <OffthreadVideo
        src={src(carpeta, p.toma)}
        trimBefore={cuadros(p.desdeS)}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${escala})` }}
      />
    </AbsoluteFill>
  );
};

const CapaIdea: React.FC<{ carpeta: string; idea: Idea; dur: number }> = ({ carpeta, idea, dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], clamp);
  const sube = interpolate(t, [0, IDEA_FUNDIDO], [0, 1], clamp);
  const baja = interpolate(t, [1 - IDEA_FUNDIDO, 1], [1, 0], clamp);
  const suave = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
  const alfa = idea.opacidad * suave(Math.min(sube, baja));
  const x = idea.lado * interpolate(t, [0, 1], [-IDEA_RECORRIDO, IDEA_RECORRIDO]);
  const y = interpolate(t, [0, 1], [IDEA_SUBE / 2, -IDEA_SUBE / 2]);
  const giro = idea.lado * interpolate(t, [0, 1], [-IDEA_GIRO, IDEA_GIRO]);
  return (
    <AbsoluteFill
      style={{
        opacity: alfa,
        transform: `translate(${x}px, ${y}px) rotate(${giro}deg) scale(${IDEA_ESCALA})`,
        WebkitMaskImage: IDEA_MASCARA,
        maskImage: IDEA_MASCARA,
      }}
    >
      <OffthreadVideo src={src(carpeta, idea.toma)} trimBefore={cuadros(idea.desdeS)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

export const MontajePlan: React.FC<MontajePlanProps> = ({ carpeta, protagonistas, ideas }) => {
  const ini = iniciosProtagonistas(protagonistas);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {protagonistas.map((p, i) => {
        const dur = cuadros(p.hastaS - p.desdeS);
        return (
          <Sequence key={`p${i}`} from={ini[i]} durationInFrames={dur} layout="none">
            <CapaProtagonista carpeta={carpeta} p={p} dur={dur} primera={i === 0} />
          </Sequence>
        );
      })}
      {ideas.map((idea, i) => {
        const dur = cuadros(idea.durS);
        return (
          <Sequence key={`i${i}`} from={cuadros(idea.inicioS)} durationInFrames={dur} layout="none">
            <CapaIdea carpeta={carpeta} idea={idea} dur={dur} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
