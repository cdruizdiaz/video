"""Paneo del cierre (IMG_9577, horizontal 1920x1080) para llenar el cuadro 9:16 siguiendo a quien habla (la chica de
la izquierda, la cara más grande). MediaPipe cada 0,25 s → centro x de su cara (0–1) suavizado → datos/encuadre_9577.json
(lista [segundo, cx]) para la prop `paneo` de ReelDetras.
Uso (raíz del proyecto, Python del .venv): python src/trabajos/2026-12-10_rastro_tbow-bts/encuadre_cierre.py
"""
import json, sys
from pathlib import Path

sys.path.insert(0, str(Path("scripts").resolve()))
from hoja_fragmentos import caras, detector_caras, fotograma  # noqa: E402

ID = "2026-12-10_rastro_tbow-bts"
VIDEO = Path(f"public/trabajos/{ID}/crudos/IMG_9577.mp4")
SALIDA = Path(f"public/trabajos/{ID}/datos/encuadre_9577.json")
PASO, HASTA = 0.25, 12.0
SUAVE = 5  # muestras de la media móvil (~1,25 s): paneo tranquilo

det = detector_caras()
crudo = []
t = 0.0
while t <= HASTA:
    cs = caras(det, fotograma(VIDEO, t)) or []
    if cs:
        mayor = max(cs, key=lambda c: c["caja"][2] * c["caja"][3])  # quien sostiene el celular: la cara más grande
        crudo.append((round(t, 2), mayor["cx"]))
    t += PASO
xs = [c for _, c in crudo]
suave = [sum(xs[max(0, i - SUAVE // 2): i + SUAVE // 2 + 1]) / len(xs[max(0, i - SUAVE // 2): i + SUAVE // 2 + 1]) for i in range(len(xs))]
datos = [[t, round(x, 4)] for (t, _), x in zip(crudo, suave)]
SALIDA.write_text(json.dumps(datos), encoding="utf-8")
print(f"{len(datos)} muestras; cx de {min(suave):.2f} a {max(suave):.2f}")
print(" ".join(f"{t:.1f}:{x:.2f}" for t, x in datos[::4]))
