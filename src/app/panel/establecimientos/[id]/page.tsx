import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { exigirSesion } from "@/lib/sesion";
import { listarCategorias } from "@/lib/datos";
import { comentariosDe, obtenerEstablecimiento } from "@/lib/panel";
import { fechaHora } from "@/lib/formato";
import { contenedor, tarjeta, titulo } from "../../estilos";
import FormEstablecimiento from "../FormEstablecimiento";
import ListaComentarios from "./ListaComentarios";

export default function Detalle({ params, searchParams }: PageProps<"/panel/establecimientos/[id]">) {
  return (
    <main className={contenedor}>
      <Link href="/panel" className="text-suave">
        ← Volver al panel
      </Link>
      <Suspense fallback={<p className="text-suave">Cargando…</p>}>
        <Contenido params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Contenido({
  params,
  searchParams,
}: {
  params: PageProps<"/panel/establecimientos/[id]">["params"];
  searchParams: PageProps<"/panel/establecimientos/[id]">["searchParams"];
}) {
  await exigirSesion();
  const { id } = await params;
  const sp = await searchParams;
  const soloSinLeer = sp.ver !== "todos";
  const est = await obtenerEstablecimiento(id);
  if (!est) notFound();
  const [comentarios, categorias] = await Promise.all([comentariosDe(est.id, soloSinLeer), listarCategorias()]);
  const host = (await headers()).get("host") ?? "";
  const direccion = `${host.startsWith("localhost") ? "http" : "https"}://${host}/${est.slug}`;
  const nombres = Object.fromEntries(categorias.map((c) => [c.id, c.nombre]));

  return (
    <>
      <h1 className={`${titulo} text-3xl`}>{est.nombre}</h1>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className={`${titulo} text-2xl`}>comentarios privados.</h2>
          <nav className="flex gap-2 text-sm" aria-label="Filtro de comentarios">
            <a
              href={`/panel/establecimientos/${est.id}`}
              aria-current={soloSinLeer ? "page" : undefined}
              className={`rounded-full border px-3.5 py-2 ${soloSinLeer ? "border-boton bg-boton text-boton-tinta" : "border-linea bg-tarjeta"}`}
            >
              Sin leer
            </a>
            <a
              href={`/panel/establecimientos/${est.id}?ver=todos`}
              aria-current={!soloSinLeer ? "page" : undefined}
              className={`rounded-full border px-3.5 py-2 ${!soloSinLeer ? "border-boton bg-boton text-boton-tinta" : "border-linea bg-tarjeta"}`}
            >
              Todos
            </a>
          </nav>
        </div>
        <ListaComentarios
          key={soloSinLeer ? "sin-leer" : "todos"}
          comentarios={comentarios.map((c) => ({
            id: c.id,
            leido: c.leido,
            texto: c.texto,
            fecha: fechaHora(c.creado_en),
            categorias: c.categorias.map((n) => nombres[n] ?? `Categoría ${n}`),
          }))}
          vacio={soloSinLeer ? "No hay comentarios sin leer." : "Todavía no hay comentarios."}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className={`${titulo} text-2xl`}>datos del establecimiento.</h2>
        <p className="text-sm text-suave">
          Dirección para el NFC/QR:{" "}
          <a href={`/${est.slug}`} target="_blank" className="break-all font-[family-name:var(--font-resto-mono)] text-tinta underline">
            {direccion}
          </a>
        </p>
        <div className={tarjeta}>
          <FormEstablecimiento est={est} />
        </div>
      </section>
    </>
  );
}
