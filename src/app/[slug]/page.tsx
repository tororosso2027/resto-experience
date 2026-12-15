import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buscarEstablecimiento, listarCategorias } from "@/lib/datos";
import Experiencia from "./Experiencia";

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
  return <Experiencia est={est} categorias={categorias} />;
}

function Cargando() {
  return <main className="mx-auto min-h-svh w-full max-w-[440px] bg-fondo" aria-busy="true" />;
}
