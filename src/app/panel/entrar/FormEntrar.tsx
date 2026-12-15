"use client";

import { useActionState } from "react";
import { entrar, type EstadoFormulario } from "../acciones";
import { botonPrincipal, campo } from "../estilos";

export default function FormEntrar() {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(entrar, {});
  return (
    <form action={accion} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm text-suave">
        Contraseña
        <input name="clave" type="password" autoComplete="current-password" required className={campo} />
      </label>
      <p role="alert" className="min-h-[1.2em] text-sm text-error">
        {estado.error}
      </p>
      <button type="submit" disabled={enviando} className={botonPrincipal}>
        {enviando ? "Entrando…" : "ENTRAR"}
      </button>
    </form>
  );
}
