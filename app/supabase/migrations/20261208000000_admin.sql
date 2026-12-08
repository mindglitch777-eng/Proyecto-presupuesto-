-- Mini admin (/admin). Qué agrega:
--   1. admin_usuarios(): la lista de cuentas con mail, negocio, estado, plan, vencimientos y cierres.
--   2. admin_lista_espera(): la lista de espera completa.
--   3. admin_accion(): "pagó +30 días", "+7 días de prueba", "bloquear" y "desbloquear", cada una con su motivo en subscription_events.
-- Seguridad: quién es admin lo decide la tabla public.admins (por id de cuenta, no por mail). Nadie la puede leer ni
-- escribir desde la app. Cada función revisa en el momento que quien la llama esté en esa tabla; si no, error.
-- No cambia tablas ni datos existentes.

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- ¿La persona logueada es admin? (la usa la pantalla para decidir si muestra /admin)
create or replace function public.soy_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;

create or replace function public.exigir_admin()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.soy_admin() then raise exception 'Solo para el admin.' using errcode = '42501'; end if;
end;
$$;

create or replace function public.admin_usuarios()
returns table (
  user_id uuid,
  email text,
  negocio text,
  rubro text,
  ciudad text,
  estado text,
  plan text,
  precio numeric,
  prueba_hasta timestamptz,
  pago_hasta timestamptz,
  bloqueado_desde timestamptz,
  bienvenida_hecha boolean,
  cierres integer,
  ultimo_cierre date,
  utm_content text,
  creado timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  perform public.exigir_admin();
  return query
  select
    u.id,
    u.email::text,
    b.name,
    b.rubro,
    b.ciudad,
    public.estado_de(u.id),
    s.plan,
    s.price,
    s.trial_ends_at,
    s.current_period_end,
    s.blocked_at,
    b.onboarding_completed_at is not null,
    coalesce(c.cuantos, 0)::integer,
    c.ultimo,
    b.utm_content,
    u.created_at
  from auth.users u
  left join public.subscriptions s on s.user_id = u.id
  left join public.businesses b on b.owner_id = u.id
  left join lateral (
    select count(*) as cuantos, max(d.date) as ultimo from public.daily_closes d where d.business_id = b.id
  ) c on true
  order by u.created_at desc;
end;
$$;

create or replace function public.admin_lista_espera()
returns table (numero integer, nombre text, whatsapp text, rubro text, ciudad text, numero_del_dia numeric, utm_content text, creado timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  perform public.exigir_admin();
  return query
  select w.founder_number, w.name, w.whatsapp, w.rubro, w.ciudad, w.numero_del_dia, w.utm_content, w.created_at
  from public.waitlist w
  order by w.created_at desc;
end;
$$;

-- p_accion: 'pagado' (+30 días desde hoy o desde que vence, lo que sea más tarde), 'prueba' (+7 días de prueba),
-- 'bloquear', 'desbloquear'. Devuelve el estado nuevo.
create or replace function public.admin_accion(p_user uuid, p_accion text, p_motivo text default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  antes public.subscriptions%rowtype;
  despues public.subscriptions%rowtype;
  motivo text := 'admin: ' || coalesce(nullif(trim(p_motivo), ''), p_accion);
begin
  perform public.exigir_admin();
  select * into antes from public.subscriptions where user_id = p_user for update;
  if not found then raise exception 'Esa cuenta no tiene suscripción.'; end if;
  perform set_config('enclaro.motivo', motivo, true);

  if p_accion = 'pagado' then
    update public.subscriptions
       set status = 'active', billing_method = 'manual', blocked_at = null,
           current_period_end = greatest(coalesce(current_period_end, now()), now()) + interval '30 days'
     where user_id = p_user returning * into despues;
  elsif p_accion = 'prueba' then
    if antes.status not in ('trial', 'expired') or antes.current_period_end is not null then
      raise exception 'Solo se extiende la prueba a quien nunca pagó.';
    end if;
    update public.subscriptions
       set status = 'trial',
           trial_ends_at = greatest(coalesce(trial_ends_at, now()), now()) + interval '7 days'
     where user_id = p_user returning * into despues;
  elsif p_accion = 'bloquear' then
    update public.subscriptions set blocked_at = now() where user_id = p_user returning * into despues;
  elsif p_accion = 'desbloquear' then
    update public.subscriptions set blocked_at = null where user_id = p_user returning * into despues;
  else
    raise exception 'Acción desconocida: %', p_accion;
  end if;

  -- El trigger ya anota los cambios de estado y de bloqueo; las renovaciones sin cambio de estado se anotan acá.
  if antes.status is not distinct from despues.status and antes.blocked_at is not distinct from despues.blocked_at then
    insert into public.subscription_events (user_id, from_status, to_status, reason) values (p_user, antes.status, despues.status, motivo);
  end if;
  return public.estado_de(p_user);
end;
$$;

revoke all on function public.soy_admin() from public, anon;
revoke all on function public.exigir_admin() from public, anon, authenticated;
revoke all on function public.admin_usuarios() from public, anon;
revoke all on function public.admin_lista_espera() from public, anon;
revoke all on function public.admin_accion(uuid, text, text) from public, anon;
grant execute on function public.soy_admin() to authenticated, service_role;
grant execute on function public.admin_usuarios() to authenticated, service_role;
grant execute on function public.admin_lista_espera() to authenticated, service_role;
grant execute on function public.admin_accion(uuid, text, text) to authenticated, service_role;

-- El dueño de En Claro es admin.
insert into public.admins (user_id)
select id from auth.users where lower(email) = 'mindglitch777@gmail.com'
on conflict do nothing;
