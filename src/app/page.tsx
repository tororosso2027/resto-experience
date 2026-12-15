// Página de inicio provisional (entrega 1).
// Los clientes no llegan aquí: llegan a la página de cada establecimiento desde el NFC/QR.
export default function Inicio() {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-[440px] flex-col justify-center gap-4 bg-fondo px-7 py-10">
      <p className="font-serif text-3xl font-semibold tracking-[0.12em]">RESTO</p>
      <h1 className="font-serif text-4xl font-semibold leading-tight">RESTO Experience</h1>
      <p className="text-suave">
        La base del proyecto está funcionando. Las páginas de cada establecimiento y el panel del
        equipo llegan en las próximas entregas.
      </p>
    </main>
  );
}
