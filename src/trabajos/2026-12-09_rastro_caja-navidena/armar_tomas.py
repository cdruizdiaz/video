"""Arma las tomas del reel (tomas.generado.ts) a partir de frases completas alineadas palabra por palabra.

Cada tramo con voz se escribe como lo dice ella, con marcas:
  |              corte de subtítulo (un trozo por renglón de lectura)
  [a b c]        palabras que se dicen pero se cortan del video (repeticiones, muletillas)
  palabra{Otra}  se alinea "palabra" pero en pantalla dice "Otra" ({} vacío = no se muestra)
  *resalte*      palabras resaltadas (color de marca) en el subtítulo
Alinea con scripts/alinear.py (wav2vec2), corta las pausas de más de PAUSA s y mide el volumen de cada tramo para
igualar las voces (~-20 LUFS). Uso (raíz del proyecto, Python del .venv):
  python src/trabajos/2026-12-09_rastro_caja-navidena/armar_tomas.py
"""
import json, re, subprocess, sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
RAIZ = Path.cwd()
ID = "2026-12-09_rastro_caja-navidena"
CRUDOS = RAIZ / f"public/trabajos/{ID}/crudos"
CACHE = RAIZ / f"public/trabajos/{ID}/datos/alineaciones"
SALIDA = RAIZ / f"src/trabajos/{ID}/tomas.generado.ts"
HERR = json.loads((RAIZ / "scripts/herramientas.json").read_text(encoding="utf-8"))
PY = HERR["python"]

PAUSA = 0.45  # s: una pausa más larga se corta
ANTES = 0.10  # s de aire antes de la primera palabra de una toma
DESPUES = 0.16  # s de aire después de la última
SUBT_QUEDA = 0.3  # s que el subtítulo queda después de su última palabra
VOZ_LUFS = -20.0
MIN_TOMA = 0.6  # s: una toma más corta se une con la vecina
UNIR_HUECO = 0.9  # s: si el hueco entre las dos es menor que esto

# (clip, desde, hasta, texto) o ("muda", clip, desde, hasta, extra) para tomas sin voz
TRAMOS = [
    ("5521", 126.5, 141.5, "¡Acompáñenme a doblar | *mil cajitas*! | [no mil pero ponele ponele mil]"),
    # 3ª revisión: arranca en "Queremos darle…"; de "porque…" salta a "somos unos elfos navideños" (2ª)
    ("5521", 641.0, 660.5,
     "[les cuento por las dudas qué estamos haciendo porque a nosotras no se nos ocurre mejor idea que a esta altura del año decir] Queremos darle | cajas navideñas | a nuestros clientes. | "
     "[porque nada porque somos unos elfos navideños y viva la navidad no bueno no se nos ocurre]"),
    # 2ª revisión: sin "Bueno, esa es un poco nuestra dinámica, filosofía de vida"
    ("5521", 659.5, 689.0,
     "[no bueno no sé pintó pintó nos gusta nos gusta que se sientan partícipes dar las gracias] Nos gusta dificultarnos | la vida también. | "
     "Entonces, ¿por qué no comprarle | un pan dulce? | ¡Nah! va{} Aburrido. | [por qué no comprar un pan dulce nah] "
     "¿Hacer ochenta{*80} cajitas* | a mano? | sí{¡Seeee!} | [bueno esa es un poco nuestra dinámica filosofía de vida eh]",
     # 5ª revisión: lo que sigue a "¡Nah!" (cuando levanta la caja) dura ~1 s: fuera la pausa 674,52–674,78 y corte en 675,85
     {"cortes": [[674.52, 674.78]], "finEn": [[675.92, 675.85]]}),
    ("5521", 259.0, 268.0, "Cuatro minutos | y todavía no… se{} no pude | doblar la cajita. | ¿Se doblará?"),
    ("5521", 313.5, 318.3, "[bueno] Por algo no soy | ingeniero{*ingeniera*}."),
    ("5521", 392.0, 401.0, "Ok, lo logré, | ¡lo logré! | [qué soy qué soy qué soy qué soy mamá]"),
    ("5521", 401.5, 424.0,
     "Ok, perfecto. | Solo me quedan… | *ochenta y mil*. | No, ¿en serio? | ¿Tantas hay que hacer? | ¿A quién se le ocurrió esto? | Chicas, | ¿por qué estoy yo sola | haciéndolo? | [not fair no es justo]"),
    # 2ª revisión: sin cámara rápida; "24 cajitas después" solo la 2ª vez que lo dice; corta en "de lo necesario"
    #   3ª revisión: el intento interrumpido (112,7–114,4) afuera; la frase entera arranca en ~115,0 (se adelanta el corte)
    ("5524", 114.5, 122.6,
     "veinticuatro{*24} cajitas* después… | me di cuenta | que las estaba doblando | de una manera | mucho *más difícil* | de lo necesario.",
     {"arranque": 114.85}),
    ("5521", 1272.0, 1306.0,
     "Ah, hice lo mismo, | solo que mucho más rápido. | ¿Acaso soy un | *elfo navideño*? | [igual posta lo encerró rápido oh my god estoy entusiasmada por terminar cuatro dos cuatro seis] "
     "Uno, dos, tres, cuatro, | cinco, seis. | Voy *media docena*. | Va, voy re bien. | Súper dúper."),
    # 2ª revisión: sin "¿Hacemos una competencia…?" ni "tomaré eso como un no"; directo "¿Competimos?"
    ("5526", 247.5, 259.5, "¿Competimos? | no{No,} se{si} va{voy} a perder. | ¿Por qué? | Solo porque hice | sesenta{*60} cajitas*."),
    # 2ª revisión: sin la cámara rápida de "¡Apareció la Sercha!"
    # 4ª revisión: fuera el inserto de 5528 (bandejas de 1:03)
    ("muda", "5529", 2.0, 3.6, {"origen": "50% 60%"}),
    # 2ª revisión: un solo "No llego, bro, a armarte la caja". 3ª: corta al terminar "mi segundo nombre es Trabajo"
    ("5521", 1318.0, 1345.0,
     "No, es que Papá Noel me dijo: | [no llego bro] “No llego, bro, | armarte{a_armarte} la caja. | Vas a tener que hacerlo | por tus propios medios”. | "
     "Y yo le dije: | “No te preocupes, | Santa Claus, | me encanta trabajar, | amo trabajar, | mi segundo nombre | es *Trabajo*”. | "
     "[sí ya sé no muchos lo conocían pero mi papá me inscribió así en el registro y yo tipo de una pa ok]"),
    # 2ª revisión: sin "me muero de amor" ni "son un dulce de leche"; corta al terminar "nada lo hará"
    ("5522", 196.5, 201.7,
     "[son un dulce de leche] Si esto no nos consigue | *clientes*…", {"arranque": 199.3, "primeraPalabra": 199.5}),  # "si" sube en 199,5 (energía)
    # 5ª revisión: "nada lo hará" es 202,3–203,45 (energía de la voz); lo de 203,8–205,2 es el murmullo y queda afuera
    ("5522", 201.9, 203.6, "nada lo hará.", {"quedaSubt": 0.48, "final": 203.5}),
    ("muda", "5522", 209.5, 211.5, {}),  # 3ª revisión: la caja blanca, solo un par de segundos
    # 2ª revisión: final con IMG_5687 desde el segundo 23; de "contratanos" salta a "No, mentira".
    # 3ª: "Y… nuestro calendario" (sin "por último, lo mejor para el final"); de "Gracias" salta a "Si se extravía…"
    # 5ª: en "¡charán!" el plano original (sin zoom) para que se vea la caja entera
    ("5687", 23.0, 81.9,
     "Me olvidé de grabar | el resultado final, | pero… ¡charán! | Nuestro calendario de Adviento | para nuestros clientes. | Ya llegó. | "
     "Una carta de agradecimiento | porque estamos muy agradecidas. | Y… [por último lo mejor para el final] nuestro calendario. | "
     "Son doce{12} días, | porque había doce{12}. | Y si querés saber | qué hay en cada caja, | *contratanos*. | [pero bueno aquí está] "
     "No, mentira. | [tiene todo lo que una empresa no mentira] Tiene todo lo que una empresa | querría recibir. | Caramelos. | En fin. | Gracias. | "
     "[y ahí dice enviado y acá dice] Si se extravía, devolver | a{al} taller de Papá Noel, | servicio de duendes, | *RASTRO*.",
     {"planos": [[25.0, "original"], [27.0, "original"]]}),
]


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


todas = []
for tr in TRAMOS:
    if tr[0] == "rapida":
        _, clip, a, b, vel, rot = tr
        todas.append({"src": f"IMG_{clip}", "desdeS": a, "hastaS": b, "velocidad": vel, "rotulo": rot})
    elif tr[0] == "muda":
        _, clip, a, b, extra = tr
        todas.append({"src": f"IMG_{clip}", "desdeS": a, "hastaS": b, "muda": True, **extra})
    else:
        ts = tomas_de_tramo(*tr)
        print(f"IMG_{tr[0]} {tr[1]}: {len(ts)} tomas, {sum(t['hastaS'] - t['desdeS'] for t in ts):.1f} s, ganancia {ts[0]['gananciaDb']} dB")
        todas.extend(ts)

dur = sum((t["hastaS"] - t["desdeS"]) / t.get("velocidad", 1) for t in todas)
print(f"Total sin placa: {dur:.1f} s en {len(todas)} tomas")
SALIDA.write_text(
    "// Generado por armar_tomas.py (no editar a mano): tomas con tiempos alineados palabra por palabra.\n"
    "// src = nombre del proxy; rotulo.fondo = color de paletaRastro.\n"
    f"export const TOMAS = {json.dumps(todas, ensure_ascii=False, indent=1)} as const;\n",
    encoding="utf-8",
)
print("OK", SALIDA.relative_to(RAIZ))
