// Logotipo tipográfico de RESTO según el brandbook: "resto" en sans bold minúscula,
// punto final circular y "estudio creativo" en serif itálica. Versión principal: amarillo sobre negro.
export default function LogoResto() {
  return (
    <span className="inline-flex flex-col leading-none text-[#F5E04A]" aria-label="resto. estudio creativo">
      <span className="font-[family-name:var(--font-resto-display)] text-[28px] font-bold tracking-[-0.03em]" aria-hidden="true">
        resto<span className="ml-[0.06em] inline-block h-[0.2em] w-[0.2em] rounded-full bg-[#F5E04A] align-baseline" />
      </span>
      <span className="mt-1 font-[family-name:var(--font-resto-editorial)] text-[15px] italic" aria-hidden="true">
        estudio creativo
      </span>
    </span>
  );
}
