# Trabajo 2026-11-19_cei_tbow-r1: sonido de una hoja de libro que pasa (para la apertura), sintetizado (sin licencias):
# ruido filtrado en la banda del papel (1,5–7 kHz) con un "fffp" que sube y cae, crujidos cortos y un golpecito grave al
# asentarse. Sale a audio/hoja.wav (mono, 48 kHz). Uso: python src/trabajos/2026-11-19_cei_tbow-r1/sonido_hojas.py
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

SR = 48000
DUR = 0.34
rng = np.random.default_rng(7)
n = int(SR * DUR)
t = np.arange(n) / SR
ruido = rng.standard_normal(n)
papel = sosfilt(butter(4, [1500, 7000], 'bandpass', fs=SR, output='sos'), ruido)
aire = sosfilt(butter(2, [300, 1800], 'bandpass', fs=SR, output='sos'), rng.standard_normal(n))
# envolvente: sube rápido, cuerpo, cae
env = np.clip(t / 0.05, 0, 1) ** 1.5 * np.exp(-np.clip(t - 0.09, 0, None) / 0.07)
# crujidos: pulsos cortos al azar
cruj = np.zeros(n)
for c in rng.uniform(0.02, 0.2, 14):
    i = int(c * SR)
    largo = int(0.004 * SR)
    cruj[i:i + largo] += rng.standard_normal(min(largo, n - i)) * np.hanning(min(largo, n - i)) * rng.uniform(0.6, 1.4)
cruj = sosfilt(butter(2, 2500, 'highpass', fs=SR, output='sos'), cruj)
golpe = np.sin(2 * np.pi * 110 * t) * np.exp(-np.clip(t - 0.2, 0, None) / 0.03) * (t > 0.2) * 0.25
x = papel * env + 0.5 * aire * env + 0.6 * cruj + golpe
x = x / np.max(np.abs(x)) * 0.7
fade = int(0.01 * SR)
x[-fade:] *= np.linspace(1, 0, fade)
sf.write('public/trabajos/2026-11-19_cei_tbow-r1/audio/hoja.wav', x.astype(np.float32), SR)
print('ok')
