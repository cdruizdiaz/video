// Trabajo 2026-11-16_cei_book-of-wishes-placas: placa de cierre "cálida" (pedido del 2026-11-19 sobre el R1: "que
// parezca menos IA, más cálida, como el contenido que venimos logrando").
// En lugar de la tapa de terciopelo con dorados y brillos: papel hueso con grano, fotos impresas del propio episodio
// pegadas con cinta (como el gráfico de logros que le gustó al CEI), título en New Spirit royal/vino con un subrayado
// a mano en calabaza, y la cartela "Next episode" en royal. Sin transición de entrada: se arma sobre el papel.
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { cargarFuentesCei, FILSON, NEW_SPIRIT } from "../../marcas/cei/fuentes";
import { PALETA_CEI as C } from "../../marcas/cei/marca";
cargarFuentesCei();

const ID = "2026-11-16_cei_book-of-wishes-placas";
export const DURACION_CALIDA = 195; // 6,5 s, como las otras placas

// ---------- Constantes ----------
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const PAPEL = C.hueso;
const PAPEL_FOTO = "#fffaf3";
const BORDE_FOTO = 18;
const FOTO_ENTRA = 12;
const FOTO_ESCALA0 = 1.28;
const CINTA_DESPUES = 5;
const PALABRA_ENTRA = 14;
const SUBRAYADO_DESDE = 50;
const EPISODIO_DESDE = 58;
const NOMBRE_DESDE = 66;
const PROXIMO_DESDE = 92;
const VAIVEN = 0.6; // grados de balanceo de las fotos
const ACERCA = 0.04; // acercamiento lento de la imagen dentro de cada foto

export type PropsPlacaCalida = {
  episodio: number;
  nombre: string;
  siguiente?: string;
  fotos: { src: string; x?: number; y?: number }[]; // 3 fotos del episodio (x,y: % de foco del recorte)
};

// ubicación de las 3 fotos (centro, tamaño, giro) y cuándo caen
const LUGARES = [
  {
    cx: 315,
    cy: 500,
    w: 470,
    h: 560,
    giro: -7,
    desde: 4,
    cinta: { dx: -10, giro: -4 },
  },
  {
    cx: 760,
    cy: 610,
    w: 480,
    h: 590,
    giro: 5,
    desde: 10,
    cinta: { dx: 20, giro: 6 },
  },
  {
    cx: 430,
    cy: 925,
    w: 400,
    h: 330,
    giro: 3,
    desde: 16,
    cinta: { dx: 0, giro: -8 },
  },
];

// ---------- Piezas ----------
// grano del papel + viñeta tibia en los bordes
const Papel: React.FC = () => (
  <AbsoluteFill style={{ background: PAPEL }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <filter id="granoPapel">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves={3}
          seed={7}
        />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0 0.15  0 0 0 0.09 0" />
      </filter>
      <rect width={1080} height={1920} filter="url(#granoPapel)" />
    </svg>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(188,114,8,0) 55%, rgba(188,114,8,0.16) 100%)",
      }}
    />
  </AbsoluteFill>
);

// cinta de papel con los bordes cortados a mano
const Cinta: React.FC<{
  x: number;
  y: number;
  giro: number;
  t: number;
  color: string;
}> = ({ x, y, giro, t, color }) => (
  <div
    style={{
      position: "absolute",
      left: x - 85,
      top: y - 24,
      width: 170,
      height: 48,
      background: color,
      opacity: 0.82,
      clipPath:
        "polygon(0% 8%, 4% 0%, 8% 10%, 12% 2%, 88% 4%, 92% 0%, 96% 9%, 100% 3%, 100% 92%, 96% 100%, 92% 90%, 88% 98%, 12% 96%, 8% 100%, 4% 91%, 0% 97%)",
      transform: `rotate(${giro}deg) scaleX(${t})`,
      boxShadow: "0 2px 4px rgba(60,40,20,0.15)",
    }}
  />
);

const FotoImpresa: React.FC<{
  i: number;
  src: string;
  foco: string;
  colorCinta: string;
}> = ({ i, src, foco, colorCinta }) => {
  const f = useCurrentFrame();
  const L = LUGARES[i];
  const k = interpolate(f, [L.desde, L.desde + FOTO_ENTRA], [0, 1], {
    ...clamp,
    easing: EASE,
  });
  if (k <= 0) return null;
  const cinta = interpolate(
    f,
    [L.desde + CINTA_DESPUES, L.desde + CINTA_DESPUES + 6],
    [0, 1],
    {
      ...clamp,
      easing: EASE,
    },
  );
  const vaiven = Math.sin((f + i * 23) / 34) * VAIVEN * k;
  const giro = L.giro + (1 - k) * 9 * (i % 2 ? -1 : 1) + vaiven;
  const escala = FOTO_ESCALA0 + (1 - FOTO_ESCALA0) * k;
  const acerca = 1 + ACERCA * (f / DURACION_CALIDA);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: L.cx - L.w / 2,
          top: L.cy - L.h / 2,
          width: L.w,
          height: L.h,
          background: PAPEL_FOTO,
          padding: BORDE_FOTO,
          paddingBottom: BORDE_FOTO + 22,
          boxSizing: "border-box",
          boxShadow: `0 ${16 * k}px ${38 * k}px rgba(60,35,15,${0.28 * k}), 0 2px 4px rgba(60,35,15,${0.18 * k})`,
          transform: `rotate(${giro}deg) scale(${escala})`,
          opacity: Math.min(1, k * 2.5),
        }}
      >
        <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
          <Img
            src={src}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: foco,
              transform: `scale(${acerca})`,
              // un poco más tibia, como una copia en papel
              filter: "sepia(0.12) saturate(1.05) contrast(1.02)",
            }}
          />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1080,
          height: 1920,
          transformOrigin: `${L.cx}px ${L.cy}px`,
          transform: `rotate(${giro}deg) scale(${escala})`,
          pointerEvents: "none",
        }}
      >
        <Cinta
          x={L.cx + L.cinta.dx}
          y={L.cy - L.h / 2 + 4}
          giro={L.cinta.giro}
          t={cinta}
          color={colorCinta}
        />
      </div>
    </>
  );
};

// palabra que sube por una máscara
const Palabra: React.FC<{
  texto: string;
  desde: number;
  estilo: React.CSSProperties;
}> = ({ texto, desde, estilo }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [desde, desde + PALABRA_ENTRA], [0, 1], {
    ...clamp,
    easing: EASE,
  });
  return (
    <span
      style={{
        display: "inline-block",
        overflow: "hidden",
        paddingBottom: 14,
        marginBottom: -14,
      }}
    >
      <span
        style={{
          display: "inline-block",
          transform: `translateY(${(1 - t) * 110}%)`,
          ...estilo,
        }}
      >
        {texto}
      </span>
    </span>
  );
};

// subrayado a mano (trazo irregular que se dibuja)
const Subrayado: React.FC<{
  x: number;
  y: number;
  ancho: number;
  desde: number;
}> = ({ x, y, ancho, desde }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [desde, desde + 16], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  if (t <= 0) return null;
  return (
    <svg
      width={ancho + 20}
      height={40}
      viewBox={`0 0 ${ancho + 20} 40`}
      style={{
        position: "absolute",
        left: x - 10,
        top: y,
        overflow: "visible",
      }}
    >
      <path
        d={`M 8 24 C ${ancho * 0.25} 14, ${ancho * 0.55} 30, ${ancho * 0.8} 18 S ${ancho + 6} 16, ${ancho + 12} 20`}
        fill="none"
        stroke={C.calabaza}
        strokeWidth={9}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={`${t} 2`}
      />
    </svg>
  );
};

// ---------- Placa ----------
export const PlacaCalida: React.FC<PropsPlacaCalida> = ({
  episodio,
  nombre,
  siguiente,
  fotos,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titulo: React.CSSProperties = {
    fontFamily: NEW_SPIRIT,
    fontWeight: 600,
    fontSize: 128,
    lineHeight: 1.02,
    color: C.royal,
  };
  const ep = interpolate(f, [EPISODIO_DESDE, EPISODIO_DESDE + 12], [0, 1], {
    ...clamp,
    easing: EASE,
  });
  const prox = spring({
    frame: f - PROXIMO_DESDE,
    fps,
    config: { damping: 13, stiffness: 110 },
  });
  const proxO = interpolate(
    f,
    [PROXIMO_DESDE, PROXIMO_DESDE + 8],
    [0, 1],
    clamp,
  );
  const coloresCinta = [C.agosto, C.cielo, C.agosto];
  return (
    <AbsoluteFill>
      <Papel />
      {fotos.slice(0, 3).map((foto, i) => (
        <FotoImpresa
          key={foto.src}
          i={i}
          src={staticFile(foto.src)}
          foco={`${foto.x ?? 50}% ${foto.y ?? 50}%`}
          colorCinta={coloresCinta[i]}
        />
      ))}

      {/* título */}
      <div
        style={{
          position: "absolute",
          top: 1125,
          left: 0,
          right: 0,
          textAlign: "center",
        }}
      >
        <div>
          <Palabra
            texto="The"
            desde={20}
            estilo={{ ...titulo, marginRight: "0.24em" }}
          />
          <Palabra texto="Book" desde={24} estilo={titulo} />
        </div>
        <div>
          <Palabra
            texto="of"
            desde={30}
            estilo={{ ...titulo, marginRight: "0.24em" }}
          />
          <Palabra
            texto="Wishes"
            desde={34}
            estilo={{ ...titulo, color: C.vino }}
          />
        </div>
      </div>
      <Subrayado x={420} y={1372} ancho={420} desde={SUBRAYADO_DESDE} />

      {/* episodio */}
      <div
        style={{
          position: "absolute",
          top: 1445,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: ep,
          transform: `translateY(${(1 - ep) * 24}px)`,
          fontFamily: FILSON,
          fontWeight: 500,
          fontSize: 40,
          letterSpacing: "0.3em",
          color: C.calabaza,
        }}
      >
        EPISODE {episodio}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1500,
          left: 0,
          right: 0,
          textAlign: "center",
        }}
      >
        <Palabra
          texto={nombre}
          desde={NOMBRE_DESDE}
          estilo={{
            fontFamily: NEW_SPIRIT,
            fontWeight: 500,
            fontSize: 92,
            color: C.vino,
          }}
        />
      </div>

      {/* próximo episodio */}
      {siguiente ? (
        <div
          style={{
            position: "absolute",
            top: 1648,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: proxO,
            transform: `translateY(${(1 - prox) * 90}px) rotate(${(1 - prox) * -3 - 1.5}deg)`,
          }}
        >
          <div
            style={{
              background: C.royal,
              borderRadius: 26,
              padding: "16px 44px 20px",
              textAlign: "center",
              boxShadow: "0 10px 24px rgba(13,48,83,0.28)",
            }}
          >
            <div
              style={{
                fontFamily: FILSON,
                fontWeight: 500,
                fontSize: 26,
                letterSpacing: "0.28em",
                color: C.agosto,
              }}
            >
              NEXT EPISODE
            </div>
            <div
              style={{
                fontFamily: NEW_SPIRIT,
                fontWeight: 500,
                fontSize: 58,
                lineHeight: 1.1,
                color: C.hueso,
              }}
            >
              {siguiente}
            </div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const fotosEp1 = [
  { src: `trabajos/${ID}/img/ep1_libro.jpg`, x: 50, y: 52 },
  { src: `trabajos/${ID}/img/ep1_chicos.jpg`, x: 50, y: 40 },
  { src: `trabajos/${ID}/img/ep1_marian2006.jpg`, x: 55, y: 30 },
];
