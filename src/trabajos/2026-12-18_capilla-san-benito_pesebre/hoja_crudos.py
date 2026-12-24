"""Hojas de contacto de los proxies verticales: 4 cuadros por clip (repartidos), dos clips por fila,
con el nombre del clip y el segundo de cada cuadro.

Uso: python hoja_crudos.py [desde hasta]   (índices de clip en orden, p. ej. 0 14)
Salida: out/<ID>/revision/crudos_<desde>-<hasta>.png
"""
import io
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ID = "2026-12-18_capilla-san-benito_pesebre"
FF = "C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe"
FP = "C:/Videos/_herramientas/ffmpeg/bin/ffprobe.exe"
RAIZ = Path.cwd()
CRUDOS = RAIZ / "public/trabajos" / ID / "crudos"
SALIDA = RAIZ / "out" / ID / "revision"
ANCHO_MINI = 168
ALTO_MINI = 298
CUADROS = 4
POR_FILA = 2
SEPARA = 8

args = sys.argv[1:]
clips = sorted(CRUDOS.glob("c0*.mp4"))
desde, hasta = (int(args[0]), int(args[1])) if len(args) >= 2 else (0, len(clips))
clips = clips[desde:hasta]
fuente = ImageFont.truetype("arial.ttf", 17)

ancho_clip = ANCHO_MINI * CUADROS + SEPARA
filas = (len(clips) + POR_FILA - 1) // POR_FILA
hoja = Image.new("RGB", (ancho_clip * POR_FILA, (ALTO_MINI + 4) * filas), "black")
dib = ImageDraw.Draw(hoja)
for i, clip in enumerate(clips):
    dur = float(subprocess.run([FP, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(clip)],
                               capture_output=True, text=True).stdout.strip())
    x0, y = (i % POR_FILA) * ancho_clip, (i // POR_FILA) * (ALTO_MINI + 4)
    for k in range(CUADROS):
        t = dur * (k + 0.5) / CUADROS
        png = subprocess.run([FF, "-v", "error", "-ss", f"{t:.2f}", "-i", str(clip), "-frames:v", "1",
                              "-vf", f"scale={ANCHO_MINI}:{ALTO_MINI}", "-f", "image2pipe", "-c:v", "png", "-"],
                             capture_output=True).stdout
        x = x0 + k * ANCHO_MINI
        hoja.paste(Image.open(io.BytesIO(png)), (x, y))
        rot = f"{clip.stem[1:]} /{dur:.0f}s" if k == 0 else f"{t:.1f}"
        dib.rectangle([x, y, x + 10 * len(rot) + 6, y + 22], fill="black")
        dib.text((x + 3, y + 2), rot, fill="yellow", font=fuente)
SALIDA.mkdir(parents=True, exist_ok=True)
dest = SALIDA / f"crudos_{desde:02d}-{hasta:02d}.png"
hoja.save(dest)
print(dest.name)
