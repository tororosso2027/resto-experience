"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";
import {
  validarEstablecimiento,
  type EntradaEstablecimiento,
  type FilaEstablecimiento,
} from "@/lib/establecimiento";

const MAX_FILAS_CSV = 500;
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

function texto(datos: FormData, campo: string): string {
  return String(datos.get(campo) ?? "").trim();
}

export async function guardarEstablecimiento(_: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  await exigirSesion();
  const id = texto(datos, "id");
  const v = validarEstablecimiento({
    nombre: texto(datos, "nombre"),
    slug: texto(datos, "slug"),
    subtitulo: texto(datos, "subtitulo"),
    enlace_google: texto(datos, "enlace_google"),
    foto_url: texto(datos, "foto_url"),
    foto_credito: texto(datos, "foto_credito"),
    logo_url: texto(datos, "logo_url"),
    color_principal: texto(datos, "color_principal"),
    color_fondo: texto(datos, "color_fondo"),
    activo: datos.get("activo") === "on",
  });
  if ("error" in v) return { error: v.error };
  const fila = v.fila;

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

export type ResultadoImportacion = {
  creados: number;
  actualizados: number;
  errores: { fila: number; error: string }[];
};

/**
 * Carga masiva desde CSV. Valida cada fila con las mismas reglas del formulario.
 * Si el enlace ya existe, actualiza ese establecimiento; si no, lo crea. Las filas con error no se guardan.
 */
export async function importarEstablecimientos(
  entradas: (EntradaEstablecimiento & { fila: number })[],
): Promise<ResultadoImportacion | { error: string }> {
  await exigirSesion();
  if (!Array.isArray(entradas) || entradas.length === 0) return { error: "El archivo no tiene filas para importar." };
  if (entradas.length > MAX_FILAS_CSV) return { error: `El archivo tiene más de ${MAX_FILAS_CSV} filas. Divídalo en partes.` };

  // Traer los establecimientos que ya existen con esos enlaces.
  const enlaces = [...new Set(entradas.map((e) => String(e.slug ?? "").trim().toLowerCase()).filter(Boolean))];
  const { data: existentes, error: e1 } = await supabase()
    .from("establecimientos")
    .select("slug, nombre, subtitulo, enlace_google, foto_url, foto_credito, logo_url, color_principal, color_fondo, activo")
    .in("slug", enlaces);
  if (e1) {
    console.error("No se pudo revisar los enlaces existentes", e1);
    return { error: "No se pudo importar. Inténtelo de nuevo." };
  }
  const actuales = new Map((existentes ?? []).map((x) => [x.slug as string, x]));

  const errores: ResultadoImportacion["errores"] = [];
  const validas: FilaEstablecimiento[] = [];
  const vistos = new Set<string>();
  for (const e of entradas) {
    // Si el establecimiento ya existe, las celdas vacías conservan el dato que ya tenía.
    const actual = actuales.get(String(e.slug ?? "").trim().toLowerCase());
    const conservar = (nuevo: string | undefined, viejo: string | null | undefined) =>
      nuevo && nuevo.trim() ? nuevo : (viejo ?? "");
    const combinada: EntradaEstablecimiento = actual
      ? {
          ...e,
          nombre: conservar(e.nombre, actual.nombre),
          subtitulo: conservar(e.subtitulo, actual.subtitulo),
          enlace_google: conservar(e.enlace_google, actual.enlace_google),
          foto_url: conservar(e.foto_url, actual.foto_url),
          foto_credito: conservar(e.foto_credito, actual.foto_credito),
          logo_url: conservar(e.logo_url, actual.logo_url),
          color_principal: conservar(e.color_principal, actual.color_principal),
          color_fondo: conservar(e.color_fondo, actual.color_fondo),
          activo: e.activo ?? actual.activo,
        }
      : e;
    const v = validarEstablecimiento(combinada);
    if ("error" in v) errores.push({ fila: e.fila, error: v.error });
    else if (vistos.has(v.fila.slug)) errores.push({ fila: e.fila, error: `El enlace "${v.fila.slug}" está repetido en el archivo.` });
    else {
      vistos.add(v.fila.slug);
      validas.push(v.fila);
    }
  }
  if (validas.length === 0) return { creados: 0, actualizados: 0, errores };

  const { error: e2 } = await supabase().from("establecimientos").upsert(validas, { onConflict: "slug" });
  if (e2) {
    console.error("No se pudo importar", e2);
    return { error: "No se pudo importar. Inténtelo de nuevo." };
  }

  revalidatePath("/panel");
  const actualizados = validas.filter((v) => actuales.has(v.slug)).length;
  return { creados: validas.length - actualizados, actualizados, errores };
}
