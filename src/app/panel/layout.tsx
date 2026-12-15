import type { Metadata } from "next";
import { Geist_Mono, Instrument_Sans, Instrument_Serif, Inter_Tight } from "next/font/google";
import LogoResto from "./LogoResto";

// Tipografías del brandbook de RESTO Studio (v1.0).
const display = Instrument_Sans({ variable: "--font-resto-display", subsets: ["latin"], weight: ["700"] });
const editorial = Instrument_Serif({ variable: "--font-resto-editorial", subsets: ["latin"], weight: "400", style: "italic" });
const funcional = Inter_Tight({ variable: "--font-resto-texto", subsets: ["latin"], weight: ["400", "500", "600"] });
const datos = Geist_Mono({ variable: "--font-resto-mono", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: "panel del equipo · resto. estudio creativo",
  robots: { index: false, follow: false },
};

// Colores del brandbook: Negro Resto, Blanco Hueso, Arena (líneas), Amarillo Punto (solo el punto del logo), Vino (errores).
const marcaResto = {
  "--fondo": "#F3EEE4",
  "--tarjeta": "#FAF7F0",
  "--tinta": "#0B0B0A",
  "--suave": "#4D4840",
  "--linea": "#CFC6B4",
  "--boton": "#0B0B0A",
  "--boton-tinta": "#F3EEE4",
  "--tierra": "#0B0B0A",
  "--error": "#5E1A2B",
  "--font-titulos": "var(--font-resto-display)",
  "--font-texto": "var(--font-resto-texto)",
} as React.CSSProperties;

export default function LayoutPanel({ children }: LayoutProps<"/panel">) {
  return (
    <div
      style={marcaResto}
      className={`${display.variable} ${editorial.variable} ${funcional.variable} ${datos.variable} flex min-h-svh flex-col bg-fondo font-sans text-tinta`}
    >
      <header className="bg-[#0B0B0A] px-5 py-4 sm:px-8">
        <div className="mx-auto w-full max-w-[760px]">
          <LogoResto />
        </div>
      </header>
      {children}
    </div>
  );
}
