// Tiempos por palabra con alineación forzada (scripts/alinear.py, criterio general de CLAUDE.md) sobre la voz limpia
// (audio/voz/<clip>.wav, misma línea de tiempo que el proxy) → datos/transcripcion.json para HablaSubtitulada.
// El texto es lo que ella dice en cada tramo limpio (leído de la transcripción por tramos, con ortografía RAE y voseo).
// Uso (raíz del proyecto): node src/trabajos/2026-11-27_ctpsfpc_r1-diciembre/armar_transcripcion.mjs
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ID = "2026-11-27_ctpsfpc_r1-diciembre";
const DATOS = `public/trabajos/${ID}/datos`;
const PY = JSON.parse(fs.readFileSync("scripts/herramientas.json", "utf8")).python;
// [clip, desde s, hasta s, texto]
const SEGMENTOS = [
  // solo las partes limpias (pedido 2026-11-27): sin las trabas ni los arranques fallidos
  ["IMG_0100", 8.0, 10.9, "Lo que dice un documento queda entre el cliente y el traductor."], // antes: "No, pero no…" y otro intento
  ["IMG_0104", 0.15, 8.5, "El código de ética del Colegio establece que la relación entre el traductor matriculado y su cliente se basa en la más absoluta reserva y confianza."],
  ["IMG_0105", 9.7, 16.2, "El traductor guarda estricto secreto profesional: no divulga nada sin la autorización expresa del cliente."], // la primera vez (2,9 s) se cortó con risas
  ["IMG_0107", 1.3, 6.8, "Estará relevado de este deber solo en casos excepcionales, previstos en el artículo veintiuno del código mencionado."],
  ["IMG_0111", 3.0, 8.5, "Confiá tu documentación a un traductor matriculado. Encontralo en nuestro buscador de traductores e intérpretes."],
];

// el alineador no lee cifras: se alinea "veintiuno" y en pantalla va "21"
const CIFRAS = { veintiuno: "21" };
const salida = {};
const tmp = path.join(os.tmpdir(), "alinear_ctpsfpc.json");
for (const [clip, desde, hasta, texto] of SEGMENTOS) {
  execFileSync(PY, ["scripts/alinear.py", `public/trabajos/${ID}/audio/voz/${clip}.wav`, texto, "--desde", String(desde), "--hasta", String(hasta), "--json", tmp], { stdio: "ignore" });
  const palabras = JSON.parse(fs.readFileSync(tmp, "utf8"));
  (salida[clip] ??= []).push(...palabras.map((w) => ({ text: CIFRAS[w.palabra] ?? w.palabra, startMs: Math.round(w.ini * 1000), endMs: Math.round(w.fin * 1000) })));
}
fs.writeFileSync(`${DATOS}/transcripcion.json`, JSON.stringify(salida, null, 1) + "\n");
for (const [c, ws] of Object.entries(salida)) console.log(c, ws.map((w) => `${w.text}@${w.startMs}-${w.endMs}`).join(" "));
