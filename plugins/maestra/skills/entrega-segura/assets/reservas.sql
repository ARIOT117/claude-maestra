-- Reservas sin traslapes para Supabase (Postgres). Parte de claude-maestra (MIT).
-- El cliente reserva sin cuenta; solo el dueño ve nombres y teléfonos. La base de datos, no la pantalla, impide el doble turno.
-- Adáptalo antes de aplicarlo: horario, anticipación, zona horaria y qué datos pides de verdad.

create extension if not exists btree_gist with schema extensions;

create table public.negocios (
  id uuid primary key default gen_random_uuid(),
  dueno uuid not null references auth.users (id),
  nombre text not null check (length(nombre) between 1 and 80),
  zona text not null default 'America/Chihuahua',
  abre time not null default '09:00',
  cierra time not null default '19:00',
  dias int[] not null default '{1,2,3,4,5,6}', -- 1 lunes, 7 domingo
  check (cierra > abre)
);

create table public.servicios (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios (id),
  nombre text not null check (length(nombre) between 1 and 80),
  minutos int not null check (minutos between 5 and 480),
  precio_centavos int not null check (precio_centavos >= 0),
  activo boolean not null default true
);

create table public.reservas (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios (id),
  servicio_id uuid not null references public.servicios (id),
  periodo tstzrange not null,
  precio_centavos int not null, -- copia del precio al reservar
  cliente text not null check (length(cliente) between 2 and 80),
  telefono text not null check (telefono ~ '^\+?[0-9]{10,15}$'),
  estado text not null default 'pendiente' check (estado in ('pendiente', 'confirmada', 'cancelada')),
  clave uuid not null unique, -- la genera el navegador; si reintenta, no se duplica
  creada timestamptz not null default now(),
  constraint reservas_sin_traslape exclude using gist (negocio_id with =, periodo with &&) where (estado <> 'cancelada')
);
create index on public.servicios (negocio_id);
create index on public.reservas (servicio_id);

alter table public.negocios enable row level security;
alter table public.servicios enable row level security;
alter table public.reservas enable row level security;

-- Permisos explícitos: nada se hereda por descuido.
revoke all on public.negocios, public.servicios, public.reservas from anon, authenticated;
grant select (id, nombre, zona, abre, cierra, dias) on public.negocios to anon, authenticated;
grant select on public.servicios to anon, authenticated;
grant insert, update on public.servicios to authenticated;
grant select on public.reservas to authenticated;
grant update (estado) on public.reservas to authenticated;

-- ¿El negocio es de quien tiene la sesión? Evita dar permiso de lectura sobre la columna dueno.
create function public.es_mi_negocio(n uuid) returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.negocios where id = n and dueno = (select auth.uid())) $$;
revoke execute on function public.es_mi_negocio(uuid) from public, anon;
grant execute on function public.es_mi_negocio(uuid) to authenticated;

create policy "negocios visibles" on public.negocios for select to anon, authenticated using (true);
create policy "servicios activos" on public.servicios for select to anon, authenticated using (activo);
create policy "dueño ve sus servicios" on public.servicios for select to authenticated using (public.es_mi_negocio(negocio_id));
create policy "dueño crea servicios" on public.servicios for insert to authenticated with check (public.es_mi_negocio(negocio_id));
create policy "dueño edita servicios" on public.servicios for update to authenticated
  using (public.es_mi_negocio(negocio_id)) with check (public.es_mi_negocio(negocio_id));
create policy "dueño ve reservas" on public.reservas for select to authenticated using (public.es_mi_negocio(negocio_id));
create policy "dueño cambia estado" on public.reservas for update to authenticated
  using (public.es_mi_negocio(negocio_id)) with check (public.es_mi_negocio(negocio_id));

-- Horas ocupadas de un día, sin datos de nadie.
create function public.ocupado(n uuid, dia date) returns table (inicio timestamptz, fin timestamptz)
language sql stable security definer set search_path = '' as $$
  select lower(r.periodo), upper(r.periodo)
  from public.reservas r join public.negocios g on g.id = r.negocio_id
  where r.negocio_id = n and r.estado <> 'cancelada'
    and r.periodo && tstzrange(dia::timestamp at time zone g.zona, (dia + 1)::timestamp at time zone g.zona)
  order by 1
$$;

-- Única puerta para reservar. Duración, precio y negocio salen de la base, nunca del navegador.
create function public.reservar(servicio uuid, inicio timestamptz, cliente text, telefono text, clave uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare s record; ini timestamp; fin timestamp; nueva uuid; tel text := regexp_replace(telefono, '[\s().-]', '', 'g');
begin
  select r.id into nueva from public.reservas r where r.clave = reservar.clave;
  if found then return nueva; end if;

  select v.*, g.zona, g.abre, g.cierra, g.dias into s
  from public.servicios v join public.negocios g on g.id = v.negocio_id where v.id = servicio and v.activo;
  if not found then raise exception 'servicio_no_disponible'; end if;

  ini := reservar.inicio at time zone s.zona;
  fin := ini + make_interval(mins => s.minutos);
  if reservar.inicio < now() + interval '30 minutes' or reservar.inicio > now() + interval '60 days' then raise exception 'fecha_fuera_de_rango'; end if;
  if extract(isodow from ini)::int <> all (s.dias) or ini::time < s.abre or fin::date <> ini::date or fin::time > s.cierra then
    raise exception 'fuera_de_horario'; end if;
  if (select count(*) from public.reservas r where r.negocio_id = s.negocio_id and r.telefono = tel
      and r.estado <> 'cancelada' and lower(r.periodo) > now()) >= 3 then raise exception 'demasiadas_reservas'; end if;

  insert into public.reservas (negocio_id, servicio_id, periodo, precio_centavos, cliente, telefono, clave)
  values (s.negocio_id, s.id, tstzrange(reservar.inicio, reservar.inicio + make_interval(mins => s.minutos)), s.precio_centavos, trim(reservar.cliente), tel, reservar.clave)
  returning id into nueva;
  return nueva;
exception
  when exclusion_violation then raise exception 'horario_ocupado';
  when unique_violation then -- dos envíos simultáneos con la misma clave
    select r.id into nueva from public.reservas r where r.clave = reservar.clave;
    return nueva;
end $$;

revoke execute on function public.ocupado(uuid, date), public.reservar(uuid, timestamptz, text, text, uuid) from public;
grant execute on function public.ocupado(uuid, date), public.reservar(uuid, timestamptz, text, text, uuid) to anon, authenticated;

-- El límite por teléfono no frena a un robot que inventa números. Antes de publicar, pon CAPTCHA o límite por IP
-- (Edge Function delante de reservar) y define cuándo se borran nombres y teléfonos viejos.
