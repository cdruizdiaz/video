// Saludo de Navidad del CEI (9:16): una sola toma a cámara, recortada pegada al habla (arranca en "Quiero" y termina
// en "vendrán", antes de que se confunda), con los subtítulos del CEI en seco (español simple) y placa final con el
// logo animado (PlacaLogo.tsx). Ver TRABAJO.md.
import React from "react";
import { AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { cei } from "../../marcas/cei/marca";
import { PlacaLogo, PLACA_TAPA } from "./PlacaLogo";
import { Subtitulo } from "../2026-10-29_cei_halloween/MuseoUmbral";

// ---------- Constantes ----------
const FPS = 30;
const ID = "2026-12-21_cei_saludo-navidad";
const CLIP = `trabajos/${ID}/crudos/IMG_5419.mp4`;
export const INICIO_S = 0.367; // "Quiero" empieza en 0,44 s (alineación forzada): un respiro de 2 cuadros antes
export const FIN_S = 9.3; // "vendrán" termina en 9,18 s; después se queda callada y se confunde
const HABLA = Math.round((FIN_S - INICIO_S) * FPS); // cuadros de la toma hasta que termina de hablar
const PLACA_DESDE = HABLA - 12; // las olas arrancan mientras dice "vendrán" (termina en el cuadro 264) y le tapan la cara justo al terminar la palabra: no se llega a ver el gesto de cuando se da cuenta de que se equivocó (v3)
const PLACA_DURA = 105; // cuadros de la placa del logo (3,5 s)
export const DURACION = PLACA_DESDE + PLACA_DURA;
const AUDIO_FUNDIDO = 2; // cuadros de fundido de la voz en las puntas (sin chasquidos)
const SUB_ADELANTO = 0.03; // cada subtítulo entra en su primera palabra (−0,03 s)
const SUB_COLA = 0.12; // antes de una pausa, sale apenas termina la última palabra

// Frases lógicas con los tiempos del crudo (public/trabajos/<ID>/datos/palabras.json). `hasta` solo antes de una pausa.
const SUBS: { t: string; desde: number; hasta?: number }[] = [
  { t: "Quiero desearles a todos", desde: 0.44 },
  { t: "una muy feliz Navidad,", desde: 1.64 },
  { t: "próspero año nuevo,", desde: 3.06, hasta: 4.06 },
  { t: "muchas gracias", desde: 4.46 },
  { t: "por el año compartido", desde: 5.18, hasta: 6.3 },
  { t: "y chinchín", desde: 6.86 },
  { t: "por los momentos que vendrán.", desde: 7.72 },
];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const cuadro = (s: number) => Math.round((s - INICIO_S) * FPS);

export const SaludoNavidad: React.FC = () => {
  const f = useCurrentFrame();
  const sub = SUBS.map((s, i) => ({
    ...s,
    ini: Math.max(0, cuadro(s.desde - SUB_ADELANTO)),
    fin: s.hasta !== undefined ? cuadro(s.hasta + SUB_COLA) : i < SUBS.length - 1 ? cuadro(SUBS[i + 1].desde - SUB_ADELANTO) : HABLA,
  })).find((s) => f >= s.ini && f < s.fin);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {/* la toma sigue debajo de las olas hasta que el fondo de la placa la tapa del todo */}
      <Sequence durationInFrames={PLACA_DESDE + PLACA_TAPA + 2}>
        <OffthreadVideo
          src={staticFile(CLIP)}
          trimBefore={Math.round(INICIO_S * FPS)}
          volume={(g) => interpolate(g, [0, AUDIO_FUNDIDO, HABLA - AUDIO_FUNDIDO, HABLA], [0, 1, 1, 0], clamp)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>
      {sub ? <Subtitulo key={sub.ini} texto={sub.t} marca={cei} desde={sub.ini} seco /> : null}
      <Sequence from={PLACA_DESDE} durationInFrames={PLACA_DURA}>
        <PlacaLogo duracion={PLACA_DURA} />
      </Sequence>
    </AbsoluteFill>
  );
};
