// Línea de tiempo del documental familiar: ningún corte entre tramos de la misma persona queda a la vista
// (siempre lo tapa un inserto) y ningún inserto se pasa a la persona siguiente. Con LINEA=1 imprime la línea (para el guion).
import { describe, expect, it } from "vitest";
import { composiciones } from "../composiciones";
import { armarLinea, type DocumentalProps } from "../../../plantillas/Documental/calculos";

const l = armarLinea(composiciones[0].defaultProps as DocumentalProps);
const s = (f: number) => `${Math.floor(f / 1800)}:${((f / 30) % 60).toFixed(1).padStart(4, "0")}`;

describe("produ-familiar · documental", () => {
  it("los cortes dentro de un testimonio van tapados por un inserto", () => {
    const sinTapar: string[] = [];
    for (let k = 1; k < l.tomas.length; k++) {
      const a = l.tomas[k - 1];
      const b = l.tomas[k];
      if (a.src !== b.src || b.entrada !== "corte" || !a.id) continue;
      if (!l.insertos.some((i) => i.desde <= b.desde - 10 && i.desde + i.dura >= b.desde + 10)) sinTapar.push(`${b.id} ${s(b.desde)}`);
    }
    expect(sinTapar).toEqual([]);
  });
  it("ningún inserto se pasa a la persona siguiente", () => {
    const pasados = l.insertos.filter((i) => {
      const k = l.tomas.findIndex((t) => t.id === i.toma);
      let u = k;
      while (l.tomas[u + 1] && l.tomas[u + 1].src === l.tomas[k].src) u++;
      return i.desde + i.dura > l.tomas[u].desde + l.tomas[u].dura;
    });
    expect(pasados.map((i) => `${i.toma} ${i.src}`)).toEqual([]);
  });
  it("imprime la línea", () => {
    if (process.env.LINEA) {
      const f: string[] = [`TOTAL ${s(l.total)} (${l.total} cuadros)`];
      for (const t of l.tomas) f.push(`${s(t.desde)} ${s(t.desde + t.dura)} ${(t.id ?? "ap").padEnd(9)} ${t.src.split("/").pop()} ${t.desdeS}-${t.hastaS} ${t.entrada}`);
      f.push("INSERTOS");
      for (const i of l.insertos) f.push(`${s(i.desde)} ${s(i.desde + i.dura)} ${i.toma} ${i.src.split("/").pop()}`);
      console.log(f.join("\n"));
    }
    expect(l.total).toBeGreaterThan(0);
  });
});
