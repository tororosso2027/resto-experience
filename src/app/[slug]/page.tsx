import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buscarEstablecimiento, listarCategorias } from "@/lib/datos";
import Experiencia from "./Experiencia";
import { paleta } from "@/lib/colores";

export const metadata: Metadata = {
  title: "Comparta su experiencia",
  robots: { index: false, follow: false },
};

// Página que abre el cliente desde el NFC/QR: /bruma, /otro-local, etc.
export default function PaginaEstablecimiento({ params }: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Contenido params={params} />
    </Suspense>
  );
}

async function Contenido({ params }: { params: PageProps<"/[slug]">["params"] }) {
  const { slug } = await params;
  const [est, categorias] = await Promise.all([buscarEstablecimiento(slug), listarCategorias()]);
  if (!est) notFound();
  // Los colores de marca del establecimiento se aplican a toda su página.
  return (
    <div
      style={paleta(est.color_principal, est.color_fondo) as React.CSSProperties}
      className="flex min-h-svh flex-col bg-[color-mix(in_srgb,var(--fondo)_88%,var(--tinta))]"
    >
      <Experiencia est={est} categorias={categorias} />
    </div>
  );
}

function Cargando() {
  return <main className="mx-auto min-h-svh w-full max-w-[440px] bg-fondo" aria-busy="true" />;
}
