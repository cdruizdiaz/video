"""Planos de los tres reels (entre cortes detectados con ffmpeg scene>0,25: revision/cortes_r*.txt) y una hoja
numerada con el cuadro del medio de cada uno, para elegir tomas del teaser.
Sale: datos/planos.json y out/<ID>/revision/planos.png
Uso: python hoja_planos.py
"""
import json
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ID = "2026-11-27_cei_tbow-teaser"
FF = "C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe"
PUB = Path(f"public/trabajos/{ID}")
REV = Path(f"out/{ID}/revision")
# fin útil de cada reel (después hay negro) y tramos a excluir (placas gráficas de la cliente en el R1)
FIN = {"r1": 78.8, "r2": 68.8, "r3": 68.0}
EXCLUIR = {"r1": [(59.6, 68.7)]}
MARGEN = 0.1
MIN_DURA = 0.45

planos = []
for r in ("r1", "r2", "r3"):
    cortes = [float(x) for x in (REV / f"cortes_{r}.txt").read_text().split()]
    bordes = [0.0] + [c for c in cortes if c < FIN[r]] + [FIN[r]]
    for a, b in zip(bordes, bordes[1:]):
        a2, b2 = a + MARGEN, b - MARGEN
        if b2 - a2 < MIN_DURA:
            continue
        if any(not (b2 <= x0 or a2 >= x1) for x0, x1 in EXCLUIR.get(r, [])):
            continue
        planos.append({"n": len(planos), "video": r, "desde": round(a2, 3), "hasta": round(b2, 3)})

(PUB / "datos/planos.json").write_text(json.dumps(planos, indent=1), encoding="utf-8")

ANCHO, COLS = 150, 10
with tempfile.TemporaryDirectory() as tmp:
    imgs = []
    for p in planos:
        out = Path(tmp) / f"{p['n']}.png"
        t = (p["desde"] + p["hasta"]) / 2
        subprocess.run([FF, "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", str(PUB / f"crudos/{p['video']}.mp4"),
                        "-frames:v", "1", "-vf", f"scale={ANCHO}:-1", str(out)], check=True)
        imgs.append(Image.open(out).convert("RGB"))
    alto = imgs[0].height
    filas = (len(imgs) + COLS - 1) // COLS
    hoja = Image.new("RGB", (COLS * (ANCHO + 4), filas * (alto + 4)), "white")
    d = ImageDraw.Draw(hoja)
    fuente = ImageFont.truetype("arial.ttf", 22)
    for i, im in enumerate(imgs):
        x, y = (i % COLS) * (ANCHO + 4), (i // COLS) * (alto + 4)
        hoja.paste(im, (x, y))
        p = planos[i]
        d.rectangle([x, y, x + 110, y + 26], fill="red")
        d.text((x + 4, y + 2), f"{i} {p['hasta'] - p['desde']:.1f}s", fill="white", font=fuente)
    hoja.save(REV / "planos.png")
print(len(planos), "planos")
