# Trabajo 2026-11-19_cei_tbow-r2-plan (v4): recorrido de la cámara de cada toma (seguimiento del papel, igual que
# estabilizar.py) → datos/trayectorias.json, en px del cuadro de trabajo (1188×2112). Sirve para elegir los tramos más
# quietos: los que entran en el margen se fijan como trípode (sin flotar).
# Uso: python trayectorias.py C0068 …   (Python del .venv, desde la raíz)
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from estabilizar import analizar, CRUDOS, ID

ruta = f"public/trabajos/{ID}/datos/trayectorias.json"
datos = json.load(open(ruta)) if os.path.exists(ruta) else {}
for n in sys.argv[1:]:
    t, _ = analizar(f"{CRUDOS}/{n}.MP4")
    datos[n] = t.round(1).tolist()
    print(n, len(t), flush=True)
json.dump(datos, open(ruta, "w"))
