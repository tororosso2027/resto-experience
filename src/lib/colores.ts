// Convierte los dos colores de marca de un establecimiento en la paleta completa de su página.
// Calcula el color del texto según el contraste, para que siempre se pueda leer.

import { COLOR_HEX } from "./establecimiento";
export { COLOR_HEX };

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminancia(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: string, b: string): number {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

const OSCURO = "#2B1D14";
const CLARO = "#FBF7F0";

/** Texto legible sobre un color: oscuro o claro, el que tenga más contraste. */
export function textoSobre(fondo: string): string {
  return contraste(fondo, OSCURO) >= contraste(fondo, CLARO) ? OSCURO : CLARO;
}

export function paleta(principal: string, fondo: string): Record<string, string> {
  const p = COLOR_HEX.test(principal) ? principal : "#3A2619";
  const f = COLOR_HEX.test(fondo) ? fondo : "#F4EDE2";
  const tinta = textoSobre(f);
  return {
    "--fondo": f,
    "--tinta": tinta,
    "--suave": `color-mix(in srgb, ${tinta} 72%, ${f})`,
    "--tarjeta": `color-mix(in srgb, ${f} 82%, ${tinta === OSCURO ? "#ffffff" : "#000000"})`,
    "--linea": `color-mix(in srgb, ${tinta} 18%, ${f})`,
    "--boton": p,
    "--boton-tinta": textoSobre(p),
    "--tierra": p,
  };
}
