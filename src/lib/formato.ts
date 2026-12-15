const zona = () => process.env.ZONA_HORARIA || "America/Bogota";

export function fechaHora(iso: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: zona(),
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}
