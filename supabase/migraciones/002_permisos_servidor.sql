-- 002 — Permisos explícitos para el servidor de la app (rol service_role).
-- En algunos proyectos nuevos de Supabase las tablas ya no reciben estos permisos
-- automáticamente, y la app falla con el error 42501 (permiso denegado).
-- El navegador (anon / authenticated) sigue SIN acceso. Se puede ejecutar más de una vez.

grant usage on schema public to service_role;

grant select, insert, update, delete
  on public.establecimientos, public.categorias, public.comentarios, public.eventos
  to service_role;

grant usage, select on all sequences in schema public to service_role;
