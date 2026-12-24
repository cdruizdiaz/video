"""Movimiento de la toma de apertura: energía de diferencia entre cuadros (5 por segundo, 320 px) por columnas.
Sirve para ver cuándo entra cada persona y cuándo el cuadro queda quieto. Uso: python movimiento_toma.py → datos/movimiento_toma.json"""
import json, sys
from pathlib import Path
import cv2, numpy as np
ID = "2026-12-22_produ-familiar_documental"
R = Path(__file__).resolve().parents[3]
cap = cv2.VideoCapture(str(R / f"public/trabajos/{ID}/crudos/toma_C0006.mp4"))
prev = None; i = 0; filas = []
while True:
    ok, fr = cap.read()
    if not ok: break
    if i % 6 == 0:
        g = cv2.GaussianBlur(cv2.cvtColor(cv2.resize(fr, (320, 180)), cv2.COLOR_BGR2GRAY), (5, 5), 0).astype(np.int16)
        if prev is not None:
            d = (np.abs(g - prev) > 14)[60:, :]  # sin el cielo y las palmeras
            cols = d.reshape(d.shape[0], 8, 40).mean(axis=(0, 2))  # 8 franjas verticales
            filas.append({"t": round(i / 30, 2), "mov": round(float(d.mean()) * 100, 2), "franjas": [round(float(c) * 100, 1) for c in cols]})
        prev = g
    i += 1
(R / f"public/trabajos/{ID}/datos/movimiento_toma.json").write_text(json.dumps(filas), encoding="utf-8")
for k in range(0, len(filas), 5):  # resumen por segundo
    seg = filas[k:k + 5]; m = max(s["mov"] for s in seg); fr = np.max([s["franjas"] for s in seg], axis=0)
    print(f'{seg[0]["t"]:6.1f} {m:5.1f} ' + "".join("#" if x > 6 else "+" if x > 2 else "." for x in fr))
