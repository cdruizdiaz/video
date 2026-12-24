# Trabajo 2026-11-19_cei_tbow-r2-plan (v4): cada tramo elegido se fija como trípode: con el recorrido de la cámara
# (datos/trayectorias.json) se corre cada cuadro para que el papel quede quieto en el centro del recorrido del tramo
# (solo traslación, sin rotar ni escalar, sin "flotar"). Los tramos se eligieron para que todo el recorrido entre en el
# margen (±54/±96 px del cuadro de 1188×2112, tomado del 4K). Color como en estabilizar.py, calculado por tramo.
# Salida: estab/<toma>_<desde>.mp4 (solo el tramo).
# Uso: python fijar_tramos.py C0068:1.0:4.0 C0072:17.0:20.0 …   (Python del .venv, desde la raíz)
import json, os, subprocess, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from estabilizar import FF, CRUDOS, ID, W, H, WT, HT, MX, MY, SATURACION, curva_color

SALIDA = f"public/trabajos/{ID}/estab"
TRAY = json.load(open(f"public/trabajos/{ID}/datos/trayectorias.json"))


def leer_tramo(ruta, a, b):
    vf = f"transpose=2,fps=30,scale={WT}:{HT}:flags=area"
    p = subprocess.Popen([FF, "-v", "error", "-ss", f"{a}", "-t", f"{b - a}", "-i", ruta, "-vf", vf, "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE, bufsize=10**8)
    n = WT * HT * 3
    out = []
    while True:
        buf = p.stdout.read(n)
        if len(buf) < n:
            break
        out.append(np.frombuffer(buf, np.uint8).reshape(HT, WT, 3))
    p.wait()
    return out


for arg in sys.argv[1:]:
    n, a, b = arg.split(":")
    a, b = float(a), float(b)
    cuadros = leer_tramo(f"{CRUDOS}/{n}.MP4", a, b)
    t = np.array(TRAY[n])[round(a * 30): round(a * 30) + len(cuadros)]
    centro = (t.min(0) + t.max(0)) / 2
    corr = centro - t
    exceso = np.abs(corr).max(0) - np.array([MX, MY])
    corr[:, 0] = np.clip(corr[:, 0], -MX, MX)
    corr[:, 1] = np.clip(corr[:, 1], -MY, MY)
    px = np.concatenate([c[::8, ::8].reshape(-1, 3) for c in cuadros[::6]]).astype(np.float32)
    lut, gan, lo, hi = curva_color(px)
    nombre = f"{n}_{a:.1f}"
    print(f"{nombre}: {len(cuadros)} cuadros, recorrido {np.ptp(t, 0).round(0)} px, {'ENTRA' if (exceso <= 0).all() else 'NO ENTRA ' + str(exceso.round(0))}", flush=True)
    enc = subprocess.Popen(
        [FF, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "30", "-i", "-",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-g", "15", "-pix_fmt", "yuv420p", f"{SALIDA}/{nombre}.mp4"],
        stdin=subprocess.PIPE,
    )
    for im, c in zip(cuadros, corr):
        M = np.float32([[1, 0, c[0] - MX], [0, 1, c[1] - MY]])
        o = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        o = cv2.LUT(o, lut)
        g = cv2.cvtColor(cv2.cvtColor(o, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)
        enc.stdin.write(cv2.addWeighted(o, SATURACION, g, 1 - SATURACION, 0).tobytes())
    enc.stdin.close()
    enc.wait()
