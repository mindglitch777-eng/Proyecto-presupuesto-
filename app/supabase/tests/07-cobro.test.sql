-- Cobro automático de Mercado Pago (migrations/20261210000000_cobro_mercadopago.sql).
\set ON_ERROR_STOP on
\pset tuples_only on
\pset format unaligned

create or replace function pg_temp.igual(p_real text, p_esperado text, p_que text) returns void language plpgsql as $$
begin
  if p_real is distinct from p_esperado then raise exception 'FALLÓ: % (esperado %, dio %)', p_que, p_esperado, p_real; end if;
  raise notice 'ok  %', p_que;
end $$;
create or replace function pg_temp.debe_fallar(p_sql text, p_que text) returns void language plpgsql as $$
begin
  begin execute p_sql; exception when others then return; end;
  raise exception 'DEBÍA FALLAR y no falló: %', p_que;
end $$;

insert into public.cobro_config (clave_hash) values (encode(extensions.digest('clave-de-prueba-de-cobro-0123456789abcdef', 'sha256'), 'hex'));
insert into auth.users (id, email) values ('c1000000-0000-0000-0000-000000000001', 'cobro@ejemplo.com');
update public.subscriptions set status = 'expired', trial_ends_at = now() - interval '1 day' where user_id = 'c1000000-0000-0000-0000-000000000001';

set role anon;
select pg_temp.debe_fallar($$select public.cobro_pago('otra-clave-cualquiera-0123456789abcdefgh', 'c1000000-0000-0000-0000-000000000001', 'p1', 19900, 'approved', '{}')$$, 'con clave falsa no se acredita');
select pg_temp.debe_fallar($$select * from public.cobro_datos(null, 'c1000000-0000-0000-0000-000000000001')$$, 'sin clave no se leen datos');
select pg_temp.debe_fallar('select * from public.cobro_config', 'anon lee la config');
select pg_temp.igual((select email from public.cobro_datos('clave-de-prueba-de-cobro-0123456789abcdef', 'c1000000-0000-0000-0000-000000000001')), 'cobro@ejemplo.com', 'con la clave lee mail y plan');
select public.cobro_suscripcion('clave-de-prueba-de-cobro-0123456789abcdef', 'c1000000-0000-0000-0000-000000000001', 'pre-1', 'authorized');
select pg_temp.igual(public.cobro_pago('clave-de-prueba-de-cobro-0123456789abcdef', 'c1000000-0000-0000-0000-000000000001', 'p1', 19900, 'approved', '{}'), 'acreditado', 'cobro aprobado');
select pg_temp.igual(public.cobro_pago('clave-de-prueba-de-cobro-0123456789abcdef', 'c1000000-0000-0000-0000-000000000001', 'p1', 19900, 'approved', '{}'), 'repetido', 'aviso repetido no suma de nuevo');
reset role;
select pg_temp.igual((select public.estado_de('c1000000-0000-0000-0000-000000000001')), 'active', 'queda pagando');
select pg_temp.igual((select (current_period_end > now() + interval '29 days' and current_period_end < now() + interval '31 days')::text from public.subscriptions where user_id = 'c1000000-0000-0000-0000-000000000001'), 'true', '30 días, no 60');
select pg_temp.igual((select count(*)::text from public.payments where user_id = 'c1000000-0000-0000-0000-000000000001'), '1', 'un solo pago guardado');

set role anon;
select pg_temp.igual(public.cobro_pago('clave-de-prueba-de-cobro-0123456789abcdef', 'c1000000-0000-0000-0000-000000000001', 'p2', 19900, 'rejected', '{}'), 'rechazado', 'cobro rechazado');
reset role;
select pg_temp.igual((select public.estado_de('c1000000-0000-0000-0000-000000000001')), 'past_due', 'rechazado → atrasado pero con acceso');

set role anon;
select public.cobro_suscripcion('clave-de-prueba-de-cobro-0123456789abcdef', 'c1000000-0000-0000-0000-000000000001', 'pre-viejo', 'cancelled');
reset role;
select pg_temp.igual((select mp_status from public.subscriptions where user_id = 'c1000000-0000-0000-0000-000000000001'), 'authorized', 'una suscripción vieja cancelada no pisa la actual');
set role anon;
select public.cobro_suscripcion('clave-de-prueba-de-cobro-0123456789abcdef', 'c1000000-0000-0000-0000-000000000001', 'pre-1', 'cancelled');
reset role;
select pg_temp.igual((select mp_status || ' ' || public.estado_de(user_id) from public.subscriptions where user_id = 'c1000000-0000-0000-0000-000000000001'), 'cancelled past_due', 'cancela en MP pero sigue hasta el fin de lo pagado');

-- en prueba: el primer cobro arranca al terminar la prueba
insert into auth.users (id, email) values ('c1000000-0000-0000-0000-000000000002', 'cobro2@ejemplo.com');
update public.subscriptions set status = 'trial', trial_ends_at = now() + interval '5 days' where user_id = 'c1000000-0000-0000-0000-000000000002';
select public.cobro_pago('clave-de-prueba-de-cobro-0123456789abcdef', 'c1000000-0000-0000-0000-000000000002', 'p3', 12900, 'approved', '{}');
select pg_temp.igual((select (current_period_end > now() + interval '34 days')::text from public.subscriptions where user_id = 'c1000000-0000-0000-0000-000000000002'), 'true', 'pagando en la prueba no pierde los días de prueba');

\echo TODO OK
