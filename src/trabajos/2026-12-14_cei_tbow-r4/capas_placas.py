# Trabajo 2026-12-14_cei_tbow-r4: separa la placa final de la cliente (TBOW/nuevas placas/The end.svg) en capas PNG,
# como capas_placas.py del R3: fondo, flor dorada y título "The end." (Chrome headless las dibuja como Illustrator).
# El texto chico ("20 years of CEI. / We are just getting started.") NO se exporta: se escribe en vivo con Filson.
# Esta placa no trae el libro dibujado.
# Uso: python src/trabajos/2026-12-14_cei_tbow-r4/capas_placas.py   (Python del .venv)
import json, os, subprocess, tempfile, xml.etree.ElementTree as ET
from PIL import Image

ET.register_namespace('', 'http://www.w3.org/2000/svg'); ET.register_namespace('xlink', 'http://www.w3.org/1999/xlink')
NS = '{http://www.w3.org/2000/svg}'
SVG = 'C:/Users/LUCIA/Documents/RASTRO/Clientes/CEI/Diciembre/TBOW/nuevas placas/The end.svg'
ID = '2026-12-14_cei_tbow-r4'
SALIDA = f'public/trabajos/{ID}/img/placas'
JSON = f'public/trabajos/{ID}/datos/capas_placas.json'
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
PREF = 'bend'
# capa: (camino de índices desde Capa_1, escala). Capa_1 = [fondo, [texto, [dorado A, dorado B]]]
CAPAS = {'fondo': ([0], 1), 'a': ([1, 1, 0], 4), 'b': ([1, 1, 1], 4)}
os.makedirs(SALIDA, exist_ok=True)
datos = {}
tmp = tempfile.mkdtemp()
for nombre, (camino, esc) in CAPAS.items():
    root = ET.parse(SVG).getroot()
    nodo = root.find(f'.//{NS}g[@id="Capa_1"]')
    for i in camino:  # en cada nivel queda solo el hijo elegido
        hijos = list(nodo)
        for h in hijos:
            if h is not hijos[i]: nodo.remove(h)
        nodo = hijos[i]
    ruta = os.path.join(tmp, f'{nombre}.svg'); open(ruta, 'wb').write(ET.tostring(root))
    png = os.path.join(tmp, f'{nombre}.png')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000',
                    f'--force-device-scale-factor={esc}', '--window-size=1080,1920', f'--screenshot={png}',
                    'file:///' + ruta.replace(os.sep, '/')], check=True, capture_output=True)
    im = Image.open(png).convert('RGBA')
    caja = im.split()[3].getbbox() if nombre != 'fondo' else (0, 0, im.width, im.height)
    x0, y0, x1, y1 = [c / esc for c in caja]
    datos[nombre] = (im.crop(caja), {'x': round(x0, 2), 'y': round(y0, 2), 'w': round(x1 - x0, 2), 'h': round(y1 - y0, 2)})
    print(nombre, datos[nombre][1])
# de los dos grupos dorados, la flor es el de más arriba
flor, titulo = sorted(['a', 'b'], key=lambda k: datos[k][1]['y'])
salida = {}
for nombre, k in [('fondo', 'fondo'), ('flor', flor), ('titulo', titulo)]:
    datos[k][0].save(f'{SALIDA}/{PREF}_{nombre}.png', optimize=True)
    salida[f'{PREF}_{nombre}'] = datos[k][1]
json.dump(salida, open(JSON, 'w'), indent=1)
print(salida)
