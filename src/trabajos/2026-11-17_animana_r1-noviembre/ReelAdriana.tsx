// Reel de animaná (R1 noviembre): Adriana Marina, fundadora, cuenta de dónde nace la marca. Unos segundos de ella a cámara
// (entrevista horizontal reencuadrada a 9:16) con su rótulo arriba a la derecha, después inserts de los Andes, las artesanas,
// los telares y los productos (fotos con su nombre sobreimpreso). Subtítulos chicos en Gotham, look de moda de lujo,
// cortes secos y barridos entre tomas (5ª tanda; antes, fundidos) y placa final en hueso con el logo. La voz ya viene separada de la música original (la separó el usuario).
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  ANIMANA_HUESO,
  ANIMANA_MARRON,
  animana,
} from "../../marcas/animana/marca";
import { ANIMANA_DIDOT_ITALIC } from "../../marcas/animana/fuentes";

// ---------- Constantes de animación ----------
const FPS = 30;
const CRUCE = 6; // cuadros de fundido entre tomas
const BARRIDO = 8; // cuadros del barrido (paneo rápido con desenfoque, como el paso de tela del video de referencia)
const BARRIDO_BLUR = 26; // px de desenfoque en el medio del barrido
const BARRIDO_ESCALA = 0.06; // la toma se agranda un poco mientras pasa
const PUSH = 0.06; // acercamiento lento de cada toma (escala extra)
const SUB_TAMANO = 40; // px: chico y elegante (moda de lujo)
const SUB_ESPACIO = 0.04; // em
const SUB_ABAJO = 460; // px desde el borde inferior: por encima de la interfaz de Instagram (antes 300, chocaba con el margen)
const SUB_FUNDIDO = 3; // cuadros: casi en seco
const ROTULO_ARRIBA = 230; // px desde arriba
const ROTULO_MARGEN = 80; // px desde el borde lateral
const ROTULO_BARRA = 2; // px de ancho de la barra "|"
const ROTULO_ENTRA = 18;
const ROTULO_SALE = 10;
const ROTULO_TAMANO = 38;
const ROTULO_TAMANO_2 = 40; // segundo renglón en Didot cursiva
const ETIQUETA_TAMANO = 38;
// Marco (3ª tanda): la entrevista va en su formato original (16:9, sin agrandar: agrandada se pixelaba), centrada,
// con una foto de producto arriba y otra abajo. Las fotos van un poco apagadas para que el foco quede en Adriana.
const MARCO_VIDEO_ALTO = 608; // 1080 × 9/16
const MARCO_FOTO_FILTRO = "brightness(0.8) saturate(0.95)";
const MARCO_PUSH = 0.04; // acercamiento lento de las fotos del marco
// El logo que trae la entrevista se borra en el proxy (borrar_logo.py): el video va en su tamaño, sin acercar
const MARCO_VIDEO_ESCALA = 1;
const MARCO_VIDEO_ORIGEN = "50% 50%";
const ETIQUETA_ABAJO = 590; // px desde abajo: rótulos y nombres de producto, por encima de los subtítulos
const VELO_ABAJO =
  "linear-gradient(to top, rgba(30,20,8,0.55) 0%, rgba(30,20,8,0.3) 30%, rgba(30,20,8,0) 48%)";
const VELO_ARRIBA =
  "linear-gradient(to bottom, rgba(30,20,8,0.35) 0%, rgba(30,20,8,0) 22%)";
const TINTA = "#fffaf0";
const SOMBRA = "0 1px 14px rgba(30,20,8,0.7), 0 0 3px rgba(30,20,8,0.45)"; // más marcada: sobre la ropa clara de Adriana el subtítulo se perdía
const CIERRE_LOGO = 560;
const CIERRE_ENTRA = 22;
const MUSICA_FUNDIDO_SALIDA = 1.6; // s
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.out(Easing.cubic);

// ---------- Datos ----------
export type Toma = {
  tipo: "video" | "foto";
  src: string; // dentro de public/
  hasta: number; // s del reel en que termina la toma (empieza donde termina la anterior)
  desdeS?: number; // video: segundo del archivo donde empieza
  x?: number; // % horizontal del recorte (objectPosition) para material horizontal
  y?: number; // % vertical
  empuja?: "dentro" | "fuera";
  filtro?: string; // CSS filter (p. ej. bajar el contraste de la entrevista)
  marco?: { arriba: string; abajo: string; yArriba?: number; yAbajo?: number }; // video 16:9 al centro + 2 fotos
  entrada?: Entrada; // cómo entra la toma (por defecto, fundido)
};
export type Entrada = "fundido" | "corte" | "barrido";
export type Rotulo = {
  desde: number;
  hasta: number;
  lineas: string[];
  lado: "izquierda" | "derecha";
  arriba?: boolean;
  abajoPx?: number; // px desde abajo (por defecto ETIQUETA_ABAJO)
  margenPx?: number; // px desde el borde lateral (por defecto ROTULO_MARGEN)
  arribaPx?: number; // px desde arriba si va arriba (por defecto ROTULO_ARRIBA)
  cursiva?: boolean; // todos los renglones en Didot cursiva (p. ej. "Archivo Animaná")
};
export type Subtitulo = { ini: number; fin: number; texto: string };

export type ReelAdrianaProps = {
  tomas: Toma[];
  rotulos: Rotulo[];
  subtitulos: Subtitulo[];
  voz: string;
  musica?: string; // opcional hasta elegir el tema
  musicaDb: number; // bajo la voz
  musicaPlacaDb: number; // en la placa
  musicaDesdeS?: number;
  cierreS: number; // duración de la placa
};

const seg = (s: number) => Math.round(s * FPS);
const db = (d: number) => Math.pow(10, d / 20);

export const duracionReelAdriana = (p: ReelAdrianaProps) =>
  seg(p.tomas[p.tomas.length - 1].hasta + p.cierreS);

// ---------- Piezas ----------
const Medio: React.FC<{ t: Toma; dura: number }> = ({ t, dura }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, dura], [0, 1], clamp);
  const k = t.empuja === "fuera" ? 1 + PUSH * (1 - p) : 1 + PUSH * p;
  const estilo: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: `${t.x ?? 50}% ${t.y ?? 50}%`,
    transform: `scale(${k})`,
    transformOrigin: `${t.x ?? 50}% ${t.y ?? 45}%`,
    filter: t.filtro,
  };
  if (t.marco) {
    const alto = (1920 - MARCO_VIDEO_ALTO) / 2;
    const kf = 1 + MARCO_PUSH * p;
    const foto = (src: string, y: number, top: number): React.ReactNode => (
      <div
        style={{
          position: "absolute",
          left: 0,
          top,
          width: 1080,
          height: alto,
          overflow: "hidden",
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: `50% ${y}%`,
            transform: `scale(${kf})`,
            transformOrigin: `50% ${y}%`,
            filter: MARCO_FOTO_FILTRO,
          }}
        />
      </div>
    );
    return (
      <AbsoluteFill style={{ overflow: "hidden", background: ANIMANA_MARRON }}>
        {foto(t.marco.arriba, t.marco.yArriba ?? 30, 0)}
        {foto(t.marco.abajo, t.marco.yAbajo ?? 60, alto + MARCO_VIDEO_ALTO)}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: alto,
            width: 1080,
            height: MARCO_VIDEO_ALTO,
            overflow: "hidden",
          }}
        >
          {t.tipo === "video" ? (
            <OffthreadVideo
              src={staticFile(t.src)}
              trimBefore={seg(t.desdeS ?? 0)}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: `${t.x ?? 50}% 50%`,
                filter: t.filtro,
                transform: `scale(${MARCO_VIDEO_ESCALA})`,
                transformOrigin: MARCO_VIDEO_ORIGEN,
              }}
            />
          ) : null}
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {t.tipo === "video" ? (
        <OffthreadVideo
          src={staticFile(t.src)}
          trimBefore={seg(t.desdeS ?? 0)}
          muted
          style={estilo}
        />
      ) : (
        <Img src={staticFile(t.src)} style={estilo} />
      )}
    </AbsoluteFill>
  );
};

const Fundido: React.FC<{ entra: boolean; children: React.ReactNode }> = ({
  entra,
  children,
}) => {
  const frame = useCurrentFrame();
  const o = entra ? interpolate(frame, [0, CRUCE], [0, 1], clamp) : 1;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

const cruce = (e: Entrada | undefined) =>
  e === "corte" ? 0 : e === "barrido" ? BARRIDO : CRUCE;
const paso = Easing.inOut(Easing.cubic);

// Entrada y salida de cada toma: fundido, corte seco o barrido (la imagen pasa de derecha a izquierda con desenfoque).
const Transicion: React.FC<{
  entra?: Entrada;
  sale?: Entrada;
  propio: number;
  children: React.ReactNode;
}> = ({ entra, sale, propio, children }) => {
  const frame = useCurrentFrame();
  let x = 0;
  let blur = 0;
  let o = 1;
  if (entra === "fundido") o = interpolate(frame, [0, CRUCE], [0, 1], clamp);
  if (entra === "barrido" && frame < BARRIDO) {
    const p = frame / BARRIDO;
    x = (1 - paso(p)) * 1080;
    blur = Math.sin(Math.PI * p) * BARRIDO_BLUR; // más borrosa en el medio del paso
  }
  if (sale === "barrido" && frame >= propio) {
    const p = interpolate(frame, [propio, propio + BARRIDO], [0, 1], clamp);
    x = -paso(p) * 1080;
    blur = Math.sin(Math.PI * p) * BARRIDO_BLUR;
  }
  const k = 1 + BARRIDO_ESCALA * (blur / BARRIDO_BLUR);
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        transform: x || blur ? `translateX(${x}px) scale(${k})` : undefined,
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// "| Texto": la barra crece y el texto se revela de izquierda a derecha; sale con un fundido corto.
const RotuloBarra: React.FC<{ r: Rotulo; dura: number }> = ({ r, dura }) => {
  const frame = useCurrentFrame();
  const a = suave(interpolate(frame, [0, ROTULO_ENTRA], [0, 1], clamp));
  const b = suave(interpolate(frame, [6, ROTULO_ENTRA + 10], [0, 1], clamp));
  const sale = interpolate(frame, [dura - ROTULO_SALE, dura], [1, 0], clamp);
  const derecha = r.lado === "derecha";
  return (
    <AbsoluteFill style={{ opacity: sale }}>
      <div
        style={{
          position: "absolute",
          ...(r.arriba
            ? { top: r.arribaPx ?? ROTULO_ARRIBA }
            : { bottom: r.abajoPx ?? ETIQUETA_ABAJO }),
          ...(derecha
            ? { right: r.margenPx ?? ROTULO_MARGEN }
            : { left: r.margenPx ?? ROTULO_MARGEN }),
          display: "flex",
          alignItems: "stretch",
          gap: 22,
        }}
      >
        <div
          style={{
            width: ROTULO_BARRA,
            background: TINTA,
            transform: `scaleY(${a})`,
            transformOrigin: "50% 0%",
            boxShadow: SOMBRA,
          }}
        />
        <div style={{ clipPath: `inset(0 ${(1 - b) * 100}% 0 0)` }}>
          {r.lineas.map((l, i) => {
            const it = i === 1 || r.cursiva;
            return (
              <div
                key={l}
                style={{
                  fontFamily: it ? ANIMANA_DIDOT_ITALIC : animana.fuente,
                  fontStyle: it ? "italic" : "normal",
                  fontSize:
                    r.arriba || it
                      ? it
                        ? ROTULO_TAMANO_2
                        : ROTULO_TAMANO
                      : ETIQUETA_TAMANO,
                  letterSpacing: it ? 0 : "0.06em",
                  lineHeight: 1.35,
                  color: TINTA,
                  textShadow: SOMBRA,
                  whiteSpace: "nowrap",
                }}
              >
                {l}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Subtitulos: React.FC<{ subs: Subtitulo[] }> = ({ subs }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const s = subs.find((x) => t >= x.ini && t < x.fin);
  if (!s) return null;
  const f0 = seg(s.ini);
  const f1 = seg(s.fin);
  const o = Math.min(
    interpolate(frame, [f0, f0 + SUB_FUNDIDO], [0, 1], clamp),
    interpolate(frame, [f1 - SUB_FUNDIDO, f1], [1, 0], clamp),
  );
  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: SUB_ABAJO,
      }}
    >
      <div
        style={{
          fontFamily: animana.fuente,
          fontSize: SUB_TAMANO,
          letterSpacing: `${SUB_ESPACIO}em`,
          color: TINTA,
          textShadow: SOMBRA,
          textAlign: "center",
          maxWidth: 900,
          lineHeight: 1.3,
          opacity: o,
        }}
      >
        {s.texto}
      </div>
    </AbsoluteFill>
  );
};

const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const a = suave(interpolate(frame, [4, 4 + CIERRE_ENTRA], [0, 1], clamp));
  return (
    <AbsoluteFill
      style={{
        background: ANIMANA_HUESO,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Img
        src={staticFile("marcas/animana/logo-completo-taupe.png")}
        style={{
          width: CIERRE_LOGO,
          opacity: a,
          transform: `translateY(${(1 - a) * 18}px)`,
          filter: `blur(${(1 - a) * 6}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- Composición ----------
export const ReelAdriana: React.FC<ReelAdrianaProps> = (p) => {
  const total = duracionReelAdriana(p);
  const finTomas = seg(p.tomas[p.tomas.length - 1].hasta);
  const volMusica = (f: number) => {
    const base = interpolate(
      f,
      [finTomas - 20, finTomas + 10],
      [db(p.musicaDb), db(p.musicaPlacaDb)],
      clamp,
    );
    const salida = interpolate(
      f,
      [total - seg(MUSICA_FUNDIDO_SALIDA), total - 1],
      [1, 0],
      clamp,
    );
    const entrada = interpolate(f, [0, 15], [0, 1], clamp);
    return base * salida * entrada;
  };
  let desde = 0;
  return (
    <AbsoluteFill style={{ background: ANIMANA_MARRON }}>
      {p.tomas.map((t, i) => {
        const ini = seg(desde);
        const fin = seg(t.hasta);
        desde = t.hasta;
        const sigue =
          i + 1 < p.tomas.length
            ? (p.tomas[i + 1].entrada ?? "fundido")
            : "fundido";
        const dur = fin - ini + cruce(sigue); // se superpone con la toma (o la placa) siguiente mientras entra
        return (
          <Sequence key={i} from={ini} durationInFrames={dur} layout="none">
            <Transicion
              entra={i > 0 ? (t.entrada ?? "fundido") : undefined}
              sale={sigue}
              propio={fin - ini}
            >
              <Medio t={t} dura={dur} />
            </Transicion>
          </Sequence>
        );
      })}
      <Sequence durationInFrames={finTomas} layout="none">
        <AbsoluteFill style={{ background: VELO_ABAJO }} />
        <AbsoluteFill style={{ background: VELO_ARRIBA }} />
      </Sequence>
      {p.rotulos.map((r, i) => (
        <Sequence
          key={`r${i}`}
          from={seg(r.desde)}
          durationInFrames={seg(r.hasta - r.desde)}
          layout="none"
        >
          <RotuloBarra r={r} dura={seg(r.hasta - r.desde)} />
        </Sequence>
      ))}
      <Subtitulos subs={p.subtitulos} />
      <Sequence
        from={finTomas}
        durationInFrames={total - finTomas}
        layout="none"
      >
        <Fundido entra>
          <Cierre />
        </Fundido>
      </Sequence>
      <Audio src={staticFile(p.voz)} />
      {p.musica ? (
        <Audio
          src={staticFile(p.musica)}
          trimBefore={seg(p.musicaDesdeS ?? 0)}
          volume={volMusica}
        />
      ) : null}
    </AbsoluteFill>
  );
};
