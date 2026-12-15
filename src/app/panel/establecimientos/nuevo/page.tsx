import { Suspense } from "react";
import Link from "next/link";
import { exigirSesion } from "@/lib/sesion";
import { contenedor, tarjeta } from "../../estilos";
import FormEstablecimiento from "../FormEstablecimiento";

export default function Nuevo() {
  return (
    <main className={contenedor}>
      <Link href="/panel" className="text-suave">
        ← Volver al panel
      </Link>
      <h1 className="font-serif text-3xl font-semibold">Nuevo establecimiento</h1>
      <Suspense fallback={<p className="text-suave">Cargando…</p>}>
        <Protegido />
      </Suspense>
    </main>
  );
}

async function Protegido() {
  await exigirSesion();
  return (
    <section className={tarjeta}>
      <FormEstablecimiento />
    </section>
  );
}
