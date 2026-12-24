// Baja los modelos opcionales de la suite (Parakeet y BiRefNet) a C:/Videos/_herramientas y verifica su sha256.
//   node setup/herramientas/bajar-modelos.mjs              los dos (~900 MB)
//   node setup/herramientas/bajar-modelos.mjs birefnet     solo uno
// Si ya están, solo los verifica. MODELOS_RAIZ permite probarlo en otra carpeta.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const RAIZ = process.env.MODELOS_RAIZ ?? "C:/Videos/_herramientas";
const MODELOS = {
  parakeet: {
    archivo: "modelos-parakeet/ggml-parakeet-tdt-0.6b-v3-q8_0.bin",
    url: "https://huggingface.co/ggml-org/parakeet-GGUF/resolve/main/ggml-parakeet-tdt-0.6b-v3-q8_0.bin",
    sha256: "4d64e9e96c2792186d072fde0034df0ad670cf680a2f53069052ead827fd600e",
  },
  birefnet: {
    archivo: "modelos-birefnet/BiRefNet_lite.onnx",
    url: "https://huggingface.co/onnx-community/BiRefNet_lite-ONNX/resolve/main/onnx/model.onnx",
    sha256: "5600024376f572a557870a5eb0afb1e5961636bef4e1e22132025467d0f03333",
  },
};

const hashDe = async (f) => {
  const h = createHash("sha256");
  for await (const trozo of fs.createReadStream(f)) h.update(trozo);
  return h.digest("hex");
};

const pedidos = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(MODELOS);
for (const nombre of pedidos) {
  const m = MODELOS[nombre];
  if (!m) throw new Error(`No conozco "${nombre}": usar ${Object.keys(MODELOS).join(" o ")}`);
  const destino = path.join(RAIZ, m.archivo);
  if (!fs.existsSync(destino)) {
    console.log(`Bajando ${nombre}…`);
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    const r = await fetch(m.url);
    if (!r.ok) throw new Error(`No se pudo bajar ${nombre} (${r.status})`);
    const parcial = `${destino}.parcial`;
    await pipeline(Readable.fromWeb(r.body), fs.createWriteStream(parcial));
    const hash = await hashDe(parcial);
    if (hash !== m.sha256) throw new Error(`${nombre}: la descarga no coincide con el sha256 esperado (${hash}). Borrar ${parcial} y reintentar`);
    fs.renameSync(parcial, destino);
  } else if ((await hashDe(destino)) !== m.sha256) throw new Error(`${nombre}: el archivo está dañado o es otra versión. Borrar ${destino} y volver a correr`);
  console.log(`${nombre} OK: ${destino}`);
}
