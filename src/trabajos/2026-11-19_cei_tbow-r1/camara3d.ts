// Trabajo 2026-11-19_cei_tbow-r1: cámara 3D propia para las placas (v8).
// Mundo = coordenadas de la placa (x a la derecha, y hacia abajo, en px de 1080×1920) y z hacia el espectador.
// Cada capa se dibuja con matrix3d (local → pantalla) y cualquier punto del mundo se puede proyectar (máscaras,
// partículas): así la hoja que se da vuelta, las capas y las máscaras comparten la misma cámara.
export type M4 = number[]; // 16 valores por columnas (el orden de matrix3d)

export const ANCHO = 1080;
export const ALTO = 1920;
export const FOCAL = 1700; // distancia a la que la placa (z = 0) se ve 1:1

export const mul = (a: M4, b: M4): M4 => {
  const r = new Array(16).fill(0);
  for (let c = 0; c < 4; c++)
    for (let f = 0; f < 4; f++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + f] * b[c * 4 + k];
      r[c * 4 + f] = s;
    }
  return r;
};
export const mulN = (...ms: M4[]) => ms.reduce((a, b) => mul(a, b));
export const identidad = (): M4 => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
export const tras = (x: number, y: number, z = 0): M4 => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
export const esc = (s: number, sy = s, sz = 1): M4 => [s, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, 0, 0, 0, 1];
export const rotX = (a: number): M4 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
};
export const rotY = (a: number): M4 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
};
export const rotZ = (a: number): M4 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
};
// perspectiva de CSS: un punto en z se ve f/(f − z) veces más grande
const persp = (f: number): M4 => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, -1 / f, 0, 0, 0, 1];
// ejes dados (columnas) y origen
export const ejes = (
  u: [number, number, number],
  v: [number, number, number],
  w: [number, number, number],
  o: [number, number, number],
): M4 => [...u, 0, ...v, 0, ...w, 0, ...o, 1];

export type Camara = {
  x: number; // punto al que mira (mundo)
  y: number;
  z?: number;
  dist: number; // distancia a ese punto (FOCAL = la placa 1:1)
  yaw?: number; // grados
  pitch?: number;
  roll?: number;
  rot?: M4; // rotación explícita (en lugar de yaw/pitch/roll): p. ej. la inversa de la de un objeto, para mirarlo de frente
};

const rad = (g = 0) => (g * Math.PI) / 180;

// mundo → pantalla (coordenadas homogéneas)
const rotCam = (c: Camara): M4 => c.rot ?? mulN(rotZ(rad(c.roll)), rotX(rad(c.pitch)), rotY(rad(c.yaw)));

export const vista = (c: Camara): M4 =>
  mulN(tras(ANCHO / 2, ALTO / 2), persp(FOCAL), tras(0, 0, FOCAL - c.dist), rotCam(c), tras(-c.x, -c.y, -(c.z ?? 0)));

// lo mismo pero sin la perspectiva: espacio de cámara (z' hacia el espectador; la cámara está en z' = FOCAL)
const vistaCam = (c: Camara): M4 => mulN(tras(0, 0, FOCAL - c.dist), rotCam(c), tras(-c.x, -c.y, -(c.z ?? 0)));

export const aplicar = (m: M4, p: [number, number, number]) => {
  const [x, y, z] = p;
  const X = m[0] * x + m[4] * y + m[8] * z + m[12];
  const Y = m[1] * x + m[5] * y + m[9] * z + m[13];
  const Z = m[2] * x + m[6] * y + m[10] * z + m[14];
  const W = m[3] * x + m[7] * y + m[11] * z + m[15];
  return { x: X / W, y: Y / W, z: Z, w: W };
};

// distancia de la cámara a un punto del mundo
export const distancia = (c: Camara, p: [number, number, number]) => {
  const q = aplicar(vistaCam(c), p);
  return FOCAL - q.z;
};

// una capa plana de la placa (1080×1920) a la profundidad z, compensada para verse igual que en el diseño cuando la
// cámara está en la posición de héroe (mirando al centro desde FOCAL)
export const capaProfunda = (z: number): M4 => {
  const s = (FOCAL - z) / FOCAL;
  return mulN(tras(ANCHO / 2, ALTO / 2, z), esc(s, s), tras(-ANCHO / 2, -ALTO / 2));
};

export const css = (m: M4) => `matrix3d(${m.map((v) => +v.toFixed(6)).join(",")})`;

// desenfoque de profundidad (círculo de confusión), en px
export const desenfoque = (d: number, foco: number, k = 24, max = 14) =>
  Math.min(max, (k * Math.abs(d - foco)) / Math.max(1, d));

// interpolación de cámaras
export const mezclar = (a: Camara, b: Camara, t: number): Camara => {
  const l = (p: number, q: number) => p + (q - p) * t;
  return {
    x: l(a.x, b.x),
    y: l(a.y, b.y),
    z: l(a.z ?? 0, b.z ?? 0),
    // la distancia se interpola en escala logarítmica (el zoom se siente parejo)
    dist: Math.exp(l(Math.log(a.dist), Math.log(b.dist))),
    yaw: l(a.yaw ?? 0, b.yaw ?? 0),
    pitch: l(a.pitch ?? 0, b.pitch ?? 0),
    roll: l(a.roll ?? 0, b.roll ?? 0),
  };
};

// ---------- Hoja que se da vuelta (curvada), por tiras ----------
// Coordenadas de la hoja: u = distancia al lomo (0…ancho), v = a lo largo del lomo, w = hacia el espectador.
// La hoja gira sobre el lomo un ángulo base θ y el borde libre va adelantado (curva): α(s) = θ + curva·(s/ancho)²,
// recortado a [0, π]. Las tiras se encadenan: cada una arranca donde termina la anterior.
export type Tira = {
  i: number;
  s: number; // u donde empieza en la hoja plana
  u: number; // posición (curvada) del comienzo
  w: number;
  alfa: number;
};
export const tirasHoja = (
  ancho: number,
  n: number,
  theta: number,
  curva: number,
  aMin = 0,
  aMax = Math.PI,
  alfaDe?: (s: number) => number, // ángulo de cada punto (s = 0…1 desde el lomo): reemplaza θ + curva
  w0 = 0, // altura del lomo (la hoja arranca ahí)
): Tira[] => {
  const ds = ancho / n;
  const r: Tira[] = [];
  let u = 0;
  let w = w0;
  for (let i = 0; i < n; i++) {
    const s = i * ds;
    const sm = (i + 0.5) * ds;
    const alfa = Math.max(aMin, Math.min(aMax, alfaDe ? alfaDe(sm / ancho) : theta + curva * (sm / ancho) ** 2));
    r.push({ i, s, u, w, alfa });
    u += ds * Math.cos(alfa);
    w += ds * Math.sin(alfa);
  }
  return r;
};

// matriz de una tira (local: a = 0…ds a lo ancho, b a lo largo del lomo) → hoja (u, v, w)
export const matrizTira = (t: Tira, vDesde: number): M4 =>
  ejes([Math.cos(t.alfa), 0, Math.sin(t.alfa)], [0, 1, 0], [-Math.sin(t.alfa), 0, Math.cos(t.alfa)], [t.u, vDesde, t.w]);

// normal de la tira en coordenadas de la hoja
export const normalTira = (t: Tira): [number, number, number] => [-Math.sin(t.alfa), 0, Math.cos(t.alfa)];
