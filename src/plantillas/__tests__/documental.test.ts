import { describe, expect, it } from "vitest";
import { armarLinea, duracionDocumental, volumenMusica, type DocumentalProps } from "../Documental/calculos";

const p: DocumentalProps = {
  tomas: [
    { id: "a", src: "a.mp4", desdeS: 10, hastaS: 14 }, // 120 cuadros
    { id: "b", src: "b.mp4", desdeS: 0, hastaS: 4, entrada: "fundido", entradaS: 1, voz: true }, // se encima 30
    { id: "c", src: "c.mp4", desdeS: 0, hastaS: 2, entrada: "negro", entradaS: 0.5 },
  ],
  insertos: [
    { src: "i.mp4", desdeS: 0, hastaS: 1, toma: "b", aS: 2 },
    { src: "j.mp4", desdeS: 0, hastaS: 10, toma: "c", aS: 1 }, // se recorta al final
  ],
  musica: { src: "m.mp3", volumen: 0.5, bajoVoz: 0.1, salidaS: 1 },
};

describe("Documental · línea de tiempo", () => {
  const { tomas, insertos, total } = armarLinea(p);
  it("el fundido encadenado encima las tomas y el negro no", () => {
    expect(tomas.map((t) => t.desde)).toEqual([0, 90, 210]);
    expect(total).toBe(270);
    expect(duracionDocumental(p)).toBe(270);
  });
  it("la toma anterior sabe cuánto dura su salida", () => {
    expect(tomas[0].fundeSalida).toBe(30);
    expect(tomas[1].salidaNegro).toBe(15);
    expect(tomas[2].fundeEntrada).toBe(15);
  });
  it("los insertos se anclan al segundo del proxy de su toma y no pasan del final", () => {
    expect(insertos[0].desde).toBe(150);
    expect(insertos[0].dura).toBe(30);
    expect(insertos[1].desde).toBe(240);
    expect(insertos[1].dura).toBe(30);
  });
  it("la música baja bajo la voz y vuelve a subir", () => {
    expect(volumenMusica(60, p, tomas, total)).toBeCloseTo(0.5);
    expect(volumenMusica(150, p, tomas, total)).toBeCloseTo(0.1);
    expect(volumenMusica(total, p, tomas, total)).toBe(0);
  });
  it("un inserto con una toma inexistente avisa", () => {
    expect(() => armarLinea({ ...p, insertos: [{ src: "x.mp4", desdeS: 0, hastaS: 1, toma: "zz" }] })).toThrow();
  });
});
