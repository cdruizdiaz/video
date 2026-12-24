Herramientas compartidas de la suite de video
=============================================
Instaladas el 2026-09-28. Las usan todos los proyectos Remotion (cada proyecto
las referencia desde scripts/herramientas.json).

ffmpeg (instalado a nivel de sistema, fuera de esta carpeta)
-----------------------------------------------------------
Gyan.FFmpeg full build (winget install --id Gyan.FFmpeg -e).
  Acceso fijo: C:\Videos\_herramientas\ffmpeg  (junction -> %LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg_*\ffmpeg-<versión>-full_build)
  Los proyectos usan C:/Videos/_herramientas/ffmpeg/bin/ffmpeg.exe, igual en todas las PC.
  - PowerShell/cmd: "ffmpeg" y "ffprobe" funcionan directo (alias de winget).
  - Git Bash NO ve esos alias: usar la ruta del junction (está en scripts/herramientas.json de cada proyecto).
  - Incluye ebur128, loudnorm, lut3d, silencedetect, sidechaincompress, xfade, drawtext, subtitles, arnndn,
    libx264, libx265, SVT-AV1, Intel Quick Sync (h264_qsv) y AMD AMF (h264_amf) según el hardware.
  - Medido (30 s de video 1080x1920):
      Intel i3-10110U: h264_qsv 13 s vs libx264 medium 59 s  -> borradores con h264_qsv
      AMD Ryzen 7 5800HS: h264_amf 3,8 s, libx264 veryfast 3,6 s -> borradores con libx264 veryfast
  - Actualizar: winget upgrade --id Gyan.FFmpeg  (cambia la carpeta de versión: rehacer el junction)
      cmd /c rmdir C:\Videos\_herramientas\ffmpeg
      New-Item -ItemType Junction -Path C:\Videos\_herramientas\ffmpeg -Target <nueva carpeta ffmpeg-X-full_build>
    y anotar la versión nueva en equipo.json.

equipo.json (datos propios de ESTA PC; los proyectos lo leen, no se versiona)
------------------------------------------------------------------------------
cpu, ffmpegVersion, codecBorrador (códec para proxies/borradores), hilosWhisper, whisperVelocidad.

Contenido
---------
whisper.cpp-1.9.6\build\bin\whisper-cli.exe   whisper.cpp 1.9.6 (binario oficial x64, CPU, nightly b5907)
  Nota: el zip oficial trae la carpeta "Release\"; se renombró a "build\bin\"
  porque @remotion/install-whisper-cpp (>=1.7.4) busca el ejecutable ahí.
modelos-whisper\ggml-large-v3-turbo-q8_0.bin  Modelo de transcripción cuantizado (~870 MB; mismo resultado que el f16, más rápido)
modelos-mediapipe\blaze_face_short_range.tflite   Detector de caras (MediaPipe Tasks)
.venv\                                   Python 3.11.9 con:
    torch 2.0.1+cpu, torchaudio 2.0.2+cpu, soundfile  (backend de audio en Windows)
    DeepFilterNet 0.5.6, mediapipe 1.0.1, numpy 1.26.4
    (versiones exactas en requirements.txt)
luts\                                    LUTs .cube exportados desde DaVinci Resolve
mixkit.mjs                               Copia maestra del script de Mixkit (música y efectos gratis).
                                         Copiarlo a <proyecto>\scripts\ y ejecutar desde la raíz del proyecto:
                                         node scripts/mixkit.mjs buscar mood:uplifting | bajar <id> [--sfx]
                                         (1 búsqueda o 1 descarga por ejecución: los términos de Mixkit
                                         prohíben descargas masivas con scripts)
instalar-whisper.mjs                     Reinstala whisper.cpp + modelo
                                         (ejecutar desde la raíz de un proyecto Remotion)

Uso rápido
----------
Limpiar voz:     .venv\Scripts\deepFilter.exe entrada.wav -o carpeta_salida
Transcribir:     node scripts/transcribir.mjs <audio|video> <salida.json>   (desde mi-video)
                 Salta los silencios con ffmpeg y devuelve cada palabra a su tiempo real (DTW).
                 No usar el --vad de whisper-cli: desfasa los tiempos por palabra.
Verificar todo:  node scripts/verificar-suite.mjs [--rapido]   (desde mi-video)
Color:           npx remotion ffmpeg -i in.mp4 -vf lut3d=C:/Videos/_herramientas/luts/x.cube out.mp4

Rendimiento medido (Intel i3-10110U, 4 hilos, sin GPU)
------------------------------------------------------
whisper large-v3-turbo: ~118 s para 11 s de audio (~10x el tiempo real) usando "-t 4".
Prueba del 2026-09-29 (58 s de voz con ~40 % de pausas, "-t 4", DTW):
  f16 audio completo 464 s (8x) · f16 sin silencios 215 s (3,7x) · q8_0 sin silencios 163 s (2,8x).
  q5_0 fue más lento que q8_0 en esta CPU. Texto y tiempos por palabra idénticos entre f16 y q8_0.
DeepFilterNet: ~29 s para 11 s de audio (incluye la carga inicial del modelo).

Reinstalar Python desde cero
----------------------------
py -3.11 -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt --extra-index-url https://download.pytorch.org/whl/cpu
