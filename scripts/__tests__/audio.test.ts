import { describe, expect, it } from "vitest";
import {
  avisosDeUso,
  elegirTramo,
  fuenteDeUrl,
  idDeUrlPixabay,
  leerAccesoDirecto,
  leerNombrePixabay,
  puntajeEfecto,
  terminosDeBusqueda,
  tramosDeVoz,
  expresionDucking,
  openverseSirve,
  resumirOpenverse,
  // @ts-expect-error módulo .mjs sin tipos
} from "../audio/biblioteca.mjs";

describe("leerNombrePixabay", () => {
  it("saca autor, título e id del nombre que pone Pixabay", () => {
    expect(leerNombrePixabay("alexgrohl-sad-soul-chasing-a-feeling-185750.mp3")).toEqual({
      fuente: "pixabay",
      idFuente: "185750",
      autor: "alexgrohl",
      titulo: "Sad Soul Chasing A Feeling",
    });
    expect(leerNombrePixabay("lexin_music-cinematic-epic-344117.mp3")?.autor).toBe("lexin music");
  });
  it("devuelve null si el nombre no tiene esa forma", () => {
    expect(leerNombrePixabay("mi tema.mp3")).toBeNull();
    expect(leerNombrePixabay("tema-final.mp3")).toBeNull();
  });
});

describe("links", () => {
  it("lee la URL de un acceso directo .url de Windows", () => {
    expect(leerAccesoDirecto("[InternetShortcut]\r\nURL=https://pixabay.com/music/beats-chill-185750/\r\n")).toBe(
      "https://pixabay.com/music/beats-chill-185750/",
    );
  });
  it("id y fuente desde la URL", () => {
    expect(idDeUrlPixabay("https://pixabay.com/music/beats-chill-185750/")).toBe("185750");
    expect(idDeUrlPixabay("https://pixabay.com/sound-effects/whoosh-6316/?x=1")).toBe("6316");
    expect(fuenteDeUrl("https://freesound.org/people/x/sounds/1/")).toBe("freesound");
    expect(fuenteDeUrl("https://ejemplo.com")).toBe("otra");
  });
});

describe("elegirTramo", () => {
  it("por defecto termina con el final real del tema (sin correrse al compás)", () => {
    const t = elegirTramo({ duracionTema: 120, duracion: 30, compases: [0, 88.5, 90.4, 92.3] });
    expect(t).toMatchObject({ desde: 90, hasta: 120, recortaFinal: false });
  });
  it("desde un segundo: se corre al compás más cercano sin pasarse del final", () => {
    expect(elegirTramo({ duracionTema: 120, duracion: 30, modo: 41, compases: [38.2, 40.1, 42.6] }).desde).toBe(40.1);
    expect(elegirTramo({ duracionTema: 120, duracion: 30, modo: 89, compases: [88.5, 90.4] }).desde).toBe(88.5);
  });
  it("modo inicio y desde un segundo", () => {
    expect(elegirTramo({ duracionTema: 120, duracion: 30, modo: "inicio" })).toMatchObject({ desde: 0, hasta: 30, recortaFinal: true });
    expect(elegirTramo({ duracionTema: 120, duracion: 30, modo: 40 }).desde).toBe(40);
    expect(elegirTramo({ duracionTema: 120, duracion: 30, modo: 100 }).desde).toBe(90);
  });
  it("tema más corto que el video", () => {
    expect(elegirTramo({ duracionTema: 20, duracion: 30 })).toMatchObject({ desde: 0, hasta: 20, corto: true });
  });
});

describe("avisosDeUso", () => {
  const entrada = {
    usos: [
      { trabajo: "2026-11-01_volto_ep1", fecha: "2026-11-01" },
      { trabajo: "2026-11-20_cei_placas", fecha: "2026-11-20" },
      { trabajo: "2026-01-01_rastro_vieja", fecha: "2026-01-01" },
      { trabajo: "2026-12-01_volto_prueba", fecha: "2026-12-01", prueba: true },
    ],
  };
  it("avisa si ya se usó para el mismo cliente o hace poco", () => {
    const a = avisosDeUso(entrada, "2026-12-04_volto_ep3", new Date("2026-12-04"));
    expect(a).toHaveLength(2);
    expect(a[0]).toContain("volto");
    expect(a[1]).toContain("cei");
  });
  it("no avisa por el mismo trabajo", () => {
    expect(avisosDeUso(entrada, "2026-11-01_volto_ep1", new Date("2026-12-04"))).toHaveLength(1);
  });
});

describe("búsqueda de efectos", () => {
  const efectos = [
    { nombre: "WHOOSH Fast Airy 01", carpeta: "Sonniss / Transitions" },
    { nombre: "Door Wood Close", carpeta: "Foley / Doors" },
    { nombre: "Impact Metal Heavy", carpeta: "Hits" },
  ];
  it("acepta castellano y prioriza coincidencias en el nombre", () => {
    const g = terminosDeBusqueda("transición");
    expect(puntajeEfecto(efectos[0], g)).toBe(3);
    expect(puntajeEfecto(efectos[1], terminosDeBusqueda("puerta madera"))).toBe(6);
    expect(puntajeEfecto(efectos[2], terminosDeBusqueda("golpe"))).toBe(3);
  });
  it("todas las palabras tienen que aparecer", () => {
    expect(puntajeEfecto(efectos[1], terminosDeBusqueda("puerta metal"))).toBe(0);
  });
  it("no confunde palabras que contienen el término", () => {
    expect(puntajeEfecto({ nombre: "Chit chat", carpeta: "" }, terminosDeBusqueda("hit"))).toBe(0);
  });
});

describe("ducking", () => {
  it("tramos de voz = lo que no es silencio", () => {
    expect(tramosDeVoz([0, 5], [2, 7], 10)).toEqual([
      [2, 5],
      [7, 10],
    ]);
    expect(tramosDeVoz([3], [], 10)).toEqual([[0, 3]]);
    expect(tramosDeVoz([], [], 4)).toEqual([[0, 4]]);
  });
  it("expresión de volumen: baja en la voz y sube lejos de ella", () => {
    const ex = expresionDucking([[2, 5]], -16, 10, 0.3);
    const evaluar = (t: number) => {
      const d = Math.max(Math.max(2 - t, t - 5), 0);
      return 20 * Math.log10(Math.pow(10, (-16 + 10 * Math.min(d / 0.3, 1)) / 20));
    };
    expect(ex).toContain("max(max(2-t,t-5),0)");
    expect(evaluar(3)).toBeCloseTo(-16);
    expect(evaluar(8)).toBeCloseTo(-6);
    expect(expresionDucking([], -16)).toBe("0.50119");
  });
});

describe("Openverse", () => {
  const cc0 = { id: "a", title: "Door", license: "cc0", license_version: "1.0", source: "freesound", provider: "freesound", url: "https://x.org/a.mp3", duration: 1396 };
  it("acepta solo CC0, nunca Jamendo ni contenido adulto", () => {
    expect(openverseSirve(cc0)).toBe(true);
    for (const license of ["by", "by-nc", "by-sa", "pdm", undefined]) expect(openverseSirve({ ...cc0, license })).toBe(false);
    expect(openverseSirve({ ...cc0, source: "jamendo" })).toBe(false);
    expect(openverseSirve({ ...cc0, provider: "jamendo" })).toBe(false);
    expect(openverseSirve({ ...cc0, mature: true })).toBe(false);
    expect(openverseSirve({ ...cc0, url: "http://x.org/a.mp3" })).toBe(false);
  });
  it("pasa la duración de milisegundos a segundos y arma la licencia", () => {
    const r = resumirOpenverse(cc0);
    expect(r.duracionSeg).toBe(1.4);
    expect(r.licencia).toContain("CC0 1.0");
  });
});
