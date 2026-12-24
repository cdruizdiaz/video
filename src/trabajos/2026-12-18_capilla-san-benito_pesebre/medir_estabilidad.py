"""Mide cuánto se mueve la cámara en cada proxy (para elegir las tomas más estables).

Sigue puntos del fondo entre cuadros consecutivos (Lucas-Kanade + RANSAC) y guarda, por cada medio segundo,
el movimiento medio de la cámara en px por cuadro (a 1080 de ancho) y el temblor (lo que se aparta del
recorrido suavizado). Con eso arma un resumen por clip y la mejor ventana quieta.

Uso (desde la raíz del proyecto): python src/trabajos/<ID>/medir_estabilidad.py [patrón] [salida.json]
  sin argumentos: los proxies c0*.mp4 → public/trabajos/<ID>/datos/estabilidad.json
  para comprobar los estabilizados: ... medir_estabilidad.py "est_*.mp4" estabilidad_est.json
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np

ID = "2026-12-18_capilla-san-benito_pesebre"
RAIZ = Path.cwd()
CRUDOS = RAIZ / "public/trabajos" / ID / "crudos"
PATRON = sys.argv[1] if len(sys.argv) > 1 else "c0*.mp4"
SALIDA = RAIZ / "public/trabajos" / ID / "datos" / (sys.argv[2] if len(sys.argv) > 2 else "estabilidad.json")
ANCHO = 270  # ancho de análisis
ESCALA = 1080 / ANCHO
TRAMO_S = 0.5
SUAVE = 15  # cuadros de la media móvil del recorrido (0,5 s)


def movimiento(ruta: Path):
    cap = cv2.VideoCapture(str(ruta))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    previo = None
    pasos = []  # (dx, dy) por cuadro, en px de 1080
    while True:
        ok, cuadro = cap.read()
        if not ok:
            break
        alto = round(cuadro.shape[0] * ANCHO / cuadro.shape[1])
        gris = cv2.cvtColor(cv2.resize(cuadro, (ANCHO, alto), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
        if previo is not None:
            dx = dy = np.nan
            pts = cv2.goodFeaturesToTrack(previo, 300, 0.01, 6)
            if pts is not None and len(pts) >= 12:
                sig, est, _ = cv2.calcOpticalFlowPyrLK(previo, gris, pts, None, winSize=(21, 21), maxLevel=3)
                bien = est.ravel() == 1
                if bien.sum() >= 12:
                    m, _ = cv2.estimateAffinePartial2D(pts[bien], sig[bien], method=cv2.RANSAC, ransacReprojThreshold=1.5)
                    if m is not None:
                        # desplazamiento del centro de la imagen (incluye giro y zoom)
                        c = np.array([ANCHO / 2, alto / 2, 1.0])
                        d = m @ c - c[:2]
                        dx, dy = d[0] * ESCALA, d[1] * ESCALA
            pasos.append((dx, dy))
        previo = gris
    cap.release()
    return fps, np.array(pasos, dtype=float).reshape(-1, 2)


def resumen(fps, pasos):
    if len(pasos) == 0:
        return None
    pasos = np.nan_to_num(pasos, nan=0.0)
    vel = np.hypot(pasos[:, 0], pasos[:, 1])
    camino = np.cumsum(pasos, axis=0)
    nucleo = np.ones(SUAVE) / SUAVE
    relleno = np.pad(camino, ((SUAVE // 2, SUAVE // 2), (0, 0)), mode="edge")
    liso = np.stack([np.convolve(relleno[:, k], nucleo, mode="valid") for k in (0, 1)], axis=1)
    temblor = np.hypot(*(camino - liso).T)
    n = int(round(TRAMO_S * fps))
    tramos = []
    for i in range(0, len(vel), n):
        tramos.append([round(float(vel[i:i + n].mean()), 2), round(float(temblor[i:i + n].mean()), 2)])
    return {
        "durS": round((len(pasos) + 1) / fps, 2),
        "velMedia": round(float(vel.mean()), 2),
        "velP90": round(float(np.percentile(vel, 90)), 2),
        "temblorMedio": round(float(temblor.mean()), 2),
        "tramos": tramos,  # [px/cuadro, temblor px] cada 0,5 s
    }


datos = {}
for clip in sorted(CRUDOS.glob(PATRON)):
    fps, pasos = movimiento(clip)
    r = resumen(fps, pasos)
    if r:
        datos[clip.stem] = r
        print(clip.stem, r["durS"], "vel", r["velMedia"], "p90", r["velP90"], "temblor", r["temblorMedio"], flush=True)
SALIDA.write_text(json.dumps(datos, ensure_ascii=False), encoding="utf-8")
print("LISTO", SALIDA)
