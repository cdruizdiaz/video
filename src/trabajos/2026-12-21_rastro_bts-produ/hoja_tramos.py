"""Hoja de cuadros de tramos puntuales. Uso: python hoja_tramos.py salida.png CLIP:desde:hasta:paso ..."""
import json, subprocess, sys
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ID = "2026-12-21_rastro_bts-produ"
R = Path(__file__).resolve().parents[3]
H = json.loads((R / "scripts/herramientas.json").read_text(encoding="utf-8"))
W, A, COLS = 171, 304, 12
f = ImageFont.truetype("arial.ttf", 20)
celdas = []
for a in sys.argv[2:]:
    c, d, h, p = a.split(":"); d, h, p = float(d), float(h), float(p)
    t = d
    while t <= h + 1e-6:
        o = subprocess.run([H["ffmpeg"], "-v", "error", "-ss", f"{t:.2f}", "-i", str(R / f"public/trabajos/{ID}/crudos/IMG_{c}.mp4"), "-frames:v", "1", "-vf", f"scale={W}:{A}", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
        im = Image.open(BytesIO(o)).convert("RGB") if o else Image.new("RGB", (W, A))
        dr = ImageDraw.Draw(im); dr.rectangle([0, 0, W, 24], fill="black"); dr.text((3, 1), f"{c} {t:.1f}", font=f, fill="yellow")
        celdas.append(im); t += p
hoja = Image.new("RGB", (COLS * W, ((len(celdas) - 1) // COLS + 1) * A))
for i, im in enumerate(celdas): hoja.paste(im, ((i % COLS) * W, (i // COLS) * A))
hoja.save(sys.argv[1]); print(len(celdas))
