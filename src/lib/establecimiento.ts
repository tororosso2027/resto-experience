// Reglas para crear o editar un establecimiento. Las usan el formulario del panel
// y la carga por CSV, así ambos validan exactamente igual.

export const COLOR_HEX = /^#[0-9A-Fa-f]{6}$/;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const HTTPS = /^https:\/\/\S+$/;
export const RESERVADOS = new Set(["panel", "api", "_next", "favicon.ico"]);

export const COLOR_PRINCIPAL_INICIAL = "#3A2619";
export const COLOR_FONDO_INICIAL = "#F4EDE2";

export type EntradaEstablecimiento = {
  nombre: string;
  slug: string;
  subtitulo?: string;
  enlace_google?: string;
  foto_url?: string;
  foto_credito?: string;
  logo_url?: string;
  color_principal?: string;
  color_fondo?: string;
  activo?: boolean;
};

export type FilaEstablecimiento = {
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
};

/** Convierte un nombre en enlace: "Café Centro #2" -> "cafe-centro-2". */
export function enlaceDesdeNombre(nombre: string): string {
  return nombre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

/** Devuelve la fila lista para guardar, o el texto del primer error encontrado. */
export function validarEstablecimiento(e: EntradaEstablecimiento): { fila: FilaEstablecimiento } | { error: string } {
  const t = (v?: string) => (v ?? "").trim();
  const nombre = t(e.nombre);
  const slug = t(e.slug).toLowerCase();
  const subtitulo = t(e.subtitulo);
  const enlaceGoogle = t(e.enlace_google);
  const fotoUrl = t(e.foto_url);
  const fotoCredito = t(e.foto_credito);
  const logoUrl = t(e.logo_url);
  const colorPrincipal = (t(e.color_principal) || COLOR_PRINCIPAL_INICIAL).toUpperCase();
  const colorFondo = (t(e.color_fondo) || COLOR_FONDO_INICIAL).toUpperCase();

  if (!nombre || nombre.length > 80) return { error: "Escriba el nombre (máximo 80 caracteres)." };
  if (!SLUG.test(slug) || slug.length > 60)
    return { error: "El enlace solo puede tener letras minúsculas sin tildes, números y guiones. Ej.: bruma o cafe-centro." };
  if (RESERVADOS.has(slug)) return { error: "Ese enlace está reservado. Elija otro." };
  if (subtitulo.length > 80) return { error: "El subtítulo puede tener máximo 80 caracteres." };
  if (enlaceGoogle && !HTTPS.test(enlaceGoogle)) return { error: "El enlace de Google debe empezar con https://" };
  if (fotoUrl && !HTTPS.test(fotoUrl)) return { error: "La dirección de la foto debe empezar con https://" };
  if (logoUrl && !HTTPS.test(logoUrl)) return { error: "La dirección del logo debe empezar con https://" };
  if (!COLOR_HEX.test(colorPrincipal) || !COLOR_HEX.test(colorFondo))
    return { error: "Los colores deben tener el formato #RRGGBB. Ej.: #3A2619" };
  if (fotoCredito.length > 120) return { error: "El crédito de la foto puede tener máximo 120 caracteres." };

  return {
    fila: {
      slug,
      nombre,
      subtitulo: subtitulo || null,
      enlace_google: enlaceGoogle || null,
      foto_url: fotoUrl || null,
      foto_credito: fotoCredito || null,
      logo_url: logoUrl || null,
      color_principal: colorPrincipal,
      color_fondo: colorFondo,
      activo: e.activo ?? true,
    },
  };
}
