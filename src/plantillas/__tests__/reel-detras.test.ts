import { describe, expect, it } from "vitest";
import {
  duracionReelDetras,
  framesToma,
  inicioInserto,
  tramosVozEnOff,
  type TomaDetras,
} from "../ReelDetras/ReelDetras";

const voz = (desdeS: number, rampaEntrada?: boolean) => ({ src: "voz.mp4", desdeS, rampaEntrada });
const toma = (desdeS: number, hastaS: number, extra: Partial<TomaDetras> = {}): TomaDetras => ({
  src: "a.mp4",
  desdeS,
  hastaS,
  ...extra,
});

describe("ReelDetras", () => {
  it("cuenta los cuadros de cada toma y la placa (0 = sin placa)", () => {
    expect(framesToma(toma(1, 2))).toBe(30);
    expect(framesToma(toma(0, 8, { velocidad: 8 }))).toBe(30);
    const placa = { durS: 0, logo: "l.png", fondo: "#fff", fuente: "Inter" };
    expect(duracionReelDetras({ tomas: [toma(0, 1), toma(0, 2)], placa })).toBe(90);
  });

  it("une en un solo audio las tomas seguidas de una misma frase de voz en off", () => {
    const tomas = [
      toma(0, 1), // con su propio audio: no es voz en off
      toma(0, 1, { voz: voz(10) }), // arranca una frase
      toma(5, 6, { voz: voz(11, false) }), // la misma frase sigue con otro insert
      toma(2, 2.5, { voz: voz(20) }), // otra frase (corte de voz)
      toma(0, 1, { voz: voz(30, false) }), // sigue, aunque la anterior no sea voz en off no aplica: sí lo es
    ];
    expect(tramosVozEnOff(tomas)).toEqual([
      { i: 1, cuadros: 60 },
      { i: 3, cuadros: 45 },
    ]);
  });

  it("no une una toma de voz en off con una toma anterior sin voz en off", () => {
    expect(tramosVozEnOff([toma(0, 1), toma(0, 1, { voz: voz(3, false) })])).toEqual([{ i: 1, cuadros: 30 }]);
  });

  it("ubica cada inserto en el cuadro de su ancla, dentro de la toma que la contiene", () => {
    const tomas = [toma(13, 15, { src: "b.mp4" }), toma(3, 6), toma(10, 12)];
    expect(inicioInserto(tomas, { src: "b.mp4", s: 13 })).toBe(0);
    expect(inicioInserto(tomas, { src: "a.mp4", s: 4 })).toBe(60 + 30);
    expect(inicioInserto(tomas, { src: "a.mp4", s: 11.5 })).toBe(150 + 45);
    expect(() => inicioInserto(tomas, { src: "a.mp4", s: 8 })).toThrow();
  });
});
