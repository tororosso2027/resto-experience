import "server-only";
import { supabase } from "./supabase";

export type EstablecimientoCompleto = {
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
  activo: boolean;
  creado_en: string;
};

export type Cifras = {
  visitas: number;
  clicGoogle: number;
  clicPrivado: number;
  comentarios: number;
  sinLeer: number;
};

export type Comentario = { id: string; categorias: number[]; texto: string; leido: boolean; creado_en: string };

export const PERIODOS = { "7": "Últimos 7 días", "30": "Últimos 30 días", todo: "Desde el inicio" } as const;
export type Periodo = keyof typeof PERIODOS;

export function desdeDe(periodo: Periodo): string | null {
  if (periodo === "todo") return null;
  return new Date(Date.now() - Number(periodo) * 24 * 60 * 60 * 1000).toISOString();
}

export async function listarEstablecimientos(): Promise<EstablecimientoCompleto[]> {
  const { data, error } = await supabase()
    .from("establecimientos")
    .select("id, slug, nombre, subtitulo, enlace_google, foto_url, foto_credito, logo_url, color_principal, color_fondo, activo, creado_en")
    .order("nombre");
  if (error) throw error;
  return data ?? [];
}

export async function obtenerEstablecimiento(id: string): Promise<EstablecimientoCompleto | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await supabase()
    .from("establecimientos")
    .select("id, slug, nombre, subtitulo, enlace_google, foto_url, foto_credito, logo_url, color_principal, color_fondo, activo, creado_en")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function contar(tabla: "eventos" | "comentarios", estId: string, desde: string | null, filtro?: Record<string, string | boolean>) {
  let q = supabase().from(tabla).select("id", { count: "exact", head: true }).eq("establecimiento_id", estId);
  if (desde) q = q.gte("creado_en", desde);
  for (const [k, v] of Object.entries(filtro ?? {})) q = q.eq(k, v);
  const { count, error } = await q;
  if (error) throw error;
  return count ?? 0;
}

export async function cifrasDe(estId: string, periodo: Periodo): Promise<Cifras> {
  const desde = desdeDe(periodo);
  const [visitas, clicGoogle, clicPrivado, comentarios, sinLeer] = await Promise.all([
    contar("eventos", estId, desde, { tipo: "visita" }),
    contar("eventos", estId, desde, { tipo: "clic_google" }),
    contar("eventos", estId, desde, { tipo: "clic_privado" }),
    contar("comentarios", estId, desde),
    contar("comentarios", estId, null, { leido: false }),
  ]);
  return { visitas, clicGoogle, clicPrivado, comentarios, sinLeer };
}

export async function comentariosDe(estId: string, soloSinLeer: boolean): Promise<Comentario[]> {
  let q = supabase()
    .from("comentarios")
    .select("id, categorias, texto, leido, creado_en")
    .eq("establecimiento_id", estId)
    .order("creado_en", { ascending: false })
    .limit(200);
  if (soloSinLeer) q = q.eq("leido", false);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}
