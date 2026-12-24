// Pieza bloomie-saludo: placa de Bloomie animada (PlacaBloomie) + saludo (SaludoNavidad) con transición animada:
// del círculo de Bloomie salen tres discos (calabaza, hueso y el video del saludo) que crecen hasta llenar la
// pantalla, con chispas de nieve que salen despedidas. El saludo espera quieto en su primer cuadro hasta que el
// disco casi llena la pantalla, así la voz arranca con ella ya a la vista.
import React from "react";
import { AbsoluteFill, Easing, Freeze, interpolate, OffthreadVideo, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { PALETA_CEI } from "../../marcas/cei/marca";
import datos from "../../../public/trabajos/2026-12-21_cei_saludo-navidad/datos/bloomie_capas.json";
import { PlacaBloomie } from "./PlacaBloomie";
import { DURACION as DURACION_SALUDO, INICIO_S, SaludoNavidad } from "./SaludoNavidad";

const FPS = 30;
const ID = "2026-12-21_cei_saludo-navidad";
const CLIP = `trabajos/${ID}/crudos/IMG_5419.mp4`;

const TRANSICION = 60; // cuadro en que arranca (segundo 2)
const DISCO_DURA = 15; // cuadros que tarda cada disco en llenar la pantalla
const DISCO_DESFASE = 4; // cuadros entre un disco y el siguiente
const SALUDO_DESDE = TRANSICION + DISCO_DESFASE * 2 + DISCO_DURA - 5; // el saludo arranca cuando su disco ya casi llena
const RADIO_MAX = 1160; // del centro del círculo de Bloomie a la esquina más lejana (1128) + margen
const CHISPAS = 14;
const CHISPA_RADIO = [10, 22] as const;
export const DURACION_BLOOMIE_SALUDO = SALUDO_DESDE + DURACION_SALUDO;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CURVA = Easing.bezier(0.55, 0, 0.25, 1);
const radio = (cuadro: number, desde: number) => interpolate(cuadro, [desde, desde + DISCO_DURA], [0, RADIO_MAX], { ...clamp, easing: CURVA });

const Disco: React.FC<{ r: number; color: string }> = ({ r, color }) => (
  <div
    style={{
      position: "absolute",
      left: datos.circulo.cx - r,
      top: datos.circulo.cy - r,
      width: r * 2,
      height: r * 2,
      borderRadius: "50%",
      background: color,
    }}
  />
);

export const BloomieSaludo: React.FC = () => {
  const cuadro = useCurrentFrame();
  const { cx, cy } = datos.circulo;
  const r1 = radio(cuadro, TRANSICION);
  const r2 = radio(cuadro, TRANSICION + DISCO_DESFASE);
  const r3 = radio(cuadro, TRANSICION + DISCO_DESFASE * 2);
  const enTransicion = cuadro >= TRANSICION && r3 < RADIO_MAX;
  return (
    <AbsoluteFill style={{ background: datos.colores.royal }}>
      <Sequence durationInFrames={SALUDO_DESDE + 2}>
        <PlacaBloomie />
      </Sequence>
      {enTransicion ? (
        <>
          <Disco r={r1} color={PALETA_CEI.calabaza} />
          <Disco r={r2} color={PALETA_CEI.hueso} />
        </>
      ) : null}
      <AbsoluteFill style={{ clipPath: r3 < RADIO_MAX ? `circle(${r3}px at ${cx}px ${cy}px)` : undefined }}>
        <Sequence from={TRANSICION} durationInFrames={SALUDO_DESDE - TRANSICION}>
          <Freeze frame={0}>
            <OffthreadVideo muted src={staticFile(CLIP)} trimBefore={Math.round(INICIO_S * FPS)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Freeze>
        </Sequence>
        <Sequence from={SALUDO_DESDE}>
          <SaludoNavidad />
        </Sequence>
      </AbsoluteFill>
      {enTransicion
        ? Array.from({ length: CHISPAS }, (_, i) => {
            // Chispas de nieve que van por delante del primer disco y se achican
            const angulo = (i / CHISPAS) * Math.PI * 2 + random(`chispa-a-${i}`) * 0.3;
            const d = r1 * (1.04 + random(`chispa-d-${i}`) * 0.22) + 20;
            const t = interpolate(cuadro, [TRANSICION, TRANSICION + DISCO_DURA], [0, 1], clamp);
            const tam = (CHISPA_RADIO[0] + random(`chispa-r-${i}`) * (CHISPA_RADIO[1] - CHISPA_RADIO[0])) * (1 - t * 0.7);
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: cx + Math.cos(angulo) * d - tam,
                  top: cy + Math.sin(angulo) * d - tam,
                  width: tam * 2,
                  height: tam * 2,
                  borderRadius: "50%",
                  background: i % 3 === 0 ? PALETA_CEI.cielo : datos.colores.hueso,
                  opacity: interpolate(t, [0, 0.1, 1], [0, 1, 1], clamp),
                }}
              />
            );
          })
        : null}
    </AbsoluteFill>
  );
};
