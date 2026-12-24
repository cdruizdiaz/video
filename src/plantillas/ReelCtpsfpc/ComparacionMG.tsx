// Motion graphics a pantalla completa en forma de COMPARACIÓN: la pantalla partida en dos paneles (p. ej. «DIGITAL»
// arriba y «EN PAPEL» abajo). Pedido 2026-11-27 (R2 de diciembre): "el motion graphic es muy parecido al R1, ¿podrías
// darle otra vibra?". Mismo kit de marca (paleta, Almarai + Be Vietnam, íconos de formas planas) con otra composición:
//  - cada panel tiene su textura: grilla de puntos (pantalla) o renglones (hoja);
//  - el panel del que se habla se agranda con resorte y el otro queda chico, a la vista, con lo que ya se dijo;
//  - en cada panel, una tarjeta horizontal (ícono + titular + bajada) que entra girando, y una etiqueta (✓ / ✗) que cae
//    como un sello;
//  - en la línea que los divide, un círculo Chili con «=» que se abre en píldora cuando un paso los une (p. ej.
//    «Consultá con tu traductor»).
// La voz y los subtítulos siguen encima, sobre la franja índigo de abajo.
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ALMARAI, BE_VIETNAM } from "../../marcas/ctpsfpc/fuentes";
import { PALETA_CTPSFPC as P } from "../../marcas/ctpsfpc/marca";
import { type Icono, IconoSvg } from "./PlacaExplicacion";

// ---------- Constantes de animación ----------
const ALTO = 1400; // zona de los paneles (debajo va la franja de subtítulos)
const DIVISION_ACTIVO = 880; // alto del panel activo
const CAMBIO = 18; // frames del resorte de los paneles
const ICONO = 300;
const ICONO_CHICO_ESCALA = 0.62; // la tarjeta del panel inactivo
const TITULO = 82;
const BAJADA = 40;
const ETIQUETA = 40;
const SALE = 8; // frames de la tarjeta que se va
const SELLO_DEMORA = 12; // la etiqueta ✓/✗ cae después de la tarjeta
const BADGE = 140; // círculo del centro
const PILDORA_ANCHO = 980;
const ARRANQUE_CORTE = 10; // con entraPorCorte, la primera tarjeta ya está casi entera en el primer cuadro
const ease = Easing.bezier(0.33, 1, 0.68, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type Tarjeta = {
  icono: Icono;
  titulo: string;
  bajada?: string;
  sello?: { texto: string; ok: boolean };
};

export type PasoComparacion = {
  entra: number; // frame relativo al bloque
  activo: 0 | 1; // panel que se agranda
  tarjetas: [Tarjeta | null, Tarjeta | null]; // lo que muestra cada panel desde este paso
  centro?: { icono: Icono; texto: string }; // la píldora que une los dos paneles
};

export type PanelComparacion = { etiqueta: string; textura: "puntos" | "renglones" };

const ESTILO = [
  { fondo: P.indigo, tinta: P.marfil, suave: P.wisteria },
  { fondo: P.marfil, tinta: P.indigo, suave: P.gris },
];

const Textura: React.FC<{ tipo: PanelComparacion["textura"]; color: string; f: number }> = ({ tipo, color, f }) => (
  <AbsoluteFill
    style={{
      opacity: 0.22,
      backgroundImage:
        tipo === "puntos"
          ? `radial-gradient(${color} 3px, transparent 3.5px)`
          : `repeating-linear-gradient(0deg, ${color} 0 2px, transparent 2px 64px)`,
      backgroundSize: tipo === "puntos" ? "48px 48px" : undefined,
      backgroundPosition: tipo === "puntos" ? `${(f * 0.4) % 48}px 0px` : `0px ${(f * 0.3) % 64}px`,
    }}
  />
);

const TarjetaVista: React.FC<{
  t: Tarjeta;
  estilo: (typeof ESTILO)[number];
  f: number; // frames desde que entró
  fSello: number; // frames desde que entró el sello
  sale?: number; // 0→1 mientras se va
}> = ({ t, estilo, f, fSello, sale = 0 }) => {
  const { fps } = useVideoConfig();
  const entra = spring({ frame: f, fps, durationInFrames: 20, config: { damping: 13, mass: 0.7 } });
  const iconoT = interpolate(f - 3, [0, 30], [0, 1], clamp);
  const sello = spring({ frame: fSello - SELLO_DEMORA, fps, durationInFrames: 14, config: { damping: 10, mass: 0.6 } });
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 40,
        width: 980,
        opacity: entra * (1 - sale),
        transform: `perspective(1400px) rotateX(${(1 - entra) * 70 - sale * 40}deg) translateY(${(1 - entra) * 60 - sale * 50}px)`,
        transformOrigin: "50% 100%",
      }}
    >
      <div style={{ flexShrink: 0, width: ICONO, height: ICONO, filter: "drop-shadow(0 16px 26px rgba(0,0,0,0.18))" }}>
        <IconoSvg icono={t.icono} t={iconoT} tinta={estilo.tinta} fondo={estilo.fondo} tamano={ICONO} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        <div style={{ fontFamily: `"${ALMARAI}", sans-serif`, fontWeight: 800, fontSize: TITULO, lineHeight: 1.02, color: estilo.tinta }}>
          {t.titulo}
        </div>
        {t.bajada ? (
          <div style={{ marginTop: 14, fontFamily: `"${BE_VIETNAM}", sans-serif`, fontWeight: 600, fontSize: BAJADA, color: estilo.suave }}>
            {t.bajada}
          </div>
        ) : null}
        {t.sello ? (
          <div
            style={{
              marginTop: 22,
              padding: "10px 26px 10px 14px",
              borderRadius: 60,
              background: t.sello.ok ? (estilo.fondo === P.indigo ? P.wisteria : P.indigo) : P.chili,
              color: t.sello.ok && estilo.fondo === P.indigo ? P.indigo : P.marfil,
              fontFamily: `"${BE_VIETNAM}", sans-serif`,
              fontWeight: 700,
              fontSize: ETIQUETA,
              display: "flex",
              alignItems: "center",
              gap: 14,
              opacity: Math.min(1, sello * 2),
              transform: `scale(${interpolate(sello, [0, 1], [1.8, 1])}) rotate(${(1 - sello) * -8}deg)`,
              transformOrigin: "0% 50%",
            }}
          >
            <span
              style={{
                width: 52,
                height: 52,
                borderRadius: "50%",
                background: P.marfil,
                color: t.sello.ok ? P.indigo : P.chili,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 34,
                fontWeight: 800,
              }}
            >
              {t.sello.ok ? "✓" : "✕"}
            </span>
            {t.sello.texto}
          </div>
        ) : null}
      </div>
    </div>
  );
};

// para cada panel: la tarjeta actual (y la anterior, si se está yendo), con sus tiempos
const estadoPanel = (pasos: PasoComparacion[], k: number, frame: number) => {
  let actual: { t: Tarjeta; desde: number; sello: number } | null = null;
  let anterior: { t: Tarjeta; desde: number; sello: number } | null = null;
  for (const p of pasos) {
    if (p.entra > frame) break;
    const t = p.tarjetas[k];
    if (!t) continue;
    if (!actual || actual.t.titulo !== t.titulo) {
      anterior = actual;
      actual = { t, desde: p.entra, sello: p.entra };
    } else if (t.sello && !actual.t.sello) {
      actual = { t, desde: actual.desde, sello: p.entra - SELLO_DEMORA }; // el sello que se suma cae enseguida
    }
  }
  return { actual, anterior };
};

export const ComparacionMG: React.FC<{
  paneles: [PanelComparacion, PanelComparacion];
  pasos: PasoComparacion[];
  entraPorCorte?: boolean;
}> = ({ paneles, pasos, entraPorCorte }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = pasos.reduce((acc, p, i) => (frame >= p.entra ? i : acc), 0);
  const paso = pasos[k];
  // división entre paneles: se mueve con resorte cuando cambia el panel activo
  const divDe = (activo: 0 | 1) => (activo === 0 ? DIVISION_ACTIVO : ALTO - DIVISION_ACTIVO);
  const previo = k > 0 ? pasos[k - 1].activo : paso.activo;
  const r = spring({ frame: frame - paso.entra, fps, durationInFrames: CAMBIO, config: { damping: 15 } });
  const division = interpolate(r, [0, 1], [divDe(previo), divDe(paso.activo)]);
  const intro = entraPorCorte ? 1 : ease(interpolate(frame, [0, 12], [0, 1], clamp));
  // píldora del centro: se abre mientras el paso actual tiene `centro`
  const centroPrevio = k > 0 ? pasos[k - 1].centro : undefined; // se cierra en el paso siguiente
  const centroAbierto = paso.centro
    ? ease(interpolate(frame - paso.entra, [0, 14], [0, 1], clamp))
    : centroPrevio
      ? 1 - ease(interpolate(frame - paso.entra, [0, 12], [0, 1], clamp))
      : 0;
  const centro = paso.centro ?? centroPrevio;
  return (
    <AbsoluteFill style={{ opacity: intro }}>
      {[0, 1].map((i) => {
        const est = ESTILO[i];
        const top = i === 0 ? 0 : division;
        const alto = i === 0 ? division : ALTO - division;
        const activo = paso.activo === i;
        const escala = interpolate(r, [0, 1], previo === i ? [1, activo ? 1 : ICONO_CHICO_ESCALA] : [ICONO_CHICO_ESCALA, activo ? 1 : ICONO_CHICO_ESCALA]);
        const { actual, anterior } = estadoPanel(pasos, i, frame);
        const fAct = actual ? frame - actual.desde + (entraPorCorte && actual.desde === 0 ? ARRANQUE_CORTE : 0) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top, height: alto, background: est.fondo, overflow: "hidden" }}>
            <Textura tipo={paneles[i].textura} color={est.suave} f={frame} />
            {/* etiqueta del panel */}
            <div
              style={{
                position: "absolute",
                left: 60,
                top: i === 0 ? 70 : 44,
                display: "flex",
                alignItems: "center",
                gap: 18,
                fontFamily: `"${ALMARAI}", sans-serif`,
                fontWeight: 800,
                fontSize: 42,
                letterSpacing: "0.22em",
                color: est.tinta,
                opacity: activo ? 1 : 0.7,
              }}
            >
              <span
                style={{
                  width: 34,
                  height: 34,
                  background: i === 0 ? P.wisteria : P.chili,
                  borderRadius: i === 0 ? 6 : "0 50% 50% 50%",
                }}
              />
              {paneles[i].etiqueta}
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: i === 0 ? 50 : 40,
                bottom: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${escala})`,
              }}
            >
              {anterior && actual && fAct < SALE ? (
                <div style={{ position: "absolute" }}>
                  <TarjetaVista t={anterior.t} estilo={est} f={99} fSello={99} sale={fAct / SALE} />
                </div>
              ) : null}
              {actual ? (
                <div style={{ position: "absolute" }}>
                  <TarjetaVista t={actual.t} estilo={est} f={fAct - (anterior ? SALE / 2 : 0)} fSello={frame - actual.sello} />
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
      {/* círculo «=» en la división, que se abre en píldora cuando un paso une los dos paneles */}
      <div
        style={{
          position: "absolute",
          left: 540 - interpolate(centroAbierto, [0, 1], [BADGE, PILDORA_ANCHO]) / 2,
          top: division - BADGE / 2,
          width: interpolate(centroAbierto, [0, 1], [BADGE, PILDORA_ANCHO]),
          height: BADGE,
          borderRadius: BADGE,
          background: P.chili,
          boxShadow: `0 0 0 10px ${P.marfil}, 0 16px 34px rgba(0,0,0,0.25)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
          overflow: "hidden",
          transform: `scale(${spring({ frame: frame - 4 + (entraPorCorte ? 30 : 0), fps, durationInFrames: 18, config: { damping: 11 } })})`,
        }}
      >
        {centroAbierto > 0.05 && centro ? (
          <>
            <div style={{ flexShrink: 0, opacity: centroAbierto }}>
              <IconoSvg icono={centro.icono} t={centroAbierto} tinta={P.marfil} fondo={P.chili} tamano={88} />
            </div>
            <div
              style={{
                whiteSpace: "nowrap",
                fontFamily: `"${ALMARAI}", sans-serif`,
                fontWeight: 800,
                fontSize: 46,
                color: P.marfil,
                opacity: ease(interpolate(centroAbierto, [0.5, 1], [0, 1], clamp)),
              }}
            >
              {centro.texto}
            </div>
          </>
        ) : (
          <div style={{ fontFamily: `"${ALMARAI}", sans-serif`, fontWeight: 800, fontSize: 96, color: P.marfil, marginTop: 10 }}>=</div>
        )}
      </div>
      {/* franja de los subtítulos: índigo, con un filete Chili arriba (sin las formas Bauhaus del R1) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: ALTO, bottom: 0, background: P.indigo }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: 12, width: "100%", background: P.chili }} />
        <div style={{ position: "absolute", left: 60, top: 12, height: 12, width: 220, background: P.wisteria }} />
      </div>
    </AbsoluteFill>
  );
};
