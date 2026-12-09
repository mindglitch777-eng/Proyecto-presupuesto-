-- Admin con usuario y contraseña propios (separado de las cuentas de la app). Decisión del dueño 09/12/2026.
-- La contraseña se guarda cifrada (bcrypt). Al entrar se crea una sesión con un código al azar de 256 bits;
-- la base guarda solo su huella (sha256). 5 intentos fallidos seguidos bloquean el panel 15 minutos.
-- Nadie puede leer estas tablas desde la app: solo se usan a través de las funciones panel_*.

create table if not exists public.admin_panel (
  usuario text primary key,
  clave_hash text not null,
  fallos integer not null default 0,
  bloqueado_hasta timestamptz
);
create table if not exists public.admin_sesiones (
  token_hash text primary key,
  usuario text not null references public.admin_panel (usuario) on delete cascade,
  vence timestamptz not null
);
alter table public.admin_panel enable row level security;
alter table public.admin_sesiones enable row level security;
revoke all on public.admin_panel, public.admin_sesiones from anon, authenticated;

-- Las funciones admin_* aceptan al admin de la app (tabla admins) o una sesión del panel abierta en esta misma transacción.
create or replace function public.exigir_admin()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (public.soy_admin() or coalesce(current_setting('enclaro.panel', true), '') = 'si') then
    raise exception 'Solo para el admin.' using errcode = '42501';
  end if;
end;
$$;

-- Entrar: devuelve el código de sesión, 'bloqueado' o null (usuario o contraseña mal). No tira error para que el fallo quede contado.
create or replace function public.panel_entrar(p_usuario text, p_clave text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  fila public.admin_panel%rowtype;
  token text;
begin
  if exists (select 1 from public.admin_panel where bloqueado_hasta > now()) then return 'bloqueado'; end if;
  select * into fila from public.admin_panel where lower(usuario) = lower(trim(coalesce(p_usuario, '')));
  if not found or fila.clave_hash <> extensions.crypt(coalesce(p_clave, ''), fila.clave_hash) then
    update public.admin_panel
       set fallos = fallos + 1,
           bloqueado_hasta = case when fallos + 1 >= 5 then now() + interval '15 minutes' else bloqueado_hasta end
     where usuario is not null; -- Supabase exige WHERE en los UPDATE que vienen de la web
    return null;
  end if;
  update public.admin_panel set fallos = 0, bloqueado_hasta = null where usuario = fila.usuario;
  delete from public.admin_sesiones where vence < now();
  token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into public.admin_sesiones (token_hash, usuario, vence)
  values (encode(extensions.digest(token, 'sha256'), 'hex'), fila.usuario, now() + interval '30 days');
  return token;
end;
$$;

create or replace function public.panel_valido(p_token text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_sesiones
    where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex') and vence > now()
  );
$$;

create or replace function public.panel_salir(p_token text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.admin_sesiones where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
$$;

-- Abre la sesión del panel solo para esta transacción (la usan las funciones panel_* de abajo).
create or replace function public.panel_abrir(p_token text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.panel_valido(p_token) then raise exception 'Sesión del panel vencida.' using errcode = '42501'; end if;
  perform set_config('enclaro.panel', 'si', true);
end;
$$;

create or replace function public.panel_usuarios(p_token text)
returns table (
  user_id uuid, email text, negocio text, rubro text, ciudad text, estado text, plan text, precio numeric,
  prueba_hasta timestamptz, pago_hasta timestamptz, bloqueado_desde timestamptz, bienvenida_hecha boolean,
  cierres integer, ultimo_cierre date, utm_content text, creado timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.panel_abrir(p_token);
  return query select * from public.admin_usuarios();
end;
$$;

create or replace function public.panel_lista_espera(p_token text)
returns table (numero integer, nombre text, whatsapp text, rubro text, ciudad text, numero_del_dia numeric, utm_content text, creado timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.panel_abrir(p_token);
  return query select * from public.admin_lista_espera();
end;
$$;

create or replace function public.panel_accion(p_token text, p_user uuid, p_accion text, p_motivo text default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.panel_abrir(p_token);
  return public.admin_accion(p_user, p_accion, p_motivo);
end;
$$;

revoke all on function public.panel_abrir(text) from public, anon, authenticated;
revoke all on function public.panel_entrar(text, text) from public;
revoke all on function public.panel_valido(text) from public;
revoke all on function public.panel_salir(text) from public;
revoke all on function public.panel_usuarios(text) from public;
revoke all on function public.panel_lista_espera(text) from public;
revoke all on function public.panel_accion(text, uuid, text, text) from public;
grant execute on function public.panel_entrar(text, text) to anon, authenticated, service_role;
grant execute on function public.panel_valido(text) to anon, authenticated, service_role;
grant execute on function public.panel_salir(text) to anon, authenticated, service_role;
grant execute on function public.panel_usuarios(text) to anon, authenticated, service_role;
grant execute on function public.panel_lista_espera(text) to anon, authenticated, service_role;
grant execute on function public.panel_accion(text, uuid, text, text) to anon, authenticated, service_role;
-- El usuario y la contraseña del dueño se cargan aparte (no van en el repositorio).
