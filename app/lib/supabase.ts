import "server-only";

/** Falta una variable de entorno: el mensaje dice cuál y dónde cargarla. */
export class ConfigFaltante extends Error {}

function config() {
  // SUPABASE_URL se lee al ejecutar; NEXT_PUBLIC_SUPABASE_URL (la del brief) también sirve.
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Clave pública: las funciones que se llaman desde acá validan todo adentro de la base. La secreta ya no hace falta.
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const faltan = [!url && "NEXT_PUBLIC_SUPABASE_URL", !key && "NEXT_PUBLIC_SUPABASE_ANON_KEY"].filter(Boolean);
  if (faltan.length || !url || !key) {
    throw new ConfigFaltante(`Falta configurar ${faltan.join(" y ")} en app/.env.production.`);
  }
  return { url: url.replace(/\/$/, ""), key };
}

/**
 * Llama a una función SQL de Supabase (PostgREST /rpc) desde el servidor.
 */
export async function rpc<T>(nombre: string, args: Record<string, unknown>, opciones: { revalidate?: number } = {}): Promise<T> {
  const { url, key } = config();
  const res = await fetch(`${url}/rest/v1/rpc/${nombre}`, {
    method: "POST",
    // Las claves nuevas de Supabase (sb_secret_...) van solo en "apikey"; las viejas (JWT, eyJ...) también como Bearer.
    headers: { apikey: key, ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }), "Content-Type": "application/json" },
    body: JSON.stringify(args),
    ...(opciones.revalidate ? { next: { revalidate: opciones.revalidate } } : { cache: "no-store" as const }),
  });
  if (!res.ok) throw new Error(`Supabase respondió ${res.status} en ${nombre}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()) as T;
}
