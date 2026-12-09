-- La app no tiene la clave secreta de Supabase (y no la necesita): la lista de espera se llama con la clave pública.
-- Las funciones validan los datos adentro (security definer); las tablas siguen cerradas para anon.
grant execute on function public.anotarse_lista_espera(text, text, text, text, numeric, text, text) to anon, authenticated;
grant execute on function public.baja_lista_espera(text) to anon, authenticated;
