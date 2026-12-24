"""Hoja de contacto de cuadros puntuales de los proxies, para verificar qué hay en cada tramo elegido.

Uso: python hoja_tiempos.py <nombre> c0321:0.5,1.5,2.5 c0320:1,3 ...
Salida: out/<ID>/revision/tiempos_<nombre>.png (una fila por clip; rótulo = clip y segundo)
"""
import io
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ID = "2026-12-18_capilla-san-benito_pesebre"
FF = "C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe"
RAIZ = Path.cwd()
CRUDOS = RAIZ / "public/trabajos" / ID / "crudos"
SALIDA = RAIZ / "out" / ID / "revision"
ANCHO, ALTO = 180, 320
POR_FILA = 8

nombre, pedidos = sys.argv[1], sys.argv[2:]
celdas = []
for p in pedidos:
    clip, ts = p.split(":")
    celdas += [(clip, float(t)) for t in ts.split(",")]
filas = (len(celdas) + POR_FILA - 1) // POR_FILA
hoja = Image.new("RGB", (ANCHO * POR_FILA, ALTO * filas), "black")
dib = ImageDraw.Draw(hoja)
fuente = ImageFont.truetype("arial.ttf", 17)
for i, (clip, t) in enumerate(celdas):
    png = subprocess.run([FF, "-v", "error", "-ss", f"{t:.2f}", "-i", str(CRUDOS / f"{clip}.mp4"), "-frames:v", "1",
                          "-vf", f"scale={ANCHO}:{ALTO}", "-f", "image2pipe", "-c:v", "png", "-"],
                         capture_output=True).stdout
    x, y = (i % POR_FILA) * ANCHO, (i // POR_FILA) * ALTO
    if png:
        hoja.paste(Image.open(io.BytesIO(png)), (x, y))
    rot = f"{clip[1:]} {t:g}"
    dib.rectangle([x, y, x + 10 * len(rot) + 6, y + 22], fill="black")
    dib.text((x + 3, y + 2), rot, fill="yellow", font=fuente)
SALIDA.mkdir(parents=True, exist_ok=True)
hoja.save(SALIDA / f"tiempos_{nombre}.png")
print(f"tiempos_{nombre}.png")
