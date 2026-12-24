# Trabajo 2026-11-19_cei_tbow-r1: doble subtítulo (inglés arriba, español abajo; criterio del CEI) del reel R1.
# Cada segmento se alinea con scripts/alinear_en.py en su ventana del ORIGINAL; cada subtítulo entra en su primera
# palabra (−0,03 s) y queda hasta el siguiente (si el hueco es corto) o hasta su última palabra + SOSTEN.
# Los cuadros salen en la línea de tiempo NUEVA (sin el primer clip: −RECORTE) y se pegan a los cortes cercanos.
# Uso: python src/trabajos/2026-11-19_cei_tbow-r1/subtitulos.py   (Python del .venv)
import json, subprocess, sys, tempfile, os

ID = "2026-11-19_cei_tbow-r1"
AUDIO = f"public/trabajos/{ID}/audio/r1_16k.wav"  # = audio de Este.mov (v4): idéntico, sin desfase (correlación 1,0)
SALIDA = f"public/trabajos/{ID}/datos/subtitulos.json"
FPS = 30
RECORTE = 31  # cuadros del primer clip que se saca (corte en 1,033 s)
ADELANTO = 0.03
SOSTEN = 0.45  # s que queda el subtítulo después de la última palabra si no viene otro enseguida
HUECO_UNE = 0.6  # si el siguiente arranca antes de esto, el subtítulo queda hasta el siguiente
PEGAR_CORTE = 4  # cuadros: un cambio de subtítulo a menos de esto de un corte se pega al corte
# cortes del original (ffmpeg scene > 0,25), en s
CORTES = [2.267, 4.667, 8.067, 10.333, 14.367, 16.933, 27.933, 29.867, 32.267, 35.8, 38.2, 40.733, 42.2, 43.433,
          45.067, 46.333, 47.733, 49.133, 50.5, 53.967, 56.8, 58.233, 59.633, 65.6, 68.6, 68.933, 71.7, 73.867,
          75.467, 78.933]

# Tiempos fijos de la corrección de la cliente (2026-11-19), afinados con la energía de la voz (300–3400 Hz) donde
# la alineación estira palabras sueltas sobre la música ("An", "We").
# (ventana desde, hasta [s del original], [subtítulos]). Cada subtítulo: (inglés, español, texto para alinear o None,
# opciones). Opciones (en s de la línea NUEVA, la que ve la cliente): "desde"/"hasta" fijos; "finVoz": sale apenas
# termina la última palabra; "hastaSig": queda hasta que entra el siguiente.
SEGMENTOS = [
    (0.9, 8.1, [("20 years of CEI,", "20 años del CEI,", "twenty years of c e i", {}),
                ("can anybody tell me", "¿alguien me puede decir", None, {}),
                ("what makes this place so special?", "qué hace tan especial a este lugar?", None, {"hasta": 211 / 30})]),
    # corrección 2026-11-19: "Mmm…" / "That we learn English?"
    (7.9, 10.1, [("Mmm…", "Mmm…", "mm", {}),
                 ("That we learn English?", "¿Que aprendemos inglés?", "that we learn english", {})]),
    (9.9, 12.3, [("Oh, but it's much more than that.", "Ah, pero es mucho más que eso.", None, {})]),
    (12.8, 15.3, [("Open… and see.", "Abran… y miren.", "open and see", {})]),
    # "Wow!" va solo; después, lo que sigue
    (16.9, 19.1, [("¡Wow!", "¡Guau!", "wow", {}), ("What is that?", "¿Qué es eso?", None, {"hastaSig": True})]),
    (18.9, 21.1, [("The book of wishes.", "El libro de los deseos.", None, {"desde": 18.47})]),
    # "It all started in…" y aparte "2006" (lo dicen los chicos); al terminar el número, sin subtítulo
    (20.9, 24.6, [("It all started in…", "Todo empezó en…", "it all started in", {}),
                  ("2006.", "2006.", "two thousand six", {"finVoz": True})]),
    (24.9, 27.1, [("Good morning, class.", "Buenos días, clase.", None, {"desde": 24.5})]),
    (26.9, 29.1, [("Good morning, teacher Marian.", "Buenos días, teacher Marian.", None, {})]),
    (28.9, 32.1, [("Today we're going to imagine something.", "Hoy vamos a imaginar algo.", None, {})]),
    # partido según las pausas de la teacher
    (31.9, 35.1, [("What would", "¿Qué tendría", None, {}), ("the best institute", "el mejor instituto", None, {}),
                  ("in the world have?", "del mundo?", None, {})]),
    (34.9, 38.1, [("A Halloween pajama party.", "¡Una pijamada de Halloween!", "halloween pajama party", {"desde": 34.9})]),
    (37.9, 40.1, [("¡Here, here!", "¡Acá, acá!", None, {}), ("Visit to the theater.", "Ir al teatro.", None, {"hasta": 39.67})]),
    (39.9, 42.4, [("An English breakfast.", "Un desayuno inglés.", None, {"desde": 39.67, "hastaSig": True})]),
    (41.9, 43.2, [("¡A real one!", "¡Uno de verdad!", None, {"desde": 41.07, "hasta": 42.35})]),
    (42.9, 45.1, [("We could go swimming.", "Podríamos ir a nadar.", None, {"desde": 42.5})]),
    (44.9, 47.0, [("A trip to England,", "Un viaje a Inglaterra,", None, {}),
                  ("when we grow up.", "cuando seamos grandes.", None, {"desde": 45.25, "hastaSig": True})]),
    # el nene: "We could act,"; la nena sigue: "like Shakespeare."
    (46.9, 50.0, [("We could act,", "Podríamos actuar,", None, {"desde": 46.7}), ("like Shakespeare.", "como Shakespeare.", None, {})]),
    (49.9, 54.0, [("We could go to the zoo.", "Podríamos ir al zoológico.", None, {"desde": 49.57})]),
    (54.0, 57.0, [("¡Perfect! Done.", "¡Perfecto! Listo.", None, {})]),
    (56.9, 58.0, [("There's no way.", "¡No hay chance!", None, {})]),
    (57.8, 60.3, [("You'll be surprised.", "Te vas a sorprender.", None, {})]),
    (73.8, 77.1, [("We can do all that?", "¿Podemos hacer todo eso?", None, {}), ("¡And more!", "¡Y más!", None, {})]),
    (76.9, 79.2, [("We're just getting started.", "Recién estamos empezando.", None, {})]),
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
