-- RESTO Experience — esquema de la base de datos (entrega 2)
-- Se ejecuta en Supabase > SQL Editor. Se puede ejecutar más de una vez sin dañar nada.
--
-- Seguridad: todas las tablas tienen RLS activado y NO tienen políticas públicas.
-- Eso significa que nadie puede leer ni escribir desde el navegador.
-- Solo el servidor de la app (con la clave secreta) puede hacerlo.

-- 1) Establecimientos: un registro por restaurante o café.
create table if not exists public.establecimientos (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique
                  check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),          -- parte final del enlace, ej. "bruma"
  nombre          text not null check (length(trim(nombre)) between 1 and 80),
  subtitulo       text check (length(subtitulo) <= 80),                -- ej. "Café de especialidad"
  enlace_google   text check (enlace_google is null or enlace_google ~ '^https://'),
  foto_url        text,
  foto_credito    text,                                                 -- autor y fuente de la foto (licencia)
  activo          boolean not null default true,
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now()
);

-- 2) Categorías del comentario privado (catálogo común a todos los establecimientos).
create table if not exists public.categorias (
  id      smallint primary key,
  nombre  text not null unique,
  orden   smallint not null
);

-- 3) Comentarios privados. Sin nombre, correo ni ningún dato personal.
create table if not exists public.comentarios (
  id                 uuid primary key default gen_random_uuid(),
  establecimiento_id uuid not null references public.establecimientos(id) on delete restrict,
  categorias         smallint[] not null check (cardinality(categorias) between 1 and 6),
  texto              text not null check (length(trim(texto)) between 1 and 2000),
  leido              boolean not null default false,                    -- para el panel del equipo
  creado_en          timestamptz not null default now()
);
create index if not exists comentarios_establecimiento_fecha
  on public.comentarios (establecimiento_id, creado_en desc);

-- 4) Eventos: visitas y clics. No se guarda IP ni nada que identifique a la persona.
create table if not exists public.eventos (
  id                 bigint generated always as identity primary key,
  establecimiento_id uuid not null references public.establecimientos(id) on delete restrict,
  tipo               text not null check (tipo in ('visita', 'clic_google', 'clic_privado', 'comentario_guardado')),
  creado_en          timestamptz not null default now()
);
create index if not exists eventos_establecimiento_fecha
  on public.eventos (establecimiento_id, creado_en desc);

-- Mantener actualizado_en al editar un establecimiento.
create or replace function public.marcar_actualizado()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.actualizado_en := now();
  return new;
end;
$$;

drop trigger if exists establecimientos_actualizado on public.establecimientos;
create trigger establecimientos_actualizado
  before update on public.establecimientos
  for each row execute function public.marcar_actualizado();

-- Seguridad por filas (RLS) en todas las tablas.
alter table public.establecimientos enable row level security;
alter table public.categorias       enable row level security;
alter table public.comentarios      enable row level security;
alter table public.eventos          enable row level security;

-- Quitar cualquier permiso directo del navegador (anon / authenticated).
revoke all on public.establecimientos, public.categorias, public.comentarios, public.eventos
  from anon, authenticated;
