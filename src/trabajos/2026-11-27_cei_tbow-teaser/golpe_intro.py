"""Golpe de intro cinematográfico propio (no es el "ta-dum" de Netflix, que es marca registrada).

Un solo impacto grave: sub que cae de 90 a 32 Hz + chasquido de ruido corto + cola grave filtrada
y un acorde oscuro de sierras que se apaga. 48 kHz estéreo, 1,6 s.
Uso: python golpe_intro.py <salida.wav>
"""
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 48000
DURA = 1.6
INICIO = 0.08  # s de silencio antes del golpe

t = np.arange(int(SR * DURA)) / SR
tt = np.clip(t - INICIO, 0, None)
activo = (t >= INICIO).astype(float)

# sub que cae
frec = 32 + 58 * np.exp(-tt * 6)
fase = 2 * np.pi * np.cumsum(frec) / SR
sub = np.sin(fase) * np.exp(-tt * 2.2) * activo

# chasquido del impacto
rng = np.random.default_rng(7)
ruido = rng.standard_normal(len(t))
chasq = sosfilt(butter(2, [200, 4000], "bandpass", fs=SR, output="sos"), ruido) * np.exp(-tt * 35) * activo

# cola grave (como sala grande)
cola = sosfilt(butter(4, 180, "lowpass", fs=SR, output="sos"), rng.standard_normal(len(t))) * np.exp(-tt * 2.8) * activo

# acorde oscuro (La menor grave) de sierras filtradas
acorde = np.zeros_like(t)
for f in (55.0, 65.41, 82.41, 110.0):
    for k in range(1, 9):
        acorde += np.sin(2 * np.pi * f * k * t + k) / k
acorde = sosfilt(butter(2, 700, "lowpass", fs=SR, output="sos"), acorde) * np.exp(-tt * 1.8) * activo
ataque = np.clip(tt / 0.01, 0, 1)

mezcla = (1.0 * sub + 0.35 * chasq + 0.8 * cola + 0.10 * acorde) * ataque
fin = np.clip((DURA - t) / 0.25, 0, 1)  # fundido final
mezcla *= fin
mezcla /= np.max(np.abs(mezcla)) * 1.12

# estéreo con apenas de ancho en la cola
der = np.roll(mezcla, int(SR * 0.004))
est = np.stack([mezcla, 0.85 * der + 0.15 * mezcla], axis=1)
wavfile.write(sys.argv[1], SR, (est * 32767).astype(np.int16))
print("OK", sys.argv[1])
