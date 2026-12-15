"use client";

import { useEffect, useRef, useState } from "react";
import type { Categoria, Establecimiento } from "@/lib/datos";
import { enviarComentario, registrarEvento } from "./acciones";

type Pantalla = "bienvenida" | "canal" | "formulario" | "confirmacion";

const boton =
  "flex min-h-[52px] w-full items-center justify-center rounded-[10px] px-[18px] text-[15px] font-medium tracking-[0.06em] " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tierra";
const principal = `${boton} bg-boton text-boton-tinta disabled:cursor-progress disabled:opacity-60`;
const discreto =
  "min-h-11 px-1 text-suave focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tierra";

export default function Experiencia({ est, categorias }: { est: Establecimiento; categorias: Categoria[] }) {
  const [pantalla, setPantalla] = useState<Pantalla>("bienvenida");
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [texto, setTexto] = useState("");
  const [aviso, setAviso] = useState("");
  const [textoInvalido, setTextoInvalido] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const visitaContada = useRef(false);
  const campoTexto = useRef<HTMLTextAreaElement>(null);

  // Una visita por cada vez que se abre la página.
  useEffect(() => {
    if (visitaContada.current) return;
    visitaContada.current = true;
    void registrarEvento(est.slug, "visita");
  }, [est.slug]);

  const ir = (p: Pantalla) => {
    setPantalla(p);
    window.scrollTo(0, 0);
  };

  const faltantes = (s = sel, t = texto) => {
    const m: string[] = [];
    if (s.size === 0) m.push("Seleccione al menos una categoría.");
    if (!t.trim()) m.push("Escriba su comentario antes de enviarlo.");
    return m;
  };

  const alternar = (id: number) => {
    const s = new Set(sel);
    if (s.has(id)) s.delete(id);
    else s.add(id);
    setSel(s);
    if (aviso) setAviso(faltantes(s).join(" "));
  };

  const limpiar = () => {
    setSel(new Set());
    setTexto("");
    setAviso("");
    setTextoInvalido(false);
    setEnviando(false);
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const m = faltantes();
    if (m.length) {
      setAviso(m.join(" "));
      if (!texto.trim()) {
        setTextoInvalido(true);
        campoTexto.current?.focus();
      }
      return;
    }
    setEnviando(true);
    setAviso("");
    let ok = false;
    try {
      ok = (await enviarComentario(est.slug, [...sel], texto)).ok;
    } catch {
      ok = false;
    }
    if (ok) {
      ir("confirmacion");
    } else {
      setAviso("No pudimos enviar su comentario. Inténtelo de nuevo.");
      setEnviando(false);
    }
  };

  const abrirGoogle = () => {
    void registrarEvento(est.slug, "clic_google");
  };

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-[440px] flex-col bg-fondo text-tinta shadow-[0_0_40px_rgba(43,29,20,.12)]">
      {pantalla === "bienvenida" && (
        <section aria-label="Bienvenida" className="flex flex-1 flex-col">
          <div className="h-[46svh] max-h-[420px] min-h-[260px] overflow-hidden bg-boton">
            {est.foto_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={est.foto_url} alt="" className="block h-full w-full object-cover" />
            ) : (
              // Mientras el establecimiento no tenga foto, se muestra un fondo en sus colores.
              <div className="h-full bg-[radial-gradient(circle_at_70%_30%,color-mix(in_srgb,var(--boton)_55%,white)_0%,var(--boton)_70%)]" />
            )}
          </div>
          <div className="flex flex-1 flex-col gap-3.5 px-[26px] pt-7 pb-8">
            <Marca nombre={est.nombre} logo={est.logo_url} alto="h-14" className="text-3xl leading-none" />
            {est.subtitulo && <p className="-mt-2.5 text-sm text-suave">{est.subtitulo}</p>}
            <h1 className="font-serif text-[38px] font-semibold leading-[1.08]">Gracias por acompañarnos.</h1>
            <p className="text-lg">Valoramos su opinión para mejorar nuestro servicio.</p>
            <p className="text-suave">Su experiencia es importante para nosotros.</p>
            <div className="flex-1" />
            <button type="button" className={principal} onClick={() => ir("canal")}>
              COMPARTIR MI EXPERIENCIA
            </button>
            <p className="text-center text-sm text-suave">Le tomará solo unos minutos.</p>
            {est.foto_credito && <p className="text-center text-xs text-suave/80">Foto: {est.foto_credito}</p>}
          </div>
        </section>
      )}

      {pantalla === "canal" && (
        <section aria-label="Selección del canal" className="flex flex-1 flex-col">
          <Arriba nombre={est.nombre} logo={est.logo_url} onVolver={() => ir("bienvenida")} />
          <div className="flex flex-1 flex-col gap-3.5 px-[26px] pt-7 pb-8">
            <h2 className="font-serif text-[32px] font-semibold leading-[1.08]">
              ¿Cómo desea compartir su experiencia?
            </h2>
            <p className="text-suave">Puede compartir su experiencia con nosotros de la manera que prefiera.</p>
            {/* Las dos opciones tienen el mismo diseño y peso. Nunca se filtra según la satisfacción. */}
            <div className="grid grid-cols-1 gap-3.5">
              <article className="flex flex-col gap-2.5 rounded-[14px] border border-linea bg-tarjeta p-5">
                <h3 className="font-serif text-[23px] font-semibold leading-tight">Dejar reseña en Google</h3>
                <p className="flex-1 text-suave">Comparta públicamente su opinión sobre {est.nombre} en Google.</p>
                {est.enlace_google ? (
                  <a
                    href={est.enlace_google}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={principal}
                    onClick={abrirGoogle}
                  >
                    CONTINUAR A GOOGLE
                  </a>
                ) : (
                  <p className="text-sm text-suave">Muy pronto estará disponible.</p>
                )}
              </article>
              <article className="flex flex-col gap-2.5 rounded-[14px] border border-linea bg-tarjeta p-5">
                <h3 className="font-serif text-[23px] font-semibold leading-tight">
                  Compartir experiencia con {est.nombre}
                </h3>
                <p className="flex-1 text-suave">
                  Cuéntenos directamente qué le pareció su visita. Su comentario será recibido por nuestro equipo.
                </p>
                <button
                  type="button"
                  className={principal}
                  onClick={() => {
                    void registrarEvento(est.slug, "clic_privado");
                    ir("formulario");
                  }}
                >
                  COMPARTIR COMENTARIO
                </button>
              </article>
            </div>
          </div>
        </section>
      )}

      {pantalla === "formulario" && (
        <section aria-label="Formulario privado" className="flex flex-1 flex-col">
          <Arriba nombre={est.nombre} logo={est.logo_url} onVolver={() => ir("canal")} />
          <form className="flex flex-1 flex-col gap-3.5 px-[26px] pt-7 pb-8" noValidate onSubmit={enviar}>
            <h2 className="font-serif text-[32px] font-semibold leading-[1.08]">Queremos conocer su experiencia.</h2>
            <p className="text-suave">
              Sus comentarios nos ayudan a reconocer lo que hacemos bien y descubrir cómo podemos mejorar.
            </p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Categorías">
              {categorias.map((c) => {
                const activa = sel.has(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={activa}
                    onClick={() => alternar(c.id)}
                    className={
                      "min-h-11 rounded-full border px-3.5 py-2.5 text-left text-[15px] leading-tight " +
                      "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tierra " +
                      (activa ? "border-boton bg-boton text-boton-tinta" : "border-linea bg-tarjeta text-tinta")
                    }
                  >
                    {c.nombre}
                  </button>
                );
              })}
            </div>
            <textarea
              ref={campoTexto}
              aria-label="Comentario"
              aria-invalid={textoInvalido || undefined}
              maxLength={2000}
              placeholder="Escriba aquí sus comentarios o sugerencias..."
              value={texto}
              onChange={(e) => {
                const t = e.target.value;
                setTexto(t);
                if (t.trim()) setTextoInvalido(false);
                if (aviso) setAviso(faltantes(sel, t).join(" "));
              }}
              className={
                "min-h-[140px] w-full resize-y rounded-xl border bg-tarjeta p-3.5 text-base text-tinta " +
                "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-tierra " +
                (textoInvalido ? "border-error" : "border-linea")
              }
            />
            <p className="min-h-[1.2em] text-sm text-error" role="alert">
              {aviso}
            </p>
            <button type="submit" className={principal} disabled={enviando}>
              {enviando ? "Enviando…" : "ENVIAR COMENTARIO"}
            </button>
          </form>
        </section>
      )}

      {pantalla === "confirmacion" && (
        <section aria-label="Confirmación" className="flex flex-1 flex-col justify-center gap-[18px] px-[26px] py-8 text-center">
          <div className="mx-auto grid h-[72px] w-[72px] place-items-center rounded-full border-[1.5px] border-tierra" aria-hidden="true">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-tierra">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </div>
          <h2 className="font-serif text-[32px] font-semibold leading-[1.08]">¡Gracias por compartir su experiencia!</h2>
          <p className="text-lg">Hemos recibido sus comentarios.</p>
          <p className="text-suave">Su opinión nos ayuda a reconocer lo que hacemos bien y a seguir mejorando.</p>
          <p className="font-serif text-2xl font-semibold">Esperamos verle pronto.</p>
          <button
            type="button"
            className={`${discreto} mx-auto mt-3`}
            onClick={() => {
              limpiar();
              ir("bienvenida");
            }}
          >
            Volver al inicio
          </button>
        </section>
      )}
    </main>
  );
}

function Marca({ nombre, logo, className = "", alto }: { nombre: string; logo?: string | null; className?: string; alto: string }) {
  if (logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logo} alt={nombre} className={`${alto} w-auto max-w-[70%] object-contain object-left`} />;
  }
  return <span className={`font-serif font-semibold tracking-[0.12em] ${className}`}>{nombre}</span>;
}

function Arriba({ nombre, logo, onVolver }: { nombre: string; logo: string | null; onVolver: () => void }) {
  return (
    <div className="flex items-center justify-between px-4 pt-2.5">
      <button type="button" className={discreto} onClick={onVolver}>
        ← Atrás
      </button>
      <Marca nombre={nombre} logo={logo} alto="h-7" className="text-xl" />
    </div>
  );
}
