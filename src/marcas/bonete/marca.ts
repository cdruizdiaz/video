import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { Easing } from "remotion";
import type { Marca } from "../tipos";

// Identidad de Bonete ("Tu salón en la nube"). Fuente: material del cliente en Clientes/Bonete (2026-11-18):
// "PaletaCromática.pdf" (rojo #f1343c, azul #3754f1, blanco), "Recurso 8.svg" (logo vectorial en azul con el
// triángulo rojo y su eco en contorno) y "LogoySlogan-13.png" (logo + eslogan en blanco).
// Piezas vectoriales del logo en ./logo.ts. Sin manual de tipografía: el eslogan se usa recortado del PNG
// (eslogan-mascara.png) y, para textos sueltos, Montserrat (geométrica, como el eslogan) — confirmar con el cliente.
const { fontFamily: montserrat } = loadMontserrat("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin"],
});

export const BONETE_ROJO = "#f1343c";
export const BONETE_AZUL = "#3754f1";
export const BONETE_BLANCO = "#ffffff";

export const bonete: Marca = {
  id: "bonete",
  firma: "bonete.",
  fuente: montserrat,
  colores: {
    fondo: BONETE_BLANCO,
    tinta: BONETE_AZUL,
    tintaSuave: BONETE_AZUL,
    oscuro: BONETE_AZUL,
    claro: BONETE_BLANCO,
    acento: BONETE_ROJO,
  },
  ease: Easing.bezier(0.16, 1, 0.3, 1),
  margen: 90,
  logo: "marcas/bonete/logo-eslogan-blanco.png", // logo + eslogan en blanco (el triángulo, rojo), fondo transparente
  logoFiltroSobreClaro: "none", // mejor usar las piezas de logo.ts con el color que haga falta
  logoFiltroSobreOscuro: "none",
};
