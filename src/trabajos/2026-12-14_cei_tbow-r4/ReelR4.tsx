// Trabajo 2026-12-14_cei_tbow-r4: el R4 (último) de "The book of wishes". El reel y el cierre en el libro 3D son los
// del R1 (PlacasLibro.tsx) con la placa "The end."; el libro se cierra definitivamente (cierreFinal) y sobre la tapa
// cerrada, del mismo vino, sigue la placa "20 years of CEI" (VeinteMezcla del trabajo 2026-12-11_cei_tbow-20-anios).
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ReelR1Libro, type ReelR1LibroProps } from "../2026-11-19_cei_tbow-r1/PlacasLibro";
import { VeinteMezcla, type VeinteProps } from "../2026-12-11_cei_tbow-20-anios/Veinte";

const FUNDIDO_VEINTE = 8; // cuadros: la flor de la tapa se funde con las primeras fotos
// efecto de sonido de cada cambio de palabra (v3, "así no queda tan seco"): el whoosh crece 1,07 s y se corta; se usa
// desde 0,4 s y acelerado, para que el golpe caiga en la mitad del giro de las letras (cambio + ~10 cuadros)
const SFX_RECORTE = 12; // cuadros del efecto que se saltean
const SFX_ANTES = 3; // cuadros antes del cambio en que arranca
const SFX_VOLUMEN = 0.3;
const SFX_VELOCIDAD = [1.6, 1.5, 1.7, 1.55, 1.65, 1.5, 1.4]; // cada palabra suena apenas distinta

export type ReelR4Props = {
  libro: ReelR1LibroProps;
  veinte: VeinteProps;
  veinteDesde: number; // cuadro del reel en que arranca la placa del 20
  sfxPalabra?: string;
};

export const ReelR4: React.FC<ReelR4Props> = ({ libro, veinte, veinteDesde, sfxPalabra }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <ReelR1Libro {...libro} />
      <Sequence from={veinteDesde}>
        <AbsoluteFill
          style={{
            opacity: interpolate(f, [veinteDesde, veinteDesde + FUNDIDO_VEINTE], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <VeinteMezcla {...veinte} />
        </AbsoluteFill>
      </Sequence>
      {sfxPalabra
        ? veinte.cambios.map((c, i) => (
            <Sequence key={c} from={veinteDesde + c - SFX_ANTES} durationInFrames={30}>
              <Audio
                src={staticFile(sfxPalabra)}
                trimBefore={SFX_RECORTE}
                playbackRate={SFX_VELOCIDAD[i % SFX_VELOCIDAD.length]}
                volume={SFX_VOLUMEN}
              />
            </Sequence>
          ))
        : null}
    </AbsoluteFill>
  );
};
