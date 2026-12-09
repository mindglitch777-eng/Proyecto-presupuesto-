-- Cobro automático con Mercado Pago (suscripción mensual, preapproval sin plan).
-- La app no tiene la clave secreta de Supabase: el servidor (Cloudflare) se identifica con una clave propia
-- (ENCLARO_COBRO_CLAVE) cuyo hash vive en cobro_config. Solo quien la tiene puede registrar cobros.

alter table public.subscriptions add column if not exists mp_status text;

create table if not exists public.cobro_config (
  id int primary key default 1 check (id = 1),
  clave_hash text not null
);
alter table public.cobro_config enable row level security;
revoke all on public.cobro_config from anon, authenticated;

create or replace function public.cobro_verificar(p_clave text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_clave is null or length(p_clave) < 32 or not exists (
    select 1 from public.cobro_config c where c.clave_hash = encode(extensions.digest(p_clave, 'sha256'), 'hex')
  ) then
    raise exception 'clave de cobro incorrecta';
  end if;
end;
$$;

-- Datos para armar la suscripción en Mercado Pago (plan y precio salen de la base, no del navegador).
create or replace function public.cobro_datos(p_clave text, p_user uuid)
returns table (email text, plan text, precio numeric, estado text, prueba_hasta timestamptz, pago_hasta timestamptz, mp_preapproval_id text, mp_status text)
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.cobro_verificar(p_clave);
  return query
    select u.email::text, s.plan, s.price, public.estado_de(u.id), s.trial_ends_at, s.current_period_end, s.mp_preapproval_id, s.mp_status
    from auth.users u left join public.subscriptions s on s.user_id = u.id
    where u.id = p_user;
end;
$$;

-- Estado de la suscripción en Mercado Pago (pending, authorized, paused, cancelled).
-- No corta el acceso: quien cancela sigue hasta el fin de lo pagado, y después vence solo.
create or replace function public.cobro_suscripcion(p_clave text, p_user uuid, p_preapproval text, p_estado text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.subscriptions%rowtype;
begin
  perform public.cobro_verificar(p_clave);
  select * into s from public.subscriptions where user_id = p_user for update;
  if not found then return; end if;
  -- Una suscripción vieja (reemplazada por otra) no pisa a la actual.
  if s.mp_preapproval_id is not null and s.mp_preapproval_id <> p_preapproval and p_estado <> 'authorized' then return; end if;
  update public.subscriptions
     set mp_preapproval_id = p_preapproval, mp_status = p_estado, billing_method = 'mp_suscripcion'
   where user_id = p_user;
  if s.mp_status is distinct from p_estado then
    insert into public.subscription_events (user_id, from_status, to_status, reason)
    values (p_user, s.status, s.status, 'Mercado Pago: suscripción ' || p_estado);
  end if;
end;
$$;

-- Un cobro mensual. Idempotente: el mismo pago avisado dos veces no suma dos meses.
create or replace function public.cobro_pago(p_clave text, p_user uuid, p_payment_id text, p_monto numeric, p_estado text, p_raw jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  s public.subscriptions%rowtype;
  nuevo boolean;
  desde timestamptz;
begin
  perform public.cobro_verificar(p_clave);
  select * into s from public.subscriptions where user_id = p_user for update;
  if not found then return 'sin suscripción'; end if;

  if p_estado = 'approved' then
    insert into public.payments (user_id, mp_payment_id, amount, status, paid_at, raw)
    values (p_user, p_payment_id, p_monto, p_estado, now(), p_raw)
    on conflict (mp_payment_id) do nothing;
    get diagnostics nuevo = row_count;
    if not nuevo then return 'repetido'; end if;
    -- Si paga antes de que termine la prueba o lo ya pagado, el mes nuevo arranca cuando termina eso.
    desde := greatest(now(), coalesce(s.current_period_end, now()), case when s.status = 'trial' then coalesce(s.trial_ends_at, now()) else now() end);
    update public.subscriptions
       set status = 'active', current_period_end = desde + interval '30 days', billing_method = 'mp_suscripcion'
     where user_id = p_user;
    insert into public.subscription_events (user_id, from_status, to_status, reason)
    values (p_user, s.status, 'active', 'Mercado Pago: cobro aprobado $' || p_monto || ' (pago ' || p_payment_id || ')');
    return 'acreditado';
  end if;

  if p_estado in ('rejected', 'cancelled') then
    update public.payments set status = p_estado where mp_payment_id = p_payment_id and status <> 'approved';
    if s.status = 'active' then
      update public.subscriptions set status = 'past_due' where user_id = p_user;
      insert into public.subscription_events (user_id, from_status, to_status, reason)
      values (p_user, 'active', 'past_due', 'Mercado Pago: cobro rechazado (pago ' || p_payment_id || ')');
    end if;
    return 'rechazado';
  end if;
  return 'ignorado';
end;
$$;

revoke all on function public.cobro_verificar(text) from public;
revoke all on function public.cobro_datos(text, uuid) from public;
revoke all on function public.cobro_suscripcion(text, uuid, text, text) from public;
revoke all on function public.cobro_pago(text, uuid, text, numeric, text, jsonb) from public;
grant execute on function public.cobro_datos(text, uuid) to anon, authenticated, service_role;
grant execute on function public.cobro_suscripcion(text, uuid, text, text) to anon, authenticated, service_role;
grant execute on function public.cobro_pago(text, uuid, text, numeric, text, jsonb) to anon, authenticated, service_role;
