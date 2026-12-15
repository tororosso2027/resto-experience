import "server-only";
import { supabase } from "./supabase";

export type Establecimiento = {
  id: string;
  slug: string;
  nombre: string;
  subtitulo: string | null;
  enlace_google: string | null;
  foto_url: string | null;
  foto_credito: string | null;
  logo_url: string | null;
  color_principal: string;
  color_fondo: string;
};

export type Categoria = { id: number; nombre: string };

export const TIPOS_EVENTO = ["visita", "clic_google", "clic_privado"] as const;
export type TipoEvento = (typeof TIPOS_EVENTO)[number];

/** Busca un establecimiento activo por la parte final de su enlace (ej. "bruma"). */
export async function buscarEstablecimiento(slug: string): Promise<Establecimiento | null> {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null;
  const { data, error } = await supabase()
    .from("establecimientos")
    .select("id, slug, nombre, subtitulo, enlace_google, foto_url, foto_credito, logo_url, color_principal, color_fondo")
    .eq("slug", slug)
    .eq("activo", true)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function listarCategorias(): Promise<Categoria[]> {
  const { data, error } = await supabase()
    .from("categorias")
    .select("id, nombre")
    .order("orden");
  if (error) throw error;
  return data ?? [];
}
