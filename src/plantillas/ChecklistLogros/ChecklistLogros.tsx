// Plantilla "ChecklistLogros": repaso rápido de actividades con un check de "logrado" en cada una (CEI, 2026-11-18).
// Cada actividad dura 3 pulsos de la música (~1,5 s a 117 bpm):
//  - el fondo de la actividad entra como un iris que se abre desde el check de la anterior, justo en el pulso;
//  - el título sube por una máscara; las fotos caen como fotos impresas, una cada medio pulso;
//  - a los 2/3 del primer pulso y medio, el sello circular con el check se estampa y la tilde se dibuja;
// y al final, una placa con la lista entera que se va tildando en cascada (todo junto, como resumen).
// Colores del CEI, uno distinto por actividad. Tipografías del CEI: New Spirit (actividad) y Filson Pro.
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
import { cargarFuentesCei, FILSON, NEW_SPIRIT } from "../../marcas/cei/fuentes";
cargarFuentesCei();

// ---------- Tiempos (cuadros a 30 fps) ----------
const FPS = 30;
const IRIS = 6; // cuadros que tarda el iris en cubrir la pantalla (termina en el pulso)
const ADELANTO = 2; // cuadros antes del pulso en que ya empiezan título y fotos (que no quede un cuadro de color liso)
const TITULO_ENTRA = 9;
const TITULO_SUBE = 110; // % del alto del renglón
const FOTO_PASO = 5; // cuadros entre foto y foto (rápidas: el check tiene que quedar a la vista antes del cambio)
const FOTO_ENTRA = 9;
const FOTO_ESCALA_INICIAL = 1.35;
const FOTO_GIRO_EXTRA = 8; // grados de más al caer
const CHECK_EN = 20; // cuadro (desde el pulso de la actividad) en que se estampa el check: queda completo ~10 cuadros antes del iris
const CHECK_POP = 8;
const CHECK_TRAZO = 8;
const LISTA_FILA_PASO = 3; // cuadros entre fila y fila de la lista final
const LISTA_FILA_ENTRA = 8;
const LISTA_CHECK_DESDE = 12; // cuadro en que se tilda la primera fila
const LISTA_CHECK_PASO = 4; // cuadros entre tilde y tilde (cascada, en semicorcheas)
const MUSICA_FUNDIDO = 0.25; // s al final

// ---------- Geometría (1080×1920) ----------
const TITULO_Y = 300; // px: arriba de la zona segura de Instagram
const TITULO_TAMANO = 84;
const CONTADOR_TAMANO = 34;
const BORDE_FOTO = 16; // marco blanco de la foto impresa
const CHECK_DIAMETRO = 230;
const LISTA_TAMANO = 68;
const FOTOS_SEPARACION = 80; // px entre el pie del título y el borde de arriba de las fotos (con pegarFotos)
const LISTA_CAJA = 74;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const REBOTE = Easing.bezier(0.34, 1.56, 0.64, 1);
const p = (
  f: number,
  a: number,
  dura: number,
  easing: (t: number) => number = EASE,
) => interpolate(f, [a, a + dura], [0, 1], { ...clamp, easing });

// ---------- Datos ----------
export type Foto = { src: string; aspecto: number; x?: number; y?: number }; // x,y: % de foco del recorte
export type Actividad = {
  titulo: string;
  fotos: Foto[];
  fondo: string;
  tinta: string; // texto
  sello: string; // color del sello del check
  selloTinta: string; // color de la tilde
  renglones?: number; // renglones que ocupa el título (1 por defecto): para pegar las fotos debajo
};
export type ChecklistLogrosProps = {
  actividades: Actividad[];
  inicios: number[]; // s en que arranca cada actividad (en un pulso); el último es el inicio de la lista final
  duracionS: number;
  musica: string;
  lista: { fondo: string; tinta: string; caja: string; tilde: string };
  contador?: boolean; // "01 / 07" arriba del título (por defecto sí; CEI v1: sin contador)
  centrarFotos?: boolean; // todas las fotos centradas en x (sin el zigzag izquierda/derecha)
  pegarFotos?: boolean; // sube las fotos hasta FOTOS_SEPARACION px debajo del título (CEI v2)
};
type Opciones = { contador: boolean; centrar: boolean; pegar: boolean };

const seg = (s: number) => Math.round(s * FPS);
export const duracionChecklist = (p: ChecklistLogrosProps) => seg(p.duracionS);

// Ubicación de las fotos según cuántas son: centro (px), ancho y giro
const DISPOSICION: Record<
  number,
  { x: number; y: number; ancho: number; giro: number }[]
> = {
  1: [{ x: 540, y: 1080, ancho: 940, giro: -3 }],
  2: [
    { x: 480, y: 900, ancho: 850, giro: -5 },
    { x: 600, y: 1300, ancho: 850, giro: 4 },
  ],
  3: [
    { x: 460, y: 830, ancho: 780, giro: -6 },
    { x: 630, y: 1125, ancho: 780, giro: 5 },
    { x: 470, y: 1415, ancho: 780, giro: -2 },
  ],
};
// fotos de la actividad: centradas en x si se pide, y subidas para quedar cerca del título si se pide
const disposicion = (a: Actividad, o: Opciones) => {
  const base = DISPOSICION[a.fotos.length].map((d) =>
    o.centrar ? { ...d, x: 540 } : d,
  );
  if (!o.pegar) return base;
  const pieTitulo =
    TITULO_Y +
    (o.contador ? CONTADOR_TAMANO * 1.2 + 10 : 0) +
    (a.renglones ?? 1) * TITULO_TAMANO * 1.04;
  const arriba = Math.min(
    ...base.map((d, i) => d.y - d.ancho / a.fotos[i].aspecto / 2),
  );
  const dy = Math.min(0, pieTitulo + FOTOS_SEPARACION - arriba);
  return base.map((d) => ({ ...d, y: d.y + dy }));
};
// el sello va sobre la esquina inferior derecha de la última foto
const ubicarSello = (a: Actividad, o: Opciones) => {
  const n = a.fotos.length;
  const d = disposicion(a, o)[n - 1];
  return {
    x: Math.min(d.x + d.ancho / 2 - 40, 1080 - CHECK_DIAMETRO / 2 - 40),
    y: d.y + 230,
  };
};

// ---------- Piezas ----------
const Tilde: React.FC<{ t: number; color: string; grosor: number }> = ({
  t,
  color,
  grosor,
}) =>
  t > 0 ? (
    <path
      d="M 26 52 L 43 69 L 76 33"
      fill="none"
      stroke={color}
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={`${t} 2`}
    />
  ) : null;

const Iris: React.FC<{
  desde: { x: number; y: number };
  color: string;
  children: React.ReactNode;
}> = ({ desde, color, children }) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [0, IRIS], [0, 2300], {
    ...clamp,
    easing: Easing.in(Easing.quad),
  });
  return (
    <AbsoluteFill
      style={{
        clipPath:
          f >= IRIS ? undefined : `circle(${r}px at ${desde.x}px ${desde.y}px)`,
      }}
    >
      <AbsoluteFill style={{ background: color }} />
      {children}
    </AbsoluteFill>
  );
};

const Escena: React.FC<{
  a: Actividad;
  n: number;
  total: number;
  o: Opciones;
}> = ({ a, n, total, o }) => {
  const { contador } = o;
  const f = useCurrentFrame() - IRIS; // 0 = el pulso
  const fa = f + ADELANTO; // título y fotos arrancan un poco antes del pulso
  const t = p(fa, 0, TITULO_ENTRA);
  const cont = p(fa, 2, TITULO_ENTRA);
  const sello = ubicarSello(a, o);
  const pop = p(f, CHECK_EN, CHECK_POP, REBOTE);
  const trazo = p(f, CHECK_EN + 3, CHECK_TRAZO, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      {/* contador y título */}
      <div
        style={{
          position: "absolute",
          top: TITULO_Y,
          left: 40,
          right: 40,
          textAlign: "center",
        }}
      >
        {contador ? (
          <div style={{ overflow: "hidden" }}>
            <div
              style={{
                fontFamily: FILSON,
                fontWeight: 500,
                fontSize: CONTADOR_TAMANO,
                letterSpacing: "0.18em",
                color: a.tinta,
                opacity: 0.8 * cont,
                transform: `translateY(${(1 - cont) * 100}%)`,
              }}
            >
              {String(n).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </div>
          </div>
        ) : null}
        <div
          style={{
            overflow: "hidden",
            paddingBottom: 12,
            marginTop: contador ? 10 : 0,
          }}
        >
          <div
            style={{
              fontFamily: NEW_SPIRIT,
              fontWeight: 600,
              fontSize: TITULO_TAMANO,
              lineHeight: 1.04,
              color: a.tinta,
              transform: `translateY(${(1 - t) * TITULO_SUBE}%)`,
            }}
          >
            {a.titulo}
          </div>
        </div>
      </div>

      {/* fotos impresas que caen una tras otra */}
      {a.fotos.map((foto, i) => {
        const d = disposicion(a, o)[i];
        const k = p(fa, 2 + i * FOTO_PASO, FOTO_ENTRA);
        if (k <= 0) return null;
        const alto = d.ancho / foto.aspecto;
        const escala = FOTO_ESCALA_INICIAL + (1 - FOTO_ESCALA_INICIAL) * k;
        const giro = d.giro + (1 - k) * FOTO_GIRO_EXTRA * (i % 2 ? -1 : 1);
        return (
          <div
            key={foto.src}
            style={{
              position: "absolute",
              left: d.x - d.ancho / 2,
              top: d.y - alto / 2,
              width: d.ancho,
              height: alto,
              background: "#fffaf3",
              padding: BORDE_FOTO,
              boxSizing: "border-box",
              boxShadow: `0 ${18 * k}px ${44 * k}px rgba(7,27,43,${0.38 * k})`,
              transform: `rotate(${giro}deg) scale(${escala})`,
              opacity: Math.min(1, k * 2.5),
            }}
          >
            <Img
              src={staticFile(foto.src)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: `${foto.x ?? 50}% ${foto.y ?? 50}%`,
              }}
            />
          </div>
        );
      })}

      {/* sello con el check: se estampa en el 2º pulso */}
      {pop > 0 ? (
        <svg
          viewBox="0 0 100 100"
          width={CHECK_DIAMETRO}
          height={CHECK_DIAMETRO}
          style={{
            position: "absolute",
            left: sello.x - CHECK_DIAMETRO / 2,
            top: sello.y - CHECK_DIAMETRO / 2,
            transform: `scale(${pop}) rotate(${(1 - pop) * -25 - 8}deg)`,
            overflow: "visible",
            filter: "drop-shadow(0 10px 18px rgba(7,27,43,0.35))",
          }}
        >
          <circle cx={50} cy={50} r={46} fill={a.sello} />
          <circle
            cx={50}
            cy={50}
            r={40}
            fill="none"
            stroke={a.selloTinta}
            strokeWidth={2}
            strokeOpacity={0.55}
          />
          <Tilde t={trazo} color={a.selloTinta} grosor={10} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

const ListaFinal: React.FC<{
  actividades: Actividad[];
  c: ChecklistLogrosProps["lista"];
}> = ({ actividades, c }) => {
  const f = useCurrentFrame() - IRIS + ADELANTO;
  const alto = LISTA_CAJA + 50;
  const y0 = 960 - (actividades.length * alto) / 2;
  return (
    <AbsoluteFill>
      {actividades.map((a, i) => {
        const k = p(f, i * LISTA_FILA_PASO, LISTA_FILA_ENTRA);
        const tilde = p(
          f,
          LISTA_CHECK_DESDE + i * LISTA_CHECK_PASO,
          6,
          Easing.out(Easing.cubic),
        );
        const llena = p(f, LISTA_CHECK_DESDE + i * LISTA_CHECK_PASO, 4);
        return (
          <div
            key={a.titulo}
            style={{
              position: "absolute",
              left: 90,
              right: 40,
              top: y0 + i * alto,
              height: LISTA_CAJA,
              display: "flex",
              alignItems: "center",
              gap: 34,
              opacity: k,
              transform: `translateX(${(1 - k) * -60}px)`,
            }}
          >
            <svg
              viewBox="0 0 100 100"
              width={LISTA_CAJA}
              height={LISTA_CAJA}
              style={{ flex: "none", overflow: "visible" }}
            >
              <rect
                x={4}
                y={4}
                width={92}
                height={92}
                rx={22}
                fill={c.caja}
                fillOpacity={llena}
                stroke={c.caja}
                strokeWidth={8}
              />
              <g
                transform={`translate(50 50) scale(${1 + 0.25 * Math.sin(Math.PI * llena)}) translate(-50 -50)`}
              >
                <Tilde t={tilde} color={c.tilde} grosor={13} />
              </g>
            </svg>
            <div
              style={{
                fontFamily: NEW_SPIRIT,
                fontWeight: 500,
                fontSize: LISTA_TAMANO,
                color: c.tinta,
                whiteSpace: "nowrap",
              }}
            >
              {a.titulo}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const ChecklistLogros: React.FC<ChecklistLogrosProps> = (props) => {
  const {
    actividades,
    inicios,
    musica,
    lista,
    contador = true,
    centrarFotos = false,
    pegarFotos = false,
  } = props;
  const total = duracionChecklist(props);
  const o: Opciones = { contador, centrar: centrarFotos, pegar: pegarFotos };
  return (
    <AbsoluteFill style={{ background: actividades[0].fondo }}>
      {actividades.map((a, i) => {
        // el iris se abre desde el sello de la actividad anterior (la primera, desde el centro) y termina en el pulso
        const desde =
          i === 0 ? { x: 540, y: 960 } : ubicarSello(actividades[i - 1], o);
        const ini = Math.max(0, seg(inicios[i]) - IRIS);
        const fin = seg(inicios[i + 1]) - IRIS;
        return (
          <Sequence
            key={a.titulo}
            from={i === 0 ? ini : ini}
            durationInFrames={fin - ini + IRIS}
          >
            <Iris desde={desde} color={a.fondo}>
              <Escena a={a} n={i + 1} total={actividades.length} o={o} />
            </Iris>
          </Sequence>
        );
      })}
      <Sequence from={seg(inicios[actividades.length]) - IRIS}>
        <Iris
          desde={ubicarSello(actividades[actividades.length - 1], o)}
          color={lista.fondo}
        >
          <ListaFinal actividades={actividades} c={lista} />
        </Iris>
      </Sequence>
      <Audio
        src={staticFile(musica)}
        volume={(fr) =>
          interpolate(fr, [total - seg(MUSICA_FUNDIDO), total], [1, 0], clamp)
        }
      />
    </AbsoluteFill>
  );
};
