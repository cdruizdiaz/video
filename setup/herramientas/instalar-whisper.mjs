// Instala whisper.cpp y el modelo en C:\Videos\_herramientas. Ejecutar desde cualquier carpeta:
//   node C:/Videos/_herramientas/instalar-whisper.mjs
// Desde la 1.9.3 los binarios de Windows no están en la versión (v1.9.6) sino en el "nightly" que enlaza su página
// (b5907 para la 1.9.6): por eso no sirve installWhisperCpp de Remotion. Cada versión va en su propia carpeta y
// scripts/herramientas.json (whisperPath, whisperExe) dice cuál se usa: volver atrás es cambiar esa ruta.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const RAIZ = "C:/Videos/_herramientas";
const VERSION = "1.9.6";
const NIGHTLY = "b5907";
const SHA256 = "ecca07b277d943e9b9f4712856a144b857271a6b333104e511e1988e80db582b"; // whisper-bin-x64.zip (CPU)
const MODELO = "large-v3-turbo-q8_0";
const buildBin = path.join(RAIZ, `whisper.cpp-${VERSION}`, "build", "bin");
const exe = path.join(buildBin, "whisper-cli.exe");

if (!fs.existsSync(exe)) {
  const res = await fetch(`https://github.com/ggml-org/whisper.cpp/releases/download/${NIGHTLY}/whisper-bin-x64.zip`);
  if (!res.ok) throw new Error(`No se pudo bajar whisper.cpp ${VERSION} (${res.status})`);
  const zip = Buffer.from(await res.arrayBuffer());
  const hash = createHash("sha256").update(zip).digest("hex");
  if (hash !== SHA256) throw new Error(`El zip de whisper.cpp no coincide con el sha256 esperado: ${hash}`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "whisper-"));
  fs.writeFileSync(path.join(tmp, "w.zip"), zip);
  // tar de Windows (no el de Git Bash) abre zip; el contenido viene en Release/
  execFileSync("C:/Windows/System32/tar.exe", ["-xf", "w.zip"], { cwd: tmp });
  fs.mkdirSync(buildBin, { recursive: true });
  fs.cpSync(path.join(tmp, "Release"), buildBin, { recursive: true });
  fs.rmSync(tmp, { recursive: true });
}
if (!fs.existsSync(exe)) throw new Error(`No se encontró ${exe}`);
console.log(`whisper.cpp ${VERSION} OK: ${exe}`);

// Modelo cuantizado q8_0 (~870 MB): mismo texto y tiempos que el f16 y ~25 % más rápido en CPU
// (medido en la i3 el 2026-09-29). @remotion/install-whisper-cpp no lo ofrece: se baja de Hugging Face.
const archivoModelo = path.join(RAIZ, "modelos-whisper", `ggml-${MODELO}.bin`);
if (!fs.existsSync(archivoModelo)) {
  const res = await fetch(`https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-${MODELO}.bin`);
  if (!res.ok) throw new Error(`No se pudo bajar el modelo ${MODELO} (${res.status})`);
  fs.mkdirSync(path.dirname(archivoModelo), { recursive: true });
  const total = Number(res.headers.get("content-length"));
  const parcial = `${archivoModelo}.parcial`;
  const archivo = fs.createWriteStream(parcial);
  let bajado = 0;
  let ultimo = -10;
  for await (const trozo of res.body) {
    archivo.write(trozo);
    bajado += trozo.length;
    const pct = Math.floor((bajado / total) * 100);
    if (pct >= ultimo + 10) {
      ultimo = pct;
      console.log(`Modelo ${MODELO}: ${pct}%`);
    }
  }
  await new Promise((ok) => archivo.end(ok));
  fs.renameSync(parcial, archivoModelo);
}
console.log(`Modelo ${MODELO} OK`);
