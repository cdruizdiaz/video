# Trabajo 2026-11-20_animana_r2-noviembre (v5): color de las primeras fotos (palmeras, "Una cara para el sol") para que
# el texto blanco contraste mejor. Parte del original (no del aclarado de retocar.py, que las dejaba planas):
#  - curva en S (más contraste, sombras abiertas lo justo para no empastar);
#  - medios un poco más profundos, sobre todo en tonos claros cálidos (el chaleco camel, donde cae el texto);
#  - v6: sin más saturación ni tono cálido (la v5 quedó demasiado saturada): cerca del original, solo más profundidad.
# Uso: python src/trabajos/2026-11-20_animana_r2-noviembre/colorear.py  → public/…/img/col_<n>.jpg
import numpy as np
from PIL import Image

ID = "2026-11-20_animana_r2-noviembre"
IMG = f"public/trabajos/{ID}/img"
FOTOS = ["5587", "5622", "5597"]
CONTRASTE = 0.3  # fuerza de la curva en S
GAMMA = 1.1  # > 1: medios más profundos
SATURACION = 1.0
CALIDO = (1.0, 1.0, 1.0)  # multiplicadores R, G, B

for n in FOTOS:
    x = np.asarray(Image.open(f"{IMG}/{n}.jpg").convert("RGB")).astype(np.float32) / 255
    x = x ** GAMMA
    s = 0.5 - 0.5 * np.cos(np.pi * x)  # curva en S
    x = (1 - CONTRASTE) * x + CONTRASTE * s
    gris = (0.299 * x[..., 0] + 0.587 * x[..., 1] + 0.114 * x[..., 2])[..., None]
    x = gris + (x - gris) * SATURACION
    x = x * np.array(CALIDO, dtype=np.float32)
    x = np.clip(x, 0, 1)
    Image.fromarray((x * 255 + 0.5).astype(np.uint8)).save(f"{IMG}/col_{n}.jpg", quality=93)
    print(n, "listo")
