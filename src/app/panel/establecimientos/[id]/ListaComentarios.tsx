"use client";

import { useState, useTransition } from "react";
import { marcarLeido } from "../../acciones";
import { botonSecundario, tarjeta } from "../../estilos";

type Item = { id: string; leido: boolean; texto: string; fecha: string; categorias: string[] };

export default function ListaComentarios({ comentarios, vacio }: { comentarios: Item[]; vacio: string }) {
  // Cambios hechos en esta pantalla (leído / no leído); la lista siempre viene del servidor.
  const [cambios, setCambios] = useState<Record<string, boolean>>({});
  const items = comentarios.map((c) => (c.id in cambios ? { ...c, leido: cambios[c.id] } : c));
  const [error, setError] = useState("");
  const [, startTransition] = useTransition();

  const cambiar = (id: string, leido: boolean) => {
    setError("");
    setCambios((m) => ({ ...m, [id]: leido }));
    startTransition(async () => {
      try {
        await marcarLeido(id, leido);
      } catch {
        setCambios((m) => ({ ...m, [id]: !leido }));
        setError("No se pudo guardar el cambio. Inténtelo de nuevo.");
      }
    });
  };

  if (items.length === 0) return <p className="text-suave">{vacio}</p>;

  return (
    <>
      <p role="alert" className="text-sm text-error">
        {error}
      </p>
      <ul className="flex flex-col gap-3">
        {items.map((c) => (
          <li key={c.id} className={`${tarjeta} ${c.leido ? "opacity-70" : ""}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-suave">
              <span>{c.fecha}</span>
              {!c.leido && <span className="rounded-full bg-[#F7E9A0] px-2.5 py-0.5 font-[family-name:var(--font-resto-mono)] text-[11px] uppercase tracking-[0.08em] text-[#0B0B0A]">nuevo</span>}
            </div>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {c.categorias.map((n) => (
                <li key={n} className="rounded-full border border-linea px-2.5 py-1 text-xs">
                  {n}
                </li>
              ))}
            </ul>
            <p className="mt-3 whitespace-pre-wrap break-words">{c.texto}</p>
            <button type="button" className={`${botonSecundario} mt-3`} onClick={() => cambiar(c.id, !c.leido)}>
              {c.leido ? "Marcar como no leído" : "Marcar como leído"}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
