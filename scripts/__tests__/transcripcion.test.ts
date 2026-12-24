import { describe, expect, it } from "vitest";
// @ts-expect-error módulo .mjs sin tipos
import { huecosSinTexto, leerTokensParakeet, partirAudio, segmentosDeTokens, sugerencias } from "../transcripcion/parakeet.mjs";

const LOG = [
  "read_audio_data: reading audio data from 'a.wav' ...",
  "Segments (1):",
  'Segment 0: [0 -> 751] "Mirá, sí."',
  '  [ 0] id= 1245 frame=131 dur_idx= 1 dur_val= 1 p=0.3554 plog=-1.0345 t0= 48 t1=  56 word_start=true "▁Mir"',
  '  [ 1] id= 7877 frame=134 dur_idx= 1 dur_val= 1 p=0.6952 plog=-0.3635 t0=56 t1=64 word_start=false "á,"\r',
  '  [ 2] id= 7877 frame=134 dur_idx= 1 dur_val= 1 p=0.9 plog=-0.3635 t0=1056 t1=1064 word_start=true "▁sí."',
  "read_audio_data: reading audio data from 'b.wav' ...",
  "read_audio_data: reading audio data from 'c.wav' ...",
  '  [ 0] id= 1 frame=1 dur_idx= 1 dur_val= 1 p=1.0000 plog=0.0 t0=8 t1=16 word_start=true "▁"no""',
].join("\n");

describe("leerTokensParakeet", () => {
  it("separa por archivo (aunque uno venga vacío) y pasa a milisegundos", () => {
    const [a, b, c] = leerTokensParakeet(LOG);
    expect(a).toEqual([
      { text: " Mir", fromMs: 480, toMs: 560, p: 0.3554 },
      { text: "á,", fromMs: 560, toMs: 640, p: 0.6952 },
      { text: " sí.", fromMs: 10560, toMs: 10640, p: 0.9 },
    ]);
    expect(b).toEqual([]);
    expect(c[0].text).toBe(' "no"');
  });
});

describe("segmentosDeTokens", () => {
  it("corta en oraciones y pausas, nunca en medio de una palabra", () => {
    const t = (text: string, fromMs: number, toMs: number) => ({ text, fromMs, toMs, p: 1 });
    const s = segmentosDeTokens([t(" Ho", 0, 100), t("la.", 100, 200), t(" Qué", 210, 300), t(" tal", 1500, 1600)]);
    expect(s.map((x: { texto: string }) => x.texto)).toEqual(["Hola.", "Qué", "tal"]);
    expect(s[0]).toMatchObject({ desdeMs: 0, hastaMs: 200 });
  });
});

describe("partirAudio", () => {
  it("corta en el punto más silencioso y cubre todo sin superponer", () => {
    const energia = Array(150).fill(1);
    energia[52] = 0;
    const p = partirAudio(energia, 1);
    expect(p[0]).toEqual({ desde: 0, hasta: 52 });
    expect(p.at(-1).hasta).toBe(150);
    p.forEach((x: { desde: number; hasta: number }, i: number) => {
      expect(x.hasta - x.desde).toBeLessThanOrEqual(60);
      if (i) expect(x.desde).toBe(p[i - 1].hasta);
    });
  });
  it("un audio corto queda entero", () => {
    expect(partirAudio(Array(30).fill(1), 1)).toEqual([{ desde: 0, hasta: 30 }]);
  });
});

describe("sugerencias", () => {
  const tok = (s: number, p = 1) => ({ text: " a", fromMs: s * 1000, dtwMs: s * 1000, toMs: s * 1000 + 100, p });
  const voz = [{ desde: 0, hasta: 10 }];
  const base = { duracionS: 10, voz, segmentos: [{ desdeMs: 0, hastaMs: 9500, texto: "hola" }] };
  it("no dice nada si todo está bien", () => {
    expect(sugerencias({ ...base, motor: "whisper", tokens: [0, 2, 4, 6, 8].map((s) => tok(s)) })).toEqual([]);
    expect(sugerencias({ ...base, motor: "parakeet", tokens: [tok(1), tok(4), tok(7)] })).toEqual([]);
  });
  it("sugiere Parakeet si hay sonido sin texto", () => {
    expect(huecosSinTexto([tok(0), tok(9)], voz)).toEqual([{ desde: 0, hasta: 9 }]);
    expect(sugerencias({ ...base, motor: "whisper", tokens: [tok(0), tok(9)] })[0]).toContain("--motor parakeet");
  });
  it("manda de vuelta a Whisper si Parakeet deja sonido sin texto", () => {
    expect(sugerencias({ ...base, motor: "parakeet", tokens: [tok(0), tok(9)] })[0]).toContain("Whisper (sin --motor)");
  });
  it("avisa de frases inventadas, crudos largos, dudas y prompt", () => {
    const tokens = [0, 2, 4, 6, 8].map((s) => tok(s));
    const inv = sugerencias({ ...base, motor: "whisper", tokens, segmentos: [{ desdeMs: 31000, texto: "CC por Antarctica Films Argentina" }] });
    expect(inv[0]).toContain("0:31");
    expect(sugerencias({ ...base, duracionS: 1200, motor: "whisper", tokens })[0]).toContain("Crudo largo");
    expect(sugerencias({ ...base, motor: "parakeet", tokens: [tok(1, 0.3), tok(4, 0.3), tok(7, 0.3)], prompt: "Odoo" })).toHaveLength(2);
    expect(sugerencias({ ...base, motor: "parakeet", tokens: [tok(1, 0.3), tok(4, 0.3), tok(7, 0.3)] })[0]).toContain('0:00 "hola"');
  });
});
