import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Conexión a Supabase con la clave secreta. Solo se usa en el servidor:
// el import "server-only" hace fallar la compilación si alguien intenta usarla en el navegador.
let cliente: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (cliente) return cliente;
  const url = process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_SECRET_KEY;
  if (!url || !clave) {
    throw new Error("Faltan SUPABASE_URL o SUPABASE_SECRET_KEY en .env.local o en Vercel.");
  }
  cliente = createClient(url, clave, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cliente;
}
