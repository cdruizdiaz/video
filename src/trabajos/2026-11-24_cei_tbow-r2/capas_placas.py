# Trabajo 2026-11-24_cei_tbow-r2 (copia del del R1): separa las placas SVG de la cliente (chapter 2 / coming soon ch3) en capas PNG
# recortadas (Chrome headless las dibuja igual que Illustrator, con degradados, máscaras y las fuentes instaladas).
# Los textos chicos ("Chapter I" / "THE BEGINNING") NO se exportan: se escriben en vivo con Filson para animarlos.
# Uso: python src/trabajos/2026-11-24_cei_tbow-r2/capas_placas.py [prefijo ...]   (Python del .venv; con prefijos rehace solo esas)
# 2026-11-24: placas nuevas más simples de la cliente (TBOW/nuevas placas/): BOW Chapter 2 → bow2, CS 2 → bcs2. El CS 2
# viene aplanado (221 hijos): el halo y la llama del libro 3D salen del BOW Chapter 2 (mismo dibujo, mismo lugar).
import json, os, shutil, subprocess, sys, tempfile, xml.etree.ElementTree as ET
import numpy as np
from PIL import Image

ET.register_namespace('', 'http://www.w3.org/2000/svg'); ET.register_namespace('xlink', 'http://www.w3.org/1999/xlink')
NS = '{http://www.w3.org/2000/svg}'
TBOW = 'C:/Users/LUCIA/Documents/RASTRO/Clientes/CEI/TBOW'
SALIDA = 'public/trabajos/2026-11-24_cei_tbow-r2/img/placas'
CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
# (svg, prefijo, {capa: (índices de hijos de Capa_1, escala[, piezas del grupo del libro])})
# El libro (grupo 2 de Capa_1, 51 piezas) se separa para animarlo: halo rosa (0, screen), tapa y cantos de las hojas
# (2–39 y la cinta 50), página izquierda (40–41), abanico de hojas de la derecha (49) y fuego y luz (42–48: screen y
# color-dodge; en Remotion van con mix-blend-mode: screen).
# letras del título (para que aparezcan una por una): renglones y letras por columnas vacías del alfa; una caja muy ancha
# con una columna casi vacía en el medio (letras que se tocan, "Th") se parte ahí
def tramos(v, gap):
    out = []
    for i, x in enumerate(v):
        if x and (not out or out[-1][1] != i): out.append([i, i + 1])
        elif x: out[-1][1] = i + 1
    m = []
    for t in out:
        if m and t[0] - m[-1][1] < gap: m[-1][1] = t[1]
        else: m.append(t)
    return m
def letras(im):
    a = np.array(im)[:, :, 3] > 40
    cajas = []
    for y0, y1 in tramos(a.any(1), 40):
        fila = [[x0, x1] for x0, x1 in tramos(a[y0:y1].any(0), 3) if x1 - x0 >= 6]
        fila2 = []
        med = sorted(x1 - x0 for x0, x1 in fila)[len(fila) // 2]
        for x0, x1 in fila:
            w = x1 - x0; c = a[y0:y1, x0:x1].sum(0); medio = c[int(w * .25):int(w * .75)]
            i = int(medio.argmin()) + int(w * .25)
            if w > 1.25 * med and medio.min() < 0.1 * (y1 - y0): fila2 += [[x0, x0 + i], [x0 + i, x1]]
            else: fila2.append([x0, x1])
        # sin huecos entre letras (cada caja llega a la mitad del espacio con la vecina) ni bordes cortados
        for j, t in enumerate(fila2):
            izq = (fila2[j - 1][1] + t[0]) // 2 if j else t[0] - 12
            der = (t[1] + fila2[j + 1][0]) // 2 if j + 1 < len(fila2) else t[1] + 12
            cajas.append((max(0, izq), max(0, y0 - 12), min(a.shape[1], der), min(a.shape[0], y1 + 12)))
    return cajas

LIBRO = {'libro': ([2], 4), 'libro_halo': ([2], 2, [0]), 'libro_base': ([2], 4, list(range(2, 40)) + [50]),
         'libro_izq': ([2], 4, [40, 41]), 'libro_der': ([2], 4, [49]), 'libro_fuego': ([2], 3, list(range(42, 49))),
         # solo las llamas y la luz (sin las piezas pensadas para las páginas dibujadas): para el libro 3D
         'libro_llama': ([2], 3, [43, 44, 45, 47, 48])}
LIBRO_N = {k: ([1], *v[1:]) for k, v in LIBRO.items() if k in ('libro', 'libro_halo', 'libro_llama')}
PLACAS = [
    ('nuevas placas/BOW Chapter 2.svg', 'bow2', {'fondo': ([0], 1), 'titulo': ([4], 4), 'flor': ([3], 3), **LIBRO_N}),
    ('nuevas placas/CS 2.svg', 'bcs2', {'fondo': ([0], 1), 'titulo': ([220], 4), 'flor': ([219], 3)}),
    ('chapter 2.svg', 'ch2', {'fondo': ([0], 1), 'titulo': ([1], 4), 'flor': ([3, 7], 3), **LIBRO}),
    ('coming soon ch3.svg', 'cs3', {'fondo': ([1], 1), 'titulo': ([4], 4), 'flor': ([3], 3), **LIBRO}),
]
JSON = 'public/trabajos/2026-11-24_cei_tbow-r2/datos/capas_placas.json'
datos = json.load(open(JSON)) if os.path.exists(JSON) else {}
solo = sys.argv[1:]
tmp = tempfile.mkdtemp()
for svg, pref, capas in PLACAS:
    if solo and pref not in solo: continue
    for nombre, (idx, esc, *piezas) in capas.items():
        root = ET.parse(f'{TBOW}/{svg}').getroot()
        capa = root.find(f'.//{NS}g[@id="Capa_1"]')
        hijos = list(capa)
        for h in hijos: capa.remove(h)
        for i in idx: capa.append(hijos[i])
        if piezas:
            grupo = hijos[idx[0]]
            todas = list(grupo)
            for h in todas: grupo.remove(h)
            for i in piezas[0]: grupo.append(todas[i])
        ruta_svg = os.path.join(tmp, f'{pref}_{nombre}.svg')
        open(ruta_svg, 'wb').write(ET.tostring(root))
        png = os.path.join(tmp, f'{pref}_{nombre}.png')
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000',
                        f'--force-device-scale-factor={esc}', '--window-size=1080,1920', f'--screenshot={png}',
                        'file:///' + ruta_svg.replace(os.sep, '/')], check=True, capture_output=True)
        im = Image.open(png).convert('RGBA')
        caja = im.split()[3].getbbox() if nombre != 'fondo' else (0, 0, im.width, im.height)
        im.crop(caja).save(f'{SALIDA}/{pref}_{nombre}.png', optimize=True)
        x0, y0, x1, y1 = [c / esc for c in caja]
        datos[f'{pref}_{nombre}'] = {'x': round(x0, 2), 'y': round(y0, 2), 'w': round(x1 - x0, 2), 'h': round(y1 - y0, 2)}
        print(pref, nombre, im.size, datos[f'{pref}_{nombre}'])
        if nombre == 'titulo':
            for k in [k for k in datos if k.startswith(f'{pref}_titulo_l')]: del datos[k]
            for i, (a0, b0, a1, b1) in enumerate(letras(im.crop(caja))):
                datos[f'{pref}_titulo_l{i}'] = {'x': round(x0 + a0 / esc, 2), 'y': round(y0 + b0 / esc, 2),
                                                'w': round((a1 - a0) / esc, 2), 'h': round((b1 - b0) / esc, 2)}
# el CS 2 usa el halo y la llama del BOW Chapter 2
if not solo or 'bcs2' in solo:
    for n in ('libro', 'libro_halo', 'libro_llama'):
        shutil.copy(f'{SALIDA}/bow2_{n}.png', f'{SALIDA}/bcs2_{n}.png'); datos[f'bcs2_{n}'] = datos[f'bow2_{n}']
json.dump(datos, open(JSON, 'w'), indent=1)
