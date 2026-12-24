# Trabajo 2026-11-19_cei_tbow-r1 (v8): texturas de las hojas 3D.
# 1) La página izquierda del libro de las placas (libro_izq, de capas_placas.py) llevada al marco de su lomo:
#    u = distancia al lomo (hacia el borde libre), v = a lo largo del lomo. Así la hoja por tiras, plana, coincide
#    exacto con el dibujo, y después se curva y se da vuelta. → img/placas/<pref>_pagina.png + datos/pagina_libro.json
# 2) Las hojas del hojeo del cierre: papel crema con grano, una foto del propio episodio impresa (cuadros de
#    nuevo r1.mov) y renglones de texto apenas marcados, como un libro de cuentos; dorsos de papel. → img/hojas/
# Uso: python src/trabajos/2026-11-19_cei_tbow-r1/texturas_hojas.py   (Python del .venv)
import json, os, subprocess, tempfile

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ID = "2026-11-19_cei_tbow-r1"
PUB = f"public/trabajos/{ID}"
FF = "C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe"
VIDEO = f"C:/Videos/crudos/{ID}/r1_nuevo.mov"
capas = json.load(open(f"{PUB}/datos/capas_placas.json"))

# ---------- 1) página izquierda ----------
A = np.array([598.0, 1412.0])  # lomo, arriba (px de la placa)
B = np.array([486.0, 1651.0])  # lomo, abajo
V = (B - A) / np.linalg.norm(B - A)
U = np.array([-V[1], V[0]])  # hacia el borde libre (arriba a la izquierda)
ESC = 4  # px de textura por px de placa
datos = {}
for pref in ["ch1", "cs2"]:
    caja = capas[f"{pref}_libro_izq"]
    im = cv2.imread(f"{PUB}/img/placas/{pref}_libro_izq.png", cv2.IMREAD_UNCHANGED)
    ys, xs = np.nonzero(im[:, :, 3] > 8)
    P = np.stack([xs / ESC + caja["x"], ys / ESC + caja["y"]], 1) - A
    u, v = P @ U, P @ V
    u0, u1 = 0.0, float(np.ceil(u.max() + 2))
    v0, v1 = float(np.floor(v.min() - 2)), float(np.ceil(v.max() + 2))
    W, H = int((u1 - u0) * ESC), int((v1 - v0) * ESC)
    # destino (px, py) → placa: A + (px/ESC)·U + (v0 + py/ESC)·V → fuente: (placa − caja)·ESC
    M = np.array([[U[0], V[0], (A[0] + v0 * V[0] - caja["x"]) * ESC],
                  [U[1], V[1], (A[1] + v0 * V[1] - caja["y"]) * ESC]])
    out = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_CONSTANT,
                         borderValue=(0, 0, 0, 0))
    cv2.imwrite(f"{PUB}/img/placas/{pref}_pagina.png", out)
    datos[pref] = {"ancho": u1, "vDesde": v0, "vHasta": v1}
    print(pref, "página", W, H, datos[pref])
datos["lomo"] = {"A": A.tolist(), "U": U.tolist(), "V": V.tolist()}
# contorno de la página (para la máscara de la ventana al video)
im = cv2.imread(f"{PUB}/img/placas/ch1_libro_izq.png", cv2.IMREAD_UNCHANGED)
cnt, _ = cv2.findContours((im[:, :, 3] > 40).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
cnt = max(cnt, key=cv2.contourArea)
ap = cv2.approxPolyDP(cnt, 6, True).reshape(-1, 2) / ESC + [capas["ch1_libro_izq"]["x"], capas["ch1_libro_izq"]["y"]]
datos["contorno"] = [[round(x, 1), round(y, 1)] for x, y in ap]
json.dump(datos, open(f"{PUB}/datos/pagina_libro.json", "w"), indent=1)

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


# cuadros del episodio (s del original): los chicos, Marian, el libro, la puerta, 2006, la clase, los logros
TIEMPOS = [3.4, 6.5, 15.6, 19.5, 24.0, 26.6, 37.0, 46.0, 72.5]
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
