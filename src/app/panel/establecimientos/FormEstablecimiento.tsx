"use client";

import { startTransition, useActionState } from "react";
import { guardarEstablecimiento, type EstadoFormulario } from "../acciones";
import { botonPrincipal, campo } from "../estilos";
import type { EstablecimientoCompleto } from "@/lib/panel";

export default function FormEstablecimiento({ est }: { est?: EstablecimientoCompleto }) {
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(guardarEstablecimiento, {});
  return (
    <form
      className="flex flex-col gap-4"
      // Se envía a mano para que el formulario NO se borre si hay un error y la persona solo deba corregir.
      onSubmit={(e) => {
        e.preventDefault();
        const datos = new FormData(e.currentTarget);
        startTransition(() => accion(datos));
      }}
    >
      {est && <input type="hidden" name="id" value={est.id} />}
      <Campo etiqueta="Nombre" ayuda="Como aparece en la página. Ej.: BRUMA">
        <input name="nombre" required maxLength={80} defaultValue={est?.nombre} className={campo} />
      </Campo>
      <Campo etiqueta="Enlace de la página" ayuda="Parte final de la dirección: letras minúsculas sin tildes, números y guiones. Ej.: bruma. Si lo cambia, los QR viejos dejan de funcionar.">
        <input name="slug" required maxLength={60} defaultValue={est?.slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" className={campo} />
      </Campo>
      <Campo etiqueta="Subtítulo (opcional)" ayuda="Ej.: Café de especialidad">
        <input name="subtitulo" maxLength={80} defaultValue={est?.subtitulo ?? ""} className={campo} />
      </Campo>
      <Campo etiqueta="Enlace para dejar reseña en Google" ayuda="Lo encuentra en el Perfil de Empresa de Google > Pedir reseñas. Debe empezar con https://">
        <input name="enlace_google" type="url" defaultValue={est?.enlace_google ?? ""} className={campo} />
      </Campo>
      <Campo etiqueta="Dirección de la foto (opcional)" ayuda="Enlace https:// a una foto con licencia libre (Unsplash o Pexels) o propia del establecimiento.">
        <input name="foto_url" type="url" defaultValue={est?.foto_url ?? ""} className={campo} />
      </Campo>
      <Campo etiqueta="Crédito de la foto (opcional)" ayuda="Ej.: Foto de Ana Pérez en Unsplash">
        <input name="foto_credito" maxLength={120} defaultValue={est?.foto_credito ?? ""} className={campo} />
      </Campo>
      <Campo etiqueta="Dirección del logo (opcional)" ayuda="Enlace https:// a una imagen PNG o SVG, de preferencia con fondo transparente. Si lo deja vacío, se muestra el nombre.">
        <input name="logo_url" type="url" defaultValue={est?.logo_url ?? ""} className={campo} />
      </Campo>
      <div className="grid grid-cols-2 gap-4">
        <Campo etiqueta="Color principal" ayuda="Botones y detalles.">
          <input name="color_principal" type="color" defaultValue={est?.color_principal ?? "#3A2619"} className={`${campo} h-11 p-1`} />
        </Campo>
        <Campo etiqueta="Color de fondo" ayuda="Fondo de la página.">
          <input name="color_fondo" type="color" defaultValue={est?.color_fondo ?? "#F4EDE2"} className={`${campo} h-11 p-1`} />
        </Campo>
      </div>
      <label className="flex min-h-11 items-center gap-3">
        <input name="activo" type="checkbox" defaultChecked={est ? est.activo : true} className="h-5 w-5 accent-[#3a2619]" />
        <span>Activo (si lo desmarca, la página del establecimiento deja de abrir)</span>
      </label>
      <p role="alert" className={`min-h-[1.2em] text-sm ${estado.error ? "text-error" : "text-tierra"}`}>
        {estado.error ?? estado.ok}
      </p>
      <button type="submit" disabled={enviando} className={botonPrincipal}>
        {enviando ? "Guardando…" : est ? "GUARDAR CAMBIOS" : "CREAR ESTABLECIMIENTO"}
      </button>
    </form>
  );
}

function Campo({ etiqueta, ayuda, children }: { etiqueta: string; ayuda: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="font-medium">{etiqueta}</span>
      {children}
      <span className="text-xs text-suave">{ayuda}</span>
    </label>
  );
}
