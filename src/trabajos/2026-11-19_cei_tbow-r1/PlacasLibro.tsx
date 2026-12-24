// Trabajo 2026-11-19_cei_tbow-r1 (v8, 2026-11-23): apertura y cierre del R1 con las placas que diseñó la cliente
// (`Clientes/CEI/TBOW/chapter 1.svg` y `coming soon ch2.svg`, separadas en capas con capas_placas.py; el libro en
// piezas: halo, tapa y cantos, página izquierda, abanico derecho y fuego).
// Referencias de la cliente: fluidez de animación tipo "Papertime" (curvas suaves, nada se frena de golpe) y cámara
// tipo "Leuchtturm" (cámara 3D: plano macro, órbita, inclinación, foco que cambia).
// Todo comparte una cámara 3D propia (camara3d.ts): cada capa de la placa está a una profundidad, con desenfoque según
// la distancia al foco; las hojas que se dan vuelta son tiras encadenadas que se curvan y se iluminan.
// - Apertura: macro del libro (las páginas ondulan, el fuego se mueve), la cámara se aleja y se endereza mientras la
//   flor sale del fuego, el título se revela con un frente de luz y el foco pasa del libro al título; entran
//   "Chapter I" y "THE BEGINNING"; la cámara se mete en la página izquierda, la página se da vuelta y detrás, en una
//   máscara con su forma, ya está la primera toma, que se abre hasta llenar la pantalla.
// - Cierre: la última toma (Marian, en movimiento y con su subtítulo) es la hoja de arriba de un libro: se curva y se
//   da vuelta, la cámara se aleja y se inclina y se ve el libro hojeándose (hojas con fotos del episodio), hasta que
//   queda la placa "Coming soon / Chapter II" y la cámara vuelve de frente.
import React, { createContext, useContext } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  random,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import capas from "../../../public/trabajos/2026-11-19_cei_tbow-r1/datos/capas_placas.json";
import { cargarFuentesCei, FILSON } from "../../marcas/cei/fuentes";
import { cei } from "../../marcas/cei/marca";
import { Subtitulo } from "../2026-10-29_cei_halloween/MuseoUmbral";
import {
  ALTO,
  ANCHO,
  type Camara,
  capaProfunda,
  css,
  desenfoque,
  distancia,
  ejes,
  FOCAL,
  type M4,
  mezclar,
  mulN,
  vista,
} from "./camara3d";
import {
  centroVideo,
  CuerpoLibro,
  distVideo,
  lomoEnPantalla,
  matrizVideo,
  type PoseLibro,
  rotHaciaLibro,
  type TiraDibujo,
  tirasDeHoja,
  hojaQuePasa,
  hojasFlotando,
  tirasHojas,
} from "./Hojas3D";
import { ReelR1, type ReelR1Props } from "./ReelR1";
cargarFuentesCei();

const ID = "2026-11-19_cei_tbow-r1";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CREMA = "#fff0dd"; // color de los textos de la placa (el del SVG)
const SUAVE = Easing.bezier(0.65, 0, 0.35, 1); // movimientos de cámara: arranca y frena sin cortes
const SALE = Easing.bezier(0.16, 1, 0.3, 1); // entradas de motion graphic (expo)
const tramo = (
  f: number,
  a: number,
  b: number,
  e: (t: number) => number = SUAVE,
) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

type Caja = { x: number; y: number; w: number; h: number };
// v9 (2026-11-24): placas, textos y fotos como datos, para reusar la apertura y el cierre en otros episodios (R2…)
// y: línea de base de "Chapter …" en el SVG (el nombre va 72 px más abajo)
export type PlacaTextos = {
  pref: string;
  capitulo: string;
  nombre: string;
  y: number;
  // R4 (2026-12-14, placa "The end."): renglones propios en vez de capítulo + nombre, y placa sin el libro dibujado
  lineas?: { texto: string; y: number; peso: number; tam: number }[];
  sinLibro?: boolean;
};
// R4 (2026-12-14): después de la placa el libro se cierra definitivamente: la tapa de atrás (con la placa, que es la
// última página) gira sobre el lomo y cae sobre las hojas ya pasadas; la cámara se centra en la tapa cerrada, que
// llena la pantalla (color liso, para seguir con otra placa). Cuadros del cierre.
// `directo` (R4 v2, "que no haya dos cierres"): sin hojeo ni placa; la última toma es la página de la tapa que se cierra.
export type CierreFinal = { desde: number; dura: number; color: string; directo?: boolean };
export type PlacasCfg = {
  recursos: string; // trabajo con img/placas/<pref>_*.png e img/hojas/ (fotos del episodio para el hojeo)
  capas: Record<string, Caja>; // datos/capas_placas.json de ese trabajo
  apertura: PlacaTextos;
  cierre: PlacaTextos;
  // corrimiento del libro 3D (y de la cámara que entra en él) para calzar con el libro dibujado de la placa
  libro?: { dx: number; dy: number };
};
export const PLACAS_R1: PlacasCfg = {
  recursos: ID,
  capas: capas as Record<string, Caja>,
  apertura: {
    pref: "ch1",
    capitulo: "Chapter I",
    nombre: "THE BEGINNING",
    y: 920.3,
  },
  // en el SVG dice "Chapter Il" (I + ele): se escribe "Chapter II"
  cierre: {
    pref: "cs2",
    capitulo: "Chapter II",
    nombre: "BUILDING A DREAM",
    y: 879.45,
  },
};
// v10 (2026-11-24): placas nuevas, más simples, de la cliente (TBOW/nuevas placas: BOW Chapter 1 y CS 1). Mismos
// textos y tamaños, 131,7 px más arriba; el libro dibujado, 8 px a la izquierda y 70 px más arriba
export const PLACAS_R1_V10: PlacasCfg = {
  recursos: ID,
  capas: capas as Record<string, Caja>,
  apertura: {
    pref: "bow1",
    capitulo: "Chapter I",
    nombre: "THE BEGINNING",
    y: 788.56,
  },
  cierre: {
    pref: "bcs1",
    capitulo: "Chapter II",
    nombre: "BUILDING A DREAM",
    y: 747.71,
  },
  libro: { dx: -8, dy: -70 },
};
const PlacasCtx = createContext<PlacasCfg>(PLACAS_R1);
const usePlacas = () => useContext(PlacasCtx);
const cajaDe = (cfg: PlacasCfg, n: string) => cfg.capas[n];
// letras del título (capas_placas.py: <n>_l0, _l1…); sin letras, el título entero como una sola
const letrasDe = (cfg: PlacasCfg, n: string): Caja[] => {
  const ls: Caja[] = [];
  while (cfg.capas[`${n}_l${ls.length}`])
    ls.push(cfg.capas[`${n}_l${ls.length}`]);
  return ls.length ? ls : [cfg.capas[n]];
};
const imgDe = (cfg: PlacasCfg, n: string) =>
  staticFile(`trabajos/${cfg.recursos}/img/placas/${n}.png`);

const trasM = (x: number, y: number): M4 => [
  1,
  0,
  0,
  0,
  0,
  1,
  0,
  0,
  0,
  0,
  1,
  0,
  x,
  y,
  0,
  1,
];
const escalaEn = (s: number, x: number, y: number): M4 =>
  mulN(
    trasM(x, y),
    [s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    trasM(-x, -y),
  );
const ESPEJO_X: M4 = [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const CAM_HEROE: Camara = { x: 540, y: 960, dist: FOCAL };

// ---------- piezas comunes ----------
// una capa plana del mundo (1080×1920) con su matriz. `res`: resolución interna (Chrome rasteriza la capa en su
// tamaño propio y después la proyecta: en los planos de cerca hace falta dibujarla más grande para que no se pixele)
const Plano: React.FC<{
  m: M4;
  blur?: number;
  res?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ m, blur = 0, res = 1, style, children }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: ANCHO * res,
      height: ALTO * res,
      transformOrigin: "0 0",
      transform: css(
        res === 1
          ? m
          : mulN(m, [
              1 / res,
              0,
              0,
              0,
              0,
              1 / res,
              0,
              0,
              0,
              0,
              1,
              0,
              0,
              0,
              0,
              1,
            ]),
      ),
      filter: blur > 0.3 ? `blur(${(blur * res).toFixed(2)}px)` : undefined,
      ...style,
    }}
  >
    {res === 1 ? (
      children
    ) : (
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: ANCHO,
          height: ALTO,
          transform: `scale(${res})`,
          transformOrigin: "0 0",
        }}
      >
        {children}
      </div>
    )}
  </div>
);

const Pieza: React.FC<{ n: string; style?: React.CSSProperties }> = ({
  n,
  style,
}) => {
  const cfg = usePlacas();
  const c = cajaDe(cfg, n);
  return (
    <Img
      src={imgDe(cfg, n)}
      style={{
        position: "absolute",
        left: c.x,
        top: c.y,
        width: c.w,
        height: c.h,
        ...style,
      }}
    />
  );
};

// ondulación de las páginas y del fuego: ruido que se desplaza de a poco (feOffset oscilante) → desplazamiento
const Filtros: React.FC<{ f: number; id: string; paginas: number }> = ({
  f,
  id,
  paginas,
}) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id={`${id}-pag`} x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.005 0.008"
          numOctaves={1}
          seed={3}
          result="n"
        />
        <feOffset
          in="n"
          dx={22 * Math.sin(f / 26)}
          dy={16 * Math.cos(f / 33)}
          result="o"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="o"
          scale={paginas}
          xChannelSelector="R"
          yChannelSelector="G"
          result="d"
        />
        <feGaussianBlur in="d" stdDeviation={0.35} />
      </filter>
      <filter id={`${id}-fuego`} x="-15%" y="-25%" width="130%" height="140%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.008 0.018"
          numOctaves={2}
          seed={8}
          result="n"
        />
        <feOffset
          in="n"
          dx={14 * Math.sin(f / 9)}
          dy={48 * Math.sin(f / 15) + 20 * Math.cos(f / 7)}
          result="o"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="o"
          scale={26}
          xChannelSelector="R"
          yChannelSelector="G"
          result="d"
        />
        <feGaussianBlur in="d" stdDeviation={0.8} />
      </filter>
    </defs>
  </svg>
);

// texto de la placa (Filson), centrado como en el SVG: "sube" (línea por máscara), "letras" (letra por letra) o
// "abre" (se ensancha desde un desenfoque)
const TextoLinea: React.FC<{
  texto: string;
  f: number;
  desde: number;
  y: number; // línea de base
  peso: number;
  tam: number;
  modo: "sube" | "letras" | "abre";
}> = ({ texto, f, desde, y, peso, tam, modo }) => {
  const base: React.CSSProperties = {
    position: "absolute",
    left: 0,
    width: ANCHO,
    top: y - tam * 0.82,
    height: tam * 1.25,
    textAlign: "center",
    fontFamily: FILSON,
    fontWeight: peso,
    fontSize: tam,
    lineHeight: `${tam}px`,
    color: CREMA,
    whiteSpace: "pre",
    paddingLeft: 6,
    letterSpacing: peso > 500 ? "-0.01em" : undefined,
  };
  if (modo === "sube") {
    const t = tramo(f, desde, desde + 22, SALE);
    return (
      <div style={{ ...base, overflow: "hidden" }}>
        <div
          style={{
            transform: `translateY(${(1 - t) * 110}%)`,
            opacity: t,
            filter: `blur(${(1 - t) * 4}px)`,
          }}
        >
          {texto}
        </div>
      </div>
    );
  }
  if (modo === "abre") {
    const t = tramo(f, desde, desde + 26, SALE);
    return (
      <div
        style={{
          ...base,
          opacity: t,
          letterSpacing: `${(peso > 500 ? -0.01 : 0) + (1 - t) * 0.3}em`,
          filter: `blur(${(1 - t) * 7}px)`,
        }}
      >
        {texto}
      </div>
    );
  }
  return (
    <div style={base}>
      {texto.split("").map((l, i) => {
        const t = tramo(f, desde + i * 1.2, desde + i * 1.2 + 16, SALE);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: t,
              transform: `translateY(${(1 - t) * 38}px) rotate(${(1 - t) * 8}deg)`,
              filter: `blur(${(1 - t) * 5}px)`,
              textShadow: `0 0 ${(1 - t) * 26}px rgba(255,220,150,0.9)`,
            }}
          >
            {l}
          </span>
        );
      })}
    </div>
  );
};

// =====================================================================================================================
// APERTURA ("Chapter I")
// =====================================================================================================================
// La placa entra de frente (sin movimiento de cámara): el libro 3D aparece junto con el título, flota y sus hojas se
// mecen despacio; la flor sale del libro, el título se revela con un frente de luz y entran los textos. Un poco
// después de "THE BEGINNING" pasan dos hojas y después la que descubre, impreso en la página derecha, el primer plano
// del reel; la cámara se acerca y gira hasta mirarlo de frente y "entra al plano": en el último cuadro el video
// coincide exacto con la pantalla y sigue el reel.
const A_NEGRO = [0, 8];
const A_LIBRO = [0, 24]; // el libro entra (con el título)
const A_FLOTA = [4, 26, 62, 76]; // las hojas se mecen (aparece, …, se calma)
const A_FLOR = [14, 56];
const A_TITULO = [8, 44];
const A_LETRA_PASO = 1.8; // cuadros entre letra y letra del título
const A_LETRA_DURA = 14; // cada letra: sube, crece con un leve rebote y aparece
const A_CAPITULO = 36;
const A_NOMBRE = 42; // termina de entrar en ~74
const A_BRILLO = [56, 80];
// v9: apenas termina de aparecer "THE BEGINNING" pasan las hojas y entra al video (antes esperaba ~1 s)
const A_PASAN = [
  { desde: 74, dura: 20 },
  { desde: 82, dura: 20 },
]; // un par de hojas antes de la del video
const A_FINAL = { desde: 90, dura: 28 }; // la hoja que descubre el video
const A_ENTRA = [86, 158]; // la cámara se acerca y entra al plano del video
export const APERTURA_DURA = A_ENTRA[1];
export const INICIO_REEL = A_FINAL.desde + 1;

const Z_FONDO = -1100;
const Z_TITULO = -170;
const Z_TEXTOS = -110;
const Z_FLOR = 80;
const POSE0: PoseLibro = { cx: 530, cy: 1495, escala: 1.2, aplanar: 1 };
const poseBase = (cfg: PlacasCfg): PoseLibro => ({
  ...POSE0,
  cx: POSE0.cx + (cfg.libro?.dx ?? 0),
  cy: POSE0.cy + (cfg.libro?.dy ?? 0),
});

const poseApertura = (f: number, cfg: PlacasCfg): PoseLibro => {
  const POSE = poseBase(cfg);
  const e = tramo(f, A_LIBRO[0], A_LIBRO[1], SALE);
  // flota (sube y baja y se mece apenas) y se queda quieto antes de que entre la cámara
  const quieto = 1 - tramo(f, A_ENTRA[0] - 20, A_ENTRA[0] + 4);
  const flota = Math.sin(f / 19) * 9 * e * quieto;
  const balanceo = Math.sin(f / 27 + 0.6) * 1.6 * e * quieto;
  return {
    ...POSE,
    cy: POSE.cy + (1 - e) * 110 + flota,
    escala: POSE.escala * (0.8 + 0.2 * e),
    balanceo,
  };
};

export const camaraApertura = (f: number, cfg: PlacasCfg): Camara => {
  const k = tramo(f, A_ENTRA[0], A_ENTRA[1], Easing.bezier(0.55, 0, 0.12, 1));
  if (k <= 0) return CAM_HEROE;
  const pose = poseApertura(f, cfg);
  const [vx, vy, vz] = centroVideo(pose);
  const dist = Math.exp(
    Math.log(FOCAL) + (Math.log(distVideo(pose)) - Math.log(FOCAL)) * k,
  );
  return {
    x: 540 + (vx - 540) * k,
    y: 960 + (vy - 960) * k,
    z: vz * k,
    dist,
    rot: rotHaciaLibro(k),
  };
};

// matriz del video (elemento de 1080×1920) mientras está en la página del libro
export const matrizVideoApertura = (f: number, cfg: PlacasCfg) =>
  mulN(vista(camaraApertura(f, cfg)), matrizVideo(poseApertura(f, cfg)));
export const entradaApertura = (f: number) => tramo(f, A_ENTRA[0], A_ENTRA[1]);

const luzApertura = (f: number) =>
  (0.6 + 0.4 * tramo(f, A_LIBRO[0] + 6, A_LIBRO[1] + 16)) *
  (0.92 + 0.08 * Math.sin(f / 4.3));

const hojasApertura = (f: number) => [
  ...hojasFlotando(
    f,
    tramo(f, A_FLOTA[0], A_FLOTA[1]) * (1 - tramo(f, A_FLOTA[2], A_FLOTA[3])),
  ),
  ...A_PASAN.flatMap((h, i) => hojaQuePasa(f, h.desde, h.dura, `pasa${i}`)),
  ...hojaQuePasa(f, A_FINAL.desde, A_FINAL.dura, "final"),
];

// la llama dibujada de la ilustración, parada sobre el lomo del libro (en pantalla)
const Llama: React.FC<{
  pref: string;
  f: number;
  cam: Camara;
  pose: PoseLibro;
  nivel: number;
}> = ({ pref, f, cam, pose, nivel }) => {
  const cfg = usePlacas();
  if (nivel <= 0.01) return null;
  const l = lomoEnPantalla(cam, pose);
  const c = cajaDe(cfg, `${pref}_libro_llama`);
  const h = cajaDe(cfg, `${pref}_libro_halo`);
  const parpadeo = 0.9 + 0.1 * Math.sin(f / 3.1) * Math.sin(f / 5.3);
  // base de la llama de la ilustración: abajo al centro de su caja
  const bx = c.x + c.w * 0.45;
  const by = c.y + c.h * 0.9;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: ANCHO,
        height: ALTO,
        transformOrigin: "0 0",
        transform: `translate(${l.x}px, ${l.y}px) scale(${(l.escala * 1.3).toFixed(4)}) translate(${-bx}px, ${-by}px)`,
        mixBlendMode: "screen",
      }}
    >
      <Img
        src={imgDe(cfg, `${pref}_libro_halo`)}
        style={{
          position: "absolute",
          left: h.x,
          top: h.y,
          width: h.w,
          height: h.h,
          opacity: 0.5 * nivel * (0.85 + 0.15 * Math.sin(f / 11)),
        }}
      />
      <Img
        src={imgDe(cfg, `${pref}_libro_llama`)}
        style={{
          position: "absolute",
          left: c.x,
          top: c.y,
          width: c.w,
          height: c.h,
          filter: `url(#${pref}-fuego) brightness(${parpadeo.toFixed(3)})`,
          opacity: Math.min(1, nivel * 1.2),
          transform: `scale(${0.6 + 0.4 * nivel}, ${0.3 + 0.7 * nivel})`,
          transformOrigin: `${bx - c.x}px ${by - c.y}px`,
        }}
      />
    </div>
  );
};

// fondo de la apertura: todo lo que va detrás de la primera toma
const AperturaFondo: React.FC = () => {
  const f = useCurrentFrame();
  const cfg = usePlacas();
  const A = cfg.apertura;
  const cam = camaraApertura(f, cfg);
  const pose = poseApertura(f, cfg);
  const v = vista(cam);
  const capa = (z: number) => mulN(v, capaProfunda(z));
  const aparece = tramo(
    f,
    A_LIBRO[0],
    A_LIBRO[0] + 14,
    Easing.out(Easing.quad),
  );
  // título: v10 (2026-11-24) "las letras de The book of wishes aparecen animadas una por una"
  const ct = cajaDe(cfg, `${A.pref}_titulo`);
  const letras = letrasDe(cfg, `${A.pref}_titulo`);
  const tituloEscala =
    1.06 - 0.06 * tramo(f, A_TITULO[0], A_TITULO[1] + 20, SALE);
  const brillo = interpolate(f, A_BRILLO, [0, 1], clamp);
  const bm = brillo * 160 - 30;
  const mBrillo = `linear-gradient(105deg, transparent ${bm - 10}%, black ${bm}%, transparent ${bm + 10}%)`;
  const llama =
    tramo(f, A_LIBRO[0] + 8, A_LIBRO[1] + 10, SALE) *
    (1 - tramo(f, A_ENTRA[0], A_ENTRA[0] + 26));
  return (
    <AbsoluteFill style={{ background: "#0b1430", overflow: "hidden" }}>
      <Filtros f={f} id={A.pref} paginas={0} />
      <Plano m={mulN(capa(Z_FONDO), escalaEn(1.25, 540, 960))}>
        <Pieza n={`${A.pref}_fondo`} />
      </Plano>
      {/* v9: títulos y textos siempre nítidos (sin desenfoque por la distancia al foco) */}
      <Plano m={mulN(capa(Z_TITULO), escalaEn(tituloEscala, 540, 560))}>
        {letras.map((c, i) => {
          const e = tramo(
            f,
            A_TITULO[0] + i * A_LETRA_PASO,
            A_TITULO[0] + i * A_LETRA_PASO + A_LETRA_DURA,
            SALE,
          );
          if (e <= 0) return null;
          const rebote = tramo(
            f,
            A_TITULO[0] + i * A_LETRA_PASO,
            A_TITULO[0] + i * A_LETRA_PASO + A_LETRA_DURA,
            Easing.bezier(0.3, 1.6, 0.5, 1),
          );
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: c.x,
                top: c.y,
                width: c.w,
                height: c.h,
                overflow: "hidden",
                opacity: Math.min(1, e * 1.6),
                transform: `translateY(${((1 - e) * 0.35 * c.h).toFixed(2)}px) scale(${(0.55 + 0.45 * rebote).toFixed(4)})`,
                transformOrigin: "50% 85%",
              }}
            >
              <Img
                src={imgDe(cfg, `${A.pref}_titulo`)}
                style={{
                  position: "absolute",
                  left: ct.x - c.x,
                  top: ct.y - c.y,
                  width: ct.w,
                  height: ct.h,
                  maxWidth: "none",
                }}
              />
            </div>
          );
        })}
        {brillo > 0 && brillo < 1 ? (
          <Pieza
            n={`${A.pref}_titulo`}
            style={{
              filter: "brightness(1.9)",
              WebkitMaskImage: mBrillo,
              maskImage: mBrillo,
              opacity: 0.8,
            }}
          />
        ) : null}
      </Plano>
      <Plano m={capa(Z_TEXTOS)}>
        <TextoLinea
          texto={A.capitulo}
          f={f}
          desde={A_CAPITULO}
          y={A.y}
          peso={300}
          tam={36}
          modo="sube"
        />
        <TextoLinea
          texto={A.nombre}
          f={f}
          desde={A_NOMBRE}
          y={A.y + 72}
          peso={800}
          tam={60}
          modo="letras"
        />
      </Plano>
      <CuerpoLibro
        cam={cam}
        pose={pose}
        luz={luzApertura(f)}
        opacidad={aparece}
      />
      <Llama pref={A.pref} f={f} cam={cam} pose={pose} nivel={llama} />
      {/* sale de negro */}
      <AbsoluteFill
        style={{
          background: "#000",
          opacity:
            1 - tramo(f, A_NEGRO[0], A_NEGRO[1], Easing.out(Easing.quad)),
        }}
      />
    </AbsoluteFill>
  );
};

// frente de la apertura: las hojas que pasan (la última descubre el video), la flor y el polvo cercano
const AperturaFrente: React.FC = () => {
  const f = useCurrentFrame();
  const cfg = usePlacas();
  const cam = camaraApertura(f, cfg);
  const pose = poseApertura(f, cfg);
  const foco = distancia(cam, centroVideo(pose));
  const v = vista(cam);
  const aparece = tramo(
    f,
    A_LIBRO[0],
    A_LIBRO[0] + 14,
    Easing.out(Easing.quad),
  );
  // flor: sale del libro girando, con un leve rebote, y se aparta cuando entra la cámara
  const fl = tramo(f, A_FLOR[0], A_FLOR[1], Easing.bezier(0.2, 1.25, 0.35, 1));
  const flAparece =
    tramo(f, A_FLOR[0], A_FLOR[0] + 14, Easing.out(Easing.quad)) *
    (1 - tramo(f, A_ENTRA[0], A_ENTRA[0] + 24));
  const fc = cajaDe(cfg, `${cfg.apertura.pref}_flor`);
  const dFlor = distancia(cam, [fc.x + fc.w / 2, fc.y + fc.h / 2, Z_FLOR]);
  const flota = Math.sin(f / 17) * 7 * tramo(f, A_FLOR[1] - 10, A_FLOR[1] + 20);
  const tiras = tirasHojas({
    cam,
    pose,
    hojas: hojasApertura(f),
    luz: luzApertura(f),
  })
    .sort((a, b) => b.d - a.d)
    .map((t) => t.el);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: aparece }}>
        {tiras}
      </div>
      {fl > 0 && flAparece > 0 ? (
        <Plano
          m={mulN(v, capaProfunda(Z_FLOR))}
          blur={desenfoque(dFlor, foco, 18, 16)}
        >
          <Pieza
            n={`${cfg.apertura.pref}_flor`}
            style={{
              opacity: flAparece,
              transform: `translateY(${(1 - fl) * 320 + flota}px) scale(${0.2 + 0.8 * fl}) rotate(${(1 - fl) * -240}deg)`,
              filter: `drop-shadow(0 0 ${16 + 12 * Math.sin(f / 9)}px rgba(255,214,140,0.6))`,
            }}
          />
        </Plano>
      ) : null}
    </AbsoluteFill>
  );
};

// =====================================================================================================================
// CIERRE ("Coming soon / Chapter II"): hojeo
// =====================================================================================================================
export const HOJAS = 9; // la 0 es la última toma; 1…8 con fotos del episodio
const C_HOJA0 = [8, 42]; // arranca cuando la cámara ya se empezó a alejar (si no, la hoja se le viene encima)
const C_HOJA_DESDE = 20;
const C_HOJA_PASO = 3.4;
const C_HOJA_DURA = 21;
const C_ALEJA = [0, 42];
const C_VUELVE = [40, 84];
const C_FLOR = [46, 90];
const C_TITULO = [52, 90];
const C_CAPITULO = 78;
const C_NOMBRE = 84;
const C_LINEAS = [70, 76]; // renglones de la placa final (R4): entran antes, para que se lean antes de cerrar el libro
const C_BRILLOS = [
  [134, 160],
  [176, 202],
];
const CAM_LIBRO: Camara = {
  x: 330,
  y: 1010,
  dist: 3400,
  yaw: -27,
  pitch: 21,
  roll: -6,
};
const ESPESOR = 2.6; // px entre hoja y hoja
// cierre definitivo (R4): la cámara se aleja para ver el libro mientras la tapa gira y termina de frente a la tapa
const CAM_CERRAR: Camara = { x: 40, y: 990, dist: 3100, yaw: -9, pitch: 13, roll: -2 };
const TAPA_ANCHO = 1110; // la tapa sobresale 30 px de las hojas (26 arriba y abajo)
const TAPA_BORDE = 26;
// un poco más cerca que 1:1: la tapa desborda la pantalla antes de que la cámara frene (R4 v3: al llegar quedaba un
// hilo oscuro en el borde, donde termina la tapa)
const CAM_TAPA: Camara = { x: -TAPA_ANCHO / 2, y: 960, dist: FOCAL * 0.9 };
const C_TAPA_LLEGA = 14; // cuadros que tarda la cámara en quedar de frente a la tapa después de que cierra

const tiempoHoja = (k: number) =>
  k === 0
    ? C_HOJA0
    : [
        C_HOJA_DESDE + (k - 1) * C_HOJA_PASO,
        C_HOJA_DESDE + (k - 1) * C_HOJA_PASO + C_HOJA_DURA,
      ];
const avanceHoja = (f: number, k: number) => {
  const [a, b] = tiempoHoja(k);
  // la primera (la toma) pasa más pareja, para que se lea el giro; las demás, hojeo rápido
  return tramo(
    f,
    a,
    b,
    k === 0 ? Easing.bezier(0.33, 0, 0.45, 1) : Easing.bezier(0.4, 0, 0.3, 1),
  );
};

export const camaraCierre = (f: number): Camara => {
  let c = mezclar(
    CAM_HEROE,
    CAM_LIBRO,
    tramo(f, C_ALEJA[0], C_ALEJA[1], Easing.bezier(0.3, 0, 0.25, 1)),
  );
  const d = tramo(f, C_ALEJA[1] - 8, C_VUELVE[0] + 8);
  c = { ...c, yaw: (c.yaw ?? 0) + 3 * Math.sin(Math.PI * d) };
  return mezclar(
    c,
    CAM_HEROE,
    tramo(f, C_VUELVE[0], C_VUELVE[1], Easing.bezier(0.55, 0, 0.15, 1)),
  );
};

const marcoHoja = (z: number): M4 =>
  ejes([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, z]);
const hojaImg = (cfg: PlacasCfg, k: number) =>
  staticFile(`trabajos/${cfg.recursos}/img/hojas/hoja_${k - 1}.jpg`);
const dorsoImg = (cfg: PlacasCfg, k: number) =>
  staticFile(`trabajos/${cfg.recursos}/img/hojas/dorso_${k % 3}.jpg`);

const Cierre: React.FC<{
  video: string;
  trimVideo: number;
  sub?: { en: string; es: string };
  final?: CierreFinal;
}> = ({ video, trimVideo, sub, final }) => {
  const f = useCurrentFrame();
  const cfg = usePlacas();
  const C = cfg.cierre;
  // cierre definitivo: avance del giro de la tapa (0 abierto → 1 cerrado)
  const pc = final
    ? tramo(f, final.desde, final.desde + final.dura, Easing.bezier(0.5, 0, 0.25, 1))
    : 0;
  let cam = final?.directo ? CAM_HEROE : camaraCierre(f);
  if (final) {
    cam = mezclar(cam, CAM_CERRAR, tramo(f, final.desde - 12, final.desde + final.dura * 0.55));
    cam = mezclar(
      cam,
      CAM_TAPA,
      tramo(f, final.desde + final.dura * 0.4, final.desde + final.dura + C_TAPA_LLEGA, Easing.bezier(0.55, 0, 0.15, 1)),
    );
  }
  const v = vista(cam);
  const plano = mulN(v, capaProfunda(0));
  // placa debajo de todas las hojas
  const fl = tramo(f, C_FLOR[0], C_FLOR[1], Easing.bezier(0.2, 1.25, 0.35, 1));
  const flAparece = tramo(
    f,
    C_FLOR[0],
    C_FLOR[0] + 14,
    Easing.out(Easing.quad),
  );
  // título: se abre desde el centro como un rayo de luz
  const tp = tramo(f, C_TITULO[0], C_TITULO[1], SALE);
  const ancho = tp * 60;
  const pluma = 7 * Math.min(1, tp * 6);
  const mascara =
    tp <= 0
      ? "linear-gradient(transparent, transparent)"
      : `linear-gradient(90deg, transparent ${50 - ancho - pluma}%, black ${50 - ancho}%, black ${50 + ancho}%, transparent ${50 + ancho + pluma}%)`;
  const rayo = interpolate(
    f,
    [C_TITULO[0], C_TITULO[0] + 7, C_TITULO[1]],
    [0, 1, 0],
    clamp,
  );
  const ct = cajaDe(cfg, `${C.pref}_titulo`);
  // libro 3D de la placa
  const volumen = tramo(f, C_VUELVE[0] + 10, C_VUELVE[1]);
  // v9: cuando toma volumen, flota (sube y baja y se mece) y las hojas se mecen despacio, como en la apertura
  const POSE = poseBase(cfg);
  const poseC: PoseLibro = {
    ...POSE,
    aplanar: Math.max(0.001, volumen),
    cy: POSE.cy + Math.sin(f / 19) * 9 * volumen,
    balanceo: Math.sin(f / 27 + 0.6) * 1.6 * volumen,
  };
  const luzC = (0.6 + 0.4 * volumen) * (0.92 + 0.08 * Math.sin(f / 4.3));
  const fuego = 0.35 + 0.65 * volumen;
  const libroTiras = tirasHojas({
    cam,
    pose: poseC,
    hojas: hojasFlotando(f, volumen),
    luz: luzC,
  })
    .sort((a, b) => b.d - a.d)
    .map((t) => t.el);
  // hojas
  const contenido = (k: number, s: number, cara: "frente" | "dorso") => {
    if (cara === "dorso")
      return (
        <div
          style={{
            position: "absolute",
            left: -s,
            top: 0,
            width: ANCHO,
            height: ALTO,
            // eslint-disable-next-line @remotion/no-background-image -- un <img> no se pinta en una tira vista de espaldas (Chrome); las imágenes se precargan con <Img> en el Cierre
            backgroundImage: `url(${dorsoImg(cfg, k)})`,
            backgroundSize: "100% 100%",
          }}
        />
      );
    if (k === 0)
      return (
        <div
          style={{
            position: "absolute",
            left: -s,
            top: 0,
            width: ANCHO,
            height: ALTO,
          }}
        >
          <OffthreadVideo
            src={staticFile(video)}
            trimBefore={trimVideo}
            muted
            style={{ width: ANCHO, height: ALTO }}
          />
          {sub ? (
            <Subtitulo
              texto={sub.en}
              es={sub.es}
              marca={cei}
              desde={-30}
              seco
            />
          ) : null}
        </div>
      );
    return (
      <div
        style={{
          position: "absolute",
          left: -s,
          top: 0,
          width: ANCHO,
          height: ALTO,
          // eslint-disable-next-line @remotion/no-background-image -- un <img> en una tira transformada a veces no se pinta (Chrome); se precargan con <Img>
          backgroundImage: `url(${hojaImg(cfg, k)})`,
          backgroundSize: "100% 100%",
        }}
      />
    );
  };
  const aire: TiraDibujo[] = [];
  const pasadas: React.ReactNode[] = [];
  let sombraPila = 0;
  let sombraIzq = 0;
  let arriba = HOJAS; // primera hoja todavía quieta (la de arriba de la pila derecha)
  for (let k = 0; k < HOJAS; k++) {
    const p = final?.directo ? 1 : avanceHoja(f, k);
    if (p <= 0) {
      arriba = Math.min(arriba, k);
      continue;
    }
    const zPila = (HOJAS - k) * ESPESOR;
    const zIzq = (k + 1) * ESPESOR;
    if (p >= 1) {
      // ya pasó: queda en la pila izquierda, dada vuelta (se ve el dorso)
      pasadas.push(
        <Plano key={`h${k}`} m={mulN(v, marcoHoja(zIzq), ESPEJO_X)}>
          {contenido(k, 0, "dorso")}
        </Plano>,
      );
      continue;
    }
    sombraPila = Math.max(
      sombraPila,
      0.45 * Math.sin(Math.PI * Math.min(1, p * 1.25)),
    );
    if (p > 0.5) sombraIzq = Math.max(sombraIzq, 0.32 * Math.sin(Math.PI * p));
    aire.push(
      ...tirasDeHoja({
        clave: `h${k}`,
        cam,
        marco: marcoHoja(zPila + (zIzq - zPila) * p),
        ejeU: [1, 0, 0],
        ejeW: [0, 0, 1],
        ancho: ANCHO,
        vDesde: 0,
        alto: ALTO,
        n: k === 0 ? 18 : 22,
        theta: Math.PI * p,
        curva: 1.25 * Math.sin(Math.PI * Math.min(1, p * 1.15)),
        frente: (s) => contenido(k, s, "frente"),
        dorso: (s) => contenido(k, s, "dorso"),
      }),
    );
  }
  const flor = (
    <Pieza
      n={`${C.pref}_flor`}
      style={{
        opacity: flAparece,
        transform: `translateY(${(1 - fl) * 260 + Math.sin(f / 17) * 7 * fl}px) scale(${0.25 + 0.75 * fl}) rotate(${(1 - fl) * 200 + Math.sin(f / 31) * 3}deg)`,
        filter: `drop-shadow(0 0 ${16 + 12 * Math.sin(f / 9)}px rgba(255,214,140,0.6))`,
      }}
    />
  );
  // la placa: la última "página"
  const placa = (
    <>
      <Pieza n={`${C.pref}_fondo`} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          WebkitMaskImage: mascara,
          maskImage: mascara,
          filter: `blur(${((1 - tp) * 6).toFixed(2)}px)`,
        }}
      >
        <Pieza
          n={`${C.pref}_titulo`}
          style={{
            transform: `scale(${0.95 + 0.05 * tp})`,
            transformOrigin: "540px 600px",
          }}
        />
      </div>
      {rayo > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 540 - 90,
            top: ct.y - 120,
            width: 180,
            height: ct.h + 240,
            background:
              "radial-gradient(ellipse at center, rgba(255,240,200,0.95) 0%, rgba(255,214,140,0.45) 30%, rgba(255,214,140,0) 70%)",
            opacity: rayo,
            transform: `scaleX(${0.4 + 3 * tp})`,
            mixBlendMode: "screen",
          }}
        />
      ) : null}
      {C_BRILLOS.map(([a, b], i) => {
        const p = interpolate(f, [a, b], [0, 1], clamp);
        if (p <= 0 || p >= 1 || pc > 0) return null;
        const c = p * 160 - 30;
        const m = `linear-gradient(100deg, transparent ${c - 10}%, black ${c}%, transparent ${c + 10}%)`;
        return (
          <Pieza
            key={i}
            n={`${C.pref}_titulo`}
            style={{
              filter: "brightness(1.9)",
              WebkitMaskImage: m,
              maskImage: m,
              opacity: 0.8,
            }}
          />
        );
      })}
      {C.lineas ? (
        C.lineas.map((l, i) => (
          <TextoLinea
            key={i}
            texto={l.texto}
            f={f}
            desde={C_LINEAS[Math.min(i, C_LINEAS.length - 1)]}
            y={l.y}
            peso={l.peso}
            tam={l.tam}
            modo="abre"
          />
        ))
      ) : (
        <>
          <TextoLinea
            texto={C.capitulo}
            f={f}
            desde={C_CAPITULO}
            y={C.y}
            peso={300}
            tam={36}
            modo="abre"
          />
          <TextoLinea
            texto={C.nombre}
            f={f}
            desde={C_NOMBRE}
            y={C.y + 72}
            peso={800}
            tam={60}
            modo="abre"
          />
        </>
      )}
      {C.sinLibro ? flor : null}
    </>
  );
  // lo que lleva la última página: la placa o, en el cierre directo, la última toma (con su subtítulo)
  const pagina = final?.directo ? contenido(0, 0, "frente") : placa;
  // cierre definitivo: la tapa de atrás, con la placa encima, gira sobre el lomo y cae sobre las hojas pasadas
  if (final && pc > 0) {
    const zArriba = (HOJAS + 1) * ESPESOR + 2;
    if (pc > 0.5) sombraIzq = Math.max(sombraIzq, 0.4 * Math.sin(Math.PI * pc));
    aire.push(
      ...tirasDeHoja({
        clave: "tapa",
        cam,
        marco: marcoHoja(zArriba * pc),
        ejeU: [1, 0, 0],
        ejeW: [0, 0, 1],
        ancho: TAPA_ANCHO,
        vDesde: -TAPA_BORDE,
        alto: ALTO + 2 * TAPA_BORDE,
        n: 6,
        theta: Math.PI * pc,
        curva: 0,
        frente: (s) => (
          <div
            style={{
              position: "absolute",
              left: -s,
              top: 0,
              width: TAPA_ANCHO,
              height: ALTO + 2 * TAPA_BORDE,
              background: "#4a0b16",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                top: TAPA_BORDE,
                width: ANCHO,
                height: ALTO,
                overflow: "hidden",
              }}
            >
              {pagina}
            </div>
          </div>
        ),
        // la tapa por fuera: color liso con la flor dorada en el centro (se ve espejada: el dibujo es simétrico)
        dorso: (s) => (
          <div
            style={{
              position: "absolute",
              left: -s,
              top: 0,
              width: TAPA_ANCHO,
              height: ALTO + 2 * TAPA_BORDE,
              background: final.color,
            }}
          >
            <Img
              src={imgDe(cfg, `${C.pref}_flor`)}
              style={{
                position: "absolute",
                left: TAPA_ANCHO / 2 - 150,
                top: TAPA_BORDE + 960 - 150,
                width: 300,
                height: 300,
                objectFit: "contain",
              }}
            />
          </div>
        ),
      }),
    );
  }
  aire.sort((a, b) => b.d - a.d);
  // la tapa ya cerró y la cámara quedó de frente: color liso (lo que sigue va encima)
  if (final && f >= final.desde + final.dura + C_TAPA_LLEGA + 10)
    return <AbsoluteFill style={{ background: final.color }} />;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* precarga de los dorsos (van como imagen de fondo en las tiras: así el render espera a que estén) */}
      {[0, 1, 2].map((k) => (
        <Img
          key={k}
          src={dorsoImg(cfg, k)}
          style={{ position: "absolute", width: 4, height: 4, opacity: 0 }}
        />
      ))}
      {Array.from({ length: HOJAS - 1 }, (_, k) => (
        <Img
          key={`h${k}`}
          src={hojaImg(cfg, k + 1)}
          style={{ position: "absolute", width: 4, height: 4, opacity: 0 }}
        />
      ))}
      {/* el ambiente (se ve cuando la cámara se aleja) */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 45% 50%, #1a2556 0%, #0b1330 55%, #04070f 100%)",
        }}
      />
      {/* tapas del libro (bordó), debajo de las hojas */}
      <Plano m={plano}>
        <div
          style={{
            position: "absolute",
            left: -1110,
            top: -26,
            width: pc > 0 ? 1122 : 2220,
            height: ALTO + 52,
            borderRadius: 14,
            background:
              "linear-gradient(90deg, #4a0b16 0%, #7d1526 46%, #3a0710 50%, #7d1526 54%, #4a0b16 100%)",
            boxShadow: "0 40px 120px rgba(0,0,0,0.6)",
          }}
        />
      </Plano>
      {/* la placa: la última "página" (cuando el libro se cierra va en la tapa que gira) */}
      <Filtros f={f} id={C.pref} paginas={6} />
      {pc > 0 ? null : <Plano m={plano}>{pagina}</Plano>}
      {/* el libro 3D de la placa: plano (como impreso) mientras la placa es una hoja; toma volumen y hojea cuando la
          cámara vuelve de frente */}
      {C.sinLibro ? null : (
        <>
          <CuerpoLibro cam={cam} pose={poseC} luz={luzC} />
          <Llama pref={C.pref} f={f} cam={cam} pose={poseC} nivel={fuego} />
          {libroTiras}
          {/* la flor va encima del libro */}
          <Plano m={plano}>{flor}</Plano>
        </>
      )}
      {/* hojas que todavía esperan en la pila derecha (de abajo hacia arriba) */}
      {Array.from({ length: HOJAS }, (_, j) => {
        const k = HOJAS - 1 - j;
        if (k < arriba) return null;
        return (
          <Plano key={`p${k}`} m={mulN(v, marcoHoja((HOJAS - k) * ESPESOR))}>
            {contenido(k, 0, "frente")}
          </Plano>
        );
      })}
      {/* sombra de la hoja que pasa sobre la pila */}
      {sombraPila > 0.01 ? (
        <Plano
          m={mulN(
            v,
            marcoHoja((HOJAS - Math.min(arriba, HOJAS - 1)) * ESPESOR + 0.5),
          )}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(90deg, rgba(30,15,5,${sombraPila.toFixed(3)}) 0%, rgba(30,15,5,${(sombraPila * 0.5).toFixed(3)}) 35%, rgba(30,15,5,0) 75%)`,
            }}
          />
        </Plano>
      ) : null}
      {pasadas}
      {sombraIzq > 0.01 ? (
        <Plano m={mulN(v, marcoHoja(HOJAS * ESPESOR + 1))}>
          <div
            style={{
              position: "absolute",
              left: -ANCHO,
              top: 0,
              width: ANCHO,
              height: ALTO,
              background: `linear-gradient(270deg, rgba(30,15,5,${sombraIzq.toFixed(3)}) 0%, rgba(30,15,5,0) 60%)`,
            }}
          />
        </Plano>
      ) : null}
      {aire.map((t) => t.el)}
    </AbsoluteFill>
  );
};

// =====================================================================================================================
// Composición completa
// =====================================================================================================================
export type ReelR1LibroProps = ReelR1Props & {
  cierreDesde: number; // cuadro del reel (línea nueva) en que la última toma empieza a darse vuelta como hoja
  // sin sfx: apertura y cierre sin efectos de sonido (R1 v9, pedido del 2026-11-24)
  sfx?: { magia: string; whoosh: string; hoja: string };
  placas?: PlacasCfg; // por defecto las del R1 (Chapter I → Coming soon Chapter II)
  // 2026-11-25: versión sin la apertura (el reel arranca en el cuadro 0, a pantalla completa; el cierre queda igual)
  sinApertura?: boolean;
  cierreFinal?: CierreFinal; // R4: el libro se cierra definitivamente después de la placa
};

const inicioReel = (p: ReelR1LibroProps) => (p.sinApertura ? 0 : INICIO_REEL);

export const duracionR1Libro = (p: ReelR1LibroProps) =>
  inicioReel(p) + (p.finAudio ?? p.finVideo);

const VOL_HOJA = Array.from(
  { length: 12 },
  (_, i) => 0.35 + 0.15 * random(`hv-${i}`),
);
const VEL_HOJA = Array.from(
  { length: 12 },
  (_, i) => 0.85 + 0.35 * random(`hp-${i}`),
);

export const ReelR1Libro: React.FC<ReelR1LibroProps> = (p) => {
  const f = useCurrentFrame();
  const inicio = inicioReel(p);
  const fc = f - inicio - p.cierreDesde;
  // apertura: la primera toma está impresa en la página derecha del libro 3D (debajo de la última hoja); la cámara
  // entra a su plano y en el último cuadro de la apertura coincide exacto con la pantalla
  const enLibro = !p.sinApertura && f < APERTURA_DURA;
  const sombraPagina = enLibro ? 0.35 * (1 - entradaApertura(f)) : 0;
  const sfx = p.sfx;
  const sub = p.subtitulos.find(
    (s) => s.desde <= p.cierreDesde && s.hasta > p.cierreDesde,
  );
  return (
    <PlacasCtx.Provider value={p.placas ?? PLACAS_R1}>
      <AbsoluteFill style={{ background: "black" }}>
        {p.sinApertura ? null : (
          <Sequence durationInFrames={APERTURA_DURA}>
            <AperturaFondo />
          </Sequence>
        )}
        <Sequence from={inicio}>
          <AbsoluteFill
            style={{
              transformOrigin: "0 0",
              transform: enLibro
                ? css(matrizVideoApertura(f, p.placas ?? PLACAS_R1))
                : undefined,
              opacity: fc >= 0 ? 0 : 1,
              overflow: "hidden",
            }}
          >
            <ReelR1 {...p} transparente />
            {sombraPagina > 0.005 ? (
              <AbsoluteFill
                style={{
                  background: `radial-gradient(ellipse at 15% 50%, rgba(255,214,130,${(sombraPagina * 0.8).toFixed(3)}) 0%, rgba(30,15,0,${sombraPagina.toFixed(3)}) 100%)`,
                }}
              />
            ) : null}
          </AbsoluteFill>
        </Sequence>
        {p.sinApertura ? null : (
          <Sequence durationInFrames={APERTURA_DURA}>
            <AperturaFrente />
          </Sequence>
        )}
        <Sequence from={inicio + p.cierreDesde}>
          <Cierre
            video={p.video}
            trimVideo={p.recorte + p.cierreDesde}
            sub={sub}
            final={p.cierreFinal}
          />
        </Sequence>
        {/* efectos de sonido */}
        {sfx ? (
          <>
            <Sequence from={6}>
              <Audio src={staticFile(sfx.magia)} volume={0.5} />
            </Sequence>
            <Sequence from={A_TITULO[0] - 4}>
              <Audio
                src={staticFile(sfx.magia)}
                volume={0.32}
                playbackRate={1.15}
              />
            </Sequence>
            <Sequence from={A_ENTRA[0] + 10}>
              <Audio
                src={staticFile(sfx.whoosh)}
                volume={0.35}
                playbackRate={0.8}
              />
            </Sequence>
            {A_PASAN.map((h, i) => (
              <Sequence key={`ap${i}`} from={h.desde + 2}>
                <Audio
                  src={staticFile(sfx.hoja)}
                  volume={() => 0.4 + 0.1 * VOL_HOJA[i]}
                  playbackRate={VEL_HOJA[i]}
                />
              </Sequence>
            ))}
            <Sequence from={A_FINAL.desde + 2}>
              <Audio
                src={staticFile(sfx.hoja)}
                volume={0.6}
                playbackRate={0.85}
              />
            </Sequence>
            {Array.from({ length: HOJAS }, (_, k) => (
              <Sequence
                key={k}
                from={Math.round(
                  inicio + p.cierreDesde + tiempoHoja(k)[0] + 2,
                )}
              >
                <Audio
                  src={staticFile(sfx.hoja)}
                  volume={() => VOL_HOJA[k]}
                  playbackRate={VEL_HOJA[k]}
                />
              </Sequence>
            ))}
            <Sequence from={inicio + p.cierreDesde + C_ALEJA[0]}>
              <Audio
                src={staticFile(sfx.whoosh)}
                volume={0.25}
                playbackRate={0.75}
              />
            </Sequence>
            <Sequence from={inicio + p.cierreDesde + C_TITULO[0] - 4}>
              <Audio src={staticFile(sfx.magia)} volume={0.4} />
            </Sequence>
          </>
        ) : null}
      </AbsoluteFill>
    </PlacasCtx.Provider>
  );
};
