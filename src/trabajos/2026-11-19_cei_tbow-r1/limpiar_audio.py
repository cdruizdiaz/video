# Trabajo 2026-11-19_cei_tbow-r1: saca los clics del audio de Este.mov (v6).
# El montaje de la cliente corta algunos clips de audio sin fundido: la forma de onda salta de golpe y suena un clic
# (el más fuerte, el que escuchó la cliente: 69,885 s del reel, donde se corta la música del gráfico de logros; otro
# fuerte en 77,513 s, al empezar su pase de página).
# En cada salto se reconstruyen unos milisegundos con interpolación autorregresiva: predicción LPC hacia adelante desde
# antes del salto y hacia atrás desde después, mezcladas con un fundido de coseno. El resto del audio queda igual.
# Uso: python src/trabajos/2026-11-19_cei_tbow-r1/limpiar_audio.py [este|nuevo]   (Python del .venv; por defecto nuevo)
# nuevo (v8, 2026-11-23): "nuevo r1.mov" ya trae arreglados los de 69,885 y 77,513 s (×4 y ×3); quedan los otros seis.
import subprocess
import sys

import librosa
import numpy as np
import soundfile as sf

ID = "2026-11-19_cei_tbow-r1"
VERSION = sys.argv[1] if len(sys.argv) > 1 else "nuevo"
ORIGINAL = f"C:/Videos/crudos/{ID}/r1_{VERSION}.mov"
SALIDA = f"public/trabajos/{ID}/audio/{VERSION}_limpio.wav"
FF = "C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe"
SR = 48000
RECORTE = 31 / 30  # s del primer clip (el reel arranca ahí)
ORDEN = 32
CONTEXTO = 2048  # muestras para ajustar cada predicción
# saltos medidos en los cortes (s del reel) y cuántas muestras se reconstruyen en cada uno
SALTOS = [(69.885, 192), (77.513, 192), (44.034, 160), (72.850, 160), (52.910, 128), (49.440, 96), (41.182, 96), (3.609, 96)]
if VERSION == "nuevo":
    SALTOS = SALTOS[2:]


def leer():
    crudo = subprocess.run([FF, "-v", "error", "-i", ORIGINAL, "-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                           capture_output=True, check=True).stdout
    return np.frombuffer(crudo, np.float32).reshape(-1, 2).astype(np.float64).copy()


def predecir(historia, n):
    a = librosa.lpc(historia, order=ORDEN)  # a[0] = 1
    buf = list(historia[-ORDEN:])
    out = []
    for _ in range(n):
        v = -np.dot(a[1:], buf[::-1][:ORDEN])
        out.append(v)
        buf = buf[1:] + [v]
    return np.array(out)


def pico(x, c):
    s = x[c - 480:c + 480]
    d2 = np.abs(np.diff(s, 2, axis=0)).max(axis=1)
    k = int(np.argmax(d2))
    vec = np.r_[d2[max(0, k - 200):k - 3], d2[k + 4:k + 200]]
    return c - 480 + k + 1, d2[k] / (np.median(vec) + 1e-9)


x = leer()
for t, n in SALTOS:
    c, antes = pico(x, int((t + RECORTE) * SR))
    i0, i1 = c - n // 2, c + n // 2
    w = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))  # 0 → 1
    for ch in range(2):
        adelante = predecir(x[i0 - CONTEXTO:i0, ch], n)
        atras = predecir(x[i1:i1 + CONTEXTO, ch][::-1], n)[::-1]
        x[i0:i1, ch] = (1 - w) * adelante + w * atras
    _, despues = pico(x, c)
    print(f"reel {t:7.3f} s: aislamiento ×{antes:5.1f} → ×{despues:5.1f}")
sf.write(SALIDA, x.astype(np.float32), SR, subtype="FLOAT")
print("→", SALIDA)
