# Trabajo 2026-12-14_cei_tbow-r4: limpia el audio de voces del montaje de la cliente ("solo voces.mov") y lo mezcla
# con su música ("Solo musica.mp4"), igual que su mezcla de referencia ("fusion audios.mp4" = voces × 1,036 atrasadas
# 48 muestras + música; medido por correlación).
# Problemas medidos en las voces: (1) saltos de la forma de onda en los cortes entre tomas (clics), (2) ruido de sala
# distinto en cada toma (de −35 a −56 dB en las pausas: el fondo "salta" de una toma a otra), (3) picos recortados (0 dBFS).
# Pasos: baja 3 dB → reconstruye el salto del corte con interpolación LPC (como limpiar_audio.py del R1) → adeclip →
# DeepFilterNet con límite de atenuación (baja el ruido de fondo sin dejar la voz artificial) → pasa-altos 70 Hz y fundidos cortos en los bordes → mezcla con la música.
# Uso: python src/trabajos/2026-12-14_cei_tbow-r4/limpiar_audio.py   (Python del .venv)
import os, subprocess, sys, tempfile

import librosa
import numpy as np
import soundfile as sf

ID = "2026-12-14_cei_tbow-r4"
CRUDOS = f"C:/Videos/crudos/{ID}"
AUDIO = f"public/trabajos/{ID}/audio"
FF = "C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe"
DF = "C:/Videos/_herramientas/.venv/Scripts/deepFilter.exe"
SR = 48000
GANANCIA = 10 ** (-3 / 20)  # aire para reconstruir los picos recortados
VOZ_EN_MEZCLA = 1.036  # ganancia de las voces en la mezcla de la cliente
ATRASO = 48  # muestras que las voces van atrasadas en la mezcla de la cliente
ORDEN, CONTEXTO = 32, 2048
# saltos medidos (s) y muestras que se reconstruyen en cada uno
SALTOS = [(5.434, 192)]
# v2 (2026-12-14): la v1 (DeepFilterNet sin límite) dejó las voces "robóticas" y borró los efectos de sonido de las
# transiciones con flash. Ahora el ruido solo se baja ATENUA dB (queda un fondo parejo y la voz natural) y en los
# tramos de los efectos (s) vuelve el audio original; ahí tampoco se reconstruyen "saltos" (eran el efecto).
ATENUA = 10
EFECTOS = [(0.467, 0.68), (16.66, 16.83)]
# arranques desde silencio digital (s): fundido de entrada corto
ARRANQUES = [0.467, 8.142, 11.982]


def leer(ruta):
    crudo = subprocess.run([FF, "-v", "error", "-i", ruta, "-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                           capture_output=True, check=True).stdout
    return np.frombuffer(crudo, np.float32).reshape(-1, 2).astype(np.float64).copy()


def predecir(historia, n):
    a = librosa.lpc(historia + 1e-9 * np.random.default_rng(0).normal(size=len(historia)), order=ORDEN)
    buf = list(historia[-ORDEN:])
    out = []
    for _ in range(n):
        v = -np.dot(a[1:], buf[::-1][:ORDEN])
        out.append(v)
        buf = buf[1:] + [v]
    return np.clip(np.array(out), -1, 1)


def pico(x, c, r=480):
    s = x[c - r:c + r]
    d2 = np.abs(np.diff(s, 2, axis=0)).max(axis=1)
    k = int(np.argmax(d2))
    vec = np.r_[d2[max(0, k - 200):max(0, k - 3)], d2[k + 4:k + 200]]
    return c - r + k + 1, d2[k] / (np.median(vec) + 1e-9)


x = leer(f"{CRUDOS}/solo voces.mov") * GANANCIA
for t, n in SALTOS:
    c, antes = pico(x, int(t * SR))
    i0, i1 = c - n // 2, c + n // 2
    w = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))
    for ch in range(2):
        adelante = predecir(x[i0 - CONTEXTO:i0, ch], n)
        atras = predecir(x[i1:i1 + CONTEXTO, ch][::-1], n)[::-1]
        x[i0:i1, ch] = (1 - w) * adelante + w * atras
    _, despues = pico(x, c)
    print(f"{t:7.3f} s: aislamiento del salto ×{antes:6.1f} → ×{despues:5.1f}")
for t in ARRANQUES:
    i = int(t * SR); n = 240
    x[i:i + n] *= (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n)))[:, None]

tmp = tempfile.mkdtemp()
sf.write(f"{tmp}/a.wav", x.astype(np.float32), SR, subtype="FLOAT")
subprocess.run([FF, "-v", "error", "-y", "-i", f"{tmp}/a.wav", "-af", "adeclip", "-c:a", "pcm_f32le", f"{tmp}/voz.wav"], check=True)
subprocess.run([DF, f"{tmp}/voz.wav", "-o", tmp + "/df", "--atten-lim", str(ATENUA)], check=True)
limpio = [f for f in os.listdir(tmp + "/df") if f.endswith(".wav")][0]
subprocess.run([FF, "-v", "error", "-y", "-i", f"{tmp}/df/{limpio}", "-af", "highpass=f=70",
                "-c:a", "pcm_f32le", f"{tmp}/voz_limpia.wav"], check=True)
v, _ = sf.read(f"{tmp}/voz_limpia.wav")
if v.ndim == 1:
    v = np.stack([v, v], 1)
# efectos de sonido de las transiciones: ahí va el audio sin filtrar (entra y sale en 10 ms)
sin_filtrar, _ = sf.read(f"{tmp}/voz.wav")
k = min(len(v), len(sin_filtrar))
peso = np.zeros(k)
for a0, a1 in EFECTOS:
    i0, i1 = int(a0 * SR), int(a1 * SR)
    peso[i0:i1] = 1
    peso[i0 - 480:i0] = np.maximum(peso[i0 - 480:i0], np.linspace(0, 1, 480))
    peso[i1:i1 + 480] = np.maximum(peso[i1:i1 + 480], np.linspace(1, 0, 480))
v[:k] = v[:k] * (1 - peso[:, None]) + sin_filtrar[:k] * peso[:, None]
n = SR // 100
v[:n] *= np.linspace(0, 1, n)[:, None]; v[-n:] *= np.linspace(1, 0, n)[:, None]
sf.write(f"{AUDIO}/voz_limpia.wav", v.astype(np.float32), SR, subtype="FLOAT")

m = leer(f"{CRUDOS}/Solo musica.mp4") * GANANCIA
mezcla = m.copy()
k = min(len(v), len(m) - ATRASO)
mezcla[ATRASO:ATRASO + k] += VOZ_EN_MEZCLA * v[:k]
print("pico de la mezcla:", round(float(np.abs(mezcla).max()), 3))
sf.write(f"{AUDIO}/r4_mezcla.wav", mezcla.astype(np.float32), SR, subtype="PCM_24")
print("→", f"{AUDIO}/voz_limpia.wav", f"{AUDIO}/r4_mezcla.wav")
