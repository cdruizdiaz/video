# Borra el logo azul que trae la entrevista arriba a la derecha (x 1676–1834, y 56–214 en 1920×1080).
# La cámara está fija: se rearma la zona UNA vez sobre un cuadro y el parche, con borde suavizado, se pega quieto sobre
# todo el tramo 49,5–58,5 s → crudos/entrevista_sinlogo.mp4. Relleno a mano con OpenCV (en esta PC no está LaMa):
# pared = promedio por fila de la pared de al lado (+ grano leve), y se continúan el caño y el parante del perchero que
# el logo tapaba (medidos: caño filas 142–164, parante columnas 1686–1707). delogo de ffmpeg estiraba el caño.
# Uso (desde la raíz, Python del .venv): python src/trabajos/2026-11-17_animana_r1-noviembre/borrar_logo.py
import json, subprocess
import cv2, numpy as np

ID = "2026-11-17_animana_r1-noviembre"
HERR = json.load(open("scripts/herramientas.json", encoding="utf-8"))
FF = HERR["ffmpeg"]
ORIGINAL = f"C:/Videos/crudos/{ID}/Entrevista solo voz.mp4"
P = f"public/trabajos/{ID}"
DESDE, DURA = 49.5, 9.0
CUADRO_S = 53.0  # cuadro de referencia
CAJA = (1676, 56, 158, 158)  # x, y, ancho, alto del logo
MARGEN = 8  # px extra alrededor del logo
FUNDIDO = 12  # px de borde suavizado del parche
PARED_X = (1846, 1900)  # columnas de pared limpia a la derecha del logo
CANO_Y = (142, 165)  # filas del caño
CANO_MUESTRA_X = 1662  # columna del caño visible justo a la izquierda del logo
PARANTE_X = (1686, 1708)  # columnas del parante
PARANTE_MUESTRA_Y = 228  # fila del parante visible justo debajo del logo
GRANO = 1.5

crudo = subprocess.run([FF, "-v", "error", "-ss", str(CUADRO_S), "-i", ORIGINAL, "-frames:v", "1",
                        "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True).stdout
img = np.frombuffer(crudo, np.uint8).reshape(1080, 1920, 3).copy()
x, y, w, h = CAJA
x0, y0 = x - MARGEN, y - MARGEN
x1, y1 = x + w + MARGEN, y + h + MARGEN
relleno = img.copy().astype(np.float32)
# pared: cada fila pasa del color del borde izquierdo al del derecho (la pared tiene un degradé suave)
der = img[y0:y1, PARED_X[0]:PARED_X[1]].astype(np.float32).mean(axis=1)
izq = img[y0:y1, x0 - 6:x0 - 1].astype(np.float32).mean(axis=1)
oscuro = izq.mean(axis=1) < der.mean(axis=1) - 12  # filas donde a la izquierda hay caño o percha: usar la derecha
izq[oscuro] = der[oscuro]
t = np.linspace(0, 1, x1 - x0, dtype=np.float32)[None, :, None]
relleno[y0:y1, x0:x1] = izq[:, None, :] * (1 - t) + der[:, None, :] * t
relleno[y0:y1, x0:x1] += np.random.default_rng(1).normal(0, GRANO, (y1 - y0, x1 - x0, 1))
# caño: continúa hasta el parante
relleno[CANO_Y[0]:CANO_Y[1], x0:PARANTE_X[1]] = img[CANO_Y[0]:CANO_Y[1], CANO_MUESTRA_X:CANO_MUESTRA_X + 1]
# parante: del caño hacia abajo
relleno[CANO_Y[1]:y1, PARANTE_X[0]:PARANTE_X[1]] = img[PARANTE_MUESTRA_Y:PARANTE_MUESTRA_Y + 1, PARANTE_X[0]:PARANTE_X[1]]
relleno = np.clip(relleno, 0, 255).astype(np.uint8)
x0, y0 = 0, 0  # el parche se recorta de la imagen entera

# Parche RGBA: la caja con margen, alfa suavizado en el borde
px0, py0 = x - MARGEN - FUNDIDO, y - MARGEN - FUNDIDO
pw, ph = w + 2 * (MARGEN + FUNDIDO), h + 2 * (MARGEN + FUNDIDO)
parche = relleno[py0 - y0:py0 - y0 + ph, px0 - x0:px0 - x0 + pw]
alfa = np.zeros((ph, pw), np.float32)
alfa[FUNDIDO:-FUNDIDO, FUNDIDO:-FUNDIDO] = 1
alfa = cv2.GaussianBlur(alfa, (0, 0), FUNDIDO / 2)
alfa[FUNDIDO * 2:-FUNDIDO * 2, FUNDIDO * 2:-FUNDIDO * 2] = 1
rgba = np.dstack([parche, (alfa * 255).astype(np.uint8)])
cv2.imwrite(f"{P}/img/parche_logo.png", rgba)

subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-ss", str(DESDE), "-t", str(DURA), "-i", ORIGINAL,
                "-i", f"{P}/img/parche_logo.png",
                "-filter_complex", f"[0:v]fps=30[v];[v][1:v]overlay={px0}:{py0},format=yuv420p",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-g", "30", "-an",
                "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                f"{P}/crudos/entrevista_sinlogo.mp4"], check=True)
print(f"parche {pw}x{ph} en ({px0},{py0}) -> {P}/crudos/entrevista_sinlogo.mp4")
