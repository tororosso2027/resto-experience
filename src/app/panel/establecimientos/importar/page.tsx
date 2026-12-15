import { Suspense } from "react";
import Link from "next/link";
import { exigirSesion } from "@/lib/sesion";
import { contenedor, titulo } from "../../estilos";
import Importador from "./Importador";

export default function Importar() {
  return (
    <main className={contenedor}>
      <Link href="/panel" className="text-suave">
        ← Volver al panel
      </Link>
      <h1 className={`${titulo} text-3xl`}>cargar establecimientos.</h1>
      <Suspense fallback={<p className="text-suave">Cargando…</p>}>
        <Protegido />
      </Suspense>
    </main>
  );
}

async function Protegido() {
  await exigirSesion();
  return <Importador />;
}
