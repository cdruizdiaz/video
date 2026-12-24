// Trabajo 2026-11-20_animana_r2-noviembre (v3): montaje con recortes al estilo de la referencia del cliente
// ("R4 Final Chal amathilde.mp4"): cada foto entra en seco, entera o en franjas horizontales que tapan parte de la
// anterior; a veces la foto se completa en el golpe siguiente y a veces la tapa otra. Las imágenes no se animan
// (ni zoom, ni barridos, ni fundidos). Textos chicos en Gotham, en mayúsculas espaciadas, blancos y lisos (sin sombra
// ni velo), que entran con un fundido cerrando el espaciado. Placa hueso con el logo por corte seco.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ANIMANA_HUESO, ANIMANA_MARRON, animana } from "../../marcas/animana/marca";

// ---------- Constantes ----------
const FPS = 30;
const ANCHO = 1080;
const ALTO = 1920;
const FILTRO_FOTO = "brightness(1.03) contrast(0.95) saturate(0.97)";
const TEXTO_CENTRO = 960;
const TAMANO = 40;
const TAMANO_2 = 27;
const ESPACIADO = 0.26; // em
const ESPACIADO_ENTRA = 0.42; // em al empezar
const ENTRA = 12; // cuadros del fundido de entrada del texto
const SALE = 8;
const TINTA = "#FFFFFF";
const PLACA_LOGO = 560;
const MUSICA_SALE = 1.0; // s
// Voz en off y subtítulos (R4 noviembre): Gotham Book 40 px sin caja, a 460 px del borde inferior (márgenes de
// Instagram), con sombra marcada (sobre las fotos claras se pierden); la música va ~20 dB bajo la voz y sube en la placa
const SUB_TAMANO = 40;
const SUB_ABAJO = 460;
const SUB_ANCHO = 900;
const SUB_SOMBRA = "0 2px 14px rgba(25,16,6,0.85), 0 0 3px rgba(25,16,6,0.7)";
const MUSICA_BAJO_VOZ = 0.1; // −20 dB
const MUSICA_PLACA = 0.5; // −6 dB
const MUSICA_RAMPA = 0.6; // s
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const suave = Easing.out(Easing.cubic);

// ---------- Datos ----------
export type Encuadre = { src: string; w: number; h: number; cx?: number; cy?: number; zoom?: number };
// Un recorte: en "desde" aparece la foto entera (sin bandas) o solo esas franjas (fracciones del alto, 0–1), encima de
// lo que ya está. Una foto entera tapa todo lo anterior.
// "rects" (R4): rectángulos de cualquier tamaño, en fracciones del cuadro. Sin foto propia son una ventana a la foto del
// recorte (encuadrada a pantalla completa); con foto, la foto entera encuadrada dentro del rectángulo (recuadro).
export type Rect = { x: number; y: number; w: number; h: number; foto?: Encuadre };
export type Recorte = {
  desde: number;
  foto: Encuadre;
  bandas?: [number, number][];
  rects?: Rect[];
  video?: { src: string; desdeS: number };
};
export type Voz = { src: string; desdeS: number; inicioS: number; durS: number }; // tramo de la voz: [desdeS, desdeS+durS] del archivo, en inicioS del reel
export type Subtitulo = { desde: number; hasta: number; texto: string };
export type Texto = { desde: number; hasta: number; lineas: string[] };
export type MontajeRecortesProps = {
  recortes: Recorte[];
  finRecortes: number;
  textos: Texto[];
  musica: string;
  placaS: number;
  voces?: Voz[]; // con voz, la música va por debajo y sube en la placa
  subtitulos?: Subtitulo[];
};

const seg = (s: number) => Math.round(s * FPS);
export const duracionMontajeRecortes = (p: MontajeRecortesProps) => seg(p.finRecortes + p.placaS);

const Foto: React.FC<{ e: Encuadre; caja?: { w: number; h: number } }> = ({ e, caja = { w: ANCHO, h: ALTO } }) => {
  const s = Math.max(caja.w / e.w, caja.h / e.h) * (e.zoom ?? 1);
  const W = e.w * s;
  const H = e.h * s;
  const left = Math.min(0, Math.max(caja.w - W, caja.w / 2 - (e.cx ?? 0.5) * W));
  const top = Math.min(0, Math.max(caja.h - H, caja.h / 2 - (e.cy ?? 0.5) * H));
  return <Img src={staticFile(e.src)} style={{ position: "absolute", left, top, width: W, height: H, maxWidth: "none", filter: FILTRO_FOTO }} />;
};

const Montaje: React.FC<{ recortes: Recorte[] }> = ({ recortes }) => {
  const frame = useCurrentFrame();
  const vivos = recortes.filter((r) => seg(r.desde) <= frame);
  let ultimaEntera = 0;
  vivos.forEach((r, i) => {
    if (!r.bandas && !r.rects) ultimaEntera = i;
  });
  return (
    <AbsoluteFill style={{ background: ANIMANA_MARRON, overflow: "hidden" }}>
      {vivos.slice(ultimaEntera).map((r, i) =>
        r.rects ? (
          r.rects.map((q, j) =>
            q.foto ? (
              <div
                key={`${i}-${j}`}
                style={{ position: "absolute", left: q.x * ANCHO, top: q.y * ALTO, width: q.w * ANCHO, height: q.h * ALTO, overflow: "hidden" }}
              >
                <Foto e={q.foto} caja={{ w: q.w * ANCHO, h: q.h * ALTO }} />
              </div>
            ) : (
              <AbsoluteFill
                key={`${i}-${j}`}
                style={{ clipPath: `inset(${q.y * 100}% ${(1 - q.x - q.w) * 100}% ${(1 - q.y - q.h) * 100}% ${q.x * 100}%)` }}
              >
                <Foto e={r.foto} />
              </AbsoluteFill>
            ),
          )
        ) : r.bandas ? (
          r.bandas.map(([a, b], j) => (
            <AbsoluteFill key={`${i}-${j}`} style={{ clipPath: `inset(${a * 100}% 0 ${(1 - b) * 100}% 0)` }}>
              <Foto e={r.foto} />
            </AbsoluteFill>
          ))
        ) : (
          <AbsoluteFill key={i}>
            {r.video ? (
              <Sequence from={seg(r.desde)} layout="none">
                <OffthreadVideo src={staticFile(r.video.src)} trimBefore={seg(r.video.desdeS)} muted style={{ width: ANCHO, height: ALTO, objectFit: "cover" }} />
              </Sequence>
            ) : (
              <Foto e={r.foto} />
            )}
          </AbsoluteFill>
        ),
      )}
    </AbsoluteFill>
  );
};

const TextoModa: React.FC<{ t: Texto }> = ({ t }) => {
  const frame = useCurrentFrame();
  const dura = seg(t.hasta - t.desde);
  const e = suave(interpolate(frame, [0, ENTRA], [0, 1], clamp));
  const sale = interpolate(frame, [dura - SALE, dura], [1, 0], clamp);
  const esp = ESPACIADO_ENTRA + (ESPACIADO - ESPACIADO_ENTRA) * e;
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
          fontFamily: animana.fuente,
          textTransform: "uppercase",
        }}
      >
        {t.lineas.map((linea, i) => {
          const em = i === 0 ? esp : esp * 0.85;
          return (
            <div key={i} style={{ fontSize: i === 0 ? TAMANO : TAMANO_2, letterSpacing: `${em}em`, paddingLeft: `${em}em`, lineHeight: i === 0 ? 1.25 : 2 }}>
              {linea}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const SubtituloVista: React.FC<{ texto: string }> = ({ texto }) => (
  <AbsoluteFill>
    <div
      style={{
        position: "absolute",
        left: (ANCHO - SUB_ANCHO) / 2,
        width: SUB_ANCHO,
        bottom: SUB_ABAJO,
        textAlign: "center",
        color: TINTA,
        fontFamily: animana.fuente,
        fontSize: SUB_TAMANO,
        lineHeight: 1.3,
        textShadow: SUB_SOMBRA,
      }}
    >
      {texto}
    </div>
  </AbsoluteFill>
);

const Placa: React.FC = () => (
  <AbsoluteFill style={{ background: ANIMANA_HUESO, alignItems: "center", justifyContent: "center" }}>
    <Img src={staticFile("marcas/animana/logo-completo-taupe.png")} style={{ width: PLACA_LOGO }} />
  </AbsoluteFill>
);

export const MontajeRecortes: React.FC<MontajeRecortesProps> = (p) => {
  const total = duracionMontajeRecortes(p);
  const fin = seg(p.finRecortes);
  const sale = (f: number) => interpolate(f, [total - seg(MUSICA_SALE), total - 1], [1, 0], clamp);
  const vol = (f: number) =>
    p.voces
      ? interpolate(f, [fin - seg(MUSICA_RAMPA), fin], [MUSICA_BAJO_VOZ, MUSICA_PLACA], clamp) * sale(f)
      : sale(f);
  return (
    <AbsoluteFill style={{ background: ANIMANA_MARRON }}>
      <Sequence durationInFrames={fin} layout="none">
        <Montaje recortes={p.recortes} />
      </Sequence>
      {p.textos.map((t, i) => (
        <Sequence key={i} from={seg(t.desde)} durationInFrames={seg(t.hasta - t.desde)} layout="none">
          <TextoModa t={t} />
        </Sequence>
      ))}
      <Sequence from={fin} durationInFrames={total - fin} layout="none">
        <Placa />
      </Sequence>
      {(p.subtitulos ?? []).map((s, i) => (
        <Sequence key={`s${i}`} from={seg(s.desde)} durationInFrames={Math.max(1, seg(s.hasta) - seg(s.desde))} layout="none">
          <SubtituloVista texto={s.texto} />
        </Sequence>
      ))}
      {(p.voces ?? []).map((v, i) => (
        <Sequence key={`v${i}`} from={seg(v.inicioS)} durationInFrames={seg(v.durS)} layout="none">
          <Audio src={staticFile(v.src)} trimBefore={seg(v.desdeS)} volume={(f) => Math.min(interpolate(f, [0, 2], [0, 1], clamp), interpolate(f, [seg(v.durS) - 3, seg(v.durS)], [1, 0], clamp))} />
        </Sequence>
      ))}
      <Audio src={staticFile(p.musica)} volume={vol} />
    </AbsoluteFill>
  );
};
