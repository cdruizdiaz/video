# Trabajo 2026-11-19_cei_tbow-r2-plan (v2): proxies estabilizados y con color corregido, desde los originales 4K.
# - Estabilización SOLO de traslación: se sigue el papel con puntos (Lucas-Kanade, mediana de los inliers de RANSAC),
#   se suaviza el recorrido con una gaussiana y se corre cada cuadro lo que falta. Sin rotación ni escala por cuadro
#   (eso es lo que deja el efecto gelatina de vidstab). Se trabaja a 1,1× del tamaño final (desde 4K, sin perder
#   definición) y se recorta 1080×1920: el margen (54/96 px) limita la corrección.
# - Color por toma: balance de blancos tomando el papel como blanco neutro, niveles (negro y blanco), una curva suave
#   de contraste y algo más de saturación.
# Uso: python estabilizar.py C0068 [C0069 …]   (Python del .venv, desde la raíz del proyecto)
import subprocess, sys
import cv2
import numpy as np

ID = "2026-11-19_cei_tbow-r2-plan"
FF = "C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe"
CRUDOS = f"C:/Videos/crudos/{ID}"
SALIDA = f"public/trabajos/{ID}/estab"
W, H = 1080, 1920
ESC = 1.1
WT, HT = round(W * ESC / 2) * 2, round(H * ESC / 2) * 2  # 1188×2112
MX, MY = (WT - W) / 2, (HT - H) / 2
WA, HA = 540, 960  # análisis
SIGMA = 18  # cuadros: suavizado del recorrido (~0,6 s)
SATURACION = 1.14
CONTRASTE = 0.12
NEGRO, BLANCO = 6, 247
GANANCIA = (0.85, 1.2)


def leer(ruta, w, h):
    vf = f"transpose=2,fps=30,scale={w}:{h}:flags=area"
    p = subprocess.Popen([FF, "-v", "error", "-i", ruta, "-vf", vf, "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE, bufsize=10**8)
    n = w * h * 3
    while True:
        b = p.stdout.read(n)
        if len(b) < n:
            break
        yield np.frombuffer(b, np.uint8).reshape(h, w, 3)
    p.wait()


def analizar(ruta):
    tray = [np.zeros(2)]
    prev = None
    muestras = []
    for i, im in enumerate(leer(ruta, WA, HA)):
        g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
        if i % 8 == 0:
            muestras.append(im[::4, ::4].reshape(-1, 3))
        if prev is not None:
            d = np.zeros(2)
            pts = cv2.goodFeaturesToTrack(prev, 400, 0.01, 12)
            if pts is not None and len(pts) >= 8:
                nue, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, pts, None, winSize=(21, 21), maxLevel=3)
                ok = st.ravel() == 1
                a, b = pts[ok].reshape(-1, 2), nue[ok].reshape(-1, 2)
                if len(a) >= 8:
                    _, inl = cv2.estimateAffinePartial2D(a, b, method=cv2.RANSAC, ransacReprojThreshold=2.0)
                    sel = inl.ravel() == 1 if inl is not None and inl.sum() >= 6 else np.ones(len(a), bool)
                    d = np.median(b[sel] - a[sel], axis=0)
            tray.append(tray[-1] + d)
        prev = g
    tray = np.array(tray) * (WT / WA)
    return tray, np.concatenate(muestras).astype(np.float32)


def suavizar(t):
    k = np.arange(-3 * SIGMA, 3 * SIGMA + 1)
    g = np.exp(-0.5 * (k / SIGMA) ** 2)
    g /= g.sum()
    pad = np.pad(t, ((3 * SIGMA, 3 * SIGMA), (0, 0)), mode="edge")
    return np.stack([np.convolve(pad[:, j], g, mode="valid") for j in range(2)], 1)


def curva_color(px):
    lum = px @ np.array([0.114, 0.587, 0.299], np.float32)
    sat = px.max(1) - px.min(1)
    papel = (lum > np.percentile(lum, 55)) & (sat < np.percentile(sat, 50))
    media = px[papel].mean(0)
    gan = np.clip(media.mean() / media, *GANANCIA)
    lum2 = (px * gan) @ np.array([0.114, 0.587, 0.299], np.float32)
    lo, hi = np.percentile(lum2, 0.5), np.percentile(lum2, 99.6)
    x = np.arange(256, dtype=np.float32)
    luts = []
    for c in range(3):
        v = np.clip((x * gan[c] - lo) / (hi - lo), 0, 1)
        v = v + CONTRASTE * (v - 0.5) * (1 - np.abs(2 * v - 1))  # S suave, deja fijos negro, medio y blanco
        luts.append(np.clip(NEGRO + v * (BLANCO - NEGRO), 0, 255).astype(np.uint8))
    return np.stack(luts, 1).reshape(256, 1, 3), gan, lo, hi


def procesar(n):
    ruta = f"{CRUDOS}/{n}.MP4"
    tray, px = analizar(ruta)
    corr = suavizar(tray) - tray
    corr[:, 0] = np.clip(corr[:, 0], -MX, MX)
    corr[:, 1] = np.clip(corr[:, 1], -MY, MY)
    lut, gan, lo, hi = curva_color(px)
    print(f"{n}: {len(tray)} cuadros, corrección máx {np.abs(corr).max(0).round(1)} px, ganancias BGR {gan.round(3)}, niveles {lo:.0f}–{hi:.0f}", flush=True)
    enc = subprocess.Popen(
        [FF, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "30", "-i", "-",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-g", "30", "-pix_fmt", "yuv420p", f"{SALIDA}/{n}.mp4"],
        stdin=subprocess.PIPE,
    )
    for i, im in enumerate(leer(ruta, WT, HT)):
        c = corr[min(i, len(corr) - 1)]
        M = np.float32([[1, 0, c[0] - MX], [0, 1, c[1] - MY]])
        out = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        out = cv2.LUT(out, lut)
        gris = cv2.cvtColor(cv2.cvtColor(out, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)
        out = cv2.addWeighted(out, SATURACION, gris, 1 - SATURACION, 0)
        enc.stdin.write(out.tobytes())
    enc.stdin.close()
    enc.wait()


if __name__ == "__main__":
    for n in sys.argv[1:]:
        procesar(n)
