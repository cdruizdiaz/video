# Separa en capas la placa "Merry Christmas" de Bloomie (un cuadro del mp4 del cliente) para animarla en Remotion.
# Uso: python capas_bloomie.py <cuadro.png> <public/trabajos/ID/img> <public/trabajos/ID/datos/bloomie_capas.json> <revision.png>
import json
import sys

import cv2
import numpy as np
from scipy.ndimage import distance_transform_edt

cuadro, dir_img, salida_json, revision = sys.argv[1:5]
img = cv2.imread(cuadro).astype(np.int32)  # BGR
H, W = img.shape[:2]


def moda(zona):
    px = zona.reshape(-1, 3)
    vals, cuenta = np.unique(px // 2 * 2, axis=0, return_counts=True)
    return vals[cuenta.argmax()].astype(np.int32)


def dist(color):
    return np.sqrt(((img - color) ** 2).sum(axis=2))


def hexa(c):
    return "#%02x%02x%02x" % (int(c[2]), int(c[1]), int(c[0]))


royal = moda(img[180:600])
hueso = moda(img[1650:1900])
circulo = moda(img[880:920, 230:270])
sombra = moda(img[1375:1390, 380:420])
d_royal, d_hueso, d_circ, d_sombra = dist(royal), dist(hueso), dist(circulo), dist(sombra)

# Círculo detrás de Bloomie: más cerca de su color que del royal
m = ((d_circ < d_royal) & (d_circ < 10)).astype(np.uint8)
n, et, st, _ = cv2.connectedComponentsWithStats(m)
k = 1 + st[1:, cv2.CC_STAT_AREA].argmax()
x, y, w, h = st[k, :4]
geo_circulo = {"cx": float(x + w / 2), "cy": float(y + w / 2), "r": float(w / 2)}

# Loma hueso: borde de arriba en 3 columnas → círculo
m_hueso = d_hueso < 14


def borde(xc):
    col = m_hueso[:, xc]
    ys = np.where(col[1100:])[0]
    return 1100 + int(ys[0])


(x1, y1), (x2, y2), (x3, y3) = [(xc, borde(xc)) for xc in (4, 150, W - 5)]
A = np.array([[x1, y1, 1], [x2, y2, 1], [x3, y3, 1]], float)
b = -np.array([x1**2 + y1**2, x2**2 + y2**2, x3**2 + y3**2], float)
Dc, Ec, Fc = np.linalg.solve(A, b)
lcx, lcy = -Dc / 2, -Ec / 2
geo_loma = {"cx": float(lcx), "cy": float(lcy), "r": float(np.sqrt(lcx**2 + lcy**2 - Fc))}

# Sombra de Bloomie
m = (d_sombra < 8).astype(np.uint8)
m[:1340] = 0
m[1420:] = 0
n, et, st, _ = cv2.connectedComponentsWithStats(m)
k = 1 + st[1:, cv2.CC_STAT_AREA].argmax()
x, y, w, h = st[k, :4]
geo_sombra = {"cx": float(x + w / 2), "cy": float(y + h / 2), "rx": float(w / 2), "ry": float(h / 2)}

# Dentro de la loma el fondo es hueso/sombra; arriba, royal/círculo (ahí el hueso es texto, luces o piel)
yy, xx = np.mgrid[0:H, 0:W]
en_loma = (xx - lcx) ** 2 + (yy - lcy) ** 2 < (geo_loma["r"] + 2) ** 2
fondo = np.where(en_loma, (d_hueso < 16) | (d_sombra < 12), (d_royal < 22) | (d_circ < 14))
no_fondo = (~fondo).astype(np.uint8)
capas = {}


def guardar(nombre, mascara, alfa_desde=None, plano=False):
    """Recorta la máscara (componentes elegidos) con borde suave y guarda PNG con alfa."""
    mascara = mascara.astype(np.uint8)
    ys, xs = np.where(mascara)
    x0, x1, y0, y1 = max(xs.min() - 4, 0), min(xs.max() + 5, W), max(ys.min() - 4, 0), min(ys.max() + 5, H)
    ancha = cv2.dilate(mascara, np.ones((5, 5), np.uint8))
    if alfa_desde is None:
        alfa = cv2.GaussianBlur(mascara.astype(np.float32), (0, 0), 0.8)
    else:
        alfa = np.clip((alfa_desde - 10) / 28, 0, 1) * ancha
    # Los píxeles del borde (semitransparentes) toman el color del píxel sólido más cercano: si no, arrastran
    # el azul del fondo y ensucian lo que pasa por detrás (copos de nieve)
    solido = alfa > 0.97
    _, (iy, ix) = distance_transform_edt(~solido, return_indices=True)
    color = img[iy, ix].astype(np.uint8)
    if plano:
        # Texto de un solo color: color plano + alfa proporcional a cuánto se aleja del fondo (borde limpio)
        tinta = np.median(img[cv2.erode(mascara, np.ones((3, 3), np.uint8)) > 0], axis=0)
        total = np.sqrt(((tinta - royal) ** 2).sum())
        alfa = np.clip((alfa_desde - 12) / (0.85 * total - 12), 0, 1) * ancha
        color = np.broadcast_to(tinta.astype(np.uint8), img.shape)
    rgba = np.dstack([color, (alfa * 255).astype(np.uint8)])[y0:y1, x0:x1]
    cv2.imwrite(f"{dir_img}/bloomie_{nombre}.png", rgba)
    capas[nombre] = {"x": int(x0), "y": int(y0), "w": int(x1 - x0), "h": int(y1 - y0)}


def componentes(zona_y, zona_x, filtro):
    m = np.zeros((H, W), np.uint8)
    m[zona_y[0]:zona_y[1], zona_x[0]:zona_x[1]] = no_fondo[zona_y[0]:zona_y[1], zona_x[0]:zona_x[1]]
    n, et, st, _ = cv2.connectedComponentsWithStats(m)
    sal = np.zeros((H, W), np.uint8)
    for i in range(1, n):
        if filtro(st[i], img[et == i].mean(axis=0)):
            sal[et == i] = 1
    return sal


def es_naranja(c):  # BGR
    return c[2] - c[0] > 90


# Guirnalda (cable + luces)
m_guirnalda = componentes((0, 175), (0, W), lambda s, c: s[cv2.CC_STAT_AREA] > 100)
guardar("guirnalda", m_guirnalda, d_royal)
luces = []
nucleo = cv2.erode(m_guirnalda, np.ones((3, 3), np.uint8), iterations=4)
n, et, st, cen = cv2.connectedComponentsWithStats(nucleo)
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] < 60:
        continue
    luces.append({"x": float(cen[i][0]), "y": float(cen[i][1]), "r": float(max(st[i, 2], st[i, 3]) / 2 + 4),
                  "color": hexa(np.median(img[et == i], axis=0))})
luces.sort(key=lambda l: l["x"])

# Título: "Merry" (hueso) y "Christmas" (naranja), sin los copos
m_titulo = componentes((250, 650), (0, W), lambda s, c: s[cv2.CC_STAT_AREA] > 700 or (es_naranja(c) and s[cv2.CC_STAT_AREA] > 150))
n, et, st, _ = cv2.connectedComponentsWithStats(m_titulo)
m_merry, m_christmas = np.zeros((H, W), np.uint8), np.zeros((H, W), np.uint8)
for i in range(1, n):
    (m_christmas if es_naranja(img[et == i].mean(axis=0)) else m_merry)[et == i] = 1
guardar("merry", m_merry, d_royal, plano=True)
guardar("christmas", m_christmas, d_royal, plano=True)

# "With love, from all of us at CEI"
m_amor = componentes((660, 740), (200, 880), lambda s, c: True)
guardar("amor", m_amor, d_royal, plano=True)

# Bloomie: el componente más grande de su zona, con los huecos rellenos
m = np.zeros((H, W), np.uint8)
m[740:1420, 230:850] = no_fondo[740:1420, 230:850]
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((11, 11), np.uint8))  # saca el filo del borde de la loma
n, et, st, _ = cv2.connectedComponentsWithStats(m)
k = 1 + st[1:, cv2.CC_STAT_AREA].argmax()
m_b = (et == k).astype(np.uint8)
cont, _ = cv2.findContours(m_b, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
cv2.drawContours(m_b, cont, -1, 1, -1)
m_b[(d_royal < 34) | (d_circ < 28)] = 0  # restos del fondo pegados al borde
m_b = cv2.morphologyEx(m_b, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
guardar("personaje", m_b)
ys, xs = np.where(m_b)
capas["personaje"]["pieY"] = int(ys.max())

datos = {
    "colores": {"royal": hexa(royal), "hueso": hexa(hueso), "circulo": hexa(circulo), "sombra": hexa(sombra)},
    "circulo": geo_circulo, "loma": geo_loma, "sombra": geo_sombra, "capas": capas, "luces": luces,
}
json.dump(datos, open(salida_json, "w"), indent=1)
print(json.dumps(datos, indent=1))

# Hoja de revisión: capas sobre magenta para ver bordes y sobras
hoja = np.full((H, W, 3), (255, 0, 255), np.uint8)
for nombre, c in capas.items():
    rgba = cv2.imread(f"{dir_img}/bloomie_{nombre}.png", cv2.IMREAD_UNCHANGED).astype(np.float32)
    a = rgba[..., 3:] / 255
    z = hoja[c["y"]:c["y"] + c["h"], c["x"]:c["x"] + c["w"]]
    z[:] = (rgba[..., :3] * a + z * (1 - a)).astype(np.uint8)
for l in luces:
    cv2.circle(hoja, (int(l["x"]), int(l["y"])), int(l["r"]) + 6, (0, 255, 0), 2)
cv2.imwrite(revision, cv2.resize(hoja, (W // 2, H // 2), interpolation=cv2.INTER_AREA))
cv2.imwrite(revision.replace(".png", "_pies.png"), hoja[1150:1420, 250:830])
