-- Mini admin: solo quien está en public.admins (migrations/20261208000000_admin.sql).
\set ON_ERROR_STOP on
\pset tuples_only on
\pset format unaligned

create or replace function pg_temp.igual(p_real bigint, p_esperado bigint, p_que text) returns void language plpgsql as $$
begin
  if p_real is distinct from p_esperado then raise exception 'FALLÓ: % (esperado %, dio %)', p_que, p_esperado, p_real; end if;
  raise notice 'ok  %', p_que;
end $$;
create or replace function pg_temp.debe_fallar(p_sql text, p_que text) returns void language plpgsql as $$
begin
  begin execute p_sql; exception when others then return; end;
  raise exception 'DEBÍA FALLAR y no falló: %', p_que;
end $$;

insert into auth.users (id, email) values
  ('e0000000-0000-0000-0000-000000000001', 'admin-prueba@ejemplo.com'),
  ('e0000000-0000-0000-0000-000000000002', 'admin-vencido@ejemplo.com'),
  ('e0000000-0000-0000-0000-000000000003', 'admin-activo@ejemplo.com'),
  ('e0000000-0000-0000-0000-000000000009', 'el-admin@ejemplo.com');
insert into public.admins (user_id) values ('e0000000-0000-0000-0000-000000000009');
update public.subscriptions set status = 'expired', trial_ends_at = now() - interval '2 days' where user_id = 'e0000000-0000-0000-0000-000000000002';
update public.subscriptions set status = 'active', current_period_end = now() + interval '10 days' where user_id = 'e0000000-0000-0000-0000-000000000003';

-- Nadie de afuera las puede usar
set role anon;
select pg_temp.debe_fallar('select * from public.admin_usuarios()', 'anon ve usuarios');
select pg_temp.debe_fallar('select * from public.admin_lista_espera()', 'anon ve la lista de espera');
reset role;
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"e0000000-0000-0000-0000-000000000002","role":"authenticated"}', false);
select pg_temp.debe_fallar('select * from public.admin_usuarios()', 'una persona logueada ve usuarios');
select pg_temp.debe_fallar('select * from public.admin_lista_espera()', 'una persona logueada ve la lista de espera');
select pg_temp.debe_fallar($$select public.admin_accion('e0000000-0000-0000-0000-000000000002', 'pagado')$$, 'una persona logueada se habilita sola');
select pg_temp.debe_fallar('select * from public.admins', 'una persona logueada lee quién es admin');
select pg_temp.debe_fallar($$insert into public.admins values ('e0000000-0000-0000-0000-000000000002')$$, 'una persona logueada se hace admin');
select pg_temp.igual((select public.soy_admin()::int), 0, 'una persona común no es admin');
reset role;

set role authenticated;
select set_config('request.jwt.claims', '{"sub":"e0000000-0000-0000-0000-000000000009","role":"authenticated"}', false);
select pg_temp.igual((select public.soy_admin()::int), 1, 'el admin es admin');
select pg_temp.igual((select count(*) from public.admin_usuarios() where email like 'admin-%@ejemplo.com'), 3, 'la lista trae las cuentas con su mail');
select pg_temp.igual((select (count(*) >= 0)::int from public.admin_lista_espera()), 1, 'el admin ve la lista de espera');

-- Pagó: el vencido pasa a activo con 30 días
select pg_temp.igual((select count(*) from (select public.admin_accion('e0000000-0000-0000-0000-000000000002', 'pagado', 'pagó por link') as e) x where e = 'active'), 1, 'pagado → active');
reset role;
select pg_temp.igual((select count(*) from public.subscriptions where user_id = 'e0000000-0000-0000-0000-000000000002' and billing_method = 'manual' and current_period_end between now() + interval '29 days' and now() + interval '31 days'), 1, 'pagado suma 30 días desde hoy');
select pg_temp.igual((select count(*) from public.subscription_events where user_id = 'e0000000-0000-0000-0000-000000000002' and reason = 'admin: pagó por link'), 1, 'pagado deja su evento con el motivo');

-- Renovación del activo: suma desde que vence, y queda anotada aunque no cambie el estado
set role authenticated;
select public.admin_accion('e0000000-0000-0000-0000-000000000003', 'pagado');
reset role;
select pg_temp.igual((select count(*) from public.subscriptions where user_id = 'e0000000-0000-0000-0000-000000000003' and current_period_end between now() + interval '39 days' and now() + interval '41 days'), 1, 'renovar antes de vencer no pierde días');
select pg_temp.igual((select count(*) from public.subscription_events where user_id = 'e0000000-0000-0000-0000-000000000003' and reason = 'admin: pagado'), 1, 'la renovación queda anotada');

-- Prueba +7: sí al que está en prueba, no al que pagó
set role authenticated;
select public.admin_accion('e0000000-0000-0000-0000-000000000001', 'prueba');
select pg_temp.debe_fallar($$select public.admin_accion('e0000000-0000-0000-0000-000000000003', 'prueba')$$, 'extender prueba a quien ya pagó');
select pg_temp.debe_fallar($$select public.admin_accion('e0000000-0000-0000-0000-000000000001', 'cualquiera')$$, 'acción desconocida');
reset role;
select pg_temp.igual((select count(*) from public.subscriptions where user_id = 'e0000000-0000-0000-0000-000000000001' and status = 'trial' and trial_ends_at > now() + interval '8 days'), 1, '+7 días de prueba');

-- Bloquear y desbloquear
set role authenticated;
select pg_temp.igual((select count(*) from (select public.admin_accion('e0000000-0000-0000-0000-000000000003', 'bloquear') as e) x where e = 'blocked'), 1, 'bloquear → blocked');
select pg_temp.igual((select count(*) from (select public.admin_accion('e0000000-0000-0000-0000-000000000003', 'desbloquear') as e) x where e = 'active'), 1, 'desbloquear → vuelve a active');
reset role;
select set_config('request.jwt.claims', '', false);
\echo 'TODO OK: mini admin.'
