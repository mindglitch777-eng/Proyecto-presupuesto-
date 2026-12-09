-- Parte legal: botón de arrepentimiento (Res. 424/2020), botón de baja (Res. 316/2018), borrar la cuenta (Ley 25.326)
-- y constancia de aceptación de los términos. Cada pedido deja un trámite con número para el cliente y para el admin.

create table if not exists public.tramites (
  numero text primary key,
  tipo text not null check (tipo in ('arrepentimiento', 'baja', 'cuenta_borrada')),
  email text,          -- el mail que dejó (arrepentimiento y baja); en cuenta_borrada no se guarda (se borró todo)
  contacto text,       -- WhatsApp u otro dato que dejó para responderle
  user_id uuid,        -- sin clave foránea: el trámite queda aunque se borre la cuenta
  detalle text,
  atendido_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.tramites enable row level security;
revoke all on public.tramites from anon, authenticated;

create or replace function public.nuevo_numero_tramite()
returns text
language sql
volatile
set search_path = ''
as $$
  select upper(substr(encode(extensions.gen_random_bytes(5), 'hex'), 1, 8));
$$;
revoke all on function public.nuevo_numero_tramite() from public, anon, authenticated;

-- Botón de arrepentimiento: sin necesidad de entrar a la cuenta. Devuelve el número de trámite.
create or replace function public.pedir_arrepentimiento(p_email text, p_contacto text default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  n text := public.nuevo_numero_tramite();
  mail text := lower(trim(coalesce(p_email, '')));
begin
  if mail !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(mail) > 200 then raise exception 'Revisá el mail.'; end if;
  if (select count(*) from public.tramites where email = mail and created_at > now() - interval '1 day') >= 5 then
    raise exception 'Ya recibimos tu pedido. Te vamos a contactar.';
  end if;
  insert into public.tramites (numero, tipo, email, contacto, user_id)
  values (n, 'arrepentimiento', mail, left(nullif(trim(p_contacto), ''), 80), (select id from auth.users where lower(email) = mail));
  return n;
end;
$$;

-- Botón de baja (con la cuenta abierta): no se cobra más; sigue usando la app hasta que venza lo pagado o la prueba.
create or replace function public.darme_de_baja()
returns table (numero text, hasta timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  yo uuid := (select auth.uid());
  n text := public.nuevo_numero_tramite();
  s public.subscriptions%rowtype;
begin
  if yo is null then raise exception 'Entrá a tu cuenta para darte de baja.'; end if;
  select * into s from public.subscriptions where user_id = yo;
  insert into public.tramites (numero, tipo, email, user_id, detalle)
  values (n, 'baja', (select email from auth.users where id = yo), yo, 'estado: ' || coalesce(s.status, 'sin suscripción'));
  insert into public.subscription_events (user_id, from_status, to_status, reason)
  values (yo, s.status, coalesce(s.status, 'none'), 'baja pedida por el cliente (trámite ' || n || ')');
  return query select n, case when s.status = 'trial' then s.trial_ends_at else s.current_period_end end;
end;
$$;

-- Borrar la cuenta y TODOS los datos (negocio, cierres, productos, fiados, suscripción): se van en cascada.
-- Solo queda el número de trámite, sin datos personales.
create or replace function public.borrar_mi_cuenta()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  yo uuid := (select auth.uid());
  n text := public.nuevo_numero_tramite();
begin
  if yo is null then raise exception 'Entrá a tu cuenta para borrarla.'; end if;
  insert into public.tramites (numero, tipo, detalle) values (n, 'cuenta_borrada', 'cuenta y datos borrados a pedido del titular');
  delete from public.admins where user_id = yo;
  delete from auth.users where id = yo;
  return n;
end;
$$;

-- Lista de trámites para el admin (panel con usuario y contraseña).
create or replace function public.panel_tramites(p_token text)
returns table (numero text, tipo text, email text, contacto text, detalle text, atendido_at timestamptz, created_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.panel_abrir(p_token);
  return query select t.numero, t.tipo, t.email, t.contacto, t.detalle, t.atendido_at, t.created_at
    from public.tramites t order by t.created_at desc limit 200;
end;
$$;

create or replace function public.panel_tramite_atendido(p_token text, p_numero text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.panel_abrir(p_token);
  update public.tramites set atendido_at = now() where numero = p_numero;
end;
$$;

revoke all on function public.pedir_arrepentimiento(text, text) from public;
revoke all on function public.darme_de_baja() from public, anon;
revoke all on function public.borrar_mi_cuenta() from public, anon;
revoke all on function public.panel_tramites(text) from public;
revoke all on function public.panel_tramite_atendido(text, text) from public;
grant execute on function public.pedir_arrepentimiento(text, text) to anon, authenticated, service_role;
grant execute on function public.darme_de_baja() to authenticated, service_role;
grant execute on function public.borrar_mi_cuenta() to authenticated, service_role;
grant execute on function public.panel_tramites(text) to anon, authenticated, service_role;
grant execute on function public.panel_tramite_atendido(text, text) to anon, authenticated, service_role;
