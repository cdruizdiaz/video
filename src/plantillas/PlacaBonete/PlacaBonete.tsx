// Plantilla "PlacaBonete": placa de cierre de los reels de Bonete (2026-11-18). Muda, 9:16.
// Idea: "el bonete se posa". El logo tiene un triángulo rojo lleno y su eco en contorno, corrido arriba a la
// derecha; la animación cuenta ese gesto:
//  1. de fondo, un triángulo gigante (el mismo contorno del logo) se dibuja apenas visible y su eco rojo se
//     separa de él como en el logo, en grande;
//  2. las letras b·o·n·e·t·e suben desde la línea de base, una tras otra;
//  3. el contorno del triángulo se dibuja y el triángulo rojo baja desde él hasta su lugar (se "posa");
//  4. el punto final se dibuja y late una vez;
//  5. el eslogan "TU SALÓN EN LA NUBE" se abre desde el centro y se enfoca;
//  6. quieta (con una deriva mínima de todo el bloque).
// Colores por props (fondo azul o blanco).
import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  CONTORNO_DESPLAZA,
  CONTORNO_GROSOR,
  ESLOGAN,
  LETRAS,
  LOGO_VIEWBOX,
  PUNTO,
  TRIANGULO,
  TRIANGULO_CONTORNO,
} from "../../marcas/bonete/logo";
import { bonete } from "../../marcas/bonete/marca";

// ---------- Duración y tiempos (frames a 30 fps) ----------
export const DURACION_PLACA = 105; // 3,5 s; quieta desde ~2,2 s
const FONDO_DIBUJO = [0, 40] as const; // el triángulo gigante se dibuja
const FONDO_ECO = [16, 62] as const; // su eco rojo se separa
const LETRA_INICIO = 4;
const LETRA_DESFASE = 3; // frames entre letra y letra
const LETRA_DURA = 22;
const LETRA_SUBE = 120; // unidades del logo que sube cada letra (la b mide ~122)
const LETRA_DESENFOQUE = 6; // px al empezar
const CONTORNO_DIBUJO = [12, 34] as const;
const TRIANGULO_BAJA = [28, 50] as const; // el triángulo rojo baja desde el contorno y se posa
const TRIANGULO_ESCALA_INICIAL = 0.72;
const PUNTO_DIBUJO = [24, 38] as const;
const PUNTO_LATIDO = [36, 50] as const;
const PUNTO_LATIDO_ESCALA = 0.22; // cuánto crece el punto en el latido
const ESLOGAN_ABRE = [44, 66] as const;
const ESLOGAN_SUBE = 8; // unidades del logo
const ESLOGAN_DESENFOQUE = 8; // px
const DERIVA = [0, 80] as const; // todo el bloque se acerca apenas mientras entra
const DERIVA_ESCALA = 0.035;

// ---------- Geometría (lienzo 1080×1920) ----------
const ANCHO_EN_PANTALLA = 760; // px del logo
const K = ANCHO_EN_PANTALLA / LOGO_VIEWBOX.ancho;
const ALTO_BLOQUE = ESLOGAN.y + ESLOGAN.alto; // logo + eslogan, en unidades del logo
const BLOQUE_CENTRO_Y = 940; // centro vertical del bloque en 1920
const BASE_LETRAS = 185.5; // línea de base de las letras (donde se recortan al subir)
const TRIANGULO_CENTRO = { x: 108.9, y: 49 }; // centro del triángulo rojo
const FONDO_ESCALA = 15; // el triángulo gigante: 15 veces el del logo (~1240 px de ancho)
const FONDO_CENTRO_Y = 900; // px
const FONDO_GIRO = [-7, -3] as const; // grados, a lo largo de toda la placa
const FONDO_GROSOR = 3; // px en pantalla

const EASE = bonete.ease; // cubic-bezier(.16, 1, .3, 1): arranca rápido y se posa despacio
const DIBUJO_EASE = Easing.inOut(Easing.cubic);
const POSA_EASE = Easing.bezier(0.34, 1.32, 0.64, 1); // con un rebote mínimo
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const p = (
  f: number,
  [a, b]: readonly [number, number],
  easing: (t: number) => number = EASE,
) => interpolate(f, [a, b], [0, 1], { ...clamp, easing });

export type PlacaBoneteProps = {
  fondo: string;
  tinta: string; // letras, contorno, punto y eslogan
  rojo: string; // triángulo lleno
  fondoOpacidad: number; // del triángulo gigante (tinta)
  ecoOpacidad: number; // de su eco (rojo)
};

export const PlacaBonete: React.FC<PlacaBoneteProps> = ({
  fondo,
  tinta,
  rojo,
  fondoOpacidad,
  ecoOpacidad,
}) => {
  const f = useCurrentFrame();

  // ---- fondo: triángulo gigante + eco ----
  const dibujoFondo = p(f, FONDO_DIBUJO, DIBUJO_EASE);
  const eco = p(f, FONDO_ECO);
  const giro = interpolate(
    f,
    [0, DURACION_PLACA],
    [FONDO_GIRO[0], FONDO_GIRO[1]],
    { ...clamp, easing: Easing.out(Easing.quad) },
  );
  const fondoTriangulo = (color: string, opacidad: number, t: number) => (
    <path
      d={TRIANGULO_CONTORNO}
      fill="none"
      stroke={color}
      strokeOpacity={opacidad}
      strokeWidth={FONDO_GROSOR / FONDO_ESCALA}
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={`${t} 2`}
    />
  );

  // ---- logo ----
  const deriva = 1 - DERIVA_ESCALA * (1 - p(f, DERIVA));
  const x0 = (1080 - ANCHO_EN_PANTALLA) / 2;
  const y0 = BLOQUE_CENTRO_Y - (ALTO_BLOQUE * K) / 2;

  const letra = (i: number) =>
    p(f, [
      LETRA_INICIO + i * LETRA_DESFASE,
      LETRA_INICIO + i * LETRA_DESFASE + LETRA_DURA,
    ]);

  const contorno = p(f, CONTORNO_DIBUJO, DIBUJO_EASE);
  const baja = p(f, TRIANGULO_BAJA, POSA_EASE);
  const apareceTri = p(f, [TRIANGULO_BAJA[0], TRIANGULO_BAJA[0] + 8]);
  const escTri =
    TRIANGULO_ESCALA_INICIAL + (1 - TRIANGULO_ESCALA_INICIAL) * baja;
  const dxTri = CONTORNO_DESPLAZA.x * (1 - baja);
  const dyTri = CONTORNO_DESPLAZA.y * (1 - baja);

  const punto = p(f, PUNTO_DIBUJO, DIBUJO_EASE);
  const latido = p(f, PUNTO_LATIDO, Easing.linear);
  const escPunto = 1 + PUNTO_LATIDO_ESCALA * Math.sin(Math.PI * latido);
  const pcx = PUNTO.x + PUNTO.lado / 2;
  const pcy = PUNTO.y + PUNTO.lado / 2;

  const abre = p(f, ESLOGAN_ABRE);
  const mitad = (ESLOGAN.ancho / 2) * abre;
  const ecx = ESLOGAN.x + ESLOGAN.ancho / 2;

  return (
    <AbsoluteFill style={{ background: fondo }}>
      {/* triángulo gigante de fondo, centrado detrás del logo */}
      <svg
        width={1080}
        height={1920}
        style={{ position: "absolute", inset: 0 }}
        viewBox="0 0 1080 1920"
      >
        <g
          transform={`translate(540 ${FONDO_CENTRO_Y}) rotate(${giro}) scale(${FONDO_ESCALA}) translate(${-121.5} ${-41})`}
        >
          <g
            transform={`translate(${-CONTORNO_DESPLAZA.x * eco} ${-CONTORNO_DESPLAZA.y * eco})`}
          >
            {fondoTriangulo(rojo, ecoOpacidad * eco, dibujoFondo)}
          </g>
          {fondoTriangulo(tinta, fondoOpacidad, dibujoFondo)}
        </g>
      </svg>

      <svg
        viewBox={`0 0 ${LOGO_VIEWBOX.ancho} ${ALTO_BLOQUE + 2}`}
        width={ANCHO_EN_PANTALLA}
        height={(ALTO_BLOQUE + 2) * K}
        style={{
          position: "absolute",
          left: x0,
          top: y0,
          overflow: "visible",
          transform: `scale(${deriva})`,
          transformOrigin: "50% 50%",
        }}
      >
        <defs>
          <clipPath id="bonete-base">
            <rect x={-20} y={-200} width={LOGO_VIEWBOX.ancho + 40} height={200 + BASE_LETRAS} />
          </clipPath>
          <mask
            id="bonete-eslogan"
            maskUnits="userSpaceOnUse"
            x={ESLOGAN.x - 10}
            y={ESLOGAN.y - 10}
            width={ESLOGAN.ancho + 20}
            height={ESLOGAN.alto + 20}
          >
            <image
              href={staticFile(ESLOGAN.archivo)}
              x={ESLOGAN.x}
              y={ESLOGAN.y}
              width={ESLOGAN.ancho}
              height={ESLOGAN.alto}
            />
          </mask>
          <clipPath id="bonete-abre">
            <rect
              x={ecx - mitad}
              y={ESLOGAN.y - 20}
              width={mitad * 2}
              height={ESLOGAN.alto + 40}
            />
          </clipPath>
        </defs>

        {/* letras: suben desde la línea de base */}
        <g clipPath="url(#bonete-base)">
          {LETRAS.map((l, i) => {
            const t = letra(i);
            return (
              <path
                key={l.id}
                d={l.d}
                fill={tinta}
                transform={`translate(0 ${(1 - t) * LETRA_SUBE})`}
                style={{ filter: `blur(${(1 - t) * LETRA_DESENFOQUE}px)` }}
              />
            );
          })}
        </g>

        {/* punto final: se dibuja y late una vez */}
        <g
          transform={`translate(${pcx} ${pcy}) scale(${escPunto}) translate(${-pcx} ${-pcy})`}
        >
          {punto > 0 ? (
            <rect
              x={PUNTO.x}
              y={PUNTO.y}
              width={PUNTO.lado}
              height={PUNTO.lado}
              rx={PUNTO.radio}
              fill="none"
              stroke={tinta}
              strokeWidth={PUNTO.grosor}
              pathLength={1}
              strokeDasharray={`${punto} 2`}
            />
          ) : null}
        </g>

        {/* triángulo rojo: baja desde el contorno y se posa */}
        <g
          opacity={apareceTri}
          transform={`translate(${dxTri} ${dyTri}) translate(${TRIANGULO_CENTRO.x} ${TRIANGULO_CENTRO.y}) scale(${escTri}) translate(${-TRIANGULO_CENTRO.x} ${-TRIANGULO_CENTRO.y})`}
        >
          <path d={TRIANGULO} fill={rojo} />
        </g>

        {/* contorno del triángulo: se dibuja (encima del rojo, como en el logo) */}
        {contorno > 0 ? (
          <path
            d={TRIANGULO_CONTORNO}
            fill="none"
            stroke={tinta}
            strokeWidth={CONTORNO_GROSOR}
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={`${contorno} 2`}
          />
        ) : null}

        {/* eslogan: se abre desde el centro y se enfoca */}
        <g
          clipPath="url(#bonete-abre)"
          transform={`translate(0 ${(1 - abre) * ESLOGAN_SUBE})`}
          style={{ filter: `blur(${(1 - abre) * ESLOGAN_DESENFOQUE}px)` }}
          opacity={abre}
        >
          <rect
            x={ESLOGAN.x}
            y={ESLOGAN.y}
            width={ESLOGAN.ancho}
            height={ESLOGAN.alto}
            fill={tinta}
            mask="url(#bonete-eslogan)"
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
