"""Recorte de personas de un video o una foto (MediaPipe selfie_multiclass, o BiRefNet con --motor birefnet): para poner texto, gráficos o un
personaje DETRÁS de la persona (efecto "texto detrás", personaje que pasa por detrás de alguien).

Uso (Python del .venv):
  python scripts/mascaras.py <video> <salida_persona.webm> [--mascara salida_mascara.mp4] [--borde 2] [--umbral 0.5]
         [--desde s --hasta s] [--suavizado 0.35] [--ancho 720] [--motor birefnet] [--hoja revision/recorte.jpg]
  python scripts/mascaras.py <foto.jpg> <salida_persona.png> [--motor birefnet]

Salida:
  <salida_persona.webm>  la persona sola con transparencia (VP9 con alfa): en Remotion va ENCIMA de la capa que
                         tiene que quedar detrás (<OffthreadVideo transparent>, ver src/plantillas/comunes/DetrasDePersona.tsx).
  --mascara              además, la máscara en blanco y negro (blanco = persona), por si se quiere usar en ffmpeg.
Opciones:
  --borde 2      px de desenfoque del borde (más suave: pelo, ropa con movimiento)
  --umbral 0.5   confianza mínima de "persona" (más alto = recorte más ajustado)
  --suavizado    mezcla con la máscara del cuadro anterior (0 = nada; quita el parpadeo del borde)
  --ancho 720    ancho al que se analiza (la máscara se escala al tamaño del video)
  --motor birefnet  recorte mucho más completo y con mejor borde, pero 9–15 s por cuadro en la i3 (MediaPipe: 0,2–0,4):
                 para fotos y tomas cortas. Separa "lo que está adelante": puede traer muebles u objetos pegados.
  --hoja x.jpg   6 cuadros del recorte sobre verde, para controlar si quedó con huecos (mirarla siempre).
"""
import json
import subprocess
import sys
import time
from pathlib import Path

import cv2
import mediapipe as mp
import numpy as np
from mediapipe.tasks.python import BaseOptions, vision

RAIZ = Path(__file__).resolve().parents[1]
HERR = json.loads((RAIZ / "scripts/herramientas.json").read_text(encoding="utf-8"))
MODELO = Path(HERR["modeloCaras"]).parent / "selfie_multiclass_256x256.tflite"


def opcion(args, n, d=None, tipo=float):
    return tipo(args[args.index(n) + 1]) if n in args else d


def cargar_mediapipe(ancho_an, W, H, fps, modo):
    seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
        base_options=BaseOptions(model_asset_path=str(MODELO)), running_mode=modo,
        output_confidence_masks=True, output_category_mask=False))
    esc = ancho_an / W if W > ancho_an else 1

    def persona(cuadro, n):
        chico = cv2.resize(cuadro, (int(W * esc), int(H * esc))) if esc != 1 else cuadro
        img = mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(chico, cv2.COLOR_BGR2RGB))
        r = seg.segment_for_video(img, int(n * 1000 / fps)) if modo == vision.RunningMode.VIDEO else seg.segment(img)
        return 1.0 - r.confidence_masks[0].numpy_view()  # categoría 0 = fondo
    return persona


def cargar_birefnet():
    import onnxruntime as ort
    modelo = HERR.get("modeloBirefnet", "")
    if not modelo or not Path(modelo).exists():
        sys.exit("Falta el modelo de BiRefNet (modeloBirefnet en herramientas.json): ver setup/all_requeriments.txt")
    ses = ort.InferenceSession(modelo, providers=["CPUExecutionProvider"])
    entrada = ses.get_inputs()[0].name
    media, desvio = np.float32([0.485, 0.456, 0.406]), np.float32([0.229, 0.224, 0.225])

    def persona(cuadro, _n):
        x = cv2.resize(cv2.cvtColor(cuadro, cv2.COLOR_BGR2RGB), (1024, 1024), interpolation=cv2.INTER_AREA)
        x = ((x.astype(np.float32) / 255 - media) / desvio).transpose(2, 0, 1)[None]
        y = ses.run(None, {entrada: x})[-1].squeeze().astype(np.float32)
        return y if 0 <= y.min() and y.max() <= 1 else 1 / (1 + np.exp(-y))  # según la exportación viene ya en 0–1
    return persona


def sobre_verde(cuadro, a, alto=420):
    """Recorte sobre verde, chico, para la hoja de control."""
    esc = alto / cuadro.shape[0]
    c = cv2.resize(cuadro, None, fx=esc, fy=esc, interpolation=cv2.INTER_AREA).astype(np.float32)
    m = cv2.resize(a, (c.shape[1], c.shape[0]), interpolation=cv2.INTER_AREA)[..., None] / 255
    return (c * m + np.float32([60, 200, 60]) * (1 - m)).astype(np.uint8)


def guardar_hoja(ruta, minis, motor, cuadros):
    Path(ruta).parent.mkdir(parents=True, exist_ok=True)
    cv2.imencode(".jpg", np.hstack(minis))[1].tofile(ruta)
    print(f"Hoja de control: {ruta}")
    if motor == "mediapipe":
        print(f"Mirarla: si faltan ropa, brazos u objetos en la mano, --motor birefnet lo resuelve (~{max(1, round(cuadros * 12 / 60))} min en la i3).")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    args = sys.argv[1:]
    con_valor = ("--mascara", "--borde", "--umbral", "--desde", "--hasta", "--suavizado", "--ancho", "--motor", "--hoja")
    pos = [a for i, a in enumerate(args) if not a.startswith("--") and not (i > 0 and args[i - 1] in con_valor)]
    if len(pos) < 2:
        print(__doc__)
        sys.exit(1)
    video, salida = pos[0], pos[1]
    mascara_sal = opcion(args, "--mascara", None, str)
    borde = opcion(args, "--borde", 2.0)
    umbral = opcion(args, "--umbral", 0.5)
    desde = opcion(args, "--desde", 0.0)
    hasta = opcion(args, "--hasta", None)
    suav = opcion(args, "--suavizado", 0.35)
    ancho_an = int(opcion(args, "--ancho", 720))

    motor = opcion(args, "--motor", "mediapipe", str)
    hoja = opcion(args, "--hoja", None, str)
    if motor not in ("mediapipe", "birefnet"):
        sys.exit(f"--motor {motor}: usar mediapipe o birefnet")

    def alfa_de(persona, W, H):
        if motor == "birefnet":  # ya trae bordes finos (pelo): sin umbral ni desenfoque
            m = cv2.resize(persona, (W, H), interpolation=cv2.INTER_LINEAR)
        else:
            # umbral suave alrededor de --umbral (borde de ~0,15 de confianza) + desenfoque del borde
            m = np.clip((persona - (umbral - 0.075)) / 0.15, 0, 1)
            m = cv2.resize(m.astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR)
            if borde > 0:
                m = cv2.GaussianBlur(m, (0, 0), borde)
        return (np.clip(m, 0, 1) * 255).astype(np.uint8)

    if Path(video).suffix.lower() in (".jpg", ".jpeg", ".png", ".webp"):
        if Path(salida).suffix.lower() != ".png":
            sys.exit("Para una foto, la salida tiene que ser .png")
        foto = cv2.imdecode(np.fromfile(video, np.uint8), cv2.IMREAD_COLOR)
        H, W = foto.shape[:2]
        f = cargar_birefnet() if motor == "birefnet" else cargar_mediapipe(ancho_an, W, H, 30, vision.RunningMode.IMAGE)
        a = alfa_de(f(foto, 0), W, H)
        Path(salida).parent.mkdir(parents=True, exist_ok=True)
        cv2.imencode(".png", np.dstack([foto, a]))[1].tofile(salida)
        print(f"OK {salida} · {W}×{H} · {motor} · persona {a.mean() / 2.55:.0f} % de la foto")
        if hoja:
            guardar_hoja(hoja, [sobre_verde(foto, a)], motor, 1)
        return

    cap = cv2.VideoCapture(video)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    W, H = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    ini = int(round(desde * fps))
    fin = int(round(hasta * fps)) if hasta else int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    cap.set(cv2.CAP_PROP_POS_FRAMES, ini)

    inferir = cargar_birefnet() if motor == "birefnet" else cargar_mediapipe(ancho_an, W, H, fps, vision.RunningMode.VIDEO)

    # ffmpeg recibe los cuadros RGBA por un pipe y escribe el VP9 con alfa (y la máscara si se pide)
    Path(salida).parent.mkdir(parents=True, exist_ok=True)
    cmd = [HERR["ffmpeg"], "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", f"{fps}", "-i", "-",
           "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "30", "-row-mt", "1", "-deadline", "realtime", "-cpu-used", "8",
           "-auto-alt-ref", "0", salida]
    enc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    enc_m = None
    if mascara_sal:
        enc_m = subprocess.Popen([HERR["ffmpeg"], "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{W}x{H}", "-r", f"{fps}",
                                  "-i", "-", "-c:v", "libx264", "-crf", "12", "-pix_fmt", "yuv420p", mascara_sal], stdin=subprocess.PIPE)

    anterior = None
    n = 0
    cobertura = []
    minis = []
    elegidos = {int((fin - ini - 1) * i / 5) for i in range(6)}
    t0 = time.time()
    k = ini
    while k < fin:
        ok, cuadro = cap.read()
        if not ok:
            break
        persona = inferir(cuadro, n)
        if anterior is not None and suav > 0:
            persona = persona * (1 - suav) + anterior * suav
        anterior = persona
        a = alfa_de(persona, W, H)
        cobertura.append(float(a.mean()) / 255)
        if hoja and n in elegidos:
            minis.append(sobre_verde(cuadro, a))
        if motor == "birefnet" and (n in (2, 10) or n and n % 30 == 0):
            por_cuadro = (time.time() - t0) / (n + 1)
            print(f"  cuadro {n + 1}/{fin - ini} · {por_cuadro:.0f} s por cuadro · faltan ~{por_cuadro * (fin - ini - n - 1) / 60:.0f} min", flush=True)
        bgra = np.dstack([cuadro, a])
        enc.stdin.write(bgra.tobytes())
        if enc_m:
            enc_m.stdin.write(a.tobytes())
        n += 1
        k += 1
    cap.release()
    enc.stdin.close()
    enc.wait()
    if enc_m:
        enc_m.stdin.close()
        enc_m.wait()
    c = np.array(cobertura) if cobertura else np.zeros(1)
    print(f"OK {salida} · {n} cuadros {W}×{H} · persona {c.mean() * 100:.0f} % del cuadro (mín {c.min() * 100:.0f} %, máx {c.max() * 100:.0f} %)"
          + (f" · máscara {mascara_sal}" if mascara_sal else ""))
    if minis:
        guardar_hoja(hoja, minis, motor, n)


if __name__ == "__main__":
    main()
