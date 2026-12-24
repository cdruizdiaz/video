// Escenas de motion graphics a pantalla completa para el tramo del medio de un reel del CTPSFPC (pedido 2026-11-27:
// "en la apertura y el cierre que aparezca la host, pero en el medio mucho motion graphics"). La voz y los subtítulos
// siguen encima, sobre la franja índigo de abajo. Cada escena entra en la palabra que la nombra:
//  - el fondo nuevo se abre con un círculo desde una esquina (alterna) y tapa la escena anterior;
//  - formas Bauhaus de la paleta (círculo, medio y cuarto de círculo, anillo) entran con resorte y derivan apenas;
//  - el ícono grande se arma por partes (IconoSvg de PlacaExplicacion);
//  - el titular en Almarai ExtraBold entra palabra por palabra desde una máscara, y la bajada en Be Vietnam Pro.
// Estética del Social Media Playbook 2026 (Bento Grid + Bauhaus). Cada escena cambia color y composición.
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ALMARAI, BE_VIETNAM } from "../../marcas/ctpsfpc/fuentes";
import { PALETA_CTPSFPC as P } from "../../marcas/ctpsfpc/marca";
import { type Icono, IconoSvg } from "./PlacaExplicacion";

// ---------- Constantes de animación ----------
const BARRIDO = 14; // frames del círculo que abre cada escena
const FRANJA_Y = 1400; // franja índigo de los subtítulos (como PlacaExplicacion)
const RADIO = 44;
const ICONO = 420; // px del ícono
const ICONO_Y = 330; // borde superior del ícono
const ICONO_DEMORA = 5;
const VUELO = 14; // frames del ícono que vuela a su nodo de la cadena
const ICONO_DEMORA_CADENA = 11; // con cadena, el ícono nuevo entra cuando el anterior ya despejó el centro
const TITULO_Y = 830;
const TITULO_TAMANO = 116;
const TITULO_ANCHO = 900;
const PALABRA_DEMORA = 3; // frames entre palabra y palabra del titular
const TITULO_DEMORA = 9;
const BAJADA_TAMANO = 56;
const DERIVA = 10; // px de deriva de las formas
const ease = Easing.bezier(0.33, 1, 0.68, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type FondoEscena = "indigo" | "marfil" | "chili" | "wisteria" | "gris";

export type Escena = {
  entra: number; // frame (relativo al bloque) en que entra
  fondo: FondoEscena;
  icono: Icono;
  titulo: string;
  bajada?: string;
};

// tinta del texto y dos acentos para las formas, según el fondo (siempre dentro de la paleta)
const COLORES: Record<FondoEscena, { fondo: string; tinta: string; a1: string; a2: string; bajada: string }> = {
  indigo: { fondo: P.indigo, tinta: P.marfil, a1: P.chili, a2: P.wisteria, bajada: P.wisteria },
  marfil: { fondo: P.marfil, tinta: P.indigo, a1: P.wisteria, a2: P.chili, bajada: P.gris },
  chili: { fondo: P.chili, tinta: P.marfil, a1: P.indigo, a2: P.wisteria, bajada: P.marfil },
  wisteria: { fondo: P.wisteria, tinta: P.indigo, a1: P.marfil, a2: P.chili, bajada: P.indigo },
  gris: { fondo: P.gris, tinta: P.marfil, a1: P.chili, a2: P.wisteria, bajada: P.marfil },
};

// desde dónde se abre cada escena (alterna)
const ORIGENES = [
  [1080, 0],
  [0, 1400],
  [1080, 1400],
  [0, 0],
  [540, 520],
];

// tres composiciones de formas Bauhaus, rotan por escena
const Formas: React.FC<{ v: number; c: (typeof COLORES)[FondoEscena]; f: number; fps: number; sinChica?: boolean }> = ({
  v,
  c,
  f,
  fps,
  sinChica,
}) => {
  const s = (demora: number) => spring({ frame: f - demora, fps, durationInFrames: 22, config: { damping: 13, mass: 0.8 } });
  const dx = Math.sin(f / 40) * DERIVA;
  const dy = Math.cos(f / 47) * DERIVA;
  const caja = (st: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...st });
  if (v === 0)
    return (
      <>
        <div style={caja({ left: 760 + dx, top: -180 + dy, width: 520, height: 520, borderRadius: "50%", background: c.a1, transform: `scale(${s(2)})` })} />
        <div style={caja({ left: 0, top: 1140, width: 260, height: 260, background: c.a2, borderTopRightRadius: "100%", transform: `scale(${s(6)}) rotate(${(1 - s(6)) * -90}deg)`, transformOrigin: "0% 100%" })} />
        {sinChica ? null : <div style={caja({ left: 120 - dx, top: 180, width: 70, height: 70, borderRadius: "50%", background: c.a2, transform: `scale(${s(10)})` })} />}
      </>
    );
  if (v === 1)
    return (
      <>
        <div style={caja({ left: -160 + dx, top: -160, width: 440, height: 440, background: c.a2, borderBottomRightRadius: "100%", transform: `scale(${s(2)})`, transformOrigin: "0% 0%" })} />
        <div style={caja({ left: 700, top: 1200 + dy, width: 400, height: 200, background: c.a1, borderTopLeftRadius: 200, borderTopRightRadius: 200, transform: `translateY(${(1 - s(6)) * 300}px)` })} />
        {sinChica ? null : <div style={caja({ left: 880 - dx, top: 230, width: 120, height: 120, borderRadius: "50%", border: `16px solid ${c.a1}`, boxSizing: "border-box", transform: `scale(${s(10)})` })} />}
      </>
    );
  return (
    <>
      <div style={caja({ left: 820, top: -120 + dy, width: 260, height: 520, background: c.a2, borderTopLeftRadius: 260, borderBottomLeftRadius: 260, transform: `translateX(${(1 - s(2)) * 300}px)` })} />
      <div style={caja({ left: -120 + dx, top: 1180, width: 300, height: 300, borderRadius: "50%", background: c.a1, transform: `scale(${s(6)})` })} />
      {sinChica ? null : <div style={caja({ left: 90, top: 200 - dy, width: 150, height: 150, background: c.a1, borderTopLeftRadius: "100%", transform: `scale(${s(10)}) rotate(${(1 - s(10)) * 90}deg)`, transformOrigin: "100% 100%" })} />}
    </>
  );
};

const Titulo: React.FC<{ texto: string; color: string; f: number }> = ({ texto, color, f }) => {
  const palabras = texto.split(" ");
  return (
    <div
      style={{
        width: TITULO_ANCHO,
        textAlign: "center",
        fontFamily: `"${ALMARAI}", sans-serif`,
        fontWeight: 800,
        fontSize: TITULO_TAMANO,
        lineHeight: 1.06,
        color,
      }}
    >
      {palabras.map((p, i) => {
        const t = ease(interpolate(f - TITULO_DEMORA - i * PALABRA_DEMORA, [0, 10], [0, 1], clamp));
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingTop: 10, marginTop: -10 }}>
            <span style={{ display: "inline-block", transform: `translateY(${(1 - t) * 110}%)` }}>
              {p}
              {i < palabras.length - 1 ? " " : ""}
            </span>
          </span>
        );
      })}
    </div>
  );
};

const EscenaUna: React.FC<{ e: Escena; i: number; sinApertura?: boolean; cadena?: boolean }> = ({
  e,
  i,
  sinApertura,
  cadena,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - e.entra;
  const c = COLORES[e.fondo];
  const [ox, oy] = ORIGENES[i % ORIGENES.length];
  const abre = sinApertura ? 1 : ease(interpolate(f, [0, BARRIDO], [0, 1], clamp));
  const demora = cadena && i > 0 ? ICONO_DEMORA_CADENA : ICONO_DEMORA;
  const iconoS = spring({ frame: f - demora, fps, durationInFrames: 20, config: { damping: 12, mass: 0.7 } });
  const iconoT = interpolate(f - demora, [0, 32], [0, 1], clamp);
  const flota = Math.sin((f + i * 13) / 18) * 6;
  const bajadaT = ease(interpolate(f - TITULO_DEMORA - 10, [0, 12], [0, 1], clamp));
  return (
    <AbsoluteFill style={{ clipPath: `circle(${abre * 2400}px at ${ox}px ${oy}px)`, background: c.fondo, overflow: "hidden" }}>
      <Formas v={i % 3} c={c} f={f} fps={fps} sinChica={cadena} />
      <div
        style={{
          position: "absolute",
          left: (1080 - ICONO) / 2,
          top: ICONO_Y + flota,
          width: ICONO,
          height: ICONO,
          display: "flex",
          justifyContent: "center",
          transform: `scale(${iconoS})`,
          filter: "drop-shadow(0 18px 30px rgba(0,0,0,0.18))",
        }}
      >
        <IconoSvg icono={e.icono} t={iconoT} tinta={c.tinta} fondo={c.fondo} tamano={ICONO} />
      </div>
      {/* titular y bajada en columna: la bajada queda debajo aunque el titular ocupe dos renglones */}
      <div style={{ position: "absolute", left: 0, right: 0, top: TITULO_Y, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <Titulo texto={e.titulo} color={c.tinta} f={f} />
      {e.bajada ? (
        <div
          style={{
            marginTop: 26,
            width: TITULO_ANCHO,
            textAlign: "center",
            fontFamily: `"${BE_VIETNAM}", sans-serif`,
            fontWeight: 600,
            fontSize: BAJADA_TAMANO,
            color: c.bajada,
            opacity: bajadaT,
            transform: `translateY(${(1 - bajadaT) * 20}px)`,
          }}
        >
          {e.bajada}
        </div>
      ) : null}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Cadena de conceptos (pedido 2026-11-27, R2: "las animaciones están muy separadas… conectá los conceptos") ----------
// Arriba, un nodo por escena unido por una línea. Al entrar una escena, el ícono de la anterior se achica y vuela a su
// nodo, y la línea avanza hasta el lugar de la actual (un anillo que late): se ve el recorrido de una idea a la otra.
const CADENA_Y = 170;
const CADENA_X = [150, 930];
const NODO = 104;
const Cadena: React.FC<{ escenas: Escena[]; actual: number; frame: number }> = ({ escenas, actual, frame }) => {
  const n = escenas.length;
  const x = (k: number) => (n === 1 ? 540 : CADENA_X[0] + ((CADENA_X[1] - CADENA_X[0]) * k) / (n - 1));
  const c = COLORES[escenas[actual].fondo];
  const fActual = frame - escenas[actual].entra;
  const vuelo = ease(interpolate(fActual, [0, VUELO], [0, 1], clamp));
  const aparece = ease(interpolate(frame, [4, 16], [0, 1], clamp));
  // la línea llega hasta el nodo actual mientras vuela el ícono
  const hastaX = actual === 0 ? x(0) : x(actual - 1) + (x(actual) - x(actual - 1)) * vuelo;
  const late = 1 + Math.sin(frame / 6) * 0.06;
  const anterior = actual > 0 ? escenas[actual - 1] : null;
  return (
    <AbsoluteFill style={{ opacity: aparece }}>
      <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
        <line x1={x(0)} y1={CADENA_Y} x2={x(n - 1)} y2={CADENA_Y} stroke={c.tinta} strokeWidth={4} strokeDasharray="2 14" strokeLinecap="round" opacity={0.35} />
        <line x1={x(0)} y1={CADENA_Y} x2={hastaX} y2={CADENA_Y} stroke={c.tinta} strokeWidth={8} strokeLinecap="round" />
        <circle cx={x(actual)} cy={CADENA_Y} r={(NODO / 2) * late} fill="none" stroke={c.tinta} strokeWidth={7} opacity={actual === 0 ? 1 : vuelo} />
      </svg>
      {escenas.slice(0, actual).map((e, k) => {
        const ce = COLORES[e.fondo];
        if (k === actual - 1 && vuelo < 1) return null; // todavía vuela
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: x(k) - NODO / 2,
              top: CADENA_Y - NODO / 2,
              width: NODO,
              height: NODO,
              borderRadius: "50%",
              background: ce.fondo,
              boxShadow: `0 0 0 6px ${c.fondo}, 0 8px 20px rgba(0,0,0,0.18)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <IconoSvg icono={e.icono} t={1} tinta={ce.tinta} fondo={ce.fondo} tamano={NODO * 0.68} />
          </div>
        );
      })}
      {anterior && vuelo < 1 ? (
        // el ícono grande de la escena anterior vuela a su nodo, sobre un disco de su color
        <div
          style={{
            position: "absolute",
            left: interpolate(vuelo, [0, 1], [540, x(actual - 1)]) - interpolate(vuelo, [0, 1], [ICONO * 1.15, NODO]) / 2,
            top: interpolate(vuelo, [0, 1], [ICONO_Y + ICONO / 2, CADENA_Y]) - interpolate(vuelo, [0, 1], [ICONO * 1.15, NODO]) / 2,
            width: interpolate(vuelo, [0, 1], [ICONO * 1.15, NODO]),
            height: interpolate(vuelo, [0, 1], [ICONO * 1.15, NODO]),
            borderRadius: "50%",
            background: COLORES[anterior.fondo].fondo,
            boxShadow: "0 12px 30px rgba(0,0,0,0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <IconoSvg
            icono={anterior.icono}
            t={1}
            tinta={COLORES[anterior.fondo].tinta}
            fondo={COLORES[anterior.fondo].fondo}
            tamano={interpolate(vuelo, [0, 1], [ICONO * 1.15, NODO]) * 0.68}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const EscenasMG: React.FC<{
  escenas: Escena[];
  entraPorCorte?: boolean; // la primera escena ya está entera en el primer cuadro (sin el círculo que deja ver la toma)
  cadena?: boolean; // une los conceptos con la cadena de arriba
}> = ({ escenas, entraPorCorte, cadena }) => {
  const frame = useCurrentFrame();
  const franja = entraPorCorte ? 1 : ease(interpolate(frame, [0, 12], [0, 1], clamp));
  // solo la escena actual y la anterior (la anterior queda tapada cuando termina el barrido)
  const actual = escenas.reduce((k, e, i) => (frame >= e.entra ? i : k), 0);
  const visibles = escenas
    .map((e, i) => ({ e, i }))
    .filter(({ e, i }) => i <= actual && (i >= actual - 1 || frame < e.entra + BARRIDO));
  return (
    <AbsoluteFill>
      {visibles.map(({ e, i }) => (
        <EscenaUna key={i} e={e} i={i} sinApertura={entraPorCorte && i === 0} cadena={cadena} />
      ))}
      {cadena ? <Cadena escenas={escenas} actual={actual} frame={frame} /> : null}
      {/* franja índigo de los subtítulos, con dos formas Bauhaus en los bordes */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: FRANJA_Y,
          bottom: 0,
          background: P.indigo,
          borderTopLeftRadius: RADIO,
          borderTopRightRadius: RADIO,
          transform: `translateY(${(1 - franja) * 520}px)`,
          boxShadow: "0 -10px 40px rgba(0,0,0,0.12)",
        }}
      >
        <div style={{ position: "absolute", left: 0, bottom: 0, width: 190, height: 190, background: P.wisteria, borderTopRightRadius: "100%" }} />
        <div style={{ position: "absolute", right: 0, bottom: 0, width: 120, height: 240, background: P.chili, borderTopLeftRadius: 120, borderBottomLeftRadius: 120 }} />
      </div>
    </AbsoluteFill>
  );
};
