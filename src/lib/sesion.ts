import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

// Sesión del panel: una cookie firmada con SECRETO_SESION que vence en 7 días.
// Cambiar SECRETO_SESION en Vercel cierra la sesión de todo el equipo.
export const NOMBRE_COOKIE = "resto_sesion";
export const DURACION_SEGUNDOS = 7 * 24 * 60 * 60;

function secreto(): string {
  const s = process.env.SECRETO_SESION;
  if (!s || s.length < 16) throw new Error("Falta SECRETO_SESION (mínimo 16 caracteres) en .env.local o en Vercel.");
  return s;
}

function firmar(texto: string): string {
  return createHmac("sha256", secreto()).update(texto).digest("base64url");
}

function iguales(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function crearToken(): string {
  const vence = String(Math.floor(Date.now() / 1000) + DURACION_SEGUNDOS);
  return `${vence}.${firmar(vence)}`;
}

export function tokenValido(token: string | undefined): boolean {
  if (!token) return false;
  const [vence, firma] = token.split(".");
  if (!vence || !firma || !/^\d+$/.test(vence)) return false;
  if (Number(vence) < Date.now() / 1000) return false;
  return iguales(firma, firmar(vence));
}

/** Compara la contraseña escrita con CLAVE_EQUIPO sin revelar pistas por el tiempo de respuesta. */
export function claveCorrecta(escrita: string): boolean {
  const clave = process.env.CLAVE_EQUIPO;
  if (!clave) throw new Error("Falta CLAVE_EQUIPO en .env.local o en Vercel.");
  return iguales(firmar(escrita), firmar(clave));
}

export async function haySesion(): Promise<boolean> {
  // Las páginas del panel siempre se calculan en el momento (usan la hora actual).
  await connection();
  const c = await cookies();
  return tokenValido(c.get(NOMBRE_COOKIE)?.value);
}

/** Úsela al inicio de cada página o acción del panel. Si no hay sesión, manda a la entrada. */
export async function exigirSesion(): Promise<void> {
  if (!(await haySesion())) redirect("/panel/entrar");
}
