-- Parte legal: arrepentimiento, baja, borrar la cuenta y trámites (migrations/20261209010000_legal.sql).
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

insert into auth.users (id, email) values ('a1000000-0000-0000-0000-000000000001', 'legal-borra@ejemplo.com'), ('a1000000-0000-0000-0000-000000000002', 'legal-otro@ejemplo.com');
insert into public.daily_closes (business_id, date, sales_total) select id, current_date, 1000 from public.businesses where owner_id = 'a1000000-0000-0000-0000-000000000001';

set role anon;
select pg_temp.igual((select length(public.pedir_arrepentimiento('Legal-Borra@ejemplo.com', '3756 123456'))), 8, 'arrepentimiento sin entrar → número de trámite de 8');
select pg_temp.debe_fallar($$select public.pedir_arrepentimiento('no-es-un-mail', null)$$, 'mail inválido');
select pg_temp.debe_fallar('select * from public.tramites', 'anon lee los trámites');
select pg_temp.debe_fallar('select public.darme_de_baja()', 'anon se da de baja');
select pg_temp.debe_fallar('select public.borrar_mi_cuenta()', 'anon borra una cuenta');
reset role;
select pg_temp.igual((select count(*) from public.tramites where tipo = 'arrepentimiento' and email = 'legal-borra@ejemplo.com' and user_id = 'a1000000-0000-0000-0000-000000000001'), 1, 'el arrepentimiento queda unido a la cuenta');

set role authenticated;
select set_config('request.jwt.claims', '{"sub":"a1000000-0000-0000-0000-000000000001","role":"authenticated"}', false);
select pg_temp.igual((select count(*) from public.darme_de_baja() where length(numero) = 8 and hasta is not null), 1, 'baja → trámite y hasta cuándo puede usar la app');
select pg_temp.igual((select length(public.borrar_mi_cuenta())), 8, 'borrar mi cuenta → número de trámite');
reset role;
select pg_temp.igual((select count(*) from auth.users where id = 'a1000000-0000-0000-0000-000000000001'), 0, 'la cuenta se borró');
select pg_temp.igual((select count(*) from public.businesses where owner_id = 'a1000000-0000-0000-0000-000000000001'), 0, 'el negocio se borró');
select pg_temp.igual((select count(*) from public.subscriptions where user_id = 'a1000000-0000-0000-0000-000000000001'), 0, 'la suscripción se borró');
select pg_temp.igual((select count(*) from auth.users where id = 'a1000000-0000-0000-0000-000000000002'), 1, 'la otra cuenta sigue intacta');
select pg_temp.igual((select count(*) from public.tramites where tipo = 'cuenta_borrada' and email is null), 1, 'el trámite de borrado no guarda el mail');

insert into public.admin_panel (usuario, clave_hash) values ('legal-admin', extensions.crypt('clave-de-prueba', extensions.gen_salt('bf', 6)));
set role anon;
select set_config('request.jwt.claims', '', false);
select pg_temp.debe_fallar($$select * from public.panel_tramites('inventado')$$, 'trámites sin sesión de admin');
create temp table tk as select public.panel_entrar('legal-admin', 'clave-de-prueba') as t;
select pg_temp.igual((select count(*) from public.panel_tramites((select t from tk))), (select 3), 'el admin ve los 3 trámites');
reset role;
delete from public.admin_panel where usuario = 'legal-admin';
\echo
\echo TODO OK: parte legal.
