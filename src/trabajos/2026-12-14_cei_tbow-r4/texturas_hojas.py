# Trabajo 2026-12-14_cei_tbow-r4: hojas del hojeo del cierre (copia de la parte 2 de texturas_hojas.py del R1):
# papel crema con grano, una foto del episodio 4 impresa (cuadros de solo voces.mov) y renglones apenas marcados; dorsos.
# → public/trabajos/<ID>/img/hojas/
# Uso: python src/trabajos/2026-12-14_cei_tbow-r4/texturas_hojas.py   (Python del .venv)
import json, os, subprocess, tempfile

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ID = "2026-12-14_cei_tbow-r4"
PUB = f"public/trabajos/{ID}"
FF = "C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe"
VIDEO = f"C:/Videos/crudos/{ID}/solo voces.mov"

# ---------- 2) hojas del hojeo ----------
SAL = f"{PUB}/img/hojas"
os.makedirs(SAL, exist_ok=True)
AN, AL = 720, 1280
rng = np.random.default_rng(3)


def papel(semilla):
    r = np.random.default_rng(semilla)
    base = np.array([246, 236, 214], np.float32)
    ruido = r.normal(0, 1, (AL // 2, AN // 2)).astype(np.float32)
    ruido = cv2.resize(cv2.GaussianBlur(ruido, (0, 0), 1.2), (AN, AL)) * 4.0
    fibra = cv2.GaussianBlur(r.normal(0, 1, (AL, AN)).astype(np.float32), (0, 0), 0.6) * 2.5
    yy, xx = np.mgrid[0:AL, 0:AN]
    vin = 1 - 0.10 * (((xx - AN / 2) / (AN / 2)) ** 2 + ((yy - AL / 2) / (AL / 2)) ** 2)
    img = (base[None, None, :] + (ruido + fibra)[..., None]) * vin[..., None]
    img[..., 2] *= 0.97  # un poco más tibio
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))


def renglones(d, x0, x1, y0, y1, semilla, color=(120, 100, 75, 46)):
    r = np.random.default_rng(semilla)
    y = y0
    while y < y1:
        fin = x1 if r.random() > 0.18 else x0 + (x1 - x0) * r.uniform(0.35, 0.8)
        x = x0
        while x < fin - 20:
            w = r.uniform(18, 70)
            d.rounded_rectangle([x, y, min(x + w, fin), y + 7], 3, fill=color)
            x += w + r.uniform(8, 13)
        y += 24


# cuadros del episodio 4 (s de solo voces.mov): las teachers, los chicos en el pasillo, la clase, la mesa con el papel, la
# chica, el chico con el Big Ben, el grupo, el afiche del aire acondicionado, los chicos con el libro
TIEMPOS = [0.3, 2.0, 4.6, 6.5, 9.5, 13.0, 15.0, 19.0, 22.5]  # dentro de cada toma (lejos de los cortes y del fundido a blanco de 16,8 s)
tmp = tempfile.mkdtemp()
for k, t in enumerate(TIEMPOS):
    f = os.path.join(tmp, f"c{k}.png")
    subprocess.run([FF, "-v", "error", "-y", "-ss", str(t), "-i", VIDEO, "-frames:v", "1", "-vf", "scale=540:960", f],
                   check=True)
    foto = Image.open(f).convert("RGB")
    # recorte horizontal-ish (4:5) del centro alto, tono de foto impresa
    w, h = foto.size
    foto = foto.crop((0, int(h * 0.12), w, int(h * 0.12) + int(w * 1.15)))
    arr = np.asarray(foto).astype(np.float32)
    arr = arr * 0.9 + np.array([22, 14, 0]) * 1.0  # tibio y apenas lavado
    foto = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    hoja = papel(10 + k)
    d = ImageDraw.Draw(hoja, "RGBA")
    fw = 470
    foto = foto.resize((fw, int(fw * foto.size[1] / foto.size[0])), Image.LANCZOS)
    fx = (AN - fw) // 2 + int(rng.integers(-16, 16))
    fy = 170 if k % 2 == 0 else 330
    # borde blanco y sombra de foto pegada
    sombra = Image.new("RGBA", (fw + 60, foto.size[1] + 60), (0, 0, 0, 0))
    ImageDraw.Draw(sombra).rectangle([30, 34, fw + 30, foto.size[1] + 34], fill=(60, 40, 20, 70))
    sombra = sombra.filter(ImageFilter.GaussianBlur(9))
    hoja.paste(sombra, (fx - 30, fy - 24), sombra)
    d.rectangle([fx - 12, fy - 12, fx + fw + 12, fy + foto.size[1] + 12], fill=(252, 249, 242, 255))
    hoja.paste(foto, (fx, fy))
    if k % 2 == 0:
        renglones(d, 110, AN - 110, fy + foto.size[1] + 70, AL - 150, 100 + k)
    else:
        renglones(d, 110, AN - 110, 120, fy - 60, 100 + k)
        renglones(d, 110, AN - 110, fy + foto.size[1] + 70, AL - 150, 200 + k)
    # adorno dorado chico arriba
    d.line([(AN / 2 - 60, 78), (AN / 2 + 60, 78)], fill=(196, 152, 70, 150), width=2)
    d.ellipse([AN / 2 - 5, 73, AN / 2 + 5, 83], fill=(196, 152, 70, 170))
    hoja.save(f"{SAL}/hoja_{k}.jpg", quality=90)
# dorsos
for k in range(3):
    hoja = papel(50 + k)
    renglones(ImageDraw.Draw(hoja, "RGBA"), 110, AN - 110, 130, AL - 150, 300 + k, color=(120, 100, 75, 30))
    hoja = hoja.transpose(Image.FLIP_LEFT_RIGHT)
    hoja.save(f"{SAL}/dorso_{k}.jpg", quality=90)
print("hojas", len(TIEMPOS), "+ 3 dorsos")
