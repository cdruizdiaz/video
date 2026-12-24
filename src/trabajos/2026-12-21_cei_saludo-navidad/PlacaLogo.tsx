// Placa final del saludo de Navidad: olas (calabaza, cielo, hueso) que suben desde abajo sobre la toma en movimiento y
// dejan el fondo hueso; el logo del CEI cae con resorte, lo cruza un brillo y saltan puntos de colores de la marca.
// Diseño nuevo (criterio CEI: no repetir placas): no es flor azul, anillos naranja, paneles, iris, tapa de libro ni barras.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { PALETA_CEI as C } from "../../marcas/cei/marca";

// ---------- Constantes de animación (cuadros, 30 fps) ----------
const FPS = 30;
const W = 1080;
const H = 1920;
const OLAS = [C.calabaza, C.cielo, C.hueso]; // la última queda de fondo
const OLA_PASO = 4; // cuadros entre una ola y la siguiente
const OLA_DURA = 12; // rápida: tiene que tapar la cara apenas termina de hablar
const OLA_ALTO = 70; // amplitud de la cresta
const OLA_CRESTAS = 2.5;
const OLA_CORRE = 0.5; // la cresta se desplaza mientras sube (vueltas)
export const PLACA_TAPA = OLA_PASO * (OLAS.length - 1) + OLA_DURA; // cuadro en que el fondo ya tapa todo
const LOGO_DESDE = 16;
const LOGO_ANCHO = 660;
const LOGO_RESPIRA = 0.025; // escala que gana el logo hasta el final (no queda congelado)
const BRILLO = [36, 58]; // barrido de luz sobre el logo
const PUNTOS_DESDE = 20;
const PUNTOS_DURA = 26;
const PUNTOS = Array.from({ length: 14 }, (_, i) => ({
  ang: (i / 14) * Math.PI * 2 + (i % 2) * 0.18,
  radio: 430 + (i % 3) * 90,
  tam: 16 + (i % 4) * 7,
  color: [C.calabaza, C.cielo, C.vino, C.agosto, C.royal][i % 5],
}));
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const ola = (fase: number) => {
  const pasos = 40;
  let d = `M0 ${H + OLA_ALTO * 2} L0 ${OLA_ALTO}`;
  for (let i = 0; i <= pasos; i++) {
    const x = (i / pasos) * W;
    d += ` L${x.toFixed(1)} ${(OLA_ALTO + Math.sin((i / pasos) * Math.PI * 2 * OLA_CRESTAS + fase) * OLA_ALTO).toFixed(1)}`;
  }
  return `${d} L${W} ${H + OLA_ALTO * 2} Z`;
};

export const PlacaLogo: React.FC<{ duracion: number }> = ({ duracion }) => {
  const f = useCurrentFrame();
  const cae = spring({ frame: f - LOGO_DESDE, fps: FPS, config: { damping: 11, stiffness: 120, mass: 0.9 } });
  const aparece = interpolate(f, [LOGO_DESDE, LOGO_DESDE + 6], [0, 1], clamp);
  const respira = 1 + LOGO_RESPIRA * interpolate(f, [LOGO_DESDE + 20, duracion], [0, 1], clamp);
  const brillo = interpolate(f, BRILLO, [-40, 140], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const logo = staticFile("marcas/cei/logo.png");
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {OLAS.map((color, i) => {
        const e = interpolate(f, [i * OLA_PASO, i * OLA_PASO + OLA_DURA], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        return (
          <svg key={i} width={W} height={H + OLA_ALTO * 2} style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${(1 - e) * (H + 10) - e * OLA_ALTO * 2}px)` }}>
            <path d={ola(i * 2.1 + e * Math.PI * 2 * OLA_CORRE)} fill={color} />
          </svg>
        );
      })}
      {/* puntos de colores que saltan desde atrás del logo y se achican */}
      {PUNTOS.map((p, i) => {
        const e = interpolate(f, [PUNTOS_DESDE + (i % 3), PUNTOS_DESDE + (i % 3) + PUNTOS_DURA], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        const tam = p.tam * interpolate(e, [0, 0.25, 1], [0, 1, 0], clamp);
        return (
          <div
            key={i}
            style={{ position: "absolute", left: W / 2 + Math.cos(p.ang) * p.radio * e - tam / 2, top: H / 2 + Math.sin(p.ang) * p.radio * e * 0.8 - tam / 2, width: tam, height: tam, borderRadius: "50%", background: p.color }}
          />
        );
      })}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "relative", width: LOGO_ANCHO, opacity: aparece, transform: `scale(${(0.55 + 0.45 * cae) * respira}) rotate(${(1 - cae) * -7}deg)` }}>
          <Img src={logo} style={{ width: LOGO_ANCHO, display: "block" }} />
          {/* brillo que cruza el logo, recortado con la forma del propio logo */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(105deg, transparent ${brillo - 18}%, rgba(255,255,255,0.85) ${brillo}%, transparent ${brillo + 18}%)`,
              WebkitMaskImage: `url(${logo})`,
              WebkitMaskSize: "100% 100%",
              maskImage: `url(${logo})`,
              maskSize: "100% 100%",
            }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
