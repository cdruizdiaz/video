"""Arma las tomas del reel de detrás de escena de The Book of Wishes (tomas.generado.ts).

Tres partes, todas con la voz alineada palabra por palabra (marcas de texto como en la caja navideña:
| corte de subtítulo · [a b] se dice pero se corta · palabra{Otra} se alinea "palabra" y en pantalla dice "Otra" · *resalte*):
  1. APERTURA: IMG_9566 con su audio (selfie en el auto).
  2. VOZ EN OFF (IMG_5740, de cada frase repetida queda la mejor toma) con inserts mudos por encima: los del detrás
     de escena y, donde no alcanzan, planos de The Book of Wishes (inserts_tbow.sh). Los inserts de cada frase se
     reparten su duración según su peso; los cortes de imagen no tocan la voz (sin fundido donde la voz sigue).
  3. CIERRE: IMG_9577 con su audio, en blanco y negro (horizontal: recorte corrido hacia quien habla).
Uso (raíz del proyecto, Python del .venv):  python src/trabajos/2026-12-10_rastro_tbow-bts/armar_tomas.py
"""
import json, re, subprocess, sys, wave

import numpy as np
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
RAIZ = Path.cwd()
ID = "2026-12-10_rastro_tbow-bts"
CRUDOS = RAIZ / f"public/trabajos/{ID}/crudos"
CACHE = RAIZ / f"public/trabajos/{ID}/datos/alineaciones"
SALIDA = RAIZ / f"src/trabajos/{ID}/tomas.generado.ts"
HERR = json.loads((RAIZ / "scripts/herramientas.json").read_text(encoding="utf-8"))
PY = HERR["python"]
FPS = 30

PAUSA = 0.45  # s: una pausa más larga se corta
ANTES = 0.10
DESPUES = 0.16
SUBT_QUEDA = 0.3
VOZ_LUFS = -20.0
MIN_TOMA = 0.6
UNIR_HUECO = 0.9
MIN_INSERT = 0.5  # s: un insert más corto que esto se avisa

APERTURA = ("9566", 0.0, 3.95, "Hoy revivimos{revivimos} nuestra niñez. | Te mostramos | el detrás de escena.")

# (texto de la voz en off, desde, hasta, inserts [(clip, desde, hasta, peso)])
# Variación (borrador _a): un solo plano del libro "The End" (tbow_22); aula, chicos riéndose y el nene del tiburón.
# Repetidas (2026-12-10): de "¿Querés ver cómo quedó?", "Y si te gusta, compartilo" y "nosotras estamos ahí/acá para
# contarlo" queda la 2ª toma (más expresiva y con más energía; la 1ª de "compartilo" sube rara al final, medido con pyin).
VOZ = [
    ("Para celebrar sus veinte{*20} años*, | el sei{CEI} tenía | una historia para contar, | "
     "y nosotras la convertimos | en una *miniserie* | de cuatro episodios | llamada the{The} book{Book} of wishes{Wishes}.",
     1.4, 10.0,
     # 1ª revisión: de los tres papeles (9511, 9512, 9513) solo el último, que se ve bien; "llamada The Book of Wishes"
     # sobre la tapa del libro
     [("IMG_4845", 0.05, 3.42, 3), ("IMG_9513", 0.05, 3.92, 3), ("tbow_6", 0.0, 2.36, 1.2)]),
    ("Pequeñas historias | que nos invitan a recorrer | lo que se vive | día a día | en este lugar.",
     11.3, 15.6,
     # 3ª revisión: dos planos enteros (antes: tablet de 0,8 s y dos inserts del teaser con cortes adentro = 5 planos en 4 s)
     [("tbow_grupo", 0.0, 2.05, 2), ("tbow_aula", 0.0, 2.28, 2.2)]),  # un solo plano cada uno (el teaser tenía cortes adentro)
    ("El desafío: | darle vida | a todo ese universo | en solo *dos días* de rodaje, | con un libro | muy especial | "
     "y muchos,",
     15.5, 22.85,
     [("IMG_9514", 0.1, 3.0, 2), ("IMG_9516", 0.1, 3.8, 2), ("IMG_9517", 0.2, 2.6, 1.5), ("IMG_9518", 1.6, 3.3, 1.2),
      ("IMG_9532", 0.1, 2.2, 0.9)],
     {"final": 22.88}),
    # 2ª revisión: "pero muchos niños" sobre los chicos amontonados frente al mural (más sentido y más gracia)
    ("pero muchos | *niños*.", 22.85, 24.1, [("tbow_25", 0.0, 1.06, 1)], {"arranque": 22.90, "final": 23.93}),
    ("Entre *risas* | y unas cuantas tomas | fuimos armando un mundo | que refleja | lo que este espacio significa | "
     "después de veinte{20} años.",
     23.9, 31.25,
     [("IMG_9530", 0.1, 3.0, 2.2), ("tbow_33", 0.0, 0.66, 0.6), ("tbow_62", 0.0, 0.76, 0.7), ("tbow_26", 0.3, 4.6, 2.5)]),
    ("¿Querés ver | cómo quedó?", 34.9, 36.1, [("tbow_75", 0.0, 1.4, 1)]),
    # "The Book of Wishes" se alinea palabra por palabra (wav2vec2 en español; se dice en inglés)
    ("Entrá al perfil del sei{CEI} | y descubrí | the{*The} book{Book} of{of} wishes{Wishes*}.", 36.1, 39.15, [("tbow_54", 0.0, 2.95, 1)]),
    ("Y si te gusta, | *compartilo*.", 41.8, 43.5, [("tbow_tiburon", 0.0, 2.75, 1)]),
    # 1ª revisión: la toma dicha de corrido (48,64–50,72); la de 46,5 s era un intento cortado
    ("Porque veinte{20} años | no pasan | sin dejar *rastro*.", 48.3, 51.0, [("IMG_9515", 0.8, 2.4, 1), ("tbow_22", 0.0, 2.75, 2)]),
    # arranque en 54,08: en 54,064 hay un chasquido de boca antes del "Y" (se oía como un clic)
    ("Y nosotras | estamos acá | para contarlo.", 53.8, 56.3, [("IMG_9531", 0.1, 0.95, 1), ("IMG_9533", 0.9, 2.25, 1.4)],
     {"arranque": 54.08}),
]

# 1ª revisión: termina en "…y a mis hermanas no les gustó mi guion" (sin "Nos reímos mucho")
CIERRE = ("9577", 0.0, 11.4,
          "Recién terminamos | la producción | para el{los} veinte{20} de{} años | del instituto | y fue un furor. | "
          "Los niños | actuaron súper… | y a mis hermanas | no les gustó | mi guion.",
          {"final": 10.84})  # "guion" termina en 10,80 y "Nos (reímos)" arranca en ~10,84: corte justo antes
# Flash con obturador de cámara en el corte de entrada (1ª revisión): apertura → voz en off y voz en off → cierre
FLASH = {"sonido": f"trabajos/{ID}/audio/obturador.wav", "vol": 0.5}  # sonidos.py
# 2ª revisión: el cierre girado 90° ("que lo voltees", no recortado) y unos segundos más después de "mi guion": la imagen
# sigue hasta CIERRE_IMAGEN_HASTA y la voz baja en CIERRE_VOZ_FUNDIDO desde que termina "guion" (después habla otra)
GIRO_CIERRE = 90
CIERRE_IMAGEN_HASTA = 12.85
CIERRE_VOZ_FUNDIDO = 0.25  # s

def tokens(texto: str):
    """Devuelve [(hablada, pantalla, cortada, trozo)] para cada palabra."""
    out, cortada, trozo = [], False, 0
    for crudo in re.findall(r"\||\[|\]|[^\s\[\]|]+", texto):
        if crudo == "|":
            trozo += 1
            continue
        if crudo == "[":
            cortada = True
            continue
        if crudo == "]":
            cortada = False
            continue
        m = re.match(r"^(.*?)\{(.*)\}(.*)$", crudo)
        if m:  # lo que sigue a la llave es puntuación: va en pantalla
            hablada, pantalla = m.group(1), (m.group(2) + m.group(3)).replace("_", " ")
        else:
            hablada, pantalla = crudo, crudo
        out.append((hablada, pantalla, cortada, trozo))
    return out


def alinear(clip, desde, hasta, palabras):
    texto = " ".join(re.sub(r"[*“”]", "", h) for h, *_ in palabras)
    CACHE.mkdir(parents=True, exist_ok=True)
    clave = CACHE / f"{clip}_{desde}_{hasta}.json"
    previo = json.loads(clave.read_text(encoding="utf-8")) if clave.exists() else None
    if not previo or previo.get("texto") != texto:
        tmp = CACHE / "_tmp.json"
        subprocess.run([PY, "scripts/alinear.py", str(CRUDOS / f"IMG_{clip}.mp4"), texto, "--desde", str(desde),
                        "--hasta", str(hasta), "--json", str(tmp)], check=True, capture_output=True)
        previo = {"texto": texto, "palabras": json.loads(tmp.read_text(encoding="utf-8"))}
        clave.write_text(json.dumps(previo, ensure_ascii=False, indent=1), encoding="utf-8")
        tmp.unlink()
    al = previo["palabras"]
    if len(al) != len(palabras):
        raise SystemExit(f"{clip} {desde}: alineó {len(al)} de {len(palabras)} palabras")
    return al


def lufs(clip, a, b):
    r = subprocess.run([HERR["ffmpeg"], "-hide_banner", "-ss", str(a), "-to", str(b), "-i", str(CRUDOS / f"IMG_{clip}.mp4"),
                        "-vn", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True)
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    return float(m[-1]) if m else VOZ_LUFS


def tomas_de_tramo(clip, desde, hasta, texto, opciones=None):
    pal = tokens(texto)
    al = alinear(clip, desde, hasta, pal)
    ws = []
    for (h, p, cortada, trozo), a in zip(pal, al):
        largo = len(re.sub(r"[^\wáéíóúñü]", "", h))
        fin = min(a["fin"], a["ini"] + 0.25 + 0.09 * largo)  # el CTC estira palabras sobre risas y ruidos
        ws.append({"p": p, "ini": a["ini"], "fin": fin, "cortada": cortada, "trozo": trozo})
    # trozos de subtítulo (solo palabras que quedan)
    trozos = {}
    for w in ws:
        if w["cortada"] or not w["p"]:
            continue
        t = trozos.setdefault(w["trozo"], {"txt": [], "ini": w["ini"], "fin": w["fin"]})
        t["txt"].append(w["p"])
        t["fin"] = w["fin"]
    lista = sorted(trozos.values(), key=lambda t: t["ini"])
    for i, t in enumerate(lista):
        tope = lista[i + 1]["ini"] if i + 1 < len(lista) else 1e9
        t["hasta"] = min(t["fin"] + SUBT_QUEDA, tope)
        t["texto"] = " ".join(t["txt"])
    # corridas de palabras que quedan, cortando pausas largas y palabras cortadas
    corridas, actual = [], []
    for i, w in enumerate(ws):
        if w["cortada"]:
            if actual:
                corridas.append(actual)
            actual = []
            continue
        if actual and w["ini"] - actual[-1]["fin"] > PAUSA:
            corridas.append(actual)
            actual = []
        actual.append(w)
    if actual:
        corridas.append(actual)
    tomas = []
    for c in corridas:
        i0, i1 = ws.index(c[0]), ws.index(c[-1])
        a = c[0]["ini"] - ANTES
        if i0 > 0:
            a = max(a, ws[i0 - 1]["fin"] + 0.03)
        b = c[-1]["fin"] + DESPUES
        if i1 + 1 < len(ws):
            b = min(b, ws[i1 + 1]["ini"] - 0.03)
        subs = [
            {"texto": t["texto"], "desdeS": round(max(t["ini"], a + 0.03), 3), "hastaS": round(min(t["hasta"], b), 3)}
            for t in lista if t["ini"] < b and t["hasta"] > a
        ]
        tomas.append({"src": f"IMG_{clip}", "desdeS": round(a, 3), "hastaS": round(b, 3), "subtitulos": subs})
    # une tomas muy cortas con la vecina (un salto de menos de 0,6 s se ve como un parpadeo)
    unidas = [tomas[0]]
    for t in tomas[1:]:
        u = unidas[-1]
        corta = (u["hastaS"] - u["desdeS"]) < MIN_TOMA or (t["hastaS"] - t["desdeS"]) < MIN_TOMA
        if corta and t["desdeS"] - u["hastaS"] < UNIR_HUECO:
            u["hastaS"] = t["hastaS"]
            for sub in t["subtitulos"]:
                if u["subtitulos"] and u["subtitulos"][-1]["texto"] == sub["texto"]:
                    u["subtitulos"][-1]["hastaS"] = sub["hastaS"]
                else:
                    u["subtitulos"].append(sub)
        else:
            unidas.append(t)
    tomas = unidas
    if opciones and "arranque" in opciones:  # corte de entrada fijo (la primera sílaba es suave y el alineador la pierde)
        tomas[0]["desdeS"] = opciones["arranque"]
    if opciones and "cortes" in opciones:  # saca tramos del medio de una toma (la parte su subtítulo sigue en la 2ª mitad)
        for a, b in opciones["cortes"]:
            for k, t in enumerate(tomas):
                if t["desdeS"] < a and t["hastaS"] > b:
                    t2 = {**t, "desdeS": b, "subtitulos": [
                        {**s, "desdeS": max(s["desdeS"], b + 0.03)} for s in t["subtitulos"] if s["hastaS"] > b]}
                    t["hastaS"] = a
                    t["subtitulos"] = [{**s, "hastaS": min(s["hastaS"], a)} for s in t["subtitulos"] if s["desdeS"] < a]
                    tomas.insert(k + 1, t2)
                    break
    for viejo, nuevo in (opciones or {}).get("finEn", []):  # corte de salida fijo de la toma que terminaba en `viejo`
        for t in tomas:
            if abs(t["hastaS"] - viejo) < 0.05:
                t["hastaS"] = nuevo
                for s in t["subtitulos"]:
                    s["hastaS"] = min(s["hastaS"], nuevo)
    if opciones and "final" in opciones:  # corte de salida fijo de la última toma
        tomas[-1]["hastaS"] = opciones["final"]
        for s in tomas[-1]["subtitulos"]:
            s["hastaS"] = min(s["hastaS"], opciones["final"])
    for momento, plano in (opciones or {}).get("planos", []):  # plano fijo de la toma que contiene ese momento
        for t in tomas:
            if t["desdeS"] <= momento < t["hastaS"]:
                t["plano"] = plano
    if opciones and "quedaSubt" in opciones:  # el último subtítulo se va apenas termina la frase
        for t in tomas:
            for sub in t["subtitulos"]:
                sub["hastaS"] = round(min(sub["hastaS"], max(w["fin"] for w in ws if not w["cortada"]) + opciones["quedaSubt"]), 3)
    if opciones and "primeraPalabra" in opciones:  # el alineador ubicó tarde la primera palabra
        tomas[0]["subtitulos"][0]["desdeS"] = opciones["primeraPalabra"]
    g = max(-6.0, min(12.0, VOZ_LUFS - lufs(clip, tomas[0]["desdeS"], tomas[-1]["hastaS"])))
    for t in tomas:
        t["gananciaDb"] = round(g, 1)
    return tomas



def cuadros(s):
    return int(round(s * FPS))


def largo_clip(clip):
    r = subprocess.run([HERR["ffprobe"], "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                        str(CRUDOS / f"{clip}.mp4")], capture_output=True, text=True)
    return float(r.stdout)


for _, _, _, inserts, *_ in VOZ:  # ningún insert pide más de lo que dura su archivo (si no, el video se congela)
    for clip, d, h, _ in inserts:
        if h > largo_clip(clip) + 0.01:
            raise SystemExit(f"{clip}: pide hasta {h} s y dura {largo_clip(clip):.2f} s")

todas = []
# 1. apertura con su audio
for t in tomas_de_tramo(*APERTURA):
    t["plano"] = "abierto"
    todas.append(t)

# 2. voz en off: segmentos de voz en cuadros del reel; cada frase reparte su duración entre sus inserts
avisos = []
for texto, a, b, inserts, *opc in VOZ:
    n_antes = len(todas)
    segs = tomas_de_tramo("5740", a, b, texto, *opc)
    largo = [cuadros(s["hastaS"] - s["desdeS"]) for s in segs]
    total = sum(largo)
    peso = sum(i[3] for i in inserts)
    # tramos de imagen (en cuadros relativos a la frase)
    # reparto por peso sin pasar el largo de cada insert; lo que sobra va a los que tienen margen
    disp = [cuadros(h - d) for _, d, h, _ in inserts]
    n = [min(disp[k], round(total * w / peso)) for k, (_, _, _, w) in enumerate(inserts)]
    while sum(n) != total:
        falta = total - sum(n)
        con_margen = [k for k in range(len(n)) if (n[k] < disp[k] if falta > 0 else n[k] > 1)]
        if not con_margen:
            raise SystemExit(f"voz {a}-{b}: faltan {falta / FPS:.2f} s de inserts")
        k = max(con_margen, key=lambda k: disp[k] - n[k]) if falta > 0 else max(con_margen, key=lambda k: n[k])
        n[k] += 1 if falta > 0 else -1
    cortes, acc = [], 0
    for k, (clip, d, h, w) in enumerate(inserts):
        cortes.append((clip, d, acc, acc + n[k]))
        acc += n[k]
    # intersección de cada tramo de imagen con cada segmento de voz
    ini_seg, acc = [], 0
    for n in largo:
        ini_seg.append(acc)
        acc += n
    for clip, d, x0, x1 in cortes:
        if (x1 - x0) / FPS < MIN_INSERT:
            avisos.append(f"{clip}: dura {(x1 - x0) / FPS:.2f} s")
        for s, s0, n in zip(segs, ini_seg, largo):
            s1 = s0 + n
            a0, a1 = max(x0, s0), min(x1, s1)
            if a1 <= a0:
                continue
            vdesde = s["desdeS"] + (a0 - s0) / FPS
            subs = [u for u in s["subtitulos"] if u["hastaS"] > vdesde and u["desdeS"] < vdesde + (a1 - a0) / FPS]
            todas.append({
                "src": clip,
                "desdeS": round(d + (a0 - x0) / FPS, 4),
                "hastaS": round(d + (a1 - x0) / FPS, 4),
                "plano": "abierto",
                "voz": {"src": "IMG_5740", "desdeS": round(vdesde, 4),
                        "rampaEntrada": a0 == s0, "rampaSalida": a1 == s1},
                "subtitulos": subs,
                "gananciaDb": s["gananciaDb"],
            })
    if texto == VOZ[0][0]:
        todas[n_antes]["flash"] = FLASH
    print(f"voz {a}-{b}: {total/FPS:.1f} s, {len(segs)} segmentos, {len(inserts)} inserts")

# 3. cierre con su audio, en blanco y negro, en vertical siguiendo a quien habla
cierre = tomas_de_tramo(*CIERRE)
for t in cierre:
    # 3ª revisión: como en el borrador _a: entero, en su tamaño, sobre su propio fondo desenfocado
    t.update({"plano": "abierto", "blancoYNegro": True, "ajuste": "contener"})
    todas.append(t)
cierre[0]["flash"] = FLASH
fin_voz = cierre[-1]["hastaS"]
# 4ª revisión: corte seco al terminar "mi guion" (antes la imagen seguía hasta CIERRE_IMAGEN_HASTA)

# 4. pista de voz montada con precisión de muestra (audio/voz_montada.wav): cada toma suena desde su fuente exacta,
#    los tramos continuos van de corrido y cada corte real lleva un fundido de FUNDIDO_MS (sin escalones por cuadro)
SR = 48000
FUNDIDO_MS = 6


def decodificar(clip):
    r = subprocess.run([HERR["ffmpeg"], "-v", "error", "-i", str(CRUDOS / f"{clip}.mp4"), "-vn", "-ac", "1", "-ar",
                        str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32)


fuentes, piezas, cuadro = {}, [], 0
for tm in todas:
    n = cuadros(tm["hastaS"] - tm["desdeS"])
    src, desde = (tm["voz"]["src"], tm["voz"]["desdeS"]) if "voz" in tm else (tm["src"], tm["desdeS"])
    ult = piezas[-1] if piezas else None
    if ult and ult["src"] == src and abs(ult["desde"] + ult["n"] / FPS - desde) < 1e-3 and ult["fin"] == cuadro \
            and ult["g"] == tm.get("gananciaDb", 0):
        ult["n"] += n  # sigue de corrido
    else:
        piezas.append({"src": src, "desde": desde, "ini": cuadro, "n": n, "g": tm.get("gananciaDb", 0)})
    piezas[-1]["fin"] = cuadro + n
    cuadro += n
pista = np.zeros(int(round(cuadro / FPS * SR)) + SR, np.float32)
fade = int(SR * FUNDIDO_MS / 1000)
for pz in piezas:
    if pz["src"] not in fuentes:
        fuentes[pz["src"]] = decodificar(pz["src"])
    a0 = int(round(pz["desde"] * SR))
    largo = int(round(pz["n"] / FPS * SR))
    trozo = fuentes[pz["src"]][a0:a0 + largo].copy() * 10 ** (pz["g"] / 20)
    rampa = np.linspace(0, 1, fade, dtype=np.float32)
    trozo[:fade] *= rampa
    trozo[-fade:] *= rampa[::-1]
    if pz["src"] == "IMG_9577" and pz["desde"] + largo / SR > fin_voz:  # cierre: la voz baja al terminar "guion"
        k0 = int(round((fin_voz - pz["desde"]) * SR))
        kf = int(CIERRE_VOZ_FUNDIDO * SR)
        trozo[k0:k0 + kf] *= np.linspace(1, 0, len(trozo[k0:k0 + kf]), dtype=np.float32)
        trozo[k0 + kf:] = 0
    p0 = int(round(pz["ini"] / FPS * SR))
    pista[p0:p0 + len(trozo)] += trozo
pista = pista[: int(round(cuadro / FPS * SR))]
salida_voz = RAIZ / f"public/trabajos/{ID}/audio/voz_montada.wav"
with wave.open(str(salida_voz), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(pista, -1, 1) * 32767).astype(np.int16).tobytes())
print(f"pista de voz: {len(piezas)} piezas, {len(pista) / SR:.2f} s → {salida_voz.relative_to(RAIZ)}")

for av in avisos:
    print("AVISO", av)
dur = sum(cuadros(t["hastaS"] - t["desdeS"]) for t in todas) / FPS
print(f"Total: {dur:.1f} s en {len(todas)} tomas")
SALIDA.write_text(
    "// Generado por armar_tomas.py (no editar a mano): tomas con tiempos alineados palabra por palabra.\n"
    "// src = nombre del proxy; voz = voz en off (IMG_5740) bajo un insert mudo.\n"
    f"export const TOMAS = {json.dumps(todas, ensure_ascii=False, indent=1)} as const;\n",
    encoding="utf-8",
)
print("OK", SALIDA.relative_to(RAIZ))
