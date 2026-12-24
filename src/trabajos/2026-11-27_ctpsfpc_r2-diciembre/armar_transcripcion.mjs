// Tiempos por palabra con alineación forzada (scripts/alinear.py, criterio general de CLAUDE.md) sobre la voz limpia
// (audio/voz/<clip>.wav, misma línea de tiempo que el proxy) → datos/transcripcion.json para HablaSubtitulada.
// El texto es lo que ella dice en cada tramo limpio, con la puntuación que pasó el cliente (2026-11-27, obligatoria).
// Uso (raíz del proyecto): node src/trabajos/2026-11-27_ctpsfpc_r2-diciembre/armar_transcripcion.mjs
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ID = "2026-11-27_ctpsfpc_r2-diciembre";
const DATOS = `public/trabajos/${ID}/datos`;
const PY = JSON.parse(fs.readFileSync("scripts/herramientas.json", "utf8")).python;
// [clip, desde s, hasta s, texto]
const SEGMENTOS = [
  // solo las partes limpias (pedido 2026-11-27): sin las trabas ni los arranques fallidos
  // apertura sumada el 2026-11-27 (faltaba en la carpeta R2); antes, un "Valeu" suelto (1,6 s)
  ["IMG_0115", 2.6, 8.15, "¿Hiciste una traducción con firma digital de un documento firmado también digitalmente? No los imprimas."],
  ["IMG_0117", 1.4, 6.0, "Una traducción con firma digital tiene la misma validez jurídica que una con firma ológrafa."],
  ["IMG_0120", 2.55, 8.0, "Pero solo el archivo digital que contiene la documentación firmada digitalmente tiene valor jurídico de original;"],
  ["IMG_0120", 11.3, 12.65, "la copia impresa, no."], // segunda vez ("de nuevo la copia"): la que ella eligió repetir
  ["IMG_0123", 4.45, 9.6, "¿El organismo te pide el documento en papel? Consultá con tu traductor por la modalidad con firma ológrafa."], // antes: "Dale. ¿El organismo te pide?" (arranque fallido)
  ["IMG_0124", 8.65, 11.4, "Guardá este video y compartilo con quien lo necesite."], // antes: dos intentos trabados
];

const salida = {};
const tmp = path.join(os.tmpdir(), "alinear_ctpsfpc.json");
for (const [clip, desde, hasta, texto] of SEGMENTOS) {
  execFileSync(PY, ["scripts/alinear.py", `public/trabajos/${ID}/audio/voz/${clip}.wav`, texto, "--desde", String(desde), "--hasta", String(hasta), "--json", tmp], { stdio: "ignore" });
  const palabras = JSON.parse(fs.readFileSync(tmp, "utf8"));
  (salida[clip] ??= []).push(...palabras.map((w) => ({ text: w.palabra, startMs: Math.round(w.ini * 1000), endMs: Math.round(w.fin * 1000) })));
}
fs.writeFileSync(`${DATOS}/transcripcion.json`, JSON.stringify(salida, null, 1) + "\n");
for (const [c, ws] of Object.entries(salida)) console.log(c, ws.map((w) => `${w.text}@${w.startMs}-${w.endMs}`).join(" "));
