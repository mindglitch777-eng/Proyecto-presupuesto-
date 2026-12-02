-- Decisión del dueño (02/12/2026): la prueba gratis pasa de 14 a 7 días para los que se registran desde ahora.
-- Las pruebas que ya existen no se tocan. Se hace con un trigger chico para no reescribir el alta.
create or replace function public.prueba_de_7_dias()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'trial' then
    new.trial_ends_at := least(coalesce(new.trial_ends_at, now() + interval '7 days'), now() + interval '7 days');
  end if;
  return new;
end;
$$;

drop trigger if exists prueba_de_7_dias on public.subscriptions;
create trigger prueba_de_7_dias
  before insert on public.subscriptions
  for each row execute function public.prueba_de_7_dias();
