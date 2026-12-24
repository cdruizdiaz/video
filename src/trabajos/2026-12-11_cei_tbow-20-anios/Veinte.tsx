// Cierre "20 years of CEI" para el último reel de The book of wishes (2026-12-11). Dos diseños:
//  A "Collage": las fotos caen una por una hasta cubrir la pantalla; después el azul royal las tapa
//    y queda un "20" calado (New Spirit Heavy) con las fotos adentro y un contorno dorado que se dibuja.
//  B "Muro": tres columnas de fotos entran y se deslizan; el vino las tapa mientras un trazo grueso
//    escribe el "20" y deja ver las fotos solo dentro del trazo.
// Debajo, "years of" + una palabra que rota (CEI → learning → love → …).
import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { PALETA_CEI } from "../../marcas/cei/marca";
import { cargarFuentesCei, FILSON, NEW_SPIRIT } from "../../marcas/cei/fuentes";

cargarFuentesCei();

const ID = "2026-12-11_cei_tbow-20-anios";
const W = 1080;
const H = 1920;
const DORADO = "#d9b25f";
const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type Foto = { archivo: string; ancho: number; alto: number };
export type VeinteProps = {
  fotos: Foto[];
  palabras: string[]; // la primera entra con "years of"; las siguientes rotan
  cambios: number[]; // cuadro en que entra cada palabra (mismo largo que palabras)
};

// ---------- tiempos comunes ----------
const VEINTE_DESDE = 96; // empieza a formarse el 20
const VEINTE_HASTA = 160;
const TRANS_PALABRA = 12; // cuadros que dura el cambio de palabra

const src = (f: Foto) => staticFile(`trabajos/${ID}/img/${f.archivo}`);

// palabra visible y la anterior en el cuadro f
const palabraEn = (f: number, cambios: number[]) => {
  let i = -1;
  cambios.forEach((c, k) => {
    if (f >= c) i = k;
  });
  return i;
};

// =====================================================================
// Diseño A — collage que cae + "20" calado
// =====================================================================
const A_COLS = [170, 450, 720, 960];
const A_FILAS = 9;
const A_PASO_Y = 225;
const A_ANCHO = 380;
const A_CADENCIA = 2.5; // cuadros entre foto y foto
const A_TAM_20 = 680;
const A_BASE_20 = 1110; // línea de base del "20"
const A_Y_YEARS = 1250;
const A_LARGO_CONTORNO = 4200; // px, más que el perímetro de cada dígito (el trazo del texto se corta por glifo)
const A_Y_PALABRA = 1395;

const FotoCollage: React.FC<{ foto: Foto; x: number; y: number; rot: number; entra: number }> = ({ foto, x, y, rot, entra }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - entra, fps, config: { damping: 13, stiffness: 150, mass: 0.7 } });
  if (f < entra) return null;
  const alto = (A_ANCHO * foto.alto) / foto.ancho;
  const escala = interpolate(s, [0, 1], [1.6, 1], CL);
  const giro = rot + interpolate(s, [0, 1], [rot > 0 ? 14 : -14, 0], CL);
  return (
    <div
      style={{
        position: "absolute",
        left: x - A_ANCHO / 2,
        top: y - alto / 2,
        width: A_ANCHO,
        height: alto,
        transform: `scale(${escala}) rotate(${giro}deg)`,
        opacity: interpolate(s, [0, 0.25], [0, 1], CL),
        border: `7px solid ${PALETA_CEI.hueso}`,
        boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
        overflow: "hidden",
        background: PALETA_CEI.hueso,
      }}
    >
      <Img src={src(foto)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
};

export const VeinteCollage: React.FC<VeinteProps> = ({ fotos, palabras, cambios }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lugares = React.useMemo(() => {
    const l: { x: number; y: number; rot: number; foto: Foto; orden: number }[] = [];
    let k = 0;
    for (let fila = 0; fila < A_FILAS; fila++) {
      A_COLS.forEach((cx, c) => {
        const sem = `a${fila}-${c}`;
        l.push({
          x: cx + (random(sem + "x") - 0.5) * 70 + (fila % 2 ? 30 : -30),
          y: 110 + fila * A_PASO_Y + (random(sem + "y") - 0.5) * 60,
          rot: (random(sem + "r") - 0.5) * 16,
          foto: fotos[Math.floor((k * fotos.length) / (A_FILAS * A_COLS.length)) % fotos.length],
          orden: random(sem + "o"),
        });
        k++;
      });
    }
    const orden = [...l].sort((a, b) => a.orden - b.orden);
    return orden.map((p, i) => ({ ...p, entra: Math.round(i * A_CADENCIA) }));
  }, [fotos]);

  // el "20": el azul tapa todo menos el número, que se achica hasta su lugar
  const s20 = spring({ frame: f - VEINTE_DESDE, fps, config: { damping: 18, stiffness: 70 } });
  const tapa = interpolate(f, [VEINTE_DESDE, VEINTE_DESDE + 22], [0, 0.95], CL);
  const escala20 = interpolate(s20, [0, 1], [2.4, 1], CL);
  const contorno = interpolate(f, [VEINTE_DESDE + 24, VEINTE_HASTA], [1, 0], { ...CL, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const zoom = interpolate(f, [0, 450], [1.06, 1], CL);
  const t20 = `translate(${W / 2} ${A_BASE_20 - A_TAM_20 * 0.35}) scale(${escala20}) translate(${-W / 2} ${-(A_BASE_20 - A_TAM_20 * 0.35)})`;
  const texto20 = (extra: React.SVGProps<SVGTextElement>) => (
    <text
      x={W / 2}
      y={A_BASE_20}
      textAnchor="middle"
      fontFamily={`"${NEW_SPIRIT}"`}
      fontWeight={900}
      fontSize={A_TAM_20}
      letterSpacing={14}
      {...extra}
    >
      20
    </text>
  );

  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, #16477a 0%, ${PALETA_CEI.royal} 55%, ${PALETA_CEI.carbon} 100%)` }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        {lugares.map((p, i) => (
          <FotoCollage key={i} foto={p.foto} x={p.x} y={p.y} rot={p.rot} entra={p.entra} />
        ))}
      </AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <mask id="calado20">
            <rect width={W} height={H} fill="white" />
            <g transform={t20}>{texto20({ fill: "black" })}</g>
          </mask>
          <radialGradient id="tapaA" cx="50%" cy="42%" r="75%">
            <stop offset="0%" stopColor="#123e6b" />
            <stop offset="60%" stopColor={PALETA_CEI.royal} />
            <stop offset="100%" stopColor={PALETA_CEI.carbon} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#tapaA)" opacity={tapa} mask="url(#calado20)" />
        {f >= VEINTE_DESDE + 24 && (
          <g transform={t20}>
            {texto20({
              fill: "none",
              stroke: DORADO,
              strokeWidth: 8,
              strokeLinejoin: "round",
              strokeDasharray: `${A_LARGO_CONTORNO} ${A_LARGO_CONTORNO}`,
              strokeDashoffset: contorno * A_LARGO_CONTORNO,
            } as React.SVGProps<SVGTextElement>)}
          </g>
        )}
      </svg>
      <TextoSlot palabras={palabras} cambios={cambios} yYears={A_Y_YEARS} yPalabra={A_Y_PALABRA} />
    </AbsoluteFill>
  );
};

// "years of" sube con desenfoque; la palabra cambia como un rodillo (la vieja sube, la nueva entra de abajo)
const TextoSlot: React.FC<{ palabras: string[]; cambios: number[]; yYears: number; yPalabra: number }> = ({ palabras, cambios, yYears, yPalabra }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = cambios[0];
  if (f < entra) return null;
  const s = spring({ frame: f - entra, fps, config: { damping: 16, stiffness: 90 } });
  const i = palabraEn(f, cambios);
  const t = interpolate(f - cambios[i], [0, TRANS_PALABRA], [0, 1], { ...CL, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const palabra = (texto: string, y: number, blur: number, op: number) => (
    <div
      style={{
        position: "absolute",
        width: "100%",
        textAlign: "center",
        transform: `translateY(${y}px)`,
        filter: `blur(${blur}px)`,
        opacity: op,
        fontFamily: `"${NEW_SPIRIT}"`,
        fontWeight: 700,
        fontSize: 150,
        lineHeight: "190px",
        color: PALETA_CEI.agosto,
      }}
    >
      {texto}
    </div>
  );
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: yYears - 50,
          width: "100%",
          textAlign: "center",
          fontFamily: `"${FILSON}"`,
          fontWeight: 500,
          fontSize: 76,
          letterSpacing: 6,
          color: PALETA_CEI.hueso,
          opacity: s,
          transform: `translateY(${(1 - s) * 40}px)`,
          filter: `blur(${(1 - s) * 10}px)`,
        }}
      >
        years of
      </div>
      <div style={{ position: "absolute", top: yPalabra - 95, height: 190, width: "100%", overflow: "hidden" }}>
        {i === 0
          ? palabra(palabras[0], (1 - s) * 120, (1 - s) * 10, s)
          : (
            <>
              {palabra(palabras[i - 1], -t * 90, t * 10, interpolate(t, [0, 0.6], [1, 0], CL))}
              {palabra(palabras[i], (1 - t) * 190, (1 - t) * 8, t)}
            </>
          )}
      </div>
    </>
  );
};

// =====================================================================
// Diseño B — muro de fotos + "20" escrito con un trazo
// =====================================================================
const B_COL_ANCHO = 340;
const B_GAP = 16;
const B_VEL = 2.2; // px por cuadro del deslizamiento
const B_TRAZO = 150;
const B_BORDE = 6;
const B_ESCRIBE_DESDE = 104;
const B_ESCRIBE_HASTA = 168;
const B_Y_YEARS = 1300;
const B_Y_PALABRA = 1430;
// centro de cada trazo del "20" (el 2 de un solo gesto; el 0 una elipse que arranca arriba)
const B_DOS = "M 215 650 C 225 560 310 505 390 505 C 480 505 545 565 540 655 C 535 760 430 850 225 1090 L 545 1090";
const B_CERO = "M 730 515 A 155 290 0 0 0 730 1095 A 155 290 0 0 0 730 515";

const ColumnaMuro: React.FC<{ fotos: Foto[]; x: number; sentido: 1 | -1; entra: number }> = ({ fotos, x, sentido, entra }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - entra, fps, config: { damping: 20, stiffness: 60 } });
  const altos = fotos.map((p) => (B_COL_ANCHO * p.alto) / p.ancho);
  const total = altos.reduce((a, b) => a + b + B_GAP, 0);
  const desliz = ((f * B_VEL * sentido) % total + total) % total;
  const entrada = (1 - s) * H * 1.1 * -sentido;
  let y = -total + desliz + entrada;
  const items: React.ReactNode[] = [];
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    fotos.forEach((p, i) => {
      items.push(
        <div key={`${vuelta}-${i}`} style={{ position: "absolute", left: x, top: y, width: B_COL_ANCHO, height: altos[i], borderRadius: 18, overflow: "hidden" }}>
          <Img src={src(p)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>,
      );
      y += altos[i] + B_GAP;
    });
  }
  return <>{items}</>;
};

export const VeinteMuro: React.FC<VeinteProps> = ({ fotos, palabras, cambios }) => {
  const f = useCurrentFrame();
  const cols = [0, 1, 2].map((c) => fotos.filter((_, i) => i % 3 === c));
  const x0 = (W - 3 * B_COL_ANCHO - 2 * B_GAP) / 2;
  const tapa = interpolate(f, [VEINTE_DESDE, VEINTE_DESDE + 18], [0, 0.96], CL);
  const facil = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const medio = (B_ESCRIBE_DESDE + B_ESCRIBE_HASTA) / 2 - 4;
  const pDos = interpolate(f, [B_ESCRIBE_DESDE, medio], [0, 1], { ...CL, easing: facil });
  const pCero = interpolate(f, [medio - 4, B_ESCRIBE_HASTA], [0, 1], { ...CL, easing: facil });
  const trazo = (d: string, p: number, color: string, ancho: number) =>
    p > 0.001 ? (
      <path d={d} fill="none" stroke={color} strokeWidth={ancho} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
    ) : null;
  // el muro queda apenas más grande y se mueve más lento una vez escrito el 20
  const zoom = interpolate(f, [VEINTE_DESDE, VEINTE_HASTA + 60], [1, 1.08], CL);

  return (
    <AbsoluteFill style={{ background: PALETA_CEI.vino }}>
      <AbsoluteFill style={{ transform: `scale(${zoom}) rotate(-4deg)` }}>
        {cols.map((c, i) => (
          <ColumnaMuro key={i} fotos={c} x={x0 + i * (B_COL_ANCHO + B_GAP)} sentido={i % 2 ? -1 : 1} entra={i * 9} />
        ))}
      </AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <mask id="trazo20">
            <rect width={W} height={H} fill="white" />
            {trazo(B_DOS, pDos, "black", B_TRAZO)}
            {trazo(B_CERO, pCero, "black", B_TRAZO)}
          </mask>
          <mask id="borde20">
            {trazo(B_DOS, pDos, "white", B_TRAZO + B_BORDE * 2)}
            {trazo(B_CERO, pCero, "white", B_TRAZO + B_BORDE * 2)}
            {trazo(B_DOS, pDos, "black", B_TRAZO)}
            {trazo(B_CERO, pCero, "black", B_TRAZO)}
          </mask>
          <linearGradient id="tapaB" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4e0c0c" />
            <stop offset="50%" stopColor={PALETA_CEI.vino} />
            <stop offset="100%" stopColor="#3d0909" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#tapaB)" opacity={tapa} mask="url(#trazo20)" />
        {/* borde hueso fino pegado al trazo */}
        <rect width={W} height={H} fill={PALETA_CEI.hueso} mask="url(#borde20)" />
      </svg>
      <TextoLetras palabras={palabras} cambios={cambios} yYears={B_Y_YEARS} yPalabra={B_Y_PALABRA} />
    </AbsoluteFill>
  );
};

// "YEARS OF" se abre en espaciado; la palabra cambia letra por letra, girando como un cartel de aeropuerto
const TextoLetras: React.FC<{ palabras: string[]; cambios: number[]; yYears: number; yPalabra: number }> = ({ palabras, cambios, yYears, yPalabra }) => {
  const f = useCurrentFrame();
  const entra = cambios[0];
  if (f < entra) return null;
  const pY = interpolate(f, [entra, entra + 20], [0, 1], { ...CL, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const i = palabraEn(f, cambios);
  const desde = cambios[i];
  const sale = i > 0 ? palabras[i - 1] : "";
  const ESC = 1.6; // cuadros entre letra y letra
  const letras = (texto: string, entrada: boolean) =>
    texto.split("").map((l, k) => {
      const ini = desde + (entrada ? 8 : 0) + k * ESC;
      const p = interpolate(f, [ini, ini + 9], [0, 1], { ...CL, easing: (x) => 1 - Math.pow(1 - x, 3) });
      const ang = entrada ? (1 - p) * 90 : -p * 90;
      const op = entrada ? p : 1 - p;
      return (
        <span key={k} style={{ display: "inline-block", transform: `rotateX(${ang}deg)`, opacity: op, transformOrigin: "50% 60%" }}>
          {l}
        </span>
      );
    });
  const estilo: React.CSSProperties = {
    position: "absolute",
    top: yPalabra - 90,
    width: "100%",
    textAlign: "center",
    fontFamily: `"${NEW_SPIRIT}"`,
    fontWeight: 600,
    fontSize: 148,
    lineHeight: "180px",
    color: PALETA_CEI.hueso,
    perspective: 600,
  };
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: yYears - 40,
          width: "100%",
          textAlign: "center",
          fontFamily: `"${FILSON}"`,
          fontWeight: 700,
          fontSize: 58,
          letterSpacing: interpolate(pY, [0, 1], [40, 14]),
          color: PALETA_CEI.agosto,
          opacity: pY,
        }}
      >
        YEARS OF
      </div>
      {i > 0 && f < desde + sale.length * ESC + 9 && <div style={estilo}>{letras(sale, false)}</div>}
      <div style={estilo}>{letras(palabras[i], true)}</div>
    </>
  );
};

// =====================================================================
// Mezcla (pedido 2026-12-11): fotos dispuestas como el collage, que aparecen difuminadas y se deslizan
// como el muro; fondo vino; "20" calado en New Spirit (como el collage) que se escribe con un trazo
// (2026-12-11 v2: primero se dibuja el contorno dorado y después se rellena con las fotos); "YEARS OF" y palabras del muro.
// =====================================================================
const M_FILAS = 10;
const M_PERIODO = M_FILAS * A_PASO_Y; // 2250: la foto que sale por un borde vuelve por el otro sin verse
const M_MARGEN = 170;
const M_CADENCIA = 2.3;
const M_ARRANQUE = 6; // las primeras fotos ya se están viendo en el cuadro 0
const M_ENTRADA = 16; // cuadros de fundido + desenfoque de cada foto
const M_VEL = 2.2; // px por cuadro (igual que el muro)
const M_ACELERA = 40; // cuadros hasta llegar a la velocidad
const M_CONTORNO_DESDE = 102; // el contorno dorado del "20" se dibuja como con una lapicera
const M_CONTORNO_HASTA = 150;
const M_RELLENO_DESDE = 140; // después las fotos llenan el número
const M_RELLENO_HASTA = 172;
const M_GROSOR_CONTORNO = 9;

const desplazamiento = (f: number) => M_VEL * (f < M_ACELERA ? (f * f) / (2 * M_ACELERA) : f - M_ACELERA / 2);

const FotoMezcla: React.FC<{ foto: Foto; x: number; y: number; rot: number; entra: number; sentido: 1 | -1 }> = ({ foto, x, y, rot, entra, sentido }) => {
  const f = useCurrentFrame();
  if (f < entra) return null;
  const p = interpolate(f, [entra, entra + M_ENTRADA], [0, 1], { ...CL, easing: (t) => 1 - Math.pow(1 - t, 2) });
  const alto = (A_ANCHO * foto.alto) / foto.ancho;
  const yy = ((((y + sentido * desplazamiento(f) + M_MARGEN) % M_PERIODO) + M_PERIODO) % M_PERIODO) - M_MARGEN;
  return (
    <div
      style={{
        position: "absolute",
        left: x - A_ANCHO / 2,
        top: yy - alto / 2,
        width: A_ANCHO,
        height: alto,
        transform: `rotate(${rot}deg) scale(${interpolate(p, [0, 1], [1.05, 1])})`,
        opacity: p,
        filter: p < 1 ? `blur(${(1 - p) * 22}px)` : undefined,
        boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
        overflow: "hidden",
      }}
    >
      <Img src={src(foto)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
};

export const VeinteMezcla: React.FC<VeinteProps & { guia?: boolean }> = ({ fotos, palabras, cambios, guia }) => {
  const f = useCurrentFrame();
  const lugares = React.useMemo(() => {
    const l: { x: number; y: number; rot: number; foto: Foto; orden: number; sentido: 1 | -1 }[] = [];
    let k = 0;
    const total = M_FILAS * A_COLS.length;
    for (let fila = 0; fila < M_FILAS; fila++) {
      A_COLS.forEach((cx, c) => {
        const sem = `m${fila}-${c}`;
        l.push({
          x: cx + (random(sem + "x") - 0.5) * 60 + (fila % 2 ? 25 : -25),
          y: 110 + fila * A_PASO_Y + (random(sem + "y") - 0.5) * 50,
          rot: (random(sem + "r") - 0.5) * 14,
          foto: fotos[Math.floor((k * fotos.length) / total) % fotos.length],
          orden: random(sem + "o"),
          sentido: c % 2 ? -1 : 1,
        });
        k++;
      });
    }
    return [...l].sort((a, b) => a.orden - b.orden).map((p, i) => ({ ...p, entra: Math.round(i * M_CADENCIA) - M_ARRANQUE }));
  }, [fotos]);

  const facil = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const tapa = interpolate(f, [VEINTE_DESDE, VEINTE_DESDE + 18], [0, 0.96], CL);
  const contorno = guia ? 0 : interpolate(f, [M_CONTORNO_DESDE, M_CONTORNO_HASTA], [1, 0], { ...CL, easing: facil });
  const relleno = guia ? 1 : interpolate(f, [M_RELLENO_DESDE, M_RELLENO_HASTA], [0, 1], { ...CL, easing: facil });
  const texto20 = (extra: React.SVGProps<SVGTextElement>) => (
    <text x={W / 2} y={A_BASE_20} textAnchor="middle" fontFamily={`"${NEW_SPIRIT}"`} fontWeight={900} fontSize={A_TAM_20} letterSpacing={14} {...extra}>
      20
    </text>
  );

  return (
    <AbsoluteFill style={{ background: PALETA_CEI.vino }}>
      <AbsoluteFill>
        {lugares.map((p, i) => (
          <FotoMezcla key={i} foto={p.foto} x={p.x} y={p.y} rot={p.rot} entra={p.entra} sentido={p.sentido} />
        ))}
      </AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          {/* tapa 1: todo menos el "20" entero */}
          <mask id="mzCalado">
            <rect width={W} height={H} fill="white" />
            {texto20({ fill: "black" })}
          </mask>
          {/* tapa 2: el interior del "20", que se va hasta dejar ver las fotos */}
          <mask id="mzInterior">{texto20({ fill: "white" })}</mask>
          <linearGradient id="mzTapa" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4e0c0c" />
            <stop offset="50%" stopColor={PALETA_CEI.vino} />
            <stop offset="100%" stopColor="#3d0909" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#mzTapa)" opacity={guia ? 0.96 : tapa} mask="url(#mzCalado)" />
        <rect width={W} height={H} fill="url(#mzTapa)" opacity={guia ? 0 : tapa * (1 - relleno)} mask="url(#mzInterior)" />
        {(guia || f >= M_CONTORNO_DESDE) &&
          texto20({
            fill: "none",
            stroke: DORADO,
            strokeWidth: M_GROSOR_CONTORNO,
            strokeLinejoin: "round",
            strokeLinecap: "round",
            strokeDasharray: `${A_LARGO_CONTORNO} ${A_LARGO_CONTORNO}`,
            strokeDashoffset: contorno * A_LARGO_CONTORNO,
          } as React.SVGProps<SVGTextElement>)}
      </svg>
      <TextoLetras palabras={palabras} cambios={cambios} yYears={B_Y_YEARS} yPalabra={B_Y_PALABRA} />
    </AbsoluteFill>
  );
};
