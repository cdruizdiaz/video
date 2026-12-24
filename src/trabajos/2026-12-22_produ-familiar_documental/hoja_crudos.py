"""Hojas de contacto de los proxies (16:9): 4 cuadros por clip; los de más de 45 s, uno cada `cada` s. Nombre y segundo en cada cuadro.
Uso: python hoja_crudos.py <prefijo> [cada_s] [desde_s hasta_s]   (prefijo: ins_, t, vc_, toma_)  → out/<ID>/revision/crudos_<prefijo>N.png"""
import json, subprocess, sys
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ID = "2026-12-22_produ-familiar_documental"
R = Path(__file__).resolve().parents[3]
H = json.loads((R / "scripts/herramientas.json").read_text(encoding="utf-8"))
pre = sys.argv[1]; cada = float(sys.argv[2]) if len(sys.argv) > 2 else 8
rango = (float(sys.argv[3]), float(sys.argv[4])) if len(sys.argv) > 4 else None
W, A = 320, 180
f = ImageFont.truetype("arial.ttf", 18)
def dur(v):
    return float(subprocess.run([H["ffprobe"], "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(v)], capture_output=True, text=True).stdout)
def cuadro(v, s):
    o = subprocess.run([H["ffmpeg"], "-v", "error", "-ss", f"{s:.2f}", "-i", str(v), "-frames:v", "1", "-vf", f"scale={W}:{A}", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
    return Image.open(BytesIO(o)).convert("RGB") if o else Image.new("RGB", (W, A))
celdas = []
for v in sorted((R / f"public/trabajos/{ID}/crudos").glob(pre + "*.mp4")):
    d = dur(v)
    if d < 0.5: continue
    if rango: ts = [rango[0] + i * cada for i in range(int((min(rango[1], d) - rango[0]) / cada) + 1)]
    elif d > 45 or len(sys.argv) > 2: ts = [i * cada + 1 for i in range(int((d - 1) // cada) + 1)]
    else: ts = [d * k for k in (0.08, 0.36, 0.64, 0.92)]
    for t in ts:
        im = cuadro(v, t); dr = ImageDraw.Draw(im)
        dr.rectangle([0, 0, 150, 22], fill="black"); dr.text((3, 1), f"{v.stem} {t:.1f}", font=f, fill="yellow")
        celdas.append(im)
COLS, FILAS = 6, 8
suf = f"_{int(rango[0])}-{int(rango[1])}" if rango else ""
for n in range(0, len(celdas), COLS * FILAS):
    lote = celdas[n:n + COLS * FILAS]
    hoja = Image.new("RGB", (COLS * W, ((len(lote) - 1) // COLS + 1) * A))
    for i, im in enumerate(lote): hoja.paste(im, ((i % COLS) * W, (i // COLS) * A))
    p = R / f"out/{ID}/revision/crudos_{pre}{suf}{n // (COLS * FILAS) + 1}.png"; hoja.save(p); print(p)
