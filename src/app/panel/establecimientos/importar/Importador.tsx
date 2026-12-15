"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { leerCsv, textoDeArchivo } from "@/lib/csv";
import { enlaceDesdeNombre, validarEstablecimiento, type EntradaEstablecimiento } from "@/lib/establecimiento";
import { importarEstablecimientos, type ResultadoImportacion } from "../../acciones";
import { botonPrincipal, botonSecundario, etiqueta, tarjeta } from "../../estilos";

const MAX_FILAS = 500;

// Nombres de columna aceptados (sin tildes ni mayúsculas) -> campo.
const COLUMNAS: Record<string, keyof EntradaEstablecimiento> = {
  nombre: "nombre",
  enlace: "slug",
  slug: "slug",
  subtitulo: "subtitulo",
  enlace_google: "enlace_google",
  google: "enlace_google",
  foto_url: "foto_url",
  foto: "foto_url",
  foto_credito: "foto_credito",
  logo_url: "logo_url",
  logo: "logo_url",
  color_principal: "color_principal",
  color_fondo: "color_fondo",
  activo: "activo",
};

const normalizar = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase().replace(/\s+/g, "_");

type Fila = EntradaEstablecimiento & { fila: number; enlaceGenerado: boolean; error?: string };

function interpretarActivo(v: string): boolean | undefined | "error" {
  const x = normalizar(v);
  if (!x) return undefined;
  if (["si", "s", "true", "1", "activo", "x"].includes(x)) return true;
  if (["no", "n", "false", "0", "inactivo"].includes(x)) return false;
  return "error";
}

export default function Importador() {
  const [filas, setFilas] = useState<Fila[]>([]);
  const [aviso, setAviso] = useState("");
  const [resultado, setResultado] = useState<ResultadoImportacion | null>(null);
  const [guardando, startGuardar] = useTransition();

  const validas = filas.filter((f) => !f.error);
  const conError = filas.length - validas.length;

  const elegirArchivo = async (archivo: File | undefined) => {
    setResultado(null);
    setFilas([]);
    setAviso("");
    if (!archivo) return;
    const tabla = leerCsv(await textoDeArchivo(archivo));
    if (tabla.length < 2) return setAviso("El archivo está vacío o solo tiene la fila de títulos.");
    const encabezados = tabla[0].map((h) => COLUMNAS[normalizar(h)]);
    if (!encabezados.includes("nombre"))
      return setAviso('No encontré la columna "nombre". Use la plantilla para ver los títulos correctos.');
    const datos = tabla.slice(1);
    if (datos.length > MAX_FILAS) return setAviso(`El archivo tiene ${datos.length} filas. El máximo es ${MAX_FILAS}: divídalo en partes.`);

    const vistos = new Map<string, number>();
    const leidas: Fila[] = datos.map((celdas, i) => {
      const e: Record<string, string> = {};
      encabezados.forEach((campo, j) => {
        if (campo) e[campo] = (celdas[j] ?? "").trim();
      });
      const activo = interpretarActivo(e.activo ?? "");
      const enlaceGenerado = !e.slug && !!e.nombre;
      const fila: Fila = {
        fila: i + 2, // número de fila como se ve en Excel (la 1 son los títulos)
        nombre: e.nombre ?? "",
        slug: e.slug || enlaceDesdeNombre(e.nombre ?? ""),
        subtitulo: e.subtitulo,
        enlace_google: e.enlace_google,
        foto_url: e.foto_url,
        foto_credito: e.foto_credito,
        logo_url: e.logo_url,
        color_principal: e.color_principal,
        color_fondo: e.color_fondo,
        activo: activo === "error" ? undefined : activo,
        enlaceGenerado,
      };
      if (activo === "error") fila.error = 'La columna "activo" debe decir si o no.';
      else {
        const v = validarEstablecimiento({ ...fila, nombre: fila.nombre });
        if ("error" in v) fila.error = v.error;
        else if (vistos.has(v.fila.slug)) fila.error = `El enlace "${v.fila.slug}" ya está en la fila ${vistos.get(v.fila.slug)}.`;
        else vistos.set(v.fila.slug, fila.fila);
      }
      return fila;
    });
    setFilas(leidas);
  };

  const importar = () => {
    setAviso("");
    startGuardar(async () => {
      try {
        const r = await importarEstablecimientos(
          validas.map((f) => ({
            fila: f.fila,
            nombre: f.nombre,
            slug: f.slug,
            subtitulo: f.subtitulo,
            enlace_google: f.enlace_google,
            foto_url: f.foto_url,
            foto_credito: f.foto_credito,
            logo_url: f.logo_url,
            color_principal: f.color_principal,
            color_fondo: f.color_fondo,
            activo: f.activo,
          })),
        );
        if ("error" in r) setAviso(r.error);
        else {
          setResultado(r);
          setFilas([]);
        }
      } catch {
        setAviso("No se pudo importar. Inténtelo de nuevo.");
      }
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <section className={`${tarjeta} flex flex-col gap-3`}>
        <p className={etiqueta}>[ paso 1 ]</p>
        <p>
          Descargue la plantilla, ábrala en Excel o Google Sheets y escriba una fila por establecimiento. Solo el{" "}
          <strong>nombre</strong> es obligatorio. Si deja el <strong>enlace</strong> vacío, se crea a partir del nombre.
        </p>
        <ul className="list-disc pl-5 text-sm text-suave">
          <li>Colores en formato #RRGGBB (ej. #3A2619). Si los deja vacíos, se usan los de BRUMA.</li>
          <li>Enlaces de Google, foto y logo deben empezar con https://</li>
          <li>Columna activo: si o no. Vacío = si.</li>
          <li>Si un enlace ya existe, ese establecimiento se actualiza; las celdas vacías conservan lo que ya tenía.</li>
          <li>Guarde como CSV (separado por comas o por punto y coma). Máximo {MAX_FILAS} filas por archivo.</li>
        </ul>
        <a href="/plantilla-establecimientos.csv" download className={`${botonSecundario} self-start`}>
          Descargar plantilla CSV
        </a>
      </section>

      <section className={`${tarjeta} flex flex-col gap-3`}>
        <p className={etiqueta}>[ paso 2 ]</p>
        <label className="flex flex-col gap-2">
          <span className="font-medium">Elija el archivo CSV</span>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => void elegirArchivo(e.target.files?.[0])}
            className="text-sm file:mr-3 file:min-h-11 file:rounded-[10px] file:border file:border-tinta file:bg-transparent file:px-4 file:text-sm"
          />
        </label>
        <p role="alert" className="min-h-[1.2em] text-sm text-error">
          {aviso}
        </p>
      </section>

      {filas.length > 0 && (
        <section className="flex flex-col gap-3">
          <p className={etiqueta}>[ paso 3: revise ]</p>
          <p>
            <strong>{validas.length}</strong> listo(s) para cargar
            {conError > 0 && (
              <>
                {" "}· <strong className="text-error">{conError}</strong> con error (no se cargarán)
              </>
            )}
            .
          </p>
          <div className="overflow-x-auto rounded-[12px] border border-linea">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7E9A0] text-[#0B0B0A]">
                <tr className={etiqueta.replace("text-suave", "")}>
                  <th className="px-3 py-2">Fila</th>
                  <th className="px-3 py-2">Nombre</th>
                  <th className="px-3 py-2">Enlace</th>
                  <th className="px-3 py-2">Estado</th>
                </tr>
              </thead>
              <tbody>
                {filas.map((f) => (
                  <tr key={f.fila} className="border-t border-linea align-top">
                    <td className="px-3 py-2 font-[family-name:var(--font-resto-mono)]">{f.fila}</td>
                    <td className="px-3 py-2">{f.nombre || "—"}</td>
                    <td className="px-3 py-2 font-[family-name:var(--font-resto-mono)]">
                      /{f.slug}
                      {f.enlaceGenerado && <span className="block text-xs text-suave">creado del nombre</span>}
                    </td>
                    <td className={`px-3 py-2 ${f.error ? "text-error" : ""}`}>{f.error ?? "Listo"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" disabled={guardando || validas.length === 0} onClick={importar} className={`${botonPrincipal} self-start`}>
            {guardando ? "Cargando…" : `CARGAR ${validas.length} ESTABLECIMIENTO(S)`}
          </button>
        </section>
      )}

      {resultado && (
        <section className={`${tarjeta} flex flex-col gap-2`} role="status">
          <p className={etiqueta}>[ resultado ]</p>
          <p>
            Creados: <strong>{resultado.creados}</strong> · Actualizados: <strong>{resultado.actualizados}</strong>
            {resultado.errores.length > 0 && <> · Con error: <strong className="text-error">{resultado.errores.length}</strong></>}
          </p>
          {resultado.errores.map((e) => (
            <p key={e.fila} className="text-sm text-error">
              Fila {e.fila}: {e.error}
            </p>
          ))}
          <Link href="/panel" className={`${botonSecundario} self-start`}>
            Ver establecimientos
          </Link>
        </section>
      )}
    </div>
  );
}
