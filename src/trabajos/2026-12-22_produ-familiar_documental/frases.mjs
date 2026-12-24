// Tramos de voz de cada testimonio: límites por silencedetect (-33 dB, 0,3 s) y texto por las palabras de Whisper.
// Uso: node frases.mjs [prefijo]  → datos/frases.json + listado (clip, desde-hasta, texto). Sirve para cortar entre frases.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
const ID = "2026-12-22_produ-familiar_documental";
const herr = JSON.parse(fs.readFileSync("scripts/herramientas.json", "utf8"));
const dir = `public/trabajos/${ID}/datos/transcripciones`;
const pre = process.argv[2] ?? "t";
const todo = {};
for (const f of fs.readdirSync(dir).filter((x) => x.startsWith(pre) && x.endsWith(".json")).sort()) {
  const n = f.replace(".json", "");
  const j = JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8"));
  const r = spawnSync(herr.ffmpeg, ["-hide_banner", "-i", `public/trabajos/${ID}/crudos/${n}.mp4`, "-af", "silencedetect=noise=-33dB:d=0.3", "-f", "null", "-"], { encoding: "utf8" });
  const ini = [...r.stderr.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
  const fin = [...r.stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  const dur = j.duracionMs / 1000;
  const tramos = []; let a = 0;
  ini.forEach((s, i) => { if (s - a > 0.12) tramos.push([a, s]); a = fin[i] ?? dur; });
  if (dur - a > 0.12) tramos.push([a, dur]);
  // palabras (une sub-tokens) con su tiempo medio
  const pal = []; for (const t of j.tokens) { if (t.text.startsWith("[_")) continue; if (t.text.startsWith(" ") || !pal.length) pal.push({ x: t.text.trim(), a: t.fromMs, b: t.toMs }); else { pal[pal.length - 1].x += t.text; pal[pal.length - 1].b = t.toMs; } }
  todo[n] = tramos.map(([d, h]) => ({ d: +d.toFixed(2), h: +h.toFixed(2), x: "" }));
  for (const p of pal) { const m = (p.a + p.b) / 2000; let k = todo[n].findIndex((t) => m >= t.d - 0.05 && m <= t.h + 0.05); if (k < 0) k = todo[n].reduce((best, t, i) => (Math.abs((t.d + t.h) / 2 - m) < Math.abs((todo[n][best].d + todo[n][best].h) / 2 - m) ? i : best), 0); if (todo[n][k]) todo[n][k].x += " " + p.x; }
  console.log(`== ${n} (${dur.toFixed(1)} s)`);
  for (const t of todo[n]) console.log(`${t.d.toFixed(2)}-${t.h.toFixed(2)}${t.x}`);
}
fs.writeFileSync(`public/trabajos/${ID}/datos/frases_${pre}.json`, JSON.stringify(todo));
