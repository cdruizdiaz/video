// Reel de Animaná (R3 noviembre): "Chaguar". Collage de fotos de moda al estilo del reel "R4 Final Chal Amathilde" que
// pasó el cliente: cortes secos al pulso de la música, la foto nueva entra primero en franjas horizontales sobre la
// anterior, y textos que se escriben a máquina EN EL CENTRO de la pantalla.
// borrador-c: siempre las fotos tal cual (sin fondos lisos ni desenfocados), todo por corte seco a ritmo parejo, texto
// en el centro. Las cajas y franjas siguen disponibles en el componente, pero este borrador no las usa con barrido.
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ANIMANA_DIDOT_ITALIC } from "../../marcas/animana/fuentes";
import { ANIMANA_HUESO, ANIMANA_MARRON, animana } from "../../marcas/animana/marca";

// ---------- Constantes de animación ----------
const FPS = 30;
const ANCHO = 1080;
const ALTO = 1920;
const FILTRO_FOTO = "brightness(1.03) contrast(0.95) saturate(0.97)"; // atardeceres con mucho contraste: un poco más suaves
const TEXTO_CENTRO = 960; // px: el texto se centra en el medio de la pantalla
const TEXTO_ANCHO = 860;
const TITULO_TAMANO = 120; // "Chaguar." en Didot cursiva
const CUERPO_TAMANO = 46; // Gotham Book
const CTA_TAMANO = 52;
const CTA_TAMANO_2 = 36;
// Texto "moda" (R2 noviembre, pedido del cliente): Gotham Book chico, mayúsculas espaciadas, centrado; entra con un
// fundido corto mientras se cierra el espaciado (sin máquina de escribir)
const MODA_TAMANO = 40;
const MODA_TAMANO_2 = 27;
const MODA_ESPACIADO = 0.26; // em
const MODA_ESPACIADO_ENTRA = 0.42; // em al empezar
const MODA_ENTRA = 12; // cuadros
const VELO_MODA =
  "linear-gradient(to bottom, rgba(30,20,8,0) 38%, rgba(30,20,8,0.18) 46%, rgba(30,20,8,0.18) 54%, rgba(30,20,8,0) 62%)";
const LETRA_APARECE = 2; // cuadros de fundido de cada letra
const TEXTO_SALE = 8; // cuadros
const TINTA = "#fffaf0";
const SOMBRA = "0 2px 18px rgba(30,20,8,0.75), 0 0 4px rgba(30,20,8,0.5)";
// Velo en la banda central (donde va el texto); en las cajas no se nota porque la banda queda sobre el fondo
const VELO =
  "linear-gradient(to bottom, rgba(30,20,8,0) 32%, rgba(30,20,8,0.4) 43%, rgba(30,20,8,0.4) 57%, rgba(30,20,8,0) 68%)";
const CAJA_REVELA = 8; // cuadros del barrido con que entra cada caja
const CAJA_DESPLAZA = 60; // px que recorre la caja mientras entra
const CAJA_SOMBRA = "0 12px 44px rgba(20,12,4,0.4)";
const PLACA_LOGO = 560;
const TECLA_VOLUMEN = 0.14; // golpe de máquina de escribir por letra: sutil, por debajo de la música
const TECLA_VARIA = 0.35; // ± fracción de volumen entre letras (que no suene a metrónomo)
const TECLA_TONO = 0.06; // ± velocidad de reproducción entre letras
const MUSICA_ENTRA = 0.3; // s
const MUSICA_SALE = 1.8; // s
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.out(Easing.cubic);

// ---------- Datos ----------
export type Encuadre = {
  src: string; // dentro de public/
  w: number; // tamaño natural de la foto
  h: number;
  cx?: number; // punto de la foto que queda en el centro del cuadro (0–1); por defecto 0,5
  cy?: number;
  zoom?: number; // 1 = cubrir justo el cuadro
  empuja?: number; // escala extra que gana durante el plano (acercamiento lento)
  filtro?: string; // filtro CSS extra (p. ej. fondo desenfocado y oscuro detrás de las cajas)
};
export type Lado = "izq" | "der" | "arriba" | "abajo";
export type Caja = {
  foto: Encuadre;
  x: number; // px, esquina superior izquierda
  y: number;
  w: number;
  h: number;
  entra?: number; // cuadros de retraso del barrido (escalonar las cajas)
  desde?: Lado; // de qué lado entra; sin "desde" aparece seca con el corte
};
export type Plano = {
  desde: number; // s; dura hasta el "desde" del plano siguiente
  fondo?: Encuadre; // sin fondo: marrón de la marca
  cajas?: Caja[];
  franjas?: { foto: Encuadre; bandas: [number, number][] }; // bandas en fracción del alto (0–1), encima de todo
};
export type Texto = {
  desde: number;
  hasta: number;
  lineas: string[];
  estilo: "titulo" | "cuerpo" | "cta";
  vel?: number; // letras por segundo
  escribe?: boolean; // false: el texto ya está entero desde el primer cuadro (sin entrada); por defecto, a máquina
};
export type CollageChaguarProps = {
  planos: Plano[];
  finPlanos: number; // s: arranca la placa
  textos: Texto[];
  musica: string;
  placaS: number;
  sonidoTecla?: string; // efecto de máquina de escribir (uno por letra que se escribe), dentro de public/
  textoModa?: boolean; // Gotham chico en mayúsculas espaciadas, con fundido (en vez de Didot a máquina)
};

const seg = (s: number) => Math.round(s * FPS);
export const duracionCollage = (p: CollageChaguarProps) => seg(p.finPlanos + p.placaS);

// ---------- Piezas ----------
// Foto encuadrada en una caja: el punto (cx, cy) va al centro, sin dejar bordes vacíos.
const Foto: React.FC<{ e: Encuadre; caja: { w: number; h: number }; avance: number }> = ({ e, caja, avance }) => {
  const s = Math.max(caja.w / e.w, caja.h / e.h) * (e.zoom ?? 1) * (1 + (e.empuja ?? 0) * avance);
  const W = e.w * s;
  const H = e.h * s;
  const left = Math.min(0, Math.max(caja.w - W, caja.w / 2 - (e.cx ?? 0.5) * W));
  const top = Math.min(0, Math.max(caja.h - H, caja.h / 2 - (e.cy ?? 0.5) * H));
  return (
    <Img
      src={staticFile(e.src)}
      style={{
        position: "absolute",
        left,
        top,
        width: W,
        height: H,
        maxWidth: "none",
        filter: e.filtro ? `${FILTRO_FOTO} ${e.filtro}` : FILTRO_FOTO,
      }}
    />
  );
};

// Caja con foto: entra con un barrido corto desde un lado (clip + desplazamiento), o seca si no tiene "desde".
const CajaVista: React.FC<{ c: Caja; frame: number; avance: number }> = ({ c, frame, avance }) => {
  const a = c.desde ? suave(interpolate(frame, [c.entra ?? 0, (c.entra ?? 0) + CAJA_REVELA], [0, 1], clamp)) : 1;
  const falta = (1 - a) * 100;
  const clip =
    c.desde === "izq"
      ? `inset(0 ${falta}% 0 0)`
      : c.desde === "der"
        ? `inset(0 0 0 ${falta}%)`
        : c.desde === "arriba"
          ? `inset(0 0 ${falta}% 0)`
          : c.desde === "abajo"
            ? `inset(${falta}% 0 0 0)`
            : undefined;
  const d = (1 - a) * CAJA_DESPLAZA;
  const dx = c.desde === "izq" ? -d : c.desde === "der" ? d : 0;
  const dy = c.desde === "arriba" ? -d : c.desde === "abajo" ? d : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: c.x,
        top: c.y,
        width: c.w,
        height: c.h,
        overflow: "hidden",
        clipPath: clip,
        transform: `translate(${dx}px, ${dy}px)`,
        boxShadow: a >= 1 ? CAJA_SOMBRA : undefined,
      }}
    >
      <Foto e={c.foto} caja={{ w: c.w, h: c.h }} avance={avance} />
    </div>
  );
};

const PlanoVista: React.FC<{ p: Plano; dura: number }> = ({ p, dura }) => {
  const frame = useCurrentFrame();
  const avance = interpolate(frame, [0, dura], [0, 1], clamp);
  const cuadro = { w: ANCHO, h: ALTO };
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: ANIMANA_MARRON }}>
      {p.fondo ? <Foto e={p.fondo} caja={cuadro} avance={avance} /> : null}
      {p.cajas?.map((c, i) => <CajaVista key={i} c={c} frame={frame} avance={avance} />)}
      {p.franjas?.bandas.map(([a, b], i) => (
        <AbsoluteFill key={`f${i}`} style={{ clipPath: `inset(${a * 100}% 0 ${(1 - b) * 100}% 0)` }}>
          <Foto e={p.franjas!.foto} caja={cuadro} avance={avance} />
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};

// Texto a máquina, centrado en la pantalla: el bloque entero ya está ubicado (no salta al escribirse) y cada letra
// aparece a su tiempo.
const TextoModa: React.FC<{ t: Texto }> = ({ t }) => {
  const frame = useCurrentFrame();
  const dura = seg(t.hasta - t.desde);
  const e = t.escribe === false ? 1 : suave(interpolate(frame, [0, MODA_ENTRA], [0, 1], clamp));
  const sale = interpolate(frame, [dura - TEXTO_SALE, dura], [1, 0], clamp);
  const esp = MODA_ESPACIADO_ENTRA + (MODA_ESPACIADO - MODA_ESPACIADO_ENTRA) * e;
  return (
    <AbsoluteFill style={{ opacity: e * sale }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: TEXTO_CENTRO,
          transform: "translateY(-50%)",
          textAlign: "center",
          color: TINTA,
          textShadow: SOMBRA,
          fontFamily: animana.fuente,
          textTransform: "uppercase",
        }}
      >
        {t.lineas.map((linea, i) => (
          <div
            key={i}
            style={{
              fontSize: i === 0 ? MODA_TAMANO : MODA_TAMANO_2,
              letterSpacing: `${i === 0 ? esp : esp * 0.85}em`,
              lineHeight: i === 0 ? 1.25 : 2,
              paddingLeft: `${i === 0 ? esp : esp * 0.85}em`, // compensa el espaciado de la última letra: centrado óptico
            }}
          >
            {linea}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Maquina: React.FC<{ t: Texto }> = ({ t }) => {
  const frame = useCurrentFrame();
  const dura = seg(t.hasta - t.desde);
  const vel = t.vel ?? 24;
  const sale = interpolate(frame, [dura - TEXTO_SALE, dura], [1, 0], clamp);
  let n = 0;
  const estiloRenglon = (i: number): React.CSSProperties => {
    if (t.estilo === "titulo") return { fontFamily: ANIMANA_DIDOT_ITALIC, fontSize: TITULO_TAMANO, lineHeight: 1.1 };
    if (t.estilo === "cta")
      return i === 0
        ? { fontFamily: animana.fuente, fontSize: CTA_TAMANO, lineHeight: 1.3, letterSpacing: "0.03em" }
        : { fontFamily: animana.fuente, fontSize: CTA_TAMANO_2, lineHeight: 1.6, letterSpacing: "0.05em" };
    return { fontFamily: animana.fuente, fontSize: CUERPO_TAMANO, lineHeight: 1.42, letterSpacing: "0.02em" };
  };
  return (
    <AbsoluteFill style={{ opacity: sale }}>
      <div
        style={{
          position: "absolute",
          left: (ANCHO - TEXTO_ANCHO) / 2,
          top: TEXTO_CENTRO,
          width: TEXTO_ANCHO,
          transform: "translateY(-50%)",
          textAlign: "center",
          color: TINTA,
          textShadow: SOMBRA,
        }}
      >
        {t.lineas.map((linea, i) => (
          <div key={i} style={estiloRenglon(i)}>
            {linea.split(" ").map((palabra, j) => (
              <React.Fragment key={j}>
                {j > 0 ? " " : null}
                <span style={{ whiteSpace: "nowrap" }}>
                  {[...palabra].map((c, k) => {
                    const aparece = (n++ / vel) * FPS;
                    const a =
                      t.escribe === false ? 1 : interpolate(frame, [aparece, aparece + LETRA_APARECE], [0, 1], clamp);
                    return (
                      <span key={k} style={{ opacity: a }}>
                        {c}
                      </span>
                    );
                  })}
                </span>
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Pseudoazar fijo por letra (mismo resultado en cada render)
const azar = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
// Un golpe de tecla por cada letra que aparece (no en los espacios ni en los textos que ya están escritos)
const Teclas: React.FC<{ t: Texto; src: string }> = ({ t, src }) => {
  if (t.escribe === false) return null;
  const vel = t.vel ?? 24;
  const letras = t.lineas.join("").replace(/ /g, "").length;
  return (
    <>
      {Array.from({ length: letras }).map((_, n) => (
        <Sequence key={n} from={Math.round((n / vel) * FPS)} durationInFrames={6} layout="none">
          <Audio
            src={staticFile(src)}
            volume={() => TECLA_VOLUMEN * (1 + (azar(n) * 2 - 1) * TECLA_VARIA)}
            playbackRate={1 + (azar(n + 500) * 2 - 1) * TECLA_TONO}
          />
        </Sequence>
      ))}
    </>
  );
};

// Placa: entra por corte seco (sin transición), hueso con el logo ya puesto.
const Placa: React.FC = () => (
  <AbsoluteFill style={{ background: ANIMANA_HUESO, alignItems: "center", justifyContent: "center" }}>
    <Img src={staticFile("marcas/animana/logo-completo-taupe.png")} style={{ width: PLACA_LOGO }} />
  </AbsoluteFill>
);

// ---------- Composición ----------
export const CollageChaguar: React.FC<CollageChaguarProps> = (p) => {
  const total = duracionCollage(p);
  const finPlanos = seg(p.finPlanos);
  const volMusica = (f: number) =>
    interpolate(f, [0, seg(MUSICA_ENTRA)], [0, 1], clamp) *
    interpolate(f, [total - seg(MUSICA_SALE), total - 1], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: ANIMANA_MARRON }}>
      {p.planos.map((pl, i) => {
        const ini = seg(pl.desde);
        const fin = i + 1 < p.planos.length ? seg(p.planos[i + 1].desde) : finPlanos;
        return (
          <Sequence key={i} from={ini} durationInFrames={fin - ini} layout="none">
            <PlanoVista p={pl} dura={fin - ini} />
          </Sequence>
        );
      })}
      <Sequence durationInFrames={finPlanos} layout="none">
        <AbsoluteFill style={{ background: p.textoModa ? VELO_MODA : VELO }} />
      </Sequence>
      {p.textos.map((t, i) => (
        <Sequence key={`t${i}`} from={seg(t.desde)} durationInFrames={seg(t.hasta - t.desde)} layout="none">
          {p.textoModa ? <TextoModa t={t} /> : <Maquina t={t} />}
          {p.sonidoTecla && !p.textoModa ? <Teclas t={t} src={p.sonidoTecla} /> : null}
        </Sequence>
      ))}
      <Sequence from={finPlanos} durationInFrames={total - finPlanos} layout="none">
        <Placa />
      </Sequence>
      <Audio src={staticFile(p.musica)} volume={volMusica} />
    </AbsoluteFill>
  );
};
