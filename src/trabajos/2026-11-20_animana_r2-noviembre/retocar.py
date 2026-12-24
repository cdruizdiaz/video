# Trabajo 2026-11-20_animana_r2-noviembre: aclara las fotos del iPhone que quedaron oscuras (cielo nublado y contraluz
# en la playa). Curva de luminancia que levanta sombras y medios hasta una mediana de ~0,52 sin tocar las altas luces
# (el cielo no se quema), aplicada en proporción sobre RGB para conservar el color, y un poco menos de saturación en
# las sombras levantadas (que no se vean "lavadas" de color). Las de estudio no se tocan.
# Uso: python src/trabajos/2026-11-20_animana_r2-noviembre/retocar.py  → public/…/img/ret_<n>.jpg
import glob, os
import numpy as np
from PIL import Image

ID = "2026-11-20_animana_r2-noviembre"
IMG = f"public/trabajos/{ID}/img"
OBJETIVO = 0.52  # mediana de luminancia buscada
GAMMA_MIN = 0.62  # como mucho este aclarado
# v4: la de la pollera roja (5792) tiene la mediana alta por el cielo, pero ella queda a contraluz: aclarado fijo
GAMMA_FIJO = {"5792": 0.7}
for f in sorted(glob.glob(f"{IMG}/5*.jpg")):
    n = os.path.basename(f)[:-4]
    rgb = np.asarray(Image.open(f).convert("RGB")).astype(np.float32) / 255
    lin = rgb ** 2.2
    Y = (0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]) ** (1 / 2.2)
    med = float(np.median(Y))
    g = GAMMA_FIJO.get(n, float(np.clip(np.log(OBJETIVO) / np.log(max(med, 1e-3)), GAMMA_MIN, 1.0)))
    Y2 = Y ** g
    # leve curva en S en las altas para que no pierdan contraste
    Y2 = np.where(Y2 > 0.75, 0.75 + (Y2 - 0.75) * 0.92, Y2)
    r = np.clip(Y2 / np.maximum(Y, 1e-4), 1, 2.4)[..., None]
    out = rgb * r
    gris = Y2[..., None]
    k = np.clip((r - 1) * 0.25, 0, 0.18)  # cuanto más se levantó, un poco menos de saturación
    out = out * (1 - k) + gris * k
    out = np.clip(out, 0, 1)
    Image.fromarray((out * 255 + 0.5).astype(np.uint8)).save(f"{IMG}/ret_{n}.jpg", quality=93)
    print(f"{n}: mediana {med:.2f} → gamma {g:.2f}")
