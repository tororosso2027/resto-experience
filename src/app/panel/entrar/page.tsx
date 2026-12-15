import { contenedor, etiqueta, titulo } from "../estilos";
import FormEntrar from "./FormEntrar";

export default function Entrar() {
  return (
    <main className={`${contenedor} max-w-[440px] justify-center`}>
      <p className={etiqueta}>[ resto experience ]</p>
      <h1 className={`${titulo} text-4xl leading-tight`}>panel del equipo.</h1>
      <p className="text-suave">Escriba la contraseña del equipo para entrar.</p>
      <FormEntrar />
    </main>
  );
}
