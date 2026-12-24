"""Hojas de contacto de todos los proxies: 4 cuadros por clip (los largos, 1 cada 12 s), con el nombre y los segundos.
Uso: python hoja_crudos.py  → out/<ID>/revision/crudos_N.png"""
import json, subprocess, sys
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ID = "2026-12-21_rastro_bts-produ"
R = Path(__file__).resolve().parents[3]
H = json.loads((R / "scripts/herramientas.json").read_text(encoding="utf-8"))
W, A = 171, 304
f = ImageFont.truetype("arial.ttf", 20)
def dur(v):
    return float(subprocess.run([H["ffprobe"], "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(v)], capture_output=True, text=True).stdout)
def cuadro(v, s):
    o = subprocess.run([H["ffmpeg"], "-v", "error", "-ss", f"{s:.2f}", "-i", str(v), "-frames:v", "1", "-vf", f"scale={W}:{A}", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
    return Image.open(BytesIO(o)).convert("RGB") if o else Image.new("RGB", (W, A))
celdas = []
for v in sorted((R / f"public/trabajos/{ID}/crudos").glob("*.mp4")):
    d = dur(v)
    if d < 0.5: continue
    ts = [i * 12 + 2 for i in range(int(d // 12))] if d > 60 else [d * k for k in (0.08, 0.36, 0.64, 0.92)]
    for t in ts:
        im = cuadro(v, t); dr = ImageDraw.Draw(im)
        dr.rectangle([0, 0, W, 24], fill="black"); dr.text((3, 1), f"{v.stem[4:]} {t:.1f}", font=f, fill="yellow")
        celdas.append(im)
COLS, FILAS = 12, 5
for n in range(0, len(celdas), COLS * FILAS):
    lote = celdas[n:n + COLS * FILAS]
    hoja = Image.new("RGB", (COLS * W, ((len(lote) - 1) // COLS + 1) * A))
    for i, im in enumerate(lote): hoja.paste(im, ((i % COLS) * W, (i // COLS) * A))
    p = R / f"out/{ID}/revision/crudos_{n // (COLS * FILAS) + 1}.png"; hoja.save(p); print(p)
