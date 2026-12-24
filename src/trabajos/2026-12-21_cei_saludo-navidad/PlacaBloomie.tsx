// Placa "Merry Christmas" de Bloomie (diseño del cliente) rearmada por capas para darle movimiento:
// nieve que cae, luces que titilan, guirnalda que se mece, título que entra y flota, Bloomie que respira y salta.
// Las capas salen de un cuadro del mp4 original con capas_bloomie.py (sin la flecha ni el texto de abajo).
import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import datos from "../../../public/trabajos/2026-12-21_cei_saludo-navidad/datos/bloomie_capas.json";

export const DURACION_PLACA = 180;

const ID = "2026-12-21_cei_saludo-navidad";
const ANCHO = 1080;
const ALTO = 1920;

// Nieve
const COPOS_FONDO = 54;
const COPOS_FRENTE = 7;
const NIEVE_ALTO = 1560; // recorrido vertical antes de volver a empezar
const NIEVE_VEL = [1.1, 3.0] as const; // px por cuadro
const NIEVE_RADIO = [3.5, 10] as const;
const NIEVE_VAIVEN = 16; // px

// Guirnalda
const GUIRNALDA_ENTRA = 2;
const GUIRNALDA_GIRO = 0.75; // grados
const GUIRNALDA_PERIODO = 96;
const LUZ_PERIODO = 36;
const LUZ_APAGADA = 0.3; // cuánto se oscurece la lamparita apagada
const LUZ_HALO = 3.1; // radio del halo, en radios de lamparita

// Título
const MERRY_ENTRA = 5;
const CHRISTMAS_ENTRA = 11;
const AMOR_ENTRA = 24;
const AMOR_FUNDIDO = 12;
const TITULO_FLOTA = 5; // px
const TITULO_PERIODO = 110;

// Bloomie
const BLOOMIE_ENTRA = 12;
const RESPIRA = 0.018;
const RESPIRA_PERIODO = 52;
const INCLINA = 2.2; // grados
const INCLINA_PERIODO = 94;
const SALTOS = [40, 128]; // cuadro en que despega (el primero, antes de la transición del segundo 2)
const SALTO_DURA = 16;
const SALTO_ALTO = 46; // px
const SALTO_APLASTA = 0.07;

// Círculo de fondo
const CIRCULO_LATE = 0.035;
const CIRCULO_PERIODO = 120;

const img = (nombre: string) => staticFile(`trabajos/${ID}/img/bloomie_${nombre}.png`);
const onda = (cuadro: number, periodo: number, fase = 0) => Math.sin((cuadro / periodo + fase) * Math.PI * 2);
const mezcla = (r: readonly [number, number], t: number) => r[0] + (r[1] - r[0]) * t;

const Capa: React.FC<{ nombre: keyof typeof datos.capas; style?: React.CSSProperties }> = ({ nombre, style }) => {
  const c = datos.capas[nombre];
  return <Img src={img(nombre)} style={{ position: "absolute", left: c.x, top: c.y, width: c.w, height: c.h, ...style }} />;
};

const Nieve: React.FC<{ cantidad: number; semilla: string; escala?: number }> = ({ cantidad, semilla, escala = 1 }) => {
  const cuadro = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: cantidad }, (_, i) => {
        const r = (k: string) => random(`${semilla}-${k}-${i}`);
        const radio = mezcla(NIEVE_RADIO, r("r")) * escala;
        const vel = mezcla(NIEVE_VEL, r("v")) * (0.6 + radio / 10);
        const y = ((r("y") * NIEVE_ALTO + vel * cuadro) % NIEVE_ALTO) - 30;
        const x = r("x") * ANCHO + onda(cuadro, 70 + r("p") * 60, r("f")) * NIEVE_VAIVEN;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - radio,
              top: y - radio,
              width: radio * 2,
              height: radio * 2,
              borderRadius: "50%",
              background: datos.colores.hueso,
              opacity: 0.45 + r("o") * 0.55,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Guirnalda: React.FC = () => {
  const cuadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = spring({ frame: cuadro - GUIRNALDA_ENTRA, fps, config: { damping: 11, stiffness: 120 } });
  const c = datos.capas.guirnalda;
  return (
    <AbsoluteFill
      style={{
        transformOrigin: `${ANCHO / 2}px ${c.y + c.h / 2}px`,
        transform: `translateY(${interpolate(entra, [0, 1], [-220, 0])}px) rotate(${onda(cuadro, GUIRNALDA_PERIODO) * GUIRNALDA_GIRO}deg)`,
      }}
    >
      {datos.luces.map((l, i) => {
        // Pares e impares se alternan, como las luces de un arbolito
        const encendida = interpolate(onda(cuadro, LUZ_PERIODO, i % 2 ? 0.5 : 0), [-0.35, 0.35], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const halo = l.r * LUZ_HALO;
        return (
          <div
            key={`halo-${i}`}
            style={{
              position: "absolute",
              left: l.x - halo,
              top: l.y - halo,
              width: halo * 2,
              height: halo * 2,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${l.color}aa 0%, ${l.color}44 38%, ${l.color}00 70%)`,
              opacity: encendida,
            }}
          />
        );
      })}
      <Capa nombre="guirnalda" />
      {datos.luces.map((l, i) => {
        const encendida = interpolate(onda(cuadro, LUZ_PERIODO, i % 2 ? 0.5 : 0), [-0.35, 0.35], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={`sombra-${i}`}
            style={{
              position: "absolute",
              left: l.x - l.r - 3,
              top: l.y - l.r - 3,
              width: l.r * 2 + 6,
              height: l.r * 2 + 6,
              borderRadius: "50%",
              background: datos.colores.royal,
              filter: "blur(2px)",
              opacity: (1 - encendida) * LUZ_APAGADA,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Titulo: React.FC = () => {
  const cuadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const merry = spring({ frame: cuadro - MERRY_ENTRA, fps, config: { damping: 13, stiffness: 140 } });
  const christmas = spring({ frame: cuadro - CHRISTMAS_ENTRA, fps, config: { damping: 9, stiffness: 150 } });
  const amor = interpolate(cuadro, [AMOR_ENTRA, AMOR_ENTRA + AMOR_FUNDIDO], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cm = datos.capas.christmas;
  return (
    <AbsoluteFill>
      <Capa
        nombre="merry"
        style={{
          opacity: interpolate(merry, [0, 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          transform: `translateY(${interpolate(merry, [0, 1], [70, 0]) + onda(cuadro, TITULO_PERIODO) * TITULO_FLOTA}px) rotate(${onda(cuadro, TITULO_PERIODO, 0.25) * -0.5}deg)`,
        }}
      />
      <Capa
        nombre="christmas"
        style={{
          opacity: interpolate(christmas, [0, 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          transformOrigin: `${cm.w / 2}px ${cm.h / 2}px`,
          transform: `translateY(${onda(cuadro, TITULO_PERIODO, 0.5) * TITULO_FLOTA}px) scale(${interpolate(christmas, [0, 1], [0.7, 1]) * (1 + onda(cuadro, TITULO_PERIODO / 2) * 0.008)})`,
        }}
      />
      <Capa nombre="amor" style={{ opacity: amor, transform: `translateY(${interpolate(amor, [0, 1], [14, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)` }} />
    </AbsoluteFill>
  );
};

/** Altura (0–1) y aplastamiento del salto en este cuadro. */
const salto = (cuadro: number) => {
  for (const inicio of SALTOS) {
    const t = (cuadro - inicio) / SALTO_DURA;
    if (t >= -0.25 && t < 0) return { alto: 0, aplasta: Math.sin((t + 0.25) * 4 * Math.PI) }; // se agacha antes de saltar
    if (t >= 0 && t <= 1) return { alto: 4 * t * (1 - t), aplasta: -Math.sin(t * Math.PI) * 0.6 }; // en el aire se estira
    if (t > 1 && t <= 1.3) return { alto: 0, aplasta: Math.sin(((t - 1) / 0.3) * Math.PI) }; // amortigua al caer
  }
  return { alto: 0, aplasta: 0 };
};

const Bloomie: React.FC = () => {
  const cuadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = datos.capas.personaje;
  const s = datos.sombra;
  const entra = spring({ frame: cuadro - BLOOMIE_ENTRA, fps, config: { damping: 10, stiffness: 130 } });
  const { alto, aplasta } = salto(cuadro);
  const respira = onda(cuadro, RESPIRA_PERIODO) * RESPIRA;
  const escalaY = entra * (1 + respira - aplasta * SALTO_APLASTA);
  const escalaX = entra * (1 - respira * 0.6 + aplasta * SALTO_APLASTA);
  const sombra = entra * (1 - alto * 0.3);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: s.cx - s.rx,
          top: s.cy - s.ry,
          width: s.rx * 2,
          height: s.ry * 2,
          borderRadius: "50%",
          background: datos.colores.sombra,
          transform: `scale(${sombra})`,
        }}
      />
      <Capa
        nombre="personaje"
        style={{
          transformOrigin: `${c.w / 2}px ${c.pieY - c.y}px`,
          transform: `translateY(${-alto * SALTO_ALTO}px) rotate(${onda(cuadro, INCLINA_PERIODO) * INCLINA}deg) scale(${escalaX}, ${escalaY})`,
        }}
      />
    </AbsoluteFill>
  );
};

export const PlacaBloomie: React.FC = () => {
  const cuadro = useCurrentFrame();
  const { circulo, loma, colores } = datos;
  const late = 1 + onda(cuadro, CIRCULO_PERIODO) * CIRCULO_LATE;
  return (
    <AbsoluteFill style={{ background: colores.royal, width: ANCHO, height: ALTO, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: circulo.cx - circulo.r,
          top: circulo.cy - circulo.r,
          width: circulo.r * 2,
          height: circulo.r * 2,
          borderRadius: "50%",
          background: colores.circulo,
          transform: `scale(${late})`,
        }}
      />
      <Nieve cantidad={COPOS_FONDO} semilla="fondo" />
      <div
        style={{
          position: "absolute",
          left: loma.cx - loma.r,
          top: loma.cy - loma.r,
          width: loma.r * 2,
          height: loma.r * 2,
          borderRadius: "50%",
          background: colores.hueso,
        }}
      />
      <Bloomie />
      <Guirnalda />
      <Titulo />
      <Nieve cantidad={COPOS_FRENTE} semilla="frente" escala={1.5} />
    </AbsoluteFill>
  );
};
