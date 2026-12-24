// Trabajo 2026-11-19_cei_tbow-r1 (v8): hojas que se dan vuelta (por tiras) y libro 3D hecho de cero para las placas.
// El libro de la ilustración de la cliente es plano: para que hojee de verdad (referencia de la cliente:
// Downloads/03a6e00b…_720w.mp4, varias hojas en el aire a la vez, curvadas, de derecha a izquierda) se arma un libro
// 3D con su mismo estilo (tapas bordó, bloques de hojas con cantos, luz dorada en el lomo), apoyado e inclinado como
// en la ilustración. En la apertura, el video va impreso en la página derecha: la cámara termina mirándola de frente y
// tan cerca que el video coincide exacto con la pantalla (entra al plano sin salto).
import React from "react";
import { Easing, interpolate } from "remotion";
import {
  aplicar,
  type Camara,
  css,
  distancia,
  ejes,
  esc,
  FOCAL,
  type M4,
  matrizTira,
  mulN,
  normalTira,
  rotX,
  rotZ,
  tirasHoja,
  tras,
  vista,
} from "./camara3d";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const rad = (g: number) => (g * Math.PI) / 180;

// ---------- hojas por tiras ----------
export type CaraHoja = (s: number) => React.ReactNode; // contenido de la tira que empieza en s (coordenadas de la hoja)
const LUZ_DIR: [number, number, number] = (() => {
  const l: [number, number, number] = [-0.35, -0.55, 0.76];
  const n = Math.hypot(...l);
  return [l[0] / n, l[1] / n, l[2] / n];
})();

export type TiraDibujo = { clave: string; d: number; el: React.ReactNode };

// arma las tiras de una hoja (no las dibuja: se ordenan todas juntas por profundidad)
export const tirasDeHoja = (o: {
  clave: string;
  cam: Camara;
  marco: M4; // hoja (u, v, w) → mundo
  ejeU: [number, number, number]; // u y w del marco en el mundo (para la luz)
  ejeW: [number, number, number];
  ancho: number;
  vDesde: number;
  alto: number;
  n: number;
  theta: number;
  curva: number;
  aMin?: number;
  aMax?: number;
  alfaDe?: (s: number) => number;
  w0?: number;
  frente: CaraHoja;
  dorso: CaraHoja;
}): TiraDibujo[] => {
  const v = vista(o.cam);
  const ds = o.ancho / o.n;
  const mPlano = mulN(v, o.marco);
  const q0 = aplicar(mPlano, [0, 0, 0]);
  const q1 = aplicar(mPlano, [1, 0, 0]);
  const q2 = aplicar(mPlano, [0, 1, 0]);
  const cruzPlano = (q1.x - q0.x) * (q2.y - q0.y) - (q1.y - q0.y) * (q2.x - q0.x);
  const plano = o.ejeW[0] * LUZ_DIR[0] + o.ejeW[1] * LUZ_DIR[1] + o.ejeW[2] * LUZ_DIR[2];
  const tiras = tirasHoja(o.ancho, o.n, o.theta, o.curva, o.aMin, o.aMax, o.alfaDe, o.w0);
  const datos = tiras.map((t) => {
    const local = mulN(o.marco, matrizTira(t, o.vDesde));
    const m = mulN(v, local);
    // ¿se ve el frente? (orientación de la tira proyectada)
    const p0 = aplicar(m, [0, 0, 0]);
    const p1 = aplicar(m, [ds, 0, 0]);
    const p2 = aplicar(m, [0, o.alto, 0]);
    const cruz = (p1.x - p0.x) * (p2.y - p0.y) - (p1.y - p0.y) * (p2.x - p0.x);
    const frente = Math.sign(cruz) === Math.sign(cruzPlano);
    // luz: normal de la tira en el mundo
    const nt = normalTira(t);
    const n: [number, number, number] = [
      nt[0] * o.ejeU[0] + nt[2] * o.ejeW[0],
      nt[0] * o.ejeU[1] + nt[2] * o.ejeW[1],
      nt[0] * o.ejeU[2] + nt[2] * o.ejeW[2],
    ];
    const nl = (frente ? 1 : -1) * (n[0] * LUZ_DIR[0] + n[1] * LUZ_DIR[1] + n[2] * LUZ_DIR[2]);
    const brillo = Math.max(0.58, Math.min(1.2, 1 + 0.7 * (nl - plano)));
    const centro = aplicar(local, [ds / 2, o.alto / 2, 0]);
    return { t, m, frente, brillo, d: distancia(o.cam, [centro.x, centro.y, centro.z]) };
  });
  // la luz se reparte en degradé de borde a borde de cada tira (sin bandas)
  const borde = (i: number) =>
    i <= 0
      ? datos[0].brillo
      : i >= datos.length
        ? datos[datos.length - 1].brillo
        : (datos[i - 1].brillo + datos[i].brillo) / 2;
  const tono = (b: number) =>
    b < 1 ? `rgba(92,52,12,${(1 - b).toFixed(3)})` : `rgba(255,244,214,${((b - 1) * 0.9).toFixed(3)})`;
  return datos.map(({ t, m, frente, d }) => ({
    clave: `${o.clave}-${t.i}`,
    d,
    el: (
      <div
        key={`${o.clave}-${t.i}`}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: ds + 2,
          height: o.alto,
          overflow: "hidden",
          transformOrigin: "0 0",
          transform: css(m),
        }}
      >
        {frente ? o.frente(t.s) : o.dorso(t.s)}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(90deg, ${tono(borde(t.i))} 0px, ${tono(borde(t.i + 1))} ${ds}px)`,
          }}
        />
      </div>
    ),
  }));
};

// =====================================================================================================================
// Libro 3D
// =====================================================================================================================
// coordenadas del libro: x a lo ancho (lomo en x = 0, hojas a izquierda y derecha), y a lo largo del lomo (hacia
// abajo = hacia el espectador), z hacia arriba (fuera de las hojas)
export const LIBRO = {
  PW: 250, // ancho de cada página
  PH: 372, // alto de las páginas
  HUECO: 7, // altura de las hojas en el lomo (se hunden ahí)
  CT: 13, // espesor de las tapas
  M: 17, // lo que la tapa sobresale de las hojas
  TILT: 57, // inclinación (el libro "apoyado", visto desde adelante y arriba)
  GIRO: 22, // giro sobre la mesa (el lomo en diagonal, como en la ilustración)
};
const { PW, PH, HUECO, CT, M } = LIBRO;
const N_SUP = 32; // tiras de la superficie de cada bloque

// forma de la hoja de arriba en reposo: sube empinada desde el lomo y se aplana. A la derecha queda plana (ahí va el
// video, que tiene que ser un plano); a la izquierda hace un domo suave.
const S_PLANO = 0.22;
export const alfaDer = (s: number) => (s < S_PLANO ? 1.15 * (1 - s / S_PLANO) ** 2 : 0);
export const alfaIzq = (s: number) => 1.15 * Math.max(0, 1 - s / S_PLANO) ** 2 + 0.14 * (0.45 - s);
const perfil = (alfa: (s: number) => number) => {
  const n = 80;
  const ds = PW / n;
  let x = 0;
  let z = HUECO;
  const pts: [number, number][] = [[0, HUECO]];
  for (let i = 0; i < n; i++) {
    const a = alfa((i + 0.5) / n);
    x += ds * Math.cos(a);
    z += ds * Math.sin(a);
    pts.push([x, z]);
  }
  return pts;
};
const PERFIL_DER = perfil(alfaDer);
const PERFIL_IZQ = perfil(alfaIzq);
const fin = (p: [number, number][]) => p[p.length - 1];
const Z_PLANO = fin(PERFIL_DER)[1]; // altura de la parte plana de la página derecha
const Z_MAX = Math.max(...PERFIL_IZQ.map((q) => q[1]), Z_PLANO);
// video impreso en la página derecha (9:16), en la parte plana
const X_PLANO = PERFIL_DER[Math.ceil(S_PLANO * 80) + 1][0];
export const VIDEO_PAG = { x: X_PLANO + 8, w: fin(PERFIL_DER)[0] - X_PLANO - 22 };
const VH = (VIDEO_PAG.w * 16) / 9;

export type PoseLibro = { cx: number; cy: number; escala: number; aplanar: number; balanceo?: number };

export const rotLibro = (balanceo = 0): M4 => mulN(rotX(rad(LIBRO.TILT)), rotZ(rad(LIBRO.GIRO + balanceo)));
// rotación de cámara que, con k = 1, mira el libro de frente (inversa de rotLibro)
export const rotHaciaLibro = (k: number): M4 => mulN(rotZ(rad(-LIBRO.GIRO * k)), rotX(rad(-LIBRO.TILT * k)));

export const matrizLibro = (p: PoseLibro): M4 =>
  mulN(tras(p.cx, p.cy, 0), esc(1, 1, p.aplanar), rotLibro(p.balanceo), esc(p.escala, p.escala, p.escala));

// el video sobre la página derecha: elemento de 1080×1920 → mundo
export const matrizVideo = (p: PoseLibro): M4 =>
  mulN(matrizLibro(p), tras(VIDEO_PAG.x, -VH / 2, Z_PLANO + 0.6), esc(VIDEO_PAG.w / 1080, VIDEO_PAG.w / 1080, 1));
export const centroVideo = (p: PoseLibro) => {
  const q = aplicar(matrizLibro(p), [VIDEO_PAG.x + VIDEO_PAG.w / 2, 0, Z_PLANO + 0.6]);
  return [q.x, q.y, q.z] as [number, number, number];
};
// distancia de cámara a la que el video ocupa la pantalla exacta
export const distVideo = (p: PoseLibro) => (FOCAL * VIDEO_PAG.w * p.escala) / 1080;
// punto del lomo, arriba de las hojas (para ubicar la luz)
export const lomoLibro = (p: PoseLibro, z = Z_PLANO) => {
  const q = aplicar(matrizLibro(p), [0, 0, z]);
  return [q.x, q.y, q.z] as [number, number, number];
};

const dirMundo = (p: PoseLibro, v: [number, number, number]): [number, number, number] => {
  const q = aplicar(rotLibro(p.balanceo), v);
  return [q.x, q.y, q.z];
};

// colores
const PAPEL = "linear-gradient(90deg, #c9ad80 0%, #e8d5b1 6%, #f6ead2 18%, #fbf3e3 55%, #f3e5c8 92%, #e2cfa8 100%)";
const CANTO =
  "linear-gradient(180deg, rgba(255,250,235,0.25) 0%, rgba(110,70,30,0.32) 100%), repeating-linear-gradient(180deg, #f4e8cf 0px, #f4e8cf 1.2px, #c4a87c 1.7px, #ecdcbc 2.3px)";
const BORDO = "linear-gradient(135deg, #9a1d2e 0%, #74121f 45%, #520a16 100%)";

const luzLomo = (a: number) =>
  `radial-gradient(ellipse 95% 75% at 0% 50%, rgba(255,236,150,${a.toFixed(3)}) 0%, rgba(255,208,96,${(0.75 * a).toFixed(3)}) 28%, rgba(255,214,130,${(0.3 * a).toFixed(3)}) 62%, rgba(255,226,150,0) 100%)`;

const hojaPapel =
  (luz: number): CaraHoja =>
  (s) => (
    <div
      style={{
        position: "absolute",
        left: -s,
        top: 0,
        width: PW,
        height: PH,
        background: `${luzLomo(luz)}, ${PAPEL}`,
      }}
    />
  );

// una cara plana del libro (con su propio descarte de caras de atrás)
const cara = (
  clave: string,
  v: M4,
  libro: M4,
  o: [number, number, number],
  ex: [number, number, number],
  ey: [number, number, number],
  w: number,
  h: number,
  style: React.CSSProperties,
  contenido?: React.ReactNode,
) => {
  const nz: [number, number, number] = [
    ex[1] * ey[2] - ex[2] * ey[1],
    ex[2] * ey[0] - ex[0] * ey[2],
    ex[0] * ey[1] - ex[1] * ey[0],
  ];
  const m = mulN(v, libro, ejes(ex, ey, nz, o));
  const p0 = aplicar(m, [0, 0, 0]);
  const p1 = aplicar(m, [w, 0, 0]);
  const p2 = aplicar(m, [0, h, 0]);
  const cruz = (p1.x - p0.x) * (p2.y - p0.y) - (p1.y - p0.y) * (p2.x - p0.x);
  if (cruz <= 0) return null;
  return (
    <div
      key={clave}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: w,
        height: h,
        transformOrigin: "0 0",
        transform: css(m),
        ...style,
      }}
    >
      {contenido}
    </div>
  );
};

// superficie curvada de un bloque de hojas (tiras con luz)
const superficie = (cam: Camara, pose: PoseLibro, lado: "der" | "izq", luz: number) =>
  tirasDeHoja({
    clave: `sup-${lado}`,
    cam,
    marco: mulN(matrizLibro(pose), ejes([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, -PH / 2, 0])),
    ejeU: dirMundo(pose, [1, 0, 0]),
    ejeW: dirMundo(pose, [0, 0, 1]),
    ancho: PW,
    vDesde: 0,
    alto: PH,
    n: N_SUP,
    theta: 0,
    curva: 0,
    aMin: -0.5,
    aMax: Math.PI + 0.5,
    alfaDe: lado === "der" ? alfaDer : (s) => Math.PI - alfaIzq(s),
    w0: HUECO,
    frente: hojaPapel(luz),
    dorso: hojaPapel(luz),
  });

// cara de adelante de un bloque: sigue el perfil curvado de las hojas
const frenteBloque = (v: M4, L: M4, lado: "der" | "izq") => {
  const pf = lado === "der" ? PERFIL_DER : PERFIL_IZQ;
  const ancho = fin(pf)[0];
  const x0 = lado === "der" ? 0 : -ancho;
  const pts = pf.map(([x, z]) => [lado === "der" ? x : ancho - x, Z_MAX - z]);
  const poligono = [...pts, [lado === "der" ? ancho : 0, Z_MAX], [lado === "der" ? 0 : ancho, Z_MAX]]
    .map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`)
    .join(",");
  return cara(`f-${lado}`, v, L, [x0, PH / 2, Z_MAX], [1, 0, 0], [0, 0, -1], ancho, Z_MAX, {
    background: CANTO,
    clipPath: `polygon(${poligono})`,
  });
};

// el cuerpo del libro: sombra, tapas, bloques de hojas (va detrás de las hojas que se mueven)
export const CuerpoLibro: React.FC<{ cam: Camara; pose: PoseLibro; luz: number; opacidad?: number }> = ({
  cam,
  pose,
  luz,
  opacidad = 1,
}) => {
  const v = vista(cam);
  const L = matrizLibro(pose);
  const W2 = PW + M;
  const H2 = PH / 2 + M;
  const zDer = fin(PERFIL_DER)[1];
  const zIzq = fin(PERFIL_IZQ)[1];
  const xDer = fin(PERFIL_DER)[0];
  const xIzq = fin(PERFIL_IZQ)[0];
  const sup = [...superficie(cam, pose, "der", luz), ...superficie(cam, pose, "izq", luz)]
    .sort((a, b) => b.d - a.d)
    .map((t) => t.el);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: opacidad }}>
      {cara("sombra", v, L, [-W2 - 90, -H2 - 60, -CT - 0.5], [1, 0, 0], [0, 1, 0], 2 * W2 + 180, 2 * H2 + 170, {
        background:
          "radial-gradient(ellipse 48% 46% at 50% 54%, rgba(2,4,20,0.85) 0%, rgba(2,4,20,0.45) 50%, rgba(2,4,20,0) 100%)",
      })}
      {/* tapas: cantos (el lomo redondeado abajo) y cara de arriba (lo que sobresale) */}
      {cara("t-frente", v, L, [-W2, H2, 0], [1, 0, 0], [0, 0, -1], 2 * W2, CT, {
        background: "linear-gradient(180deg, #5a0c18 0%, #33060d 100%)",
        borderRadius: "0 0 6px 6px",
      })}
      {cara("t-der", v, L, [W2, H2, 0], [0, -1, 0], [0, 0, -1], 2 * H2, CT, {
        background: "linear-gradient(180deg, #4f0a15 0%, #2a050b 100%)",
      })}
      {cara("t-izq", v, L, [-W2, -H2, 0], [0, 1, 0], [0, 0, -1], 2 * H2, CT, {
        background: "linear-gradient(180deg, #4f0a15 0%, #2a050b 100%)",
      })}
      {cara(
        "t-arriba",
        v,
        L,
        [-W2, -H2, 0],
        [1, 0, 0],
        [0, 1, 0],
        2 * W2,
        2 * H2,
        { background: BORDO, borderRadius: 6 },
        <>
          <div
            style={{
              position: "absolute",
              inset: 4,
              borderRadius: 4,
              border: "2.5px solid rgba(232,186,92,0.9)",
              boxShadow: "inset 0 0 0 5px rgba(120,20,34,1), inset 0 0 0 6.5px rgba(232,186,92,0.55)",
            }}
          />
          {/* sombra de los bloques sobre la tapa */}
          <div
            style={{
              position: "absolute",
              left: M - 6,
              top: M - 6,
              right: M - 6,
              bottom: M - 6,
              boxShadow: "0 0 18px 8px rgba(20,0,5,0.55)",
              borderRadius: 6,
            }}
          />
        </>,
      )}
      {/* bloques de hojas: cantos (adelante con el perfil curvado; los lados) */}
      {frenteBloque(v, L, "der")}
      {frenteBloque(v, L, "izq")}
      {cara("d-lado", v, L, [xDer, PH / 2, zDer], [0, -1, 0], [0, 0, -1], PH, zDer, {
        background: `linear-gradient(90deg, rgba(60,30,8,0.35), rgba(60,30,8,0.1)), ${CANTO}`,
      })}
      {cara("i-lado", v, L, [-xIzq, -PH / 2, zIzq], [0, 1, 0], [0, 0, -1], PH, zIzq, {
        background: `linear-gradient(90deg, rgba(60,30,8,0.1), rgba(60,30,8,0.3)), ${CANTO}`,
      })}
      {/* hojas de arriba, curvadas, con la luz del lomo */}
      {sup}
    </div>
  );
};

// hojas que se mueven: e = 0 (en reposo a la derecha) … 1 (en reposo a la izquierda). El borde libre se queda atrás
// (como cuando se sueltan con el pulgar).
export type HojaMovil = { clave: string; e: number };
export type Hojeo = { desde: number; hasta: number; paso: number; dura: number; ciclo?: boolean };

const ease = Easing.bezier(0.42, 0, 0.4, 1);
// hojeo: una hoja cada `paso` cuadros
export const hojasHojeo = (f: number, h: Hojeo, prefijo = "h"): HojaMovil[] => {
  const r: HojaMovil[] = [];
  const primera = h.ciclo ? Math.max(0, Math.floor((f - h.desde - h.dura) / h.paso)) : 0;
  for (let i = primera; h.desde + i * h.paso <= Math.min(h.ciclo ? f : Infinity, h.hasta); i++) {
    const a = h.desde + i * h.paso;
    const p = interpolate(f, [a, a + h.dura], [0, 1], clamp);
    if (p > 0 && p < 1) r.push({ clave: `${prefijo}${i}`, e: ease(p) });
  }
  return r;
};
// una hoja que pasa una vez
export const hojaQuePasa = (f: number, desde: number, dura: number, clave: string): HojaMovil[] => {
  const p = interpolate(f, [desde, desde + dura], [0, 1], clamp);
  return p > 0 && p < 1 ? [{ clave, e: Easing.bezier(0.45, 0, 0.35, 1)(p) }] : [];
};
// hojas que flotan: se levantan un poco y vuelven, despacio (de los dos lados)
export const hojasFlotando = (f: number, nivel: number): HojaMovil[] => {
  if (nivel <= 0.001) return [];
  const def = [
    { lado: 0, amp: 0.2, per: 96, fase: 0.0 },
    { lado: 0, amp: 0.12, per: 74, fase: 1.9 },
    { lado: 0, amp: 0.07, per: 61, fase: 3.6 },
    { lado: 1, amp: 0.16, per: 88, fase: 2.6 },
    { lado: 1, amp: 0.08, per: 67, fase: 0.8 },
  ];
  return def.map((d, i) => {
    const o = d.amp * nivel * (0.5 - 0.5 * Math.cos((2 * Math.PI * f) / d.per + d.fase));
    return { clave: `fl${i}`, e: d.lado === 0 ? o : 1 - o };
  });
};

export const tirasHojas = (o: { cam: Camara; pose: PoseLibro; hojas: HojaMovil[]; luz: number }): TiraDibujo[] => {
  const marco = mulN(matrizLibro(o.pose), ejes([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, -PH / 2, 0.7]));
  const ejeU = dirMundo(o.pose, [1, 0, 0]);
  const ejeW = dirMundo(o.pose, [0, 0, 1]);
  const r: TiraDibujo[] = [];
  for (const h of o.hojas) {
    const e = h.e;
    const lag = 1.7 * Math.sin(Math.PI * e);
    r.push(
      ...tirasDeHoja({
        clave: h.clave,
        cam: o.cam,
        marco,
        ejeU,
        ejeW,
        ancho: PW,
        vDesde: 0,
        alto: PH,
        n: 24,
        theta: 0,
        curva: 0,
        aMin: -0.4,
        aMax: Math.PI + 0.4,
        alfaDe: (s) => (1 - e) * alfaDer(s) + e * (Math.PI - alfaIzq(s)) - lag * s * s,
        w0: HUECO,
        frente: hojaPapel(o.luz * 0.8),
        dorso: hojaPapel(o.luz * 0.8),
      }),
    );
  }
  return r;
};

// pantalla: dónde cae el lomo y cuánto mide un px del libro ahí (para ubicar la luz dibujada)
export const lomoEnPantalla = (cam: Camara, pose: PoseLibro) => {
  const v = vista(cam);
  const a = aplicar(mulN(v, matrizLibro(pose)), [0, 0, Z_PLANO]);
  const b = aplicar(mulN(v, matrizLibro(pose)), [0, -PH / 2, Z_PLANO]);
  return { x: a.x, y: a.y, escala: Math.hypot(a.x - b.x, a.y - b.y) / (PH / 2) };
};
