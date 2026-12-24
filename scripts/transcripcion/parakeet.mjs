// Funciones puras para transcribir con Parakeet y para sugerir el otro motor cuando conviene.
// Las usa scripts/transcribir.mjs; tests en scripts/__tests__/transcripcion.test.ts.

/**
 * Lee lo que imprime `parakeet-cli -ps` (por stderr) con uno o más archivos.
 * Devuelve, por archivo y en orden, sus tokens con el formato de Whisper: [{ text, fromMs, toMs, p }].
 * Parakeet marca el comienzo de palabra con "▁"; acá pasa a ser un espacio, como en Whisper.
 */
export function leerTokensParakeet(log) {
  return log
    .split(/^read_audio_data: reading audio data from .*$/m)
    .slice(1)
    .map((bloque) =>
      [...bloque.matchAll(/ p=([\d.]+) .*?t0=\s*(\d+) t1=\s*(\d+) word_start=\w+\s+"(.*)"\r?$/gm)].map((m) => ({
        text: m[4].replaceAll("▁", " "),
        fromMs: Number(m[2]) * 10,
        toMs: Number(m[3]) * 10,
        p: Number(m[1]),
      })),
    );
}

/** Agrupa tokens en segmentos: corta al final de una oración, en una pausa o al llegar a `maxMs`. */
export function segmentosDeTokens(tokens, { pausaMs = 800, maxMs = 12000 } = {}) {
  const segmentos = [];
  let actual = null;
  for (const t of tokens) {
    const empiezaPalabra = /^\s/.test(t.text);
    const corta =
      actual &&
      empiezaPalabra &&
      (/[.?!…]$/.test(actual.texto) || t.fromMs - actual.hastaMs >= pausaMs || t.toMs - actual.desdeMs > maxMs);
    if (!actual || corta) segmentos.push((actual = { desdeMs: t.fromMs, hastaMs: t.toMs, texto: "" }));
    actual.texto += t.text;
    actual.hastaMs = Math.max(actual.hastaMs, t.toMs);
  }
  return segmentos.map((s) => ({ ...s, texto: s.texto.trim() }));
}

/**
 * Corta un audio largo en partes de hasta `maxS`, en el momento más silencioso de los últimos `buscarS` de cada parte.
 * Parakeet procesa cada archivo entero: con 5,5 min de una vez usa 3,8 GB de memoria.
 * `energia[i]` = volumen del tramo i de `pasoS` segundos. Devuelve [{ desde, hasta }] en segundos.
 */
export function partirAudio(energia, pasoS, { maxS = 60, buscarS = 15 } = {}) {
  const n = energia.length;
  const max = Math.round(maxS / pasoS);
  const buscar = Math.round(buscarS / pasoS);
  const partes = [];
  let desde = 0;
  while (n - desde > max) {
    let corte = desde + max;
    for (let i = desde + max - buscar; i < desde + max; i++) if (energia[i] < energia[corte]) corte = i;
    partes.push({ desde: desde * pasoS, hasta: corte * pasoS });
    desde = corte;
  }
  if (n > desde) partes.push({ desde: desde * pasoS, hasta: n * pasoS });
  return partes;
}

// Frases que Whisper inventa en silencios o ruido (vienen de los subtítulos con que lo entrenaron).
const INVENTOS = /antarctica films|amara\.org|subt[ií]tulos (realizados |hechos )?por|gracias por ver|suscr[ií]bete|^\W*gracias\W*$/i;

/** Tramos con sonido (`voz`, [{desde, hasta}] en segundos) donde pasan `minS` o más sin ninguna palabra. */
export function huecosSinTexto(tokens, voz, minS = 4) {
  const huecos = [];
  for (const v of voz) {
    let cursor = v.desde;
    const inicios = tokens.map((t) => (t.dtwMs >= 0 ? t.dtwMs : t.fromMs) / 1000).filter((s) => s >= v.desde && s <= v.hasta);
    for (const s of [...inicios.sort((a, b) => a - b), v.hasta]) {
      if (s - cursor >= minS) huecos.push({ desde: cursor, hasta: s });
      cursor = Math.max(cursor, s);
    }
  }
  return huecos;
}

/**
 * Frases en las que Parakeet dudó (confianza media < 0,78). Medido el 2026-12-24 con 5 audios: las inventadas o mal
 * entendidas quedaron entre 0,34 y 0,76; las correctas, casi siempre arriba de 0,85.
 */
export function frasesDudosas(segmentos, tokens, minimo = 0.78) {
  return segmentos.filter((s) => {
    const suyos = tokens.filter((t) => t.fromMs >= s.desdeMs && t.fromMs < s.hastaMs && /[\p{L}\p{N}]/u.test(t.text));
    return suyos.length > 0 && suyos.reduce((a, t) => a + t.p, 0) / suyos.length < minimo;
  });
}

const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Sugerencias en lenguaje simple para las editoras: cuándo vale la pena probar el otro motor o revisar algo. */
export function sugerencias({ motor, idioma = "es", duracionS, tokens, segmentos, voz, prompt }) {
  const res = [];
  const huecos = huecosSinTexto(tokens, voz);
  const lista = huecos.slice(0, 4).map((h) => `${mmss(h.desde)}–${mmss(h.hasta)}`).join(", ");
  if (motor === "whisper") {
    if (huecos.length) {
      res.push(`Hay sonido sin texto en ${lista}${huecos.length > 4 ? ` y ${huecos.length - 4} más` : ""}. Si ahí se habla, probá con Parakeet (--motor parakeet): suele rescatar voces bajas o lejanas. Si es música o ambiente, está bien así.`);
    }
    const raros = segmentos.filter((s) => INVENTOS.test(s.texto));
    if (raros.length) res.push(`Puede haber texto inventado por Whisper: ${raros.slice(0, 3).map((s) => `${mmss(s.desdeMs / 1000)} "${s.texto}"`).join(", ")}. Escuchar ese momento.`);
    if (duracionS >= 600 && idioma === "es") res.push("Crudo largo: para elegir fragmentos alcanza una primera lectura con Parakeet (--motor parakeet), unas 4 veces más rápida.");
  } else {
    if (huecos.length) res.push(`Parakeet no sacó texto en ${lista}${huecos.length > 4 ? ` y ${huecos.length - 4} más` : ""}. Si ahí se habla con ruido fuerte de fondo, probá con Whisper (sin --motor): aguanta mejor el ruido.`);
    const dudosas = frasesDudosas(segmentos, tokens);
    if (dudosas.length) {
      const lista = dudosas.slice(0, 5).map((s) => `${mmss(s.desdeMs / 1000)} "${s.texto.slice(0, 60)}"`).join(", ");
      res.push(`Parakeet no está seguro de ${dudosas.length} frase(s), pueden estar mal o ser inventadas: ${lista}${dudosas.length > 5 ? "…" : ""}. Escucharlas antes de usarlas.`);
    }
    if (prompt) res.push("Parakeet no usa --prompt: revisar a mano los nombres propios y las marcas.");
  }
  return res;
}
