// Arma los subtítulos del reel desde datos/palabras.json (scripts/alinear.py, tiempos en segundos del video original).
// Frases escritas a mano (FRASES); cada trozo entra en su primera palabra (−0,03 s)
// y dura hasta que entra el siguiente (o 0,35 s después de su última palabra si viene una pausa larga).
// Uso (desde la raíz): node src/trabajos/2026-11-17_animana_r1-noviembre/armar_subtitulos.mjs
import fs from "node:fs";

const ID = "2026-11-17_animana_r1-noviembre";
const T0 = 50.22; // inicio del tramo en el video original (valle antes de "En esta raíz")
const ADELANTO = 0.03;
const COLA = 0.35;
const FIN_VOZ = 98.46 - T0; // "cuerpo." termina en 98,46 s (silencedetect); el reel termina ahí (pedido del usuario)

// Trozos escritos a mano (frases con sentido, criterio de subtítulos de la suite); cada uno consume tantas palabras
// de palabras.json como tiene. Si el texto no coincide palabra por palabra, el script avisa y se detiene.
const FRASES = [
  "En esta raíz",
  "es que nace Animaná,",
  "que es una marca de ropa",
  "y de decoración",
  "que reúne las fibras naturales",
  "de los Andes,",
  "de Argentina, Perú,",
  "Bolivia, Chile,",
  "con el mundo",
  "y trabajando con",
  "las comunidades locales,",
  "sus artes ancestrales,",
  "sus capacidades de tejeduría,",
  "respetando sus formas",
  "de hilar, de tejer,",
  "de telares,",
  "aprendiendo con ellos",
  "y haciendo una pequeña",
  "intervención de diseño",
  "para poder transformar",
  "estos productos en productos",
  "que pueden acompañarnos",
  "en las ciudades cosmopolitas,",
  "en el uso diario de nuestra vida",
  "y mejorar nuestra calidad de vida,",
  "tanto en nuestro hogar",
  "como en nuestro cuerpo.",
];

const palabras = JSON.parse(fs.readFileSync(`public/trabajos/${ID}/datos/palabras.json`, "utf8"));
const norma = (s) => s.toLowerCase().normalize("NFD").replace(/[^a-zñ]/g, "");
const trozos = [];
let k = 0;
for (const f of FRASES) {
  const ws = f.split(" ");
  const t = palabras.slice(k, k + ws.length);
  ws.forEach((w, j) => {
    if (!t[j] || norma(t[j].palabra) !== norma(w)) throw new Error(`"${w}" no coincide con "${t[j]?.palabra}" (frase "${f}")`);
  });
  trozos.push(t.map((x, j) => ({ ...x, palabra: ws[j] })));
  k += ws.length;
}
if (k !== palabras.length) throw new Error(`sobran ${palabras.length - k} palabras`);

const subs = trozos.map((t, i) => {
  const ini = Math.max(0, t[0].ini - T0 - ADELANTO);
  const ultima = Math.min(t[t.length - 1].fin - T0, FIN_VOZ);
  const sig = trozos[i + 1] ? trozos[i + 1][0].ini - T0 - ADELANTO : Infinity;
  const fin = Math.min(sig, ultima + COLA);
  // sin coma ni punto al final del renglón (estilo editorial); se conserva el resto de la puntuación
  const texto = t.map((x) => x.palabra).join(" ").replace(/[,.;:]$/, "");
  return { ini: +ini.toFixed(3), fin: +fin.toFixed(3), texto };
});
fs.writeFileSync(`public/trabajos/${ID}/datos/subtitulos.json`, JSON.stringify(subs, null, 1));
console.log(subs.map((s) => `${s.ini.toFixed(2)}–${s.fin.toFixed(2)}  ${s.texto}`).join("\n"));
