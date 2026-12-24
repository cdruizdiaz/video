# Trabajo 2026-11-24_cei_tbow-r3: doble subtítulo (inglés arriba, español abajo; criterio del CEI) del reel R3.
# Copia de subtitulos.py del R2: cada segmento se alinea con scripts/alinear_en.py en su ventana; cada subtítulo entra
# en su primera palabra (−0,03 s) y queda hasta el siguiente (si el hueco es corto) o hasta su última palabra + SOSTEN;
# los cambios se pegan a los cortes cercanos. El R3 va entero (sin recorte): cuadros = cuadros de r3.mov.
# Texto: Whisper (datos/transcripcion.json) corregido con lo que pasó la cliente (2026-11-24) para lo que dicen los
# chicos ("CEI is twenty… Did you come on horseback?", "Nowhere / I'll keep studying / Yeah, me too"). "Say" = CEI.
# Uso: python src/trabajos/2026-11-24_cei_tbow-r3/subtitulos.py [--palabras]   (Python del .venv)
import json, subprocess, sys, tempfile, os

ID = "2026-11-24_cei_tbow-r3"
AUDIO = f"public/trabajos/{ID}/audio/r3_16k.wav"
SALIDA = f"public/trabajos/{ID}/datos/subtitulos.json"
FPS = 30
RECORTE = 0
ADELANTO = 0.03
SOSTEN = 0.45  # s que queda el subtítulo después de la última palabra si no viene otro enseguida
HUECO_UNE = 0.6  # si el siguiente arranca antes de esto, el subtítulo queda hasta el siguiente
PEGAR_CORTE = 4  # cuadros: un cambio de subtítulo a menos de esto de un corte se pega al corte
# cortes de r3.mov (ffmpeg scene > 0,25), en s
CORTES = [4.8, 7.567, 10.5, 12.833, 15.5, 25.7, 26.433, 27.367, 28.0, 30.167, 31.6, 33.567, 35.733, 37.333, 40.033,
          43.167, 47.433, 53.133, 56.467, 57.133, 58.833, 60.4, 62.867, 65.167, 68.067]

# (ventana desde, hasta [s], [subtítulos]). Cada subtítulo: (inglés, español, texto para alinear o None, opciones):
# "desde"/"hasta" fijos (s); "finVoz": sale apenas termina la última palabra; "hastaSig": queda hasta el siguiente.
# Criterios del CEI: exclamaciones sueltas en su propio subtítulo, lo que dice otra persona va aparte, frases por
# sentido (cortes en las comas), signos de exclamación iniciales también en inglés.
# v2 (2026-11-24): correcciones de la cliente sobre la v1 (tiempos del reel = original + 3,03 s): el "Wow" del principio
# va; los cambios de subtítulo se pegan a los cortes de toma donde cambia quien habla (el wav2vec adelanta a los chicos);
# en español, desde "Look at all you…" les habla a varios (plural).
# v3 (2026-11-24): "horseback" hasta 18 s del reel; la chica de remera blanca hasta que termina "family" y "Look at all…" recién
# con el corte a la teacher (47,43 s); "where did you go" hasta 1:01; textos corregidos (comas, "vendría bien", "Seguro, …").
SEGMENTOS = [
    (0.0, 1.3, [("¡Wow!", "¡Guau!", "wow", {"hasta": 1.9})]),
    (1.1, 4.0, [("CEI is twenty.", "CEI tiene 20 años.", "say is twenty", {})]),
    (4.7, 6.9, [("That's really old.", "Eso es muy viejo.", "that's really old", {})]),
    (6.9, 9.6, [("Did you have dinosaurs?", "¿Había dinosaurios?", "did you have dinosaurs", {})]),
    (9.7, 12.1, [("Was there Wifi?", "¿Había wifi?", "was there wifi", {"hasta": 12.833})]),
    (12.1, 14.9, [("Did you come on horseback?", "¿Venían a caballo?", "did you come on horseback",
                  {"desde": 12.833, "hasta": 14.967})]),
    (14.9, 17.8, [("That's very funny.", "Muy gracioso.", "that's very funny", {})]),
    (17.8, 21.6, [("Trust me,", "Créanme,", "trust me", {}),
                  ("twenty years fly by.", "veinte años pasan volando.", "twenty years fly by", {"hasta": 21.967})]),
    (21.5, 25.6, [("Can you imagine yourselves", "¿Se imaginan", "can you imagine yourself", {"desde": 21.967}),
                  ("in twenty years' time?", "dentro de veinte años?", "in twenty years time", {"finVoz": True})]),
    (29.8, 31.9, [("How was your job interview?", "¿Cómo te fue en la entrevista de trabajo?",
                   "how was your job interview", {})]),
    # "Perfect." solo duraba medio segundo: va junto con lo que sigue
    (31.7, 33.5, [("Perfect, they loved my English.", "Perfecto, les encantó mi inglés.",
                   "perfect they loved my english", {})]),
    (33.4, 35.7, [("I knew CEI would come in handy.", "Sabía que el CEI vendría bien.",
                   "i knew say would come in handy", {})]),
    (35.6, 37.2, [("And how is the new job?", "¿Y qué tal el trabajo nuevo?", "and how is the new job", {})]),
    (37.1, 39.8, [("Amazing.", "Increíble.", "amazing", {}),
                  ("I'm learning a lot. I love it.", "Estoy aprendiendo mucho. Me encanta.",
                   "i'm learning a lot i love it", {})]),
    (39.7, 40.9, [("I'm glad.", "Me alegro.", "i'm glad", {})]),
    (40.9, 42.5, [("And how was your trip to London?", "¿Y qué tal el viaje a Londres?",
                   "and how was your trip to london", {})]),
    (42.4, 46.95, [("Oh, actually, it was great.", "Ah, la verdad, estuvo genial.", "oh actually it was great", {}),
                   ("I was the translator for the whole family.", "Fui la traductora de toda la familia.",  # lo cuenta una mujer
                    "i was the translator for the whole family", {"finVoz": True})]),
    (46.8, 49.3, [("Look at all you have achieved.", "Miren todo lo que lograron.", "look at all you have achieved",
                   {"desde": 47.433})]),
    (49.2, 53.0, [("Do you remember", "¿Se acuerdan", "do you remember", {}),
                  ("when you started at CEI?", "de cuando empezaron en el CEI?", "when you started at say",
                   {"finVoz": True})]),
    (56.0, 58.1, [("Hey, where did you go?", "Ey, ¿a dónde fueron?", "hey where did you go", {"hasta": 57.967})]),
    (58.0, 59.9, [("Nowhere.", "A ningún lado.", "nowhere", {"desde": 58.833})]),
    (59.9, 62.2, [("I'll keep studying.", "Voy a seguir estudiando.", "i'll keep studying", {"hasta": 62.867})]),
    (62.2, 64.5, [("Yeah, me too.", "Sí, yo también.", "yeah me too", {"desde": 62.867, "hasta": 65.167})]),
    # la teacher, desde el corte de 65,17 s (1:08 del reel)
    (64.3, 68.0, [("Sure, you'll thank me later.", "Seguro, después me van a agradecer.",
                   "sure you will thank me later", {"desde": 65.167, "hasta": 68.067})]),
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
