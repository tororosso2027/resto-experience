"use server";

import { supabase } from "@/lib/supabase";
import { buscarEstablecimiento, TIPOS_EVENTO, type TipoEvento } from "@/lib/datos";

const LARGO_MAXIMO = 2000;

/** Cuenta una visita o un clic. Nunca guarda IP ni datos de la persona. Si falla, no molesta al cliente. */
export async function registrarEvento(slug: string, tipo: TipoEvento): Promise<void> {
  try {
    if (!TIPOS_EVENTO.includes(tipo)) return;
    const est = await buscarEstablecimiento(slug);
    if (!est) return;
    await supabase().from("eventos").insert({ establecimiento_id: est.id, tipo });
  } catch (e) {
    console.error("No se pudo registrar el evento", e);
  }
}

/**
 * Guarda el comentario privado. Devuelve ok: true solo si quedó guardado:
 * la pantalla de confirmación depende de esa respuesta.
 */
export async function enviarComentario(
  slug: string,
  categorias: number[],
  texto: string,
): Promise<{ ok: boolean }> {
  try {
    const limpio = typeof texto === "string" ? texto.trim() : "";
    const ids = Array.isArray(categorias)
      ? [...new Set(categorias)].filter((n) => Number.isInteger(n) && n >= 1 && n <= 6).sort()
      : [];
    if (ids.length === 0 || limpio.length === 0 || limpio.length > LARGO_MAXIMO) return { ok: false };

    const est = await buscarEstablecimiento(slug);
    if (!est) return { ok: false };

    const { error } = await supabase()
      .from("comentarios")
      .insert({ establecimiento_id: est.id, categorias: ids, texto: limpio });
    if (error) throw error;

    await supabase().from("eventos").insert({ establecimiento_id: est.id, tipo: "comentario_guardado" });
    return { ok: true };
  } catch (e) {
    console.error("No se pudo guardar el comentario", e);
    return { ok: false };
  }
}
