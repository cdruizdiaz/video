// Trabajo 2026-11-19_cei_tbow-r1: correcciones al reel R1 de "The book of wishes" (CEI).
// - el video del cliente sin su primer clip (arranca en el 2º);
// - zócalos arriba a la derecha: "Present Marian / Headmaster of CEI 2026" y "Past Marian / … 2006" (salen en seco);
// - en el corte de 1:10 (lista de logros → chicos con el libro), una transición de sacar una foto;
// - (hasta la v3) al final, la placa del episodio 1 entra como la tapa del libro que cae, golpea y rebota sobre la última toma (en
//   movimiento), con una estela dorada en el borde de la tapa y polvo dorado al golpear;
// - doble subtítulo del CEI (inglés arriba, español abajo), en seco.
import React from "react";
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
import { cargarFuentesCei, FILSON, NEW_SPIRIT } from "../../marcas/cei/fuentes";
import { cei, PALETA_CEI as C } from "../../marcas/cei/marca";
import { Subtitulo } from "../2026-10-29_cei_halloween/MuseoUmbral";
import {
  anguloTapa,
  DURACION as PLACA_DURACION,
  PlacaLibroDeseos,
} from "../2026-11-16_cei_book-of-wishes-placas/PlacaLibroDeseos";
cargarFuentesCei();

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- Zócalo ----------
const Z_TOP = 150; // px: bien arriba (la chica de 2006 tiene la cabeza en ~260 px)
const Z_DERECHA = 60;
const Z_NOMBRE = 60;
const Z_CARGO = 31;
const Z_PAD_X = 34;
const Z_PAD_Y = 22;
const Z_BARRA = 10;
const Z_ENTRA = 16;
const Z_SECO = 30; // cuadros que se adelanta la animación de entrada con `seco` (termina en el 22)
// sin cargo, el nombre (mayúsculas y números, sin descendentes) quedaba 8 px alto: 26 px de aire arriba y 42 abajo
// (medido en el R2, 2026-12-07); se baja dentro de la caja sin cambiar su alto
const Z_SOLO_BAJA = 8;
const EASE = Easing.bezier(0.16, 1, 0.3, 1);

// Entra animado y sale EN SECO con el corte de plano (corrección de la cliente, 2026-11-19): lo corta su Sequence.
// v9 (2026-11-24, R2): `izquierda` (arriba a la izquierda, barra del lado izquierdo) y cargo opcional ("CEI 2016")
export const Zocalo: React.FC<{
  nombre: string;
  cargo?: string;
  izquierda?: boolean;
  top?: number; // R2 sin apertura v2 (2026-12-07): más abajo, dentro de la zona segura de Instagram
  tam?: number; // R4 v3 (2026-12-14): letra del nombre más chica, para dos zócalos a la vez (uno de cada lado)
  seco?: boolean; // R4 v5 (2026-12-18): ya desplegado desde el primer cuadro (planos muy cortos: no da para la entrada)
}> = ({ nombre, cargo, izquierda, top = Z_TOP, tam = Z_NOMBRE, seco }) => {
  const f = useCurrentFrame() + (seco ? Z_SECO : 0);
  const barra = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: EASE });
  const panel = interpolate(f, [3, Z_ENTRA], [0, 1], {
    ...clamp,
    easing: EASE,
  });
  const t1 = interpolate(f, [6, 18], [0, 1], { ...clamp, easing: EASE });
  const t2 = interpolate(f, [10, 22], [0, 1], { ...clamp, easing: EASE });
  const texto = (t: number): React.CSSProperties => ({
    transform: `translateY(${(1 - t) * 105}%)`,
    filter: `blur(${(1 - t) * 6}px)`,
    opacity: Math.min(t * 1.6, 1),
  });
  return (
    <div
      style={{
        position: "absolute",
        top,
        ...(izquierda ? { left: Z_DERECHA } : { right: Z_DERECHA }),
        display: "flex",
        flexDirection: izquierda ? "row-reverse" : "row",
        alignItems: "stretch",
        filter: "drop-shadow(0 10px 22px rgba(7,27,43,0.35))",
        // el panel se despliega desde la barra hacia el otro lado
        clipPath: izquierda
          ? `inset(-40px ${(1 - panel) * 100}% -40px -40px)`
          : `inset(-40px -40px -40px ${(1 - panel) * 100}%)`,
      }}
    >
      <div
        style={{
          background: "rgba(13,48,83,0.93)",
          borderRadius: izquierda ? "0 22px 22px 0" : "22px 0 0 22px",
          padding: cargo
            ? `${Z_PAD_Y}px ${Z_PAD_X}px`
            : `${Z_PAD_Y + Z_SOLO_BAJA}px ${Z_PAD_X}px ${Z_PAD_Y - Z_SOLO_BAJA}px`,
          textAlign: izquierda ? "left" : "right",
        }}
      >
        <div style={{ overflow: "hidden", paddingBottom: 4 }}>
          <div
            style={{
              fontFamily: NEW_SPIRIT,
              fontWeight: 600,
              fontSize: tam,
              lineHeight: 1.08,
              color: C.hueso,
              whiteSpace: "nowrap",
              ...texto(t1),
            }}
          >
            {nombre}
          </div>
        </div>
        {cargo ? (
          <div style={{ overflow: "hidden", marginTop: 4 }}>
            <div
              style={{
                fontFamily: FILSON,
                fontWeight: 500,
                fontSize: Z_CARGO,
                lineHeight: 1.2,
                letterSpacing: "0.04em",
                color: C.agosto,
                whiteSpace: "nowrap",
                ...texto(t2),
              }}
            >
              {cargo}
            </div>
          </div>
        ) : null}
      </div>
      <div
        style={{
          width: Z_BARRA,
          background: C.calabaza,
          borderRadius: izquierda ? "6px 0 0 6px" : "0 6px 6px 0",
          transform: `scaleY(${barra})`,
          transformOrigin: "50% 0%",
        }}
      />
    </div>
  );
};

// ---------- Transición de foto ----------
// Antes del corte aparece el visor de una cámara (esquinas que se cierran y cuadro de foco que se ajusta y se pone
// verde); en el corte, el obturador parpadea (dos hojas negras que se cierran y se abren) con un flash; la imagen
// capturada (cuadro congelado de la toma que sale) queda como una foto impresa con borde blanco que se achica, se
// inclina y cae fuera de cuadro sobre la toma que entra, que sigue corriendo.
export const FOTO_ANTES = 10; // cuadros del visor antes del corte
export const FOTO_DURA = 38;
const VISOR_COLOR = "rgba(255,250,243,0.95)";
const FOCO_OK = "rgba(140,230,120,0.95)";
const BORDE_FOTO = 26;
const PIE_FOTO = 70; // borde de abajo más ancho, como una instantánea

const Esquina: React.FC<{ x: number; y: number; rot: number }> = ({
  x,
  y,
  rot,
}) => (
  <svg
    width={110}
    height={110}
    viewBox="0 0 110 110"
    style={{
      position: "absolute",
      left: x - 55,
      top: y - 55,
      transform: `rotate(${rot}deg)`,
    }}
  >
    <path
      d="M 18 92 L 18 18 L 92 18"
      fill="none"
      stroke={VISOR_COLOR}
      strokeWidth={9}
      strokeLinecap="round"
    />
  </svg>
);

export const TransicionFoto: React.FC<{ foto: string }> = ({ foto }) => {
  const f = useCurrentFrame();
  const corte = FOTO_ANTES;
  // visor
  const visor = interpolate(f, [0, 3, corte, corte + 1], [0, 1, 1, 0], clamp);
  const cierre = interpolate(f, [0, 7], [1, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const mx = 110 + 60 * cierre;
  const my = 330 + 60 * cierre;
  const foco = interpolate(f, [1, 7], [1.4, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(2)),
  });
  const focoColor = f >= 7 ? FOCO_OK : VISOR_COLOR;
  // obturador (se cierra en 2 cuadros, se abre en 3) y flash
  const obt = interpolate(f, [corte - 2, corte, corte + 3], [0, 1, 0], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const flash = interpolate(
    f,
    [corte, corte + 1, corte + 10],
    [0, 0.85, 0],
    clamp,
  );
  // la foto impresa: se achica e inclina, se queda un instante y cae
  const k = interpolate(f, [corte, corte + 16], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.2, 0.9, 0.3, 1),
  });
  const cae = interpolate(f, [corte + 19, FOTO_DURA - 3], [0, 1], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });
  const escala = interpolate(k, [0, 1], [1, 0.6]);
  const giro = -7 * k - 12 * cae;
  const dx = -40 * k - 140 * cae;
  const dy = 140 * k + 2300 * cae;
  return (
    <AbsoluteFill>
      {f >= corte ? (
        <>
          {/* la toma que entra se oscurece apenas mientras la foto está encima, para que se despegue */}
          <AbsoluteFill
            style={{
              background: `rgba(7,27,43,${0.35 * (1 - cae) * Math.min(1, k * 3)})`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: -BORDE_FOTO,
              top: -BORDE_FOTO,
              width: 1080 + 2 * BORDE_FOTO,
              height: 1920 + BORDE_FOTO + PIE_FOTO,
              background: "#fffaf3",
              boxShadow: `0 ${30 * k}px ${70 * k}px rgba(7,27,43,${0.5 * k})`,
              transformOrigin: "50% 45%",
              transform: `translate(${dx}px, ${dy}px) rotate(${giro}deg) scale(${escala})`,
            }}
          >
            <Img
              src={foto}
              style={{
                position: "absolute",
                left: BORDE_FOTO,
                top: BORDE_FOTO,
                width: 1080,
                height: 1920,
              }}
            />
          </div>
        </>
      ) : null}
      {visor > 0 ? (
        <AbsoluteFill style={{ opacity: visor }}>
          <Esquina x={mx} y={my} rot={0} />
          <Esquina x={1080 - mx} y={my} rot={90} />
          <Esquina x={1080 - mx} y={1920 - my} rot={180} />
          <Esquina x={mx} y={1920 - my} rot={270} />
          <div
            style={{
              position: "absolute",
              left: 540 - 90,
              top: 960 - 90,
              width: 180,
              height: 180,
              border: `5px solid ${focoColor}`,
              borderRadius: 14,
              transform: `scale(${foco})`,
              boxShadow: "0 0 12px rgba(0,0,0,0.35)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 540 - 9,
              top: 960 - 9,
              width: 18,
              height: 18,
              borderRadius: 9,
              background: focoColor,
            }}
          />
        </AbsoluteFill>
      ) : null}
      {obt > 0 ? (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: 960 * obt + 2,
              background: "#05070a",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 960 * obt + 2,
              background: "#05070a",
            }}
          />
        </>
      ) : null}
      {flash > 0 ? (
        <AbsoluteFill style={{ background: `rgba(255,252,245,${flash})` }} />
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- Cierre de libro sobre la última toma (en movimiento) ----------
const PERSPECTIVA_TAPA = 2200; // la misma que usa la placa
const ESTELA = 70; // chispas doradas en el borde de la tapa mientras cae
const ESTELA_VIDA = 14;
const POLVO = 46; // polvo dorado que levanta el golpe
const POLVO_VIDA = 26;

// x en pantalla del borde libre de la tapa (gira sobre el lomo izquierdo; perspectiva desde el centro)
const bordeTapa = (grados: number) => {
  const a = (grados * Math.PI) / 180;
  const x = 1080 * Math.cos(a);
  const z = -1080 * Math.sin(a);
  return (
    540 + ((x - 540) * PERSPECTIVA_TAPA) / Math.max(200, PERSPECTIVA_TAPA - z)
  );
};

const Chispa: React.FC<{
  x: number;
  y: number;
  r: number;
  color: string;
  o: number;
}> = ({ x, y, r, color, o }) => (
  <div
    style={{
      position: "absolute",
      left: x - r,
      top: y - r,
      width: 2 * r,
      height: 2 * r,
      borderRadius: r,
      background: color,
      boxShadow: `0 0 ${3 * r}px rgba(239,145,60,0.85)`,
      opacity: o,
    }}
  />
);

const CierreLibro: React.FC<{
  props: React.ComponentProps<typeof PlacaLibroDeseos>;
}> = ({ props }) => {
  const f = useCurrentFrame();
  const F = props.tapaFrames ?? 22; // cuadro del golpe
  const angulo = anguloTapa(f, props);
  const avance = interpolate(Math.abs(angulo), [0, 90], [1, 0], clamp);
  // golpe: todo se sacude apenas y se asienta
  const golpe = interpolate(f, [F, F + 10], [1, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const sacude = f >= F && f < F + 6 ? Math.sin((f - F) * 2.6) * 7 * golpe : 0;
  const escala = 1 + 0.035 * golpe;
  // brillo que recorre la tapa después del golpe
  const brillo = interpolate(f, [F + 2, F + 22], [-0.3, 1.3], clamp);
  return (
    <AbsoluteFill>
      {/* la toma (que sigue corriendo debajo) se oscurece con la sombra de la tapa que se acerca */}
      {f <= F ? (
        <AbsoluteFill
          style={{
            background: `linear-gradient(90deg, rgba(7,27,43,${0.1 + 0.75 * avance}) 0%, rgba(7,27,43,${0.03 + 0.55 * avance}) 100%)`,
          }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          transform: `translate(${sacude}px, ${-sacude * 0.6}px) scale(${escala})`,
        }}
      >
        <PlacaLibroDeseos {...props} />
        {brillo > -0.3 && brillo < 1.3 ? (
          <AbsoluteFill
            style={{
              background: `linear-gradient(105deg, rgba(255,243,220,0) ${(brillo - 0.18) * 100}%, rgba(255,243,220,0.22) ${
                brillo * 100
              }%, rgba(255,243,220,0) ${(brillo + 0.18) * 100}%)`,
              mixBlendMode: "screen",
            }}
          />
        ) : null}
      </AbsoluteFill>
      {/* estela de chispas que deja el borde libre de la tapa mientras cae */}
      {Array.from({ length: ESTELA }, (_, j) => {
        const nace = 2 + random(`estela-n-${j}`) * (F - 3);
        const vida = f - nace;
        if (vida < 0 || vida > ESTELA_VIDA) return null;
        const t = vida / ESTELA_VIDA;
        const x =
          bordeTapa(anguloTapa(nace, props)) +
          vida * (3 + random(`estela-v-${j}`) * 5);
        const y =
          120 +
          random(`estela-y-${j}`) * 1680 -
          vida * (2 + random(`estela-s-${j}`) * 4);
        return (
          <Chispa
            key={`e${j}`}
            x={x}
            y={y}
            r={3 + random(`estela-r-${j}`) * 5}
            color={j % 3 ? C.agosto : "#fff3dc"}
            o={(1 - t) * 0.95}
          />
        );
      })}
      {/* polvo dorado que levanta el golpe, desde el borde de la tapa (derecha) hacia adentro */}
      {f >= F
        ? Array.from({ length: POLVO }, (_, j) => {
            const vida = f - F - random(`polvo-d-${j}`) * 4;
            if (vida < 0 || vida > POLVO_VIDA) return null;
            const t = vida / POLVO_VIDA;
            const vx = -(6 + random(`polvo-vx-${j}`) * 16);
            const vy = (random(`polvo-vy-${j}`) - 0.5) * 8;
            return (
              <Chispa
                key={`p${j}`}
                x={1075 + vx * vida * (1 - t * 0.45)}
                y={random(`polvo-y-${j}`) * 1920 + vy * vida - 1.5 * vida}
                r={2.5 + random(`polvo-r-${j}`) * 5}
                color={j % 2 ? "#f6c97a" : "#fff3dc"}
                o={(1 - t) * 0.9}
              />
            );
          })
        : null}
    </AbsoluteFill>
  );
};

// ---------- Composición ----------
export type Sub = { en: string; es: string; desde: number; hasta: number };
export type ReelR1Props = {
  video: string;
  audio?: string; // audio aparte (v6: el de Este.mov sin clics, limpiar_audio.py); si no, el del video
  recorte: number; // cuadros del original que se sacan al principio (el primer clip)
  finVideo: number; // cuadro (línea nueva) en que termina el video (v3: la última toma; v4: el video entero)
  finSubtitulos?: number; // ningún subtítulo pasa de este cuadro (v4: donde empieza el pase de página de la cliente)
  zocalos: {
    nombre: string;
    cargo?: string;
    izquierda?: boolean;
    top?: number;
    tam?: number;
    seco?: boolean;
    desde: number;
    hasta: number;
  }[];
  foto?: { corte: number; imagen: string }; // transición de foto (hasta la v4): cuadro del corte y cuadro congelado
  placa?: React.ComponentProps<typeof PlacaLibroDeseos>; // v4: sin placa (el video de la cliente ya la trae)
  subtitulos: Sub[];
  fundidoAudio: number; // cuadros al final
  finAudio?: number; // v8: el audio sigue hasta acá (debajo de la placa de cierre), aunque el video termine antes
  transparente?: boolean; // v8: sin fondo negro (la apertura y el cierre de PlacasLibro van detrás)
  // R4 v4 (2026-12-14): el reel arranca en un corte con fundido de la cliente: el primer cuadro todavía trae el plano
  // anterior. Se muestra en su lugar el cuadro siguiente (repetido), sin correr el audio ni el resto del video.
  saltaPrimerCuadro?: boolean;
  fundidoEntrada?: number; // cuadros de fundido de entrada del audio (3 por defecto)
};

// la tapa empieza a caer antes del final de la toma: se cierra sobre el video en movimiento y golpea justo cuando la
// toma termina
const inicioPlaca = (p: ReelR1Props) =>
  p.finVideo - (p.placa?.tapaFrames ?? 22) - 1;
export const duracionR1 = (p: ReelR1Props) =>
  p.placa ? inicioPlaca(p) + PLACA_DURACION : p.finVideo;

export const ReelR1: React.FC<ReelR1Props> = (p) => {
  const total = p.finAudio ?? duracionR1(p);
  return (
    <AbsoluteFill style={{ background: p.transparente ? undefined : "black" }}>
      {p.saltaPrimerCuadro ? (
        <>
          <Sequence durationInFrames={1}>
            <OffthreadVideo
              src={staticFile(p.video)}
              trimBefore={p.recorte + 1}
              muted
            />
          </Sequence>
          <Sequence from={1} durationInFrames={p.finVideo - 1}>
            <OffthreadVideo
              src={staticFile(p.video)}
              trimBefore={p.recorte + 1}
              muted
            />
          </Sequence>
        </>
      ) : (
        <Sequence durationInFrames={p.finVideo}>
          <OffthreadVideo
            src={staticFile(p.video)}
            trimBefore={p.recorte}
            muted
          />
        </Sequence>
      )}
      {/* audio del video entero (la música sigue debajo de la placa), con fundidos de entrada y de salida */}
      <Audio
        src={staticFile(p.audio ?? p.video)}
        trimBefore={p.recorte}
        volume={(fr) =>
          interpolate(
            fr,
            [0, p.fundidoEntrada ?? 3, total - p.fundidoAudio, total],
            [0, 1, 1, 0],
            clamp,
          )
        }
      />
      {p.zocalos.map((z) => (
        <Sequence
          key={`${z.nombre}-${z.desde}`}
          from={z.desde}
          durationInFrames={z.hasta - z.desde}
        >
          <Zocalo
            nombre={z.nombre}
            cargo={z.cargo}
            izquierda={z.izquierda}
            top={z.top}
            tam={z.tam}
            seco={z.seco}
          />
        </Sequence>
      ))}
      {/* los subtítulos van debajo de las transiciones: la foto y la tapa los tapan como al video */}
      {p.subtitulos.map((s) => (
        <Sequence
          key={s.desde}
          from={s.desde}
          durationInFrames={
            Math.min(s.hasta, p.finSubtitulos ?? p.finVideo) - s.desde
          }
        >
          <Subtitulo texto={s.en} es={s.es} marca={cei} desde={0} seco />
        </Sequence>
      ))}
      {p.foto ? (
        <Sequence
          from={p.foto!.corte - FOTO_ANTES}
          durationInFrames={FOTO_DURA}
        >
          <TransicionFoto foto={staticFile(p.foto!.imagen)} />
        </Sequence>
      ) : null}
      {p.placa ? (
        <Sequence from={inicioPlaca(p)}>
          <CierreLibro props={p.placa} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
