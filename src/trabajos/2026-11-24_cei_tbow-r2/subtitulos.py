# Trabajo 2026-11-24_cei_tbow-r2: doble subtítulo (inglés arriba, español abajo; criterio del CEI) del reel R2.
# Copia de subtitulos.py del R1: cada segmento se alinea con scripts/alinear_en.py en su ventana; cada subtítulo entra
# en su primera palabra (−0,03 s) y queda hasta el siguiente (si el hueco es corto) o hasta su última palabra + SOSTEN;
# los cambios se pegan a los cortes cercanos. El R2 va entero (sin recorte): cuadros = cuadros de r2.mov.
# Texto: transcripción de Whisper (datos/transcripcion.json) corregida contra los afiches ("interactive screens").
# Uso: python src/trabajos/2026-11-24_cei_tbow-r2/subtitulos.py [--palabras]   (Python del .venv)
import json, subprocess, sys, tempfile, os

ID = "2026-11-24_cei_tbow-r2"
AUDIO = f"public/trabajos/{ID}/audio/r2_16k.wav"
SALIDA = f"public/trabajos/{ID}/datos/subtitulos.json"
FPS = 30
RECORTE = 0
ADELANTO = 0.03
SOSTEN = 0.45  # s que queda el subtítulo después de la última palabra si no viene otro enseguida
HUECO_UNE = 0.6  # si el siguiente arranca antes de esto, el subtítulo queda hasta el siguiente
PEGAR_CORTE = 4  # cuadros: un cambio de subtítulo a menos de esto de un corte se pega al corte
# cortes de r2.mov (ffmpeg scene > 0,25), en s
CORTES = [4.167, 5.433, 10.333, 13.1, 15.267, 19.8, 21.267, 23.333, 24.833, 25.667, 26.233, 26.833, 27.667, 30.467,
          32.5, 34.933, 37.0, 40.133, 40.6, 41.2, 41.8, 42.0, 42.833, 43.533, 44.067, 44.333, 44.9, 46.067, 46.733,
          47.333, 48.133, 49.867, 50.0, 52.067, 52.433, 53.5, 55.033, 56.467, 56.8, 57.433, 59.0, 59.933, 65.6, 68.8]

# (ventana desde, hasta [s], [subtítulos]). Cada subtítulo: (inglés, español, texto para alinear o None, opciones):
# "desde"/"hasta" fijos (s); "finVoz": sale apenas termina la última palabra; "hastaSig": queda hasta el siguiente.
# Criterios del CEI: exclamaciones sueltas en su propio subtítulo, lo que dice otra persona va aparte, frases por
# sentido (cortes en las comas), signos de exclamación iniciales también en inglés.
SEGMENTOS = [
    (0.0, 2.9, [("I think we're outgrowing this place.", "Creo que este lugar nos está quedando chico.",
                 "i think we are outgrowing this place", {})]),
    (2.7, 4.2, [("You think?", "¿Te parece?", None, {})]),
    (4.6, 7.6, [("¡Ow!", "¡Ay!", "ow", {}), ("¡Stop! ¡Stop!", "¡Basta! ¡Basta!", "stop stop", {}),
                ("¡Move!", "¡Correte!", "move", {})]),
    (7.4, 10.0, [("¡There's no room!", "¡No hay lugar!", "there's no room", {"finVoz": True})]),
    (10.3, 13.6, [("¡Good news, class!", "¡Buenas noticias, clase!", "good news class", {}),
                  ("¡We're moving!", "¡Nos mudamos!", "we're moving", {})]),
    (13.4, 15.2, [("Really?", "¿En serio?", "really", {"finVoz": True})]),
    (16.3, 19.9, [("Ok, can anyone tell me", "Bueno, ¿alguien me puede decir", "ok can anyone tell me", {}),
                  ("what the new building should have?", "qué debería tener el edificio nuevo?", None, {})]),
    (19.7, 21.4, [("Lots of rooms.", "Muchas aulas.", "lots of rooms", {})]),
    (21.2, 23.4, [("And they should have unique names.", "Y que tengan nombres únicos.",
                   "and they should have unique names", {})]),
    (23.2, 26.1, [("And interactive screens,", "Y pantallas interactivas,", "and interactive screens", {}),
                  ("for movies…", "para ver películas…", "for movies", {})]),
    (26.3, 28.1, [("and learning too.", "y para aprender también.", "and learning too", {})]),
    (27.9, 30.6, [("Wait, can we have tablets too?", "Esperá, ¿podemos tener tablets también?",
                   "wait can we have tablets too", {})]),
    (30.4, 32.6, [("¡A chocolate fountain!", "¡Una fuente de chocolate!", "a chocolate fountain", {"finVoz": True})]),
    (35.3, 37.1, [("We can make that happen.", "Podemos hacerlo realidad.", "we can make that happen", {})]),
    (36.9, 38.6, [("Except the chocolate fountain.", "Menos la fuente de chocolate.",
                   "except the chocolate fountain", {})]),
    # Whisper dudaba ("That's wrong" / "that's what happened"…); la cliente confirmó "That won't happen" (2026-11-24)
    (38.4, 40.6, [("That won't happen.", "Eso no va a pasar.", "that won't happen", {"finVoz": True})]),
    # v4 (2026-11-24): va en la última toma, no antes del corte de 59,93 s ("recién en el 1:05 tiene que ir"): la voz
    # dice "wow" en 62,84 s (alineación de la ventana 59,9–68,8)
    (62.5, 65.6, [("¡Wow! They actually built it.", "¡Guau! De verdad lo construyeron.",
                   "wow they actually built it", {})]),
    (65.6, 68.8, [("You asked, we built it.", "Ustedes lo pidieron, nosotros lo construimos.",
                   "you asked we built it", {})]),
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
