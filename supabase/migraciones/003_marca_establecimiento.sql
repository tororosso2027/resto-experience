-- 003 — Marca propia de cada establecimiento: logo y dos colores.
-- Se puede ejecutar más de una vez sin dañar nada.
-- Ejecutar ANTES de publicar la entrega 6.

alter table public.establecimientos add column if not exists logo_url text;
alter table public.establecimientos add column if not exists color_principal text not null default '#3A2619';
alter table public.establecimientos add column if not exists color_fondo text not null default '#F4EDE2';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'establecimientos_logo_url_https') then
    alter table public.establecimientos
      add constraint establecimientos_logo_url_https check (logo_url is null or logo_url ~ '^https://');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'establecimientos_color_principal_hex') then
    alter table public.establecimientos
      add constraint establecimientos_color_principal_hex check (color_principal ~ '^#[0-9A-Fa-f]{6}$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'establecimientos_color_fondo_hex') then
    alter table public.establecimientos
      add constraint establecimientos_color_fondo_hex check (color_fondo ~ '^#[0-9A-Fa-f]{6}$');
  end if;
end $$;
