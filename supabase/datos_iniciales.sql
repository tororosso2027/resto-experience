-- RESTO Experience — datos iniciales (entrega 2)
-- Se ejecuta DESPUÉS de esquema.sql, en Supabase > SQL Editor.
-- Se puede ejecutar más de una vez: no duplica nada.

-- Las 6 categorías aprobadas en la V1.
insert into public.categorias (id, nombre, orden) values
  (1, 'Atención y servicio', 1),
  (2, 'Calidad del café y los alimentos', 2),
  (3, 'Ambiente del lugar', 3),
  (4, 'Tiempo de atención', 4),
  (5, 'Relación calidad-precio', 5),
  (6, 'Otro aspecto', 6)
on conflict (id) do update set nombre = excluded.nombre, orden = excluded.orden;

-- Establecimiento piloto: BRUMA Café (ficticio).
-- Como no tiene perfil real en Google, usa un enlace de prueba a Google Maps.
insert into public.establecimientos (slug, nombre, subtitulo, enlace_google)
values (
  'bruma',
  'BRUMA',
  'Café de especialidad',
  'https://www.google.com/maps/search/?api=1&query=caf%C3%A9%20de%20especialidad'
)
on conflict (slug) do nothing;
