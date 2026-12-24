"""Copia las fotos elegidas del CEI a public/trabajos/<ID>/img/ (1200 px de lado largo, enderezadas)
y escribe datos/fotos.json con nombre, ancho y alto. Uso: python preparar_fotos.py"""
import json, os
from PIL import Image, ImageOps

ID = "2026-12-11_cei_tbow-20-anios"
ORIGEN = "C:/Users/LUCIA/Documents/RASTRO/Clientes/CEI/Fotos viejas"
RAIZ = os.path.join(os.path.dirname(__file__), "..", "..", "..")
DESTINO = os.path.join(RAIZ, "public", "trabajos", ID, "img")
DATOS = os.path.join(RAIZ, "public", "trabajos", ID, "datos", "fotos.json")
LADO = 1200

# índice de la hoja de contactos (orden alfabético de la carpeta) → giro en grados (sentido antihorario de PIL)
ELEGIDAS = {
    1: 0, 2: 0, 3: 0, 4: 0, 6: 0, 7: 0, 8: 0, 10: 0, 11: 0, 12: 0, 14: 0, 15: 0, 16: 0, 17: 0, 18: 0,
    19: 0, 20: 0, 23: 0, 24: 0, 25: 0, 27: 0, 28: 0, 29: 0, 30: 0, 31: 0, 32: 0, 33: 0, 34: 0, 36: 0,
    37: 0, 38: 0, 39: 0, 40: 0, 41: 0, 42: 0, 43: 0, 44: 0, 45: 0, 46: 90, 47: 90, 49: 90,
    52: 90, 53: 0, 54: 0, 55: 0, 56: 0, 57: 0, 58: 0, 60: 0, 61: 0, 62: 0, 63: 0, 64: 0, 66: 0,
    67: 0, 69: 0, 72: 0, 73: 270, 74: 0, 75: 0, 76: 0,
}

archivos = sorted(f for f in os.listdir(ORIGEN) if f.lower().endswith((".jpg", ".jpeg", ".png")))
salida = []
for i, giro in ELEGIDAS.items():
    im = ImageOps.exif_transpose(Image.open(os.path.join(ORIGEN, archivos[i]))).convert("RGB")
    if giro:
        im = im.rotate(giro, expand=True)
    im.thumbnail((LADO, LADO), Image.LANCZOS)
    nombre = f"foto_{i:02d}.jpg"
    im.save(os.path.join(DESTINO, nombre), quality=88)
    salida.append({"archivo": nombre, "original": archivos[i], "ancho": im.width, "alto": im.height})
with open(DATOS, "w", encoding="utf-8") as f:
    json.dump(salida, f, ensure_ascii=False, indent=1)
print(len(salida), "fotos")
