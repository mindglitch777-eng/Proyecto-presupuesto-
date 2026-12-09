-- Admin con usuario y contraseña propios (migrations/20261209000000_panel_admin.sql).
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

insert into public.admin_panel (usuario, clave_hash) values ('dueno@ejemplo.com', extensions.crypt('clave-larga-de-prueba', extensions.gen_salt('bf', 6)));
insert into auth.users (id, email) values ('f0000000-0000-0000-0000-000000000001', 'panel-cliente@ejemplo.com');

set role anon;
select pg_temp.debe_fallar('select * from public.admin_panel', 'anon lee la contraseña');
select pg_temp.debe_fallar('select * from public.admin_sesiones', 'anon lee las sesiones');
select pg_temp.debe_fallar($$select public.panel_abrir('x')$$, 'anon abre el panel a mano');
select pg_temp.debe_fallar($$select * from public.panel_usuarios('codigo-inventado')$$, 'código inventado ve usuarios');
select pg_temp.debe_fallar('select * from public.admin_usuarios()', 'anon ve usuarios sin panel');
select pg_temp.igual((select count(*) from (select public.panel_entrar('dueno@ejemplo.com', 'mal') as t) x where t is null), 1, 'contraseña mal → no entra');
select pg_temp.igual((select count(*) from (select public.panel_entrar('otro@ejemplo.com', 'clave-larga-de-prueba') as t) x where t is null), 1, 'usuario mal → no entra');
create temp table t as select public.panel_entrar('DUENO@ejemplo.com ', 'clave-larga-de-prueba') as token;
select pg_temp.igual((select length(token) from t), 64, 'usuario y contraseña bien → código de 64 caracteres');
select pg_temp.igual((select public.panel_valido(token)::int from t), 1, 'el código vale');
select pg_temp.igual((select count(*) from public.panel_usuarios((select token from t)) where email = 'panel-cliente@ejemplo.com'), 1, 'con el código ve las cuentas');
select pg_temp.igual((select count(*) from (select public.panel_accion((select token from t), 'f0000000-0000-0000-0000-000000000001', 'pagado') as e) x where e = 'active'), 1, 'con el código habilita 30 días');
select pg_temp.debe_fallar('select * from public.admin_usuarios()', 'la sesión del panel no queda abierta después');
select public.panel_salir(token) from t;
select pg_temp.igual((select public.panel_valido(token)::int from t), 0, 'al salir el código deja de valer');
reset role;
select pg_temp.igual((select count(*) from public.admin_sesiones where token_hash = (select token from t)), 0, 'la base no guarda el código, solo su huella');

-- 5 fallos seguidos bloquean 15 minutos (aunque después pongan la contraseña bien)
set role anon;
select public.panel_entrar('dueno@ejemplo.com', 'mal') from generate_series(1, 5);
select pg_temp.igual((select count(*) from (select public.panel_entrar('dueno@ejemplo.com', 'clave-larga-de-prueba') as r) x where r = 'bloqueado'), 1, '5 fallos → bloqueado');
reset role;
delete from public.admin_panel where usuario = 'dueno@ejemplo.com';
\echo
\echo TODO OK: panel con usuario y contraseña.
