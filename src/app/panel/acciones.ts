"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";
import { COLOR_HEX } from "@/lib/colores";
import { claveCorrecta, crearToken, DURACION_SEGUNDOS, exigirSesion, NOMBRE_COOKIE } from "@/lib/sesion";

export type EstadoFormulario = { error?: string; ok?: string };

export async function entrar(_: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const clave = String(datos.get("clave") ?? "");
  // Una pequeña espera hace más lento adivinar la contraseña a la fuerza.
  await new Promise((r) => setTimeout(r, 600));
  if (!clave || !claveCorrecta(clave)) return { error: "La contraseña no es correcta." };
  const c = await cookies();
  c.set(NOMBRE_COOKIE, crearToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_SEGUNDOS,
  });
  redirect("/panel");
}

export async function salir(): Promise<void> {
  const c = await cookies();
  c.delete(NOMBRE_COOKIE);
  redirect("/panel/entrar");
}

const RESERVADOS = new Set(["panel", "api", "_next", "favicon.ico"]);

function texto(datos: FormData, campo: string): string {
  return String(datos.get(campo) ?? "").trim();
}

export async function guardarEstablecimiento(_: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  await exigirSesion();
  const id = texto(datos, "id");
  const slug = texto(datos, "slug").toLowerCase();
  const nombre = texto(datos, "nombre");
  const subtitulo = texto(datos, "subtitulo");
  const enlaceGoogle = texto(datos, "enlace_google");
  const fotoUrl = texto(datos, "foto_url");
  const fotoCredito = texto(datos, "foto_credito");
  const logoUrl = texto(datos, "logo_url");
  const colorPrincipal = texto(datos, "color_principal").toUpperCase();
  const colorFondo = texto(datos, "color_fondo").toUpperCase();
  const activo = datos.get("activo") === "on";

  if (!nombre || nombre.length > 80) return { error: "Escriba el nombre (máximo 80 caracteres)." };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 60)
    return { error: "El enlace solo puede tener letras minúsculas sin tildes, números y guiones. Ej.: bruma o cafe-centro." };
  if (RESERVADOS.has(slug)) return { error: "Ese enlace está reservado. Elija otro." };
  if (subtitulo.length > 80) return { error: "El subtítulo puede tener máximo 80 caracteres." };
  if (enlaceGoogle && !/^https:\/\/\S+$/.test(enlaceGoogle))
    return { error: "El enlace de Google debe empezar con https://" };
  if (fotoUrl && !/^https:\/\/\S+$/.test(fotoUrl)) return { error: "La dirección de la foto debe empezar con https://" };
  if (logoUrl && !/^https:\/\/\S+$/.test(logoUrl)) return { error: "La dirección del logo debe empezar con https://" };
  if (!COLOR_HEX.test(colorPrincipal) || !COLOR_HEX.test(colorFondo))
    return { error: "Los colores deben tener el formato #RRGGBB. Ej.: #3A2619" };
  if (fotoCredito.length > 120) return { error: "El crédito de la foto puede tener máximo 120 caracteres." };

  const fila = {
    slug,
    nombre,
    subtitulo: subtitulo || null,
    enlace_google: enlaceGoogle || null,
    foto_url: fotoUrl || null,
    foto_credito: fotoCredito || null,
    logo_url: logoUrl || null,
    color_principal: colorPrincipal,
    color_fondo: colorFondo,
    activo,
  };

  const db = supabase().from("establecimientos");
  const { data, error } = id
    ? await db.update(fila).eq("id", id).select("id").maybeSingle()
    : await db.insert(fila).select("id").single();

  if (error) {
    if (error.code === "23505") return { error: "Ese enlace ya lo usa otro establecimiento. Elija otro." };
    console.error("No se pudo guardar el establecimiento", error);
    return { error: "No se pudo guardar. Inténtelo de nuevo." };
  }
  if (!data) return { error: "No se encontró el establecimiento." };

  revalidatePath("/panel");
  if (!id) redirect(`/panel/establecimientos/${data.id}`);
  return { ok: "Cambios guardados." };
}

export async function marcarLeido(comentarioId: string, leido: boolean): Promise<void> {
  await exigirSesion();
  const { error } = await supabase().from("comentarios").update({ leido }).eq("id", comentarioId);
  if (error) throw error;
}
