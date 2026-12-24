# Ordena efectos de sonido por cómo suenan (no por el nombre) con Earshot (CLAP). Lo llama scripts/audio.mjs sfx oir.
# Usa el Python propio de Earshot (earshotPython de herramientas.json), no el .venv de la suite.
# Uso: python scripts/oir_sfx.py <pedido.json> <salida.json>
#   pedido: {"archivos": [rutas], "consulta": "a short dull thud", "max": 20}; sin "consulta" solo escucha y guarda.
#   Lo escuchado queda en caché (EARSHOT_HOME): cada archivo se procesa una sola vez.
import json, sys, time
from earshot import search, vocab

pedido = json.load(open(sys.argv[1], encoding="utf-8"))
# Windows no abre rutas de 260 caracteres o más (hay nombres larguísimos en Sonniss) sin el prefijo \\?\
original = {("\\\\?\\" + a.replace("/", "\\") if len(a) >= 260 else a): a for a in pedido["archivos"]}
archivos = list(original)
LOTE = 16
t0 = ultimo = time.time()
malos = []
for i in range(0, len(archivos), LOTE):
    lote = archivos[i : i + LOTE]
    try:
        vocab.embed_files(lote)
    except Exception:
        for f in lote:
            try:
                vocab.embed_files([f])
            except Exception as e:
                malos.append(f)
                print(f"  no se pudo leer: {f} ({e})", flush=True)
    if time.time() - ultimo > 20:
        ultimo = time.time()
        print(f"  escuchados {min(i + LOTE, len(archivos))}/{len(archivos)} ({ultimo - t0:.0f} s)", flush=True)
if archivos and len(malos) == len(archivos):
    sys.exit(f"no se pudo leer ningún archivo ({len(malos)})")
res = {"malos": malos, "resultados": []}
if pedido.get("consulta"):
    buenos = [f for f in archivos if f not in set(malos)]
    r = search.rank(buenos, pedido["consulta"], top=pedido.get("max", 20))
    res["resultados"] = [
        {"ruta": original.get(x["path"], x["path"]), "z": x["z"], "veredicto": x["verdict"], "suena": x["sounds_most_like"]} for x in r["results"]
    ]
json.dump(res, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False)
