import { Suspense } from "react";
import Link from "next/link";
import { exigirSesion } from "@/lib/sesion";
import { cifrasDe, listarEstablecimientos, PERIODOS, type Periodo } from "@/lib/panel";
import { salir } from "./acciones";
import { botonPrincipal, botonSecundario, contenedor, etiqueta, tarjeta, titulo } from "./estilos";

export default function Panel({ searchParams }: PageProps<"/panel">) {
  return (
    <main className={contenedor}>
      <Suspense fallback={<p className="text-suave">Cargando…</p>}>
        <Resumen searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Resumen({ searchParams }: { searchParams: PageProps<"/panel">["searchParams"] }) {
  await exigirSesion();
  const sp = await searchParams;
  const periodo: Periodo = sp.periodo === "7" || sp.periodo === "todo" ? sp.periodo : "30";
  const lista = await listarEstablecimientos();
  const cifras = await Promise.all(lista.map((e) => cifrasDe(e.id, periodo)));

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className={etiqueta}>[ resto experience ]</p>
          <h1 className={`${titulo} text-4xl`}>panel del equipo.</h1>
        </div>
        <form action={salir}>
          <button type="submit" className={botonSecundario}>
            Salir
          </button>
        </form>
      </header>

      <nav aria-label="Periodo" className="flex flex-wrap gap-2">
        {(Object.keys(PERIODOS) as Periodo[]).map((p) => (
          <a
            key={p}
            href={`/panel?periodo=${p}`}
            aria-current={p === periodo ? "page" : undefined}
            className={
              "rounded-full border px-3.5 py-2 text-sm " +
              (p === periodo ? "border-boton bg-boton text-boton-tinta" : "border-linea bg-tarjeta")
            }
          >
            {PERIODOS[p]}
          </a>
        ))}
      </nav>

      <div className="flex items-center justify-between gap-3">
        <h2 className={`${titulo} text-2xl`}>establecimientos.</h2>
        <div className="flex flex-wrap gap-2">
          <Link href="/panel/establecimientos/importar" className={botonSecundario}>
            Cargar CSV
          </Link>
          <Link href="/panel/establecimientos/nuevo" className={botonPrincipal}>
            + Nuevo
          </Link>
        </div>
      </div>

      {lista.length === 0 && <p className="text-suave">Todavía no hay establecimientos.</p>}

      <ul className="flex flex-col gap-4">
        {lista.map((e, i) => {
          const c = cifras[i];
          return (
            <li key={e.id} className={tarjeta}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className={`${titulo} text-2xl`}>
                  {e.nombre} {!e.activo && <span className="font-sans text-sm text-error">(inactivo)</span>}
                </h3>
                <span className={etiqueta}>/{e.slug}</span>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Dato titulo="Visitas" valor={c.visitas} />
                <Dato titulo="Clics a Google" valor={c.clicGoogle} />
                <Dato titulo="Clics a comentario" valor={c.clicPrivado} />
                <Dato titulo="Comentarios" valor={c.comentarios} />
              </dl>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-suave">
                  {c.sinLeer === 0 ? "No hay comentarios sin leer." : `${c.sinLeer} comentario(s) sin leer.`}
                </p>
                <Link href={`/panel/establecimientos/${e.id}`} className={botonSecundario}>
                  Ver comentarios y editar
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Dato({ titulo, valor }: { titulo: string; valor: number }) {
  return (
    <div className="rounded-[10px] bg-[#F7E9A0] px-3 py-2 text-[#0B0B0A]">
      <dt className="font-[family-name:var(--font-resto-mono)] text-[11px] uppercase tracking-[0.08em]">{titulo}</dt>
      <dd className="font-[family-name:var(--font-resto-mono)] text-3xl font-medium tabular-nums">{valor.toLocaleString("es-CO")}</dd>
    </div>
  );
}
