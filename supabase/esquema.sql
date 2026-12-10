create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null,
  correo text not null unique,
  usuario text not null unique,
  rol text not null default 'sin_acceso' check (rol in ('admin', 'recepcion', 'doctor', 'sin_acceso')),
  debe_cambiar boolean not null default true,
  activo boolean not null default true,
  creado_en timestamptz not null default now()
);

create table public.doctores (
  id bigint generated always as identity primary key,
  nombre text not null check (length(trim(nombre)) >= 3),
  correo text not null unique,
  especialidad text not null default 'Medicina general',
  hora_inicio time not null default '09:00',
  hora_fin time not null default '18:00',
  dias text not null default '1,2,3,4,5,6',
  activo boolean not null default true,
  perfil_id uuid unique references public.perfiles (id) on delete set null,
  check (hora_inicio < hora_fin)
);

create table public.pacientes (
  id bigint generated always as identity primary key,
  nombre text not null check (length(trim(nombre)) >= 3),
  telefono text not null unique check (telefono ~ '^[0-9]{10}$'),
  creado_por uuid default auth.uid() references public.perfiles (id) on delete set null,
  creado_en timestamptz not null default now()
);

create table public.citas (
  id bigint generated always as identity primary key,
  paciente_id bigint not null references public.pacientes (id) on delete cascade,
  doctor_id bigint not null references public.doctores (id) on delete restrict,
  fecha date not null,
  hora time not null,
  motivo text not null default 'Consulta general' check (length(motivo) <= 200),
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'confirmada', 'atendida', 'no_asistio')),
  creado_por uuid default auth.uid() references public.perfiles (id) on delete set null,
  creado_en timestamptz not null default now(),
  actualizado_por uuid references public.perfiles (id) on delete set null,
  actualizado_en timestamptz not null default now(),
  unique (doctor_id, fecha, hora)
);

create index citas_fecha_idx on public.citas (fecha);
create index citas_paciente_idx on public.citas (paciente_id);

create function public.ahora_mx() returns timestamp
language sql stable as $$ select (now() at time zone 'America/Mexico_City') $$;

create function public.mi_rol() returns text
language sql stable security definer set search_path = public as $$
  select rol from perfiles where id = auth.uid() and activo
$$;

create function public.mi_doctor_id() returns bigint
language sql stable security definer set search_path = public as $$
  select d.id from doctores d join perfiles p on p.id = d.perfil_id
  where d.perfil_id = auth.uid() and p.activo
$$;

create function public.registrar_cambio() returns trigger
language plpgsql as $$
begin
  new.actualizado_en := now();
  new.actualizado_por := auth.uid();
  return new;
end $$;

create trigger citas_auditoria
  before update on public.citas
  for each row execute function public.registrar_cambio();

create function public.nuevo_usuario() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_correo text := lower(new.email);
  v_rol text := coalesce(new.raw_app_meta_data ->> 'rol', '');
  v_nombre text := coalesce(nullif(trim(new.raw_user_meta_data ->> 'nombre'), ''), split_part(new.email, '@', 1));
begin
  if v_correo = 'admin@medicitas.app' and not exists (select 1 from perfiles where rol = 'admin') then
    v_rol := 'admin';
    v_nombre := 'Administrador';
  elsif v_rol not in ('recepcion', 'doctor') then
    v_rol := 'sin_acceso';
  end if;
  insert into perfiles (id, nombre, correo, usuario, rol, debe_cambiar)
  values (new.id, v_nombre, v_correo, split_part(v_correo, '@', 1), v_rol, true);
  return new;
end $$;

create trigger al_crear_usuario
  after insert on auth.users
  for each row execute function public.nuevo_usuario();

create function public.marcar_asistencia(p_cita bigint, p_estado text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_estado not in ('atendida', 'no_asistio') then
    raise exception 'Estado no permitido.';
  end if;
  update citas set estado = p_estado
  where id = p_cita and doctor_id = mi_doctor_id() and fecha <= ahora_mx()::date;
  if not found then
    raise exception 'Solo puedes marcar tus citas de hoy o de días pasados.';
  end if;
end $$;

create function public.ya_cambie_contrasena() returns void
language sql security definer set search_path = public as $$
  update perfiles set debe_cambiar = false where id = auth.uid()
$$;

revoke execute on function public.marcar_asistencia(bigint, text), public.ya_cambie_contrasena() from public, anon;
grant execute on function public.marcar_asistencia(bigint, text), public.ya_cambie_contrasena() to authenticated;

grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;
grant execute on function public.mi_rol(), public.mi_doctor_id(), public.ahora_mx() to authenticated, service_role;

alter table public.perfiles enable row level security;
alter table public.doctores enable row level security;
alter table public.pacientes enable row level security;
alter table public.citas enable row level security;

create policy "ver mi perfil" on public.perfiles for select to authenticated
  using (id = auth.uid() or mi_rol() = 'admin');
create policy "admin edita perfiles" on public.perfiles for update to authenticated
  using (mi_rol() = 'admin') with check (mi_rol() = 'admin');

create policy "personal ve los doctores" on public.doctores for select to authenticated
  using (mi_rol() in ('admin', 'recepcion', 'doctor'));
create policy "admin edita doctores" on public.doctores for update to authenticated
  using (mi_rol() = 'admin') with check (mi_rol() = 'admin');

create policy "recepcion administra pacientes" on public.pacientes for all to authenticated
  using (mi_rol() = 'recepcion') with check (mi_rol() = 'recepcion');
create policy "doctor ve a sus pacientes" on public.pacientes for select to authenticated
  using (mi_rol() = 'doctor' and exists (
    select 1 from citas c where c.paciente_id = pacientes.id and c.doctor_id = mi_doctor_id()));

create policy "recepcion administra citas" on public.citas for all to authenticated
  using (mi_rol() = 'recepcion') with check (mi_rol() = 'recepcion');
create policy "doctor ve sus citas" on public.citas for select to authenticated
  using (doctor_id = mi_doctor_id());

alter publication supabase_realtime add table public.citas, public.pacientes, public.doctores;

insert into public.pacientes (nombre, telefono, creado_por) values
  ('Ana Torres', '3511234567', null),
  ('Carlos Herrera', '3518762210', null),
  ('Jorge Castillo', '3514023398', null),
  ('Luis Ramírez', '3512345678', null),
  ('Mariana López', '3515597812', null),
  ('Sofía Mendoza', '3513186604', null);
