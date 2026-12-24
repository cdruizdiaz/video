// Trabajo 2026-11-20_cei_placa-gracias: placa final de agradecimiento del CEI (motion graphic, 9:16).
// "CEI would be nothing without you. / And for that, we are truly thankful."
// Diseño nuevo (criterio CEI: no repetir placas anteriores): fondo hueso que entra con barras verticales royal que se
// abren (transición clara, sin aros); la frase en tipografía editorial (New Spirit para lo que se destaca, Filson para
// el resto), con acentos vino y calabaza; un trazo a mano subraya "you"; al final entra el logo del CEI.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FILSON, NEW_SPIRIT } from "../../marcas/cei/fuentes";
import { PALETA_CEI as C } from "../../marcas/cei/marca";

// ---------- Constantes de animación (cuadros, 30 fps) ----------
const W = 1080;
const BARRAS = 5; // barras royal que se abren hacia arriba
const BARRA_DESDE = 2;
const BARRA_PASO = 3;
const BARRA_DURA = 16;
const LINEA_DESDE = 20; // primera línea de texto
const LINEA_PASO = 7;
const LINEA_DURA = 18;
const LINEA_SUBE = 70; // px que sube cada línea dentro de su máscara
const SUBRAYADO = [52, 70]; // trazo bajo "you"
const SEPARADOR = [62, 78]; // línea corta entre las dos frases
const SEGUNDA_DESDE = 72; // "And for that," …
const LOGO = [118, 138];
const LOGO_ANCHO = 430;
const RESPIRA = 0.012; // escala que gana el bloque de texto a lo largo de la placa (muy leve)
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sale = Easing.bezier(0.16, 1, 0.3, 1);
const p01 = (f: number, a: number, b: number, e = sale) => e(interpolate(f, [a, b], [0, 1], clamp));

const Linea: React.FC<{ f: number; desde: number; children: React.ReactNode; style: React.CSSProperties }> = ({ f, desde, children, style }) => {
  const e = p01(f, desde, desde + LINEA_DURA);
  return (
    <div style={{ overflow: "hidden", paddingBottom: "0.08em" }}>
      <div style={{ transform: `translateY(${(1 - e) * LINEA_SUBE}px)`, opacity: Math.min(1, e * 2.5), ...style }}>{children}</div>
    </div>
  );
};

// Trazo a mano (pincel) bajo "you": se dibuja de izquierda a derecha
const Subrayado: React.FC<{ f: number }> = ({ f }) => {
  const e = p01(f, SUBRAYADO[0], SUBRAYADO[1], Easing.inOut(Easing.cubic));
  const largo = 330;
  return (
    <svg width={300} height={40} viewBox="0 0 300 40" style={{ position: "absolute", left: "50%", bottom: -18, transform: "translateX(-50%)", overflow: "visible" }}>
      <path
        d="M8 26 C 70 14, 150 12, 214 18 S 286 24, 292 16"
        fill="none"
        stroke={C.calabaza}
        strokeWidth={9}
        strokeLinecap="round"
        strokeDasharray={largo}
        strokeDashoffset={largo * (1 - e)}
      />
    </svg>
  );
};

export const PlacaGracias: React.FC = () => {
  const f = useCurrentFrame();
  const L = (i: number) => LINEA_DESDE + i * LINEA_PASO;
  const L2 = (i: number) => SEGUNDA_DESDE + i * LINEA_PASO;
  const sep = p01(f, SEPARADOR[0], SEPARADOR[1]);
  const logo = p01(f, LOGO[0], LOGO[1]);
  const respira = 1 + RESPIRA * interpolate(f, [LINEA_DESDE, 210], [0, 1], clamp);
  const filson = (size: number, color: string, peso = 500): React.CSSProperties => ({ fontFamily: FILSON, fontWeight: peso, fontSize: size, color, letterSpacing: "0.01em", lineHeight: 1.1 });
  const spirit = (size: number, color: string, peso = 600): React.CSSProperties => ({ fontFamily: NEW_SPIRIT, fontWeight: peso, fontSize: size, color, lineHeight: 1.02 });
  return (
    <AbsoluteFill style={{ background: C.hueso, overflow: "hidden" }}>
      {/* bloque de texto */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${respira})`, paddingBottom: 170 }}>
        <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Linea f={f} desde={L(0)} style={filson(70, C.royal)}>
            CEI would be
          </Linea>
          <Linea f={f} desde={L(1)} style={spirit(190, C.vino, 600)}>
            nothing
          </Linea>
          <Linea f={f} desde={L(2)} style={spirit(134, C.royal, 500)}>
            <span>without </span>
            <span style={{ position: "relative", display: "inline-block" }}>
              you.
              <Subrayado f={f} />
            </span>
          </Linea>
          <div style={{ height: 84, display: "flex", alignItems: "center" }}>
            <div style={{ width: 120 * sep, height: 4, borderRadius: 2, background: C.vino, opacity: 0.85 }} />
          </div>
          <Linea f={f} desde={L2(0)} style={filson(60, C.royal, 400)}>
            And for that,
          </Linea>
          <Linea f={f} desde={L2(1)} style={spirit(104, C.vino, 500)}>
            we are truly
          </Linea>
          <Linea f={f} desde={L2(2)} style={spirit(134, C.vino, 600)}>
            thankful.
          </Linea>
        </div>
      </AbsoluteFill>
      {/* logo */}
      <Img
        src={staticFile("marcas/cei/logo.png")}
        style={{
          position: "absolute",
          width: LOGO_ANCHO,
          left: (W - LOGO_ANCHO) / 2,
          bottom: 190,
          opacity: logo,
          transform: `translateY(${(1 - logo) * 40}px)`,
        }}
      />
      {/* entrada: barras royal que se abren hacia arriba, escalonadas */}
      {Array.from({ length: BARRAS }, (_, i) => {
        const e = p01(f, BARRA_DESDE + i * BARRA_PASO, BARRA_DESDE + i * BARRA_PASO + BARRA_DURA, Easing.inOut(Easing.cubic));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (i * W) / BARRAS - 1,
              width: W / BARRAS + 2,
              top: 0,
              height: "100%",
              background: i % 2 === 0 ? C.royal : C.vino,
              transform: `translateY(${-e * 102}%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
