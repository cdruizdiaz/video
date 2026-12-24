# Trabajo 2026-12-14_cei_tbow-r4: doble subtítulo (inglés arriba, español abajo; criterio del CEI) del reel R4.
# Copia de subtitulos.py del R3: cada segmento se alinea con scripts/alinear_en.py en su ventana; cada subtítulo entra
# en su primera palabra (−0,03 s) y queda hasta el siguiente (si el hueco es corto) o hasta su última palabra + SOSTEN;
# los cambios se pegan a los cortes cercanos. Cuadros = cuadros de "solo voces.mov" (r4_hq.mp4).
# Texto: Whisper (datos/transcripcion.json) corregido: "who came part" → "who became part", "keep up writing" →
# "keep writing" (a confirmar con la cliente).
# Uso: python src/trabajos/2026-12-14_cei_tbow-r4/subtitulos.py [--palabras]   (Python del .venv)
import json, subprocess, sys, tempfile, os

ID = "2026-12-14_cei_tbow-r4"
AUDIO = f"public/trabajos/{ID}/audio/r4_16k.wav"
SALIDA = f"public/trabajos/{ID}/datos/subtitulos.json"
FPS = 30
RECORTE = 0  # v5: vuelve el primer plano (en la v4 era 20: sin el primer plano, 0–0,67 s)
ADELANTO = 0.03
SOSTEN = 0.45  # s que queda el subtítulo después de la última palabra si no viene otro enseguida
HUECO_UNE = 0.6  # si el siguiente arranca antes de esto, el subtítulo queda hasta el siguiente
PEGAR_CORTE = 4  # cuadros: un cambio de subtítulo a menos de esto de un corte se pega al corte
# cortes de "solo voces.mov" (ffmpeg scene > 0,3), en s; en 16,77–16,87 hay un fundido a blanco de la cliente
CORTES = [0.667, 3.867, 5.433, 8.133, 11.967, 16.767, 16.867]

# (ventana desde, hasta [s], [subtítulos]). Cada subtítulo: (inglés, español, texto para alinear o None, opciones):
# "desde"/"hasta" fijos (s); "finVoz": sale apenas termina la última palabra; "hastaSig": queda hasta el siguiente.
SEGMENTOS = [
    (0.4, 3.1, [("We really wanted to make all this happen,", "De verdad queríamos que todo esto pasara,",
                 "we really wanted to make all this happen", {})]),
    (3.1, 5.2, [("and look how far we've come.", "y mirá hasta dónde llegamos.", "and look how far we've come",
                 {"finVoz": True})]),
    (5.3, 8.1, [("The parties, the trips", "Las fiestas, los viajes", "the parties the trips", {}),
                ("and the new building.", "y el edificio nuevo.", "and the new building", {"finVoz": True})]),
    (8.1, 11.4, [("And so many people", "Y tanta gente", "and so many people", {}),
                 ("who became part of our story.", "que fue parte de nuestra historia.",
                  "who became part of our story", {"finVoz": True})]),
    (11.9, 13.4, [("And now, what's next?", "Y ahora, ¿qué sigue?", "and now what's next", {"finVoz": True})]),
    (13.8, 15.5, [("I guess we'll have to wait and see.", "Supongo que habrá que esperar y ver.",
                   "i guess we'll have to wait and see", {"finVoz": True})]),
    (17.1, 20.6, [("And maybe your story", "Y tal vez tu historia", "and maybe your story", {}),
                  ("starts here.", "empiece acá.", "starts here", {"finVoz": True})]),
    (20.8, 24.5, [("Join us next year", "Sumate el año que viene", "join us next year", {}),
                  ("and we'll keep writing our story.", "y sigamos escribiendo nuestra historia.",
                   "and we'll keep writing our story", {"finVoz": True})]),
]

PY = sys.executable
subs = []
for desde, hasta, lista in SEGMENTOS:
    textos = [(alin or en) for en, es, alin, _ in lista]
    tmp = tempfile.NamedTemporaryFile(suffix=".json", delete=False).name
    r = subprocess.run([PY, "scripts/alinear_en.py", AUDIO, " ".join(textos), "--desde", str(desde), "--hasta", str(hasta),
                        "--json", tmp], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    pal = json.load(open(tmp, encoding="utf-8")); os.unlink(tmp)
    i = 0
    for (en, es, alin, op), txt in zip(lista, textos):
        n = len([w for w in txt.split() if any(c.isalpha() for c in w)])
        trozo = pal[i:i + n]; i += n
        if not trozo:
            print("SIN ALINEAR:", en); continue
        subs.append({"en": en, "es": es, "ini": trozo[0]["ini"], "finVoz": trozo[-1]["fin"], "op": op})
        if "--palabras" in sys.argv:
            print("   ", en, " ".join(f"{w['palabra']}@{w['ini'] - RECORTE / FPS:.2f}-{w['fin'] - RECORTE / FPS:.2f}" for w in trozo))

def pegar(fr):
    for c in CORTES:
        cf = round(c * FPS)
        if abs(fr - cf) < PEGAR_CORTE:
            return cf
    return fr

N = RECORTE / FPS  # s nuevos = s originales − N
for s_ in subs:  # opciones (en la línea nueva) → s del original
    op = s_["op"]
    s_["desde"] = op["desde"] + N if "desde" in op else s_["ini"] - ADELANTO
salida = []
for k, s_ in enumerate(subs):
    op = s_["op"]
    ini = s_["desde"]
    sig = subs[k + 1]["desde"] if k + 1 < len(subs) else None
    if "hasta" in op:
        fin = op["hasta"] + N
    elif op.get("finVoz"):
        fin = s_["finVoz"] + 0.05
    elif op.get("hastaSig") or (sig is not None and sig - s_["finVoz"] < HUECO_UNE):
        fin = sig
    else:
        fin = s_["finVoz"] + SOSTEN
    if sig is not None:
        fin = min(fin, sig)
    a = round(ini * FPS) if "desde" in op else pegar(round(ini * FPS))
    b = round(fin * FPS) if ("hasta" in op or op.get("finVoz")) else pegar(round(fin * FPS))
    if salida and a < salida[-1]["hasta"] + RECORTE:
        a = salida[-1]["hasta"] + RECORTE
    salida.append({"en": s_["en"], "es": s_["es"], "desde": a - RECORTE, "hasta": b - RECORTE})
    print(f"nuevo {(a - RECORTE) / FPS:6.2f}-{(b - RECORTE) / FPS:6.2f}  {s_['en']}  |  {s_['es']}")
json.dump(salida, open(SALIDA, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(salida), "subtítulos →", SALIDA)
