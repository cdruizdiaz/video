# Trabajo 2026-11-19_cei_tbow-r2-plan: analiza cada toma (copias chicas de out/<ID>/revision/an/) cuadro a cuadro:
# foco (varianza del laplaciano), brillo, movimiento de cámara (correlación de fase entre cuadros) y temblor
# (cambio brusco del movimiento). Escribe datos/analisis.json y una hoja de contacto por toma (1 cuadro cada 0,5 s).
# Uso: python src/trabajos/2026-11-19_cei_tbow-r2-plan/analizar.py   (Python del .venv)
import glob, json, os
import cv2
import numpy as np

ID = "2026-11-19_cei_tbow-r2-plan"
AN = f"out/{ID}/revision/an"
res = {}
for ruta in sorted(glob.glob(f"{AN}/C*.mp4")):
    n = os.path.basename(ruta)[:-4]
    cap = cv2.VideoCapture(ruta)
    prev = None
    filas = []
    hoja = []
    i = 0
    while True:
        ok, im = cap.read()
        if not ok:
            break
        g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
        foco = float(cv2.Laplacian(g, cv2.CV_32F).var())
        brillo = float(g.mean())
        dx = dy = 0.0
        if prev is not None:
            (dx, dy), _ = cv2.phaseCorrelate(prev, g, cv2.createHanningWindow(g.shape[::-1], cv2.CV_32F))
        prev = g
        filas.append([round(foco, 1), round(brillo, 1), round(dx, 2), round(dy, 2)])
        if i % 15 == 0:
            hoja.append(cv2.resize(im, (320, 180)))
        i += 1
    a = np.array(filas)
    vel = np.hypot(a[:, 2], a[:, 3])
    temblor = np.r_[0, np.hypot(np.diff(a[:, 2]), np.diff(a[:, 3]))]
    res[n] = {"foco": a[:, 0].tolist(), "brillo": a[:, 1].tolist(), "vel": vel.round(2).tolist(), "temblor": temblor.round(2).tolist()}
    # resumen por medio segundo
    print(f"\n{n}  ({len(a)} cuadros)  foco medio {a[:,0].mean():.0f}  brillo {a[:,1].mean():.0f}")
    for k in range(0, len(a), 15):
        sl = slice(k, k + 15)
        print(f"  {k/29.97:5.1f}s foco {a[sl,0].mean():6.0f} brillo {a[sl,1].mean():5.0f} vel {vel[sl].mean():5.2f} temblor {temblor[sl].mean():5.2f}")
    filas_h = [np.hstack(hoja[j:j + 6] + [np.zeros_like(hoja[0])] * (6 - len(hoja[j:j + 6]))) for j in range(0, len(hoja), 6)]
    cv2.imwrite(f"out/{ID}/revision/hoja_{n}.jpg", np.vstack(filas_h), [cv2.IMWRITE_JPEG_QUALITY, 80])
json.dump(res, open(f"public/trabajos/{ID}/datos/analisis.json", "w"))
