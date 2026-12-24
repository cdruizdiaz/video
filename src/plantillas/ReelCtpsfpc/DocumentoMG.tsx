// Motion graphics a pantalla completa como UN SOLO DOCUMENTO QUE SE TRANSFORMA (pedido 2026-11-27, R2 de diciembre:
// el R1 usa escenas con barridos y la pantalla partida "está un poco mezclada… dame una opción más"). Un plano
// continuo, sin barridos: el mismo objeto cuenta la historia y conecta los conceptos.
//   igual    → (opcional, primero) la pantalla y una hoja firmada a mano, lado a lado, con un «=» en el medio
//   digital  → la hoja sale y la pantalla queda sola en el centro; el documento en una pantalla, con la firma digital que se dibuja y el tilde
//   original → cae un sello «ORIGINAL» sobre la pantalla (temblor corto)
//   copia    → la pantalla sube y se achica; una impresora saca una copia que se tacha con una cruz
//   papel    → pantalla e impresora salen; entra una hoja de papel con un «?»
//   consulta → la hoja se corre y aparece el traductor, unido a ella con una línea punteada
//   firma    → una lapicera firma la hoja (firma ológrafa) y el «?» pasa a tilde
// Fondo marfil con una palabra gigante de fondo (DIGITAL / COPIA / PAPEL), entera y centrada, que se desliza al cambiar, y el titular de
// cada paso que se escribe letra por letra con un subrayado Chili. La voz y los subtítulos siguen sobre la franja índigo.
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ALMARAI } from "../../marcas/ctpsfpc/fuentes";
import { PALETA_CTPSFPC as P } from "../../marcas/ctpsfpc/marca";
import { IconoSvg } from "./PlacaExplicacion";

// ---------- Constantes de animación ----------
const ALTO = 1400; // debajo, la franja de subtítulos
const DOC = { w: 440, h: 580, y: 360 }; // hoja de papel (borde superior)
const MONITOR = { w: 660, h: 470, y: 300 };
const IGUAL = { dx: -275, y: 120, escala: 0.55, hojaX: 815, hojaEscala: 0.6, signoX: 572 }; // paso "igual": pantalla a la izquierda, hoja a la derecha
const TITULO_Y = 1140;
const TITULO_TAMANO = 84;
const LETRA = 1.1; // frames por letra del titular
const PALABRA_ANCHO = 940; // la palabra de fondo entra entera en el cuadro (pedido 2026-11-27: "que entren bien en la imagen")
const PALABRA_MAX = 250;
const PALABRA_CENTRO_Y = 930;
const ANCHO_LETRA = 0.76; // ancho medio de una mayúscula de Almarai ExtraBold (con el espaciado), en em
const tamanoPalabra = (texto: string) => Math.min(PALABRA_MAX, PALABRA_ANCHO / (texto.length * ANCHO_LETRA));
const ease = Easing.bezier(0.33, 1, 0.68, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const REBOTE = { damping: 8, mass: 0.6 }; // resortes con rebote: "que entren de a poco así se ve más divertido" (2026-11-27)
const LETRA_PALABRA = 2; // frames entre letra y letra de la palabra de fondo
const FLOTA = 6; // px que flotan los objetos (que no quede quieto mientras ella habla)

// formitas Bauhaus que saltan alrededor en cada paso (en el aire, lejos de los objetos, de la palabra de fondo y del
// titular: arriba a los costados o en y = 1105, a los lados del titular)
type Formita = { x: number; y: number; d: number; tipo: "circulo" | "cuarto" | "medio" | "anillo"; color: string };
const FORMITAS: Formita[][] = [
  [
    { x: 120, y: 250, d: 90, tipo: "circulo", color: P.chili },
    { x: 960, y: 230, d: 120, tipo: "cuarto", color: P.wisteria },
    { x: 980, y: 1105, d: 80, tipo: "anillo", color: P.indigo },
  ],
  [
    { x: 950, y: 200, d: 100, tipo: "medio", color: P.chili },
    { x: 110, y: 1105, d: 80, tipo: "cuarto", color: P.indigo },
    { x: 90, y: 300, d: 60, tipo: "circulo", color: P.wisteria },
  ],
  [
    { x: 120, y: 200, d: 110, tipo: "anillo", color: P.chili },
    { x: 970, y: 640, d: 90, tipo: "circulo", color: P.wisteria },
    { x: 100, y: 1105, d: 80, tipo: "medio", color: P.indigo },
  ],
  [
    { x: 960, y: 300, d: 120, tipo: "cuarto", color: P.chili },
    { x: 110, y: 640, d: 80, tipo: "circulo", color: P.indigo },
    { x: 960, y: 1105, d: 80, tipo: "medio", color: P.wisteria },
  ],
  [
    { x: 120, y: 240, d: 100, tipo: "medio", color: P.wisteria },
    { x: 980, y: 240, d: 70, tipo: "circulo", color: P.chili },
    { x: 110, y: 1105, d: 80, tipo: "anillo", color: P.indigo },
  ],
  [
    { x: 950, y: 230, d: 110, tipo: "circulo", color: P.chili },
    { x: 100, y: 300, d: 90, tipo: "cuarto", color: P.wisteria },
    { x: 970, y: 1105, d: 80, tipo: "anillo", color: P.indigo },
  ],
  [
    { x: 120, y: 220, d: 90, tipo: "cuarto", color: P.indigo },
    { x: 960, y: 260, d: 100, tipo: "anillo", color: P.chili },
    { x: 100, y: 1105, d: 80, tipo: "circulo", color: P.wisteria },
  ],
];

const FormitaVista: React.FC<{ f: Formita; s: number; giro: number }> = ({ f, s: esc, giro }) => {
  const base: React.CSSProperties = {
    position: "absolute",
    left: f.x - f.d / 2,
    top: f.y - f.d / 2,
    width: f.d,
    height: f.d,
    transform: `scale(${esc}) rotate(${giro}deg)`,
  };
  if (f.tipo === "circulo") return <div style={{ ...base, borderRadius: "50%", background: f.color }} />;
  if (f.tipo === "anillo")
    return <div style={{ ...base, borderRadius: "50%", border: `${f.d * 0.16}px solid ${f.color}`, boxSizing: "border-box" }} />;
  if (f.tipo === "medio") return <div style={{ ...base, height: f.d / 2, borderRadius: `${f.d}px ${f.d}px 0 0`, background: f.color }} />;
  return <div style={{ ...base, borderTopLeftRadius: "100%", background: f.color }} />;
};

const FIRMA = "M20 40 C 40 0, 55 70, 75 30 S 110 10, 120 45 S 150 60, 175 25";

export type EstadoDocumento = "igual" | "digital" | "original" | "copia" | "papel" | "consulta" | "firma";
export type PasoDocumento = { entra: number; estado: EstadoDocumento; titulo: string; palabra: string };

const Renglones: React.FC<{ n: number; w: number; t: number; color?: string }> = ({ n, w, t, color = P.indigo }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
    {Array.from({ length: n }, (_, i) => (
      <div
        key={i}
        style={{
          height: 12,
          borderRadius: 6,
          background: color,
          opacity: 0.28,
          width: (i === n - 1 ? w * 0.55 : w) * interpolate(t, [i * 0.1, i * 0.1 + 0.45], [0, 1], clamp),
        }}
      />
    ))}
  </div>
);

const Firma: React.FC<{ t: number; color: string; w: number }> = ({ t, color, w }) => (
  <svg viewBox="0 0 200 70" width={w} height={(w * 70) / 200} style={{ overflow: "visible" }}>
    <path d={FIRMA} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} />
  </svg>
);

const Insignia: React.FC<{ s: number; fondo: string; children: React.ReactNode; d?: number; style?: React.CSSProperties }> = ({
  s,
  fondo,
  children,
  d = 120,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      width: d,
      height: d,
      borderRadius: "50%",
      background: fondo,
      color: P.marfil,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: `"${ALMARAI}", sans-serif`,
      fontWeight: 800,
      fontSize: d * 0.55,
      paddingTop: d * 0.06,
      boxSizing: "border-box",
      transform: `scale(${s})`,
      boxShadow: "0 10px 24px rgba(0,0,0,0.2)",
      ...style,
    }}
  >
    {children}
  </div>
);

export const DocumentoMG: React.FC<{ pasos: PasoDocumento[]; entraPorCorte?: boolean }> = ({ pasos, entraPorCorte }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = pasos.reduce((acc, p, i) => (frame >= p.entra ? i : acc), 0);
  const paso = pasos[k];
  const fDe = (e: EstadoDocumento) => {
    const p = pasos.find((x) => x.estado === e);
    return p ? frame - p.entra : -1e6;
  };
  const pr = (e: EstadoDocumento, d0: number, d1: number) => ease(interpolate(fDe(e), [d0, d1], [0, 1], clamp));
  // con el corte, el fondo marfil ya está desde el primer cuadro y los objetos entran de a poco (pedido 2026-11-27:
  // antes con `entraPorCorte` ya estaban casi armados)
  const arranque = 0;
  const fondoEntra = entraPorCorte ? 1 : ease(interpolate(frame, [0, 10], [0, 1], clamp)); // sin corte, el fondo aparece
  const flota = Math.sin(frame / 14) * FLOTA;
  const conIgual = pasos.some((x) => x.estado === "igual");
  const fIni = frame - pasos[0].entra + arranque; // frames desde que arrancó el bloque (lo del primer paso)

  // ---------- igual: pantalla y hoja ológrafa lado a lado con «=»; en "digital" la hoja sale y la pantalla se centra ----------
  const centra = conIgual ? pr("digital", 0, 16) : 1;
  const igualEntra = conIgual ? spring({ frame: fIni - 2, fps, durationInFrames: 24, config: REBOTE }) : 0;
  const hojaIgual = conIgual ? spring({ frame: fIni - 10, fps, durationInFrames: 24, config: REBOTE }) : 0;
  const igualSale = pr("digital", 0, 14);
  const signoIgual = conIgual ? spring({ frame: fIni - 18, fps, durationInFrames: 18, config: REBOTE }) * (1 - pr("digital", 0, 8)) : 0;

  // ---------- pantalla (digital → original → copia: sube y se achica → papel: sale) ----------
  const subir = pr("copia", 0, 12);
  const salir = pr("papel", 0, 16);
  const monY = interpolate(subir, [0, 1], [MONITOR.y, 80]) - salir * 700 + (1 - centra) * IGUAL.y;
  const monS = interpolate(subir, [0, 1], [1, 0.5]) * interpolate(centra, [0, 1], [IGUAL.escala, 1]);
  const monX = (1 - centra) * IGUAL.dx;
  const monEntra = conIgual ? igualEntra : spring({ frame: fDe("digital") - 2, fps, durationInFrames: 24, config: REBOTE });
  // pie de la pantalla: sube después del marco
  const pie = conIgual ? spring({ frame: fIni - 8, fps, durationInFrames: 18, config: REBOTE }) : spring({ frame: fDe("digital") - 8, fps, durationInFrames: 18, config: REBOTE });
  const temblor = Math.sin(fDe("original") * 2.2) * 10 * (1 - pr("original", 2, 12)) * (fDe("original") >= 2 ? 1 : 0);
  const fDig = conIgual ? fIni : fDe("digital") + arranque;
  const sello = spring({ frame: fDe("original"), fps, durationInFrames: 12, config: { damping: 9, mass: 0.5 } });

  // ---------- impresora y copia ----------
  const impEntra = spring({ frame: fDe("copia") - 2, fps, durationInFrames: 18, config: REBOTE });
  const copia = pr("copia", 6, 20);
  const cruz1 = pr("copia", 19, 25);
  const cruz2 = pr("copia", 23, 29);

  // ---------- hoja de papel ----------
  const hoja = spring({ frame: fDe("papel") - 4, fps, durationInFrames: 24, config: REBOTE });
  const corre = pr("consulta", 0, 16);
  const hojaX = 540 - DOC.w / 2 - corre * 170;
  const hojaS = 1 - corre * 0.12;
  const persona = spring({ frame: fDe("consulta") - 6, fps, durationInFrames: 22, config: REBOTE });
  const linea = pr("consulta", 14, 30);
  const firma = pr("firma", 4, 28);
  const lapicera = pr("firma", 0, 6) * (1 - pr("firma", 30, 38));
  const tilde = spring({ frame: fDe("firma") - 28, fps, durationInFrames: 16, config: REBOTE });
  const pregunta = spring({ frame: fDe("papel") - 18, fps, durationInFrames: 16, config: REBOTE }) * (1 - tilde);

  // ---------- palabra gigante de fondo: se desliza al cambiar ----------
  const cambioPalabra = pasos.map((p, i) => ({ p, i })).filter(({ p, i }) => i === 0 || p.palabra !== pasos[i - 1].palabra);
  const actualPal = cambioPalabra.filter(({ p }) => frame >= p.entra).pop() ?? cambioPalabra[0];
  const idxPal = cambioPalabra.indexOf(actualPal);
  const prevPal = idxPal > 0 ? cambioPalabra[idxPal - 1] : null;
  const desliza = prevPal ? ease(interpolate(frame - actualPal.p.entra, [0, 18], [0, 1], clamp)) : 1;

  // ---------- titular que se escribe ----------
  const fTit = frame - paso.entra + (k === 0 ? arranque : 0);
  const letras = Math.round(interpolate(fTit, [2, 2 + paso.titulo.length * LETRA], [0, paso.titulo.length], clamp));
  const subrayado = ease(interpolate(fTit, [6, 6 + paso.titulo.length * LETRA + 6], [0, 1], clamp));

  return (
    <AbsoluteFill style={{ background: P.marfil, overflow: "hidden", opacity: fondoEntra }}>
      {/* palabra gigante */}
      {[
        prevPal ? { texto: prevPal.p.palabra, x: -desliza * 1200, o: 1 - desliza } : null,
        { texto: actualPal.p.palabra, x: 0, o: 1, letras: true },
      ].map((w, i) =>
        w ? (
          <div
            key={i}
            style={{
              position: "absolute",
              top: PALABRA_CENTRO_Y - tamanoPalabra(w.texto) * 0.62,
              left: w.x,
              width: 1080,
              textAlign: "center",
              whiteSpace: "nowrap",
              fontFamily: `"${ALMARAI}", sans-serif`,
              fontWeight: 800,
              fontSize: tamanoPalabra(w.texto),
              letterSpacing: "0.04em",
              color: P.wisteria,
              opacity: 0.45 * w.o,
            }}
          >
            {"letras" in w
              ? w.texto.split("").map((l, j) => {
                  const sl = spring({ frame: frame - actualPal.p.entra - 4 - j * LETRA_PALABRA, fps, durationInFrames: 18, config: REBOTE });
                  return (
                    <span
                      key={j}
                      style={{
                        display: "inline-block",
                        opacity: Math.min(1, sl * 1.5),
                        transform: `translateY(${(1 - sl) * 160 + Math.sin((frame + j * 9) / 16) * 5}px) scale(${0.4 + 0.6 * sl})`,
                      }}
                    >
                      {l}
                    </span>
                  );
                })
              : w.texto}
          </div>
        ) : null,
      )}

      {/* formitas Bauhaus que saltan alrededor en cada paso */}
      {pasos.map((p, i) => {
        if (frame < p.entra) return null;
        const sigue = pasos[i + 1];
        const sale = sigue ? ease(interpolate(frame - sigue.entra, [0, 8], [0, 1], clamp)) : 0;
        if (sale >= 1) return null;
        return FORMITAS[i % FORMITAS.length].map((f, j) => {
          const sf = spring({ frame: frame - p.entra - 8 - j * 4, fps, durationInFrames: 20, config: REBOTE });
          return <FormitaVista key={`${i}-${j}`} f={{ ...f, y: f.y + Math.sin((frame + j * 20) / 18) * 8 }} s={sf * (1 - sale)} giro={(1 - sf) * -90 + Math.sin((frame + j * 30) / 30) * 6} />;
        });
      })}

      {/* pantalla con el documento digital */}
      <div
        style={{
          position: "absolute",
          left: 540 - MONITOR.w / 2 + temblor + monX,
          top: monY + flota,
          width: MONITOR.w,
          transform: `scale(${monS * monEntra})`,
          transformOrigin: "50% 0%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: MONITOR.w,
            height: MONITOR.h,
            borderRadius: 36,
            background: P.indigo,
            padding: 26,
            boxSizing: "border-box",
            boxShadow: "0 24px 50px rgba(32,44,90,0.25)",
            position: "relative",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 16,
              background: "#ffffff",
              padding: "44px 48px",
              boxSizing: "border-box",
              position: "relative",
            }}
          >
            <div style={{ display: "flex", gap: 10, marginBottom: 30 }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 4,
                    background: i % 2 ? P.wisteria : P.indigo,
                    transform: `scale(${spring({ frame: fDig - 10 - i * 3, fps, durationInFrames: 14, config: REBOTE })})`,
                  }}
                />
              ))}
            </div>
            <Renglones n={4} w={460} t={interpolate(fDig, [14, 36], [0, 1], clamp)} />
            <div style={{ position: "absolute", left: 50, bottom: 34 }}>
              <Firma t={ease(interpolate(fDig, [22, 44], [0, 1], clamp))} color={P.chili} w={260} />
            </div>
            <Insignia s={spring({ frame: fDig - 42, fps, durationInFrames: 16, config: REBOTE })} fondo={P.wisteria} d={96} style={{ right: 36, bottom: 30, color: P.indigo }}>
              ✓
            </Insignia>
            {/* sello ORIGINAL */}
            <div
              style={{
                position: "absolute",
                left: 170,
                top: 120,
                padding: "10px 30px 4px",
                border: `10px solid ${P.chili}`,
                borderRadius: 18,
                color: P.chili,
                fontFamily: `"${ALMARAI}", sans-serif`,
                fontWeight: 800,
                fontSize: 70,
                letterSpacing: "0.08em",
                background: "rgba(255,255,255,0.85)",
                opacity: fDe("original") >= 0 ? Math.min(1, sello * 1.5) : 0,
                transform: `rotate(-12deg) scale(${interpolate(sello, [0, 1], [2.6, 1])})`,
              }}
            >
              ORIGINAL
            </div>
          </div>
        </div>
        <div style={{ width: 70, height: 50 * pie, background: P.indigo }} />
        <div style={{ width: 240, height: 22, borderRadius: 11, background: P.indigo, transform: `scaleX(${pie})` }} />
      </div>

      {/* paso "igual": hoja firmada a mano a la derecha y «=» en el medio */}
      {conIgual ? (
        <>
          <div
            style={{
              position: "absolute",
              left: IGUAL.hojaX - DOC.w / 2 + igualSale * 700,
              top: DOC.y + 30 + (1 - hojaIgual) * 900 - flota,
              width: DOC.w,
              height: DOC.h,
              background: "#ffffff",
              borderRadius: 16,
              padding: "60px 50px",
              boxSizing: "border-box",
              boxShadow: "0 24px 50px rgba(32,44,90,0.22)",
              transform: `scale(${IGUAL.hojaEscala}) rotate(${(1 - hojaIgual) * 8 + 3}deg)`,
              opacity: frame >= pasos[0].entra ? 1 : 0,
            }}
          >
            <Renglones n={8} w={340} t={interpolate(fIni, [18, 40], [0, 1], clamp)} />
            <div style={{ position: "absolute", left: 50, bottom: 70 }}>
              <Firma t={ease(interpolate(fIni, [30, 50], [0, 1], clamp))} color={P.indigo} w={280} />
              <div style={{ width: 300, height: 5, borderRadius: 3, background: P.indigo, opacity: 0.3, marginTop: 6 }} />
            </div>
          </div>
          <Insignia s={signoIgual} fondo={P.chili} d={150} style={{ left: IGUAL.signoX - 75, top: 480 }}>
            =
          </Insignia>
        </>
      ) : null}

      {/* impresora con la copia tachada */}
      <div
        style={{
          position: "absolute",
          left: 540 - 320,
          top: 470 + salir * 1200,
          width: 640,
          opacity: fDe("copia") >= 0 ? Math.min(1, impEntra * 1.4) : 0,
          transform: `scale(${interpolate(impEntra, [0, 1], [0.6, 1])})`,
          transformOrigin: "50% 0%",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 110,
            top: 120,
            width: 420,
            height: 440 * copia,
            background: "#ffffff",
            borderRadius: "0 0 14px 14px",
            boxShadow: "0 16px 30px rgba(0,0,0,0.15)",
            overflow: "hidden",
            padding: copia > 0.2 ? "40px 44px" : 0,
            boxSizing: "border-box",
          }}
        >
          <div style={{ position: "absolute", left: 44, bottom: 40 }}>
            <Renglones n={6} w={330} t={1} />
          </div>
          <svg width={420} height={440} viewBox="0 40 420 440" style={{ position: "absolute", left: 0, bottom: 0 }}>
            <path d="M70 120 L350 440" stroke={P.chili} strokeWidth={30} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cruz1} />
            <path d="M350 120 L70 440" stroke={P.chili} strokeWidth={30} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cruz2} />
          </svg>
        </div>
        <div style={{ position: "absolute", left: 0, top: 0, width: 640, height: 140, borderRadius: 32, background: P.gris }}>
          <div style={{ position: "absolute", left: 90, top: 104, width: 460, height: 16, borderRadius: 8, background: P.indigo, opacity: 0.6 }} />
          <div style={{ position: "absolute", right: 46, top: 38, width: 26, height: 26, borderRadius: "50%", background: P.chili }} />
        </div>
      </div>

      {/* hoja de papel, el traductor y la firma */}
      <div
        style={{
          position: "absolute",
          left: hojaX,
          top: DOC.y + (1 - hoja) * 1100 + flota,
          width: DOC.w,
          height: DOC.h,
          background: "#ffffff",
          borderRadius: 16,
          padding: "60px 50px",
          boxSizing: "border-box",
          boxShadow: "0 24px 50px rgba(32,44,90,0.22)",
          transform: `rotate(${(1 - hoja) * 10 - 2 * hoja}deg) scale(${hojaS})`,
          opacity: fDe("papel") >= 0 ? 1 : 0,
        }}
      >
        <Renglones n={8} w={340} t={pr("papel", 8, 26)} />
        <div style={{ position: "absolute", left: 50, bottom: 70 }}>
          <Firma t={firma} color={P.indigo} w={280} />
          <div style={{ width: 300, height: 5, borderRadius: 3, background: P.indigo, opacity: 0.3, marginTop: 6 }} />
        </div>
        <Insignia s={pregunta} fondo={P.chili} style={{ right: -40, top: -40 }}>
          ?
        </Insignia>
        <Insignia s={tilde} fondo={P.indigo} style={{ right: -40, top: -40 }}>
          ✓
        </Insignia>
        {/* lapicera que firma */}
        <div
          style={{
            position: "absolute",
            left: 50 + firma * 250,
            top: DOC.h - 170 - Math.sin(firma * 14) * 18,
            width: 30,
            height: 170,
            transform: "rotate(32deg)",
            transformOrigin: "50% 100%",
            opacity: lapicera,
          }}
        >
          <div style={{ width: 30, height: 140, borderRadius: 8, background: P.chili }} />
          <div style={{ width: 0, height: 0, borderLeft: "15px solid transparent", borderRight: "15px solid transparent", borderTop: `30px solid ${P.indigo}` }} />
        </div>
      </div>
      {/* línea punteada hoja ↔ traductor */}
      <svg width={1080} height={ALTO} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: fDe("consulta") >= 0 ? 1 : 0 }}>
        <path
          d="M640 560 C 700 470, 760 470, 800 520"
          fill="none"
          stroke={P.indigo}
          strokeWidth={8}
          strokeDasharray="4 18"
          strokeLinecap="round"
          strokeDashoffset={-frame * 1.5}
          opacity={linea}
          clipPath={`inset(0 ${(1 - linea) * 100}% 0 0)`}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 840 - 150,
          top: 520 - flota,
          width: 300,
          height: 300,
          borderRadius: "50%",
          background: P.indigo,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${persona})`,
          boxShadow: "0 20px 40px rgba(32,44,90,0.25)",
        }}
      >
        <IconoSvg icono="consulta" t={pr("consulta", 8, 40)} tinta={P.marfil} fondo={P.indigo} tamano={210} />
      </div>

      {/* titular del paso, letra por letra, con subrayado Chili */}
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: TITULO_Y,
          textAlign: "center",
          fontFamily: `"${ALMARAI}", sans-serif`,
          fontWeight: 800,
          fontSize: TITULO_TAMANO,
          lineHeight: 1.05,
          color: P.indigo,
        }}
      >
        <span>{paso.titulo.slice(0, letras)}</span>
        <span style={{ opacity: 0 }}>{paso.titulo.slice(letras)}</span>
        <div style={{ margin: "18px auto 0", width: 220 * subrayado, height: 14, borderRadius: 7, background: P.chili }} />
      </div>

      {/* franja de los subtítulos: índigo con un filete Chili */}
      <div style={{ position: "absolute", left: 0, right: 0, top: ALTO, bottom: 0, background: P.indigo }}>
        <div style={{ position: "absolute", left: 0, top: 0, height: 12, width: "100%", background: P.chili }} />
      </div>
    </AbsoluteFill>
  );
};
