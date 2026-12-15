import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Panel del equipo · RESTO Experience",
  robots: { index: false, follow: false },
};

export default function LayoutPanel({ children }: LayoutProps<"/panel">) {
  return children;
}
