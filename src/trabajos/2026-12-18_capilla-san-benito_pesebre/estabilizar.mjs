// Estabiliza (vidstab, dos pasadas) cada toma del reel "obra", desde los originales 4K, y deja un proxy
// vertical 1080x1920 a 30 fps, mudo: public/trabajos/<ID>/crudos/est_<clip>_<décimas>.mp4.
// Cada archivo arranca MARGEN_S antes de la toma (para el fundido encadenado y para que el suavizado tenga
// contexto) y termina MARGEN_S después. La lista sale de datos/tomas_obra.json (la misma que lee composiciones.ts).
// Uso (desde la raíz del proyecto): node src/trabajos/<ID>/estabilizar.mjs [--rehacer]
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import path from "node:path";

const ID = "2026-12-18_capilla-san-benito_pesebre";
const MARGEN_S = 0.5;
const SUAVIZADO = 40; // cuadros a cada lado: casi trípode en tomas de 3–4 s
const h = JSON.parse(readFileSync("scripts/herramientas.json", "utf8"));
const carpeta = path.resolve(`public/trabajos/${ID}/crudos`);
const tomas = JSON.parse(readFileSync(`public/trabajos/${ID}/datos/tomas_obra.json`, "utf8"));
const tmp = path.resolve("tmp/estabilizar");
mkdirSync(tmp, { recursive: true });
const rehacer = process.argv.includes("--rehacer");

const ff = (args) => {
  // cwd = tmp: vidstab no acepta rutas con "C:" dentro del filtro, así que el .trf va con nombre relativo
  const r = spawnSync(h.ffmpeg, ["-v", "error", "-y", ...args], { cwd: tmp, encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
};

for (const t of tomas) {
  const nombre = `est_${t.clip}_${String(Math.round(t.desdeS * 10)).padStart(3, "0")}`;
  const salida = path.join(carpeta, `${nombre}.mp4`);
  if (existsSync(salida) && !rehacer) continue;
  const original = `${h.carpetaCrudos}/${ID}/${t.clip.toUpperCase()}.MP4`;
  const ini = Math.max(0, t.desdeS - MARGEN_S);
  const dura = t.desdeS - ini + t.durS + MARGEN_S;
  const entrada = ["-ss", ini.toFixed(3), "-t", dura.toFixed(3), "-i", original, "-an"];
  const base = "transpose=2,fps=30";
  ff([...entrada, "-vf", `${base},vidstabdetect=shakiness=6:accuracy=15:stepsize=6:result=${nombre}.trf`, "-f", "null", "-"]);
  ff([
    ...entrada,
    "-vf",
    `${base},vidstabtransform=input=${nombre}.trf:smoothing=${SUAVIZADO}:optzoom=1:interpol=bicubic:crop=black,scale=1080:1920:flags=bicubic`,
    ...["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-g", "30", "-pix_fmt", "yuv420p"],
    `${nombre}.tmp.mp4`,
  ]);
  renameSync(path.join(tmp, `${nombre}.tmp.mp4`), salida);
  rmSync(path.join(tmp, `${nombre}.trf`), { force: true });
  console.log("ok", nombre);
}
console.log("LISTO");
