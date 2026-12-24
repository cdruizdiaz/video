"""Efectos de sonido sintetizados por código (sin licencias de terceros; la descarga de Mixkit no estuvo disponible):
  audio/obturador.wav  obturador de cámara: dos golpes mecánicos ("ka-chak", espejo que sube y baja) para los flashes
  audio/tecla_1..3.wav golpe de máquina de escribir (tres variantes: el reel las alterna letra por letra)
Uso (raíz del proyecto, Python del .venv): python src/trabajos/2026-12-10_rastro_tbow-bts/sonidos.py
"""
import wave
from pathlib import Path

import numpy as np

SR = 48000
OUT = Path("public/trabajos/2026-12-10_rastro_tbow-bts/audio")
rng = np.random.default_rng(7)


def ruido_filtrado(n, corte_bajo, corte_alto):
    x = rng.standard_normal(n)
    f = np.fft.rfft(x)
    fr = np.fft.rfftfreq(n, 1 / SR)
    f[(fr < corte_bajo) | (fr > corte_alto)] = 0
    return np.fft.irfft(f, n)


def golpe(dur, decae, banda, tonos=(), peso_tono=0.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.exp(-t / decae)
    s = ruido_filtrado(n, *banda) * env
    s /= np.abs(s).max() + 1e-9
    for fq, d in tonos:
        s += peso_tono * np.sin(2 * np.pi * fq * t) * np.exp(-t / d)
    return s


def guardar(nombre, x, pico_db=-3.0):
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (pico_db / 20)
    fade = int(0.003 * SR)
    x[-fade:] *= np.linspace(1, 0, fade)
    OUT.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT / nombre), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
    print(nombre, f"{len(x) / SR:.3f} s")


# obturador: "ka" (clic seco agudo + cuerpo grave) y a los 75 ms "chak" (más grave y largo)
total = np.zeros(int(0.30 * SR))
ka = golpe(0.06, 0.008, (1500, 9000)) + 0.6 * golpe(0.06, 0.012, (150, 900))
chak = golpe(0.12, 0.018, (900, 7000)) + 0.8 * golpe(0.12, 0.025, (100, 600))
total[: len(ka)] += ka
i = int(0.075 * SR)
total[i: i + len(chak)] += 0.9 * chak
guardar("obturador.wav", total)

# teclas: clic metálico agudo (barra que golpea) + golpe grave de la tecla; resonancias distintas por variante
for k, (f1, f2) in enumerate([(2900, 4300), (3200, 4700), (2600, 3900)], start=1):
    clic = golpe(0.08, 0.006, (2000, 10000), tonos=((f1, 0.012), (f2, 0.008)), peso_tono=0.35)
    cuerpo = golpe(0.08, 0.015, (120, 700))
    guardar(f"tecla_{k}.wav", clic + 0.7 * cuerpo, pico_db=-4.0)
