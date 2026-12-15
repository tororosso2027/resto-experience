import { contenedor } from "../estilos";
import FormEntrar from "./FormEntrar";

export default function Entrar() {
  return (
    <main className={`${contenedor} max-w-[440px] justify-center`}>
      <p className="font-serif text-2xl font-semibold tracking-[0.12em]">RESTO</p>
      <h1 className="font-serif text-4xl font-semibold leading-tight">Panel del equipo</h1>
      <p className="text-suave">Escriba la contraseña del equipo para entrar.</p>
      <FormEntrar />
    </main>
  );
}
