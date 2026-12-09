import "server-only";
import { createClient } from "@supabase/supabase-js";
import { configPublica } from "@/lib/supabase/config";

// Cobro automático con Mercado Pago: suscripción mensual (preapproval sin plan) creada por la app,
// con external_reference = id de la cuenta. Los secretos viven en Cloudflare (Workers → en-claro → Variables y secretos):
// MP_ACCESS_TOKEN (credencial de producción), MP_WEBHOOK_SECRET (clave secreta del webhook) y ENCLARO_COBRO_CLAVE.

export class CobroSinConfigurar extends Error {}

const API = "https://api.mercadopago.com";

export function cobroConfigurado(): boolean {
  return Boolean(process.env.MP_ACCESS_TOKEN && process.env.ENCLARO_COBRO_CLAVE);
}

async function mp<T>(ruta: string, init: RequestInit = {}): Promise<T> {
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) throw new CobroSinConfigurar("Falta MP_ACCESS_TOKEN en Cloudflare.");
  const r = await fetch(API + ruta, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  const texto = await r.text();
  if (!r.ok) throw new Error(`Mercado Pago ${init.method ?? "GET"} ${ruta.split("?")[0]} → ${r.status}: ${texto.slice(0, 300)}`);
  return (texto ? JSON.parse(texto) : {}) as T;
}

export type Preapproval = { id: string; status: string; external_reference?: string; init_point?: string; payer_id?: number; next_payment_date?: string };
export type PagoAutorizado = { id: number | string; preapproval_id: string; status?: string; transaction_amount?: number; payment?: { id?: number | string; status?: string } };
export type Pago = { id: number | string; status: string; transaction_amount: number; metadata?: { preapproval_id?: string }; point_of_interaction?: { transaction_data?: { subscription_id?: string } } };

export const verSuscripcion = (id: string) => mp<Preapproval>(`/preapproval/${encodeURIComponent(id)}`);
export const verPagoAutorizado = (id: string) => mp<PagoAutorizado>(`/authorized_payments/${encodeURIComponent(id)}`);
export const verPago = (id: string) => mp<Pago>(`/v1/payments/${encodeURIComponent(id)}`);
export const cancelarEnMp = (id: string) => mp<Preapproval>(`/preapproval/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify({ status: "cancelled" }) });

/** Crea la suscripción pendiente y devuelve el link donde la persona pone la tarjeta o el saldo de Mercado Pago. */
export async function crearSuscripcion(o: { userId: string; email: string; monto: number; plan: string; inicio: string | null; volver: string }): Promise<Preapproval> {
  const cuerpo = (inicio: string | null) => ({
    reason: o.plan === "fundador" ? "En Claro · Socio fundador" : "En Claro · Plan mensual",
    external_reference: o.userId,
    payer_email: o.email,
    back_url: o.volver,
    status: "pending",
    auto_recurring: { frequency: 1, frequency_type: "months", transaction_amount: o.monto, currency_id: "ARS", ...(inicio ? { start_date: inicio } : {}) },
  });
  const crear = (inicio: string | null) =>
    mp<Preapproval>("/preapproval", { method: "POST", body: JSON.stringify(cuerpo(inicio)), headers: { "X-Idempotency-Key": crypto.randomUUID() } });
  try {
    return await crear(o.inicio);
  } catch (e) {
    // Si Mercado Pago no acepta arrancar más adelante (al terminar la prueba), arranca hoy: igual no pierde días (ver cobro_pago).
    if (o.inicio && e instanceof Error && /start_date/i.test(e.message)) return crear(null);
    throw e;
  }
}

// ---- Base de datos: el servidor se identifica con ENCLARO_COBRO_CLAVE ----
function base() {
  const { url, clave } = configPublica();
  return createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });
}
function clave() {
  const c = process.env.ENCLARO_COBRO_CLAVE;
  if (!c) throw new CobroSinConfigurar("Falta ENCLARO_COBRO_CLAVE en Cloudflare.");
  return c;
}

export type DatosCobro = { email: string; plan: string; precio: number; estado: string; prueba_hasta: string | null; pago_hasta: string | null; mp_preapproval_id: string | null; mp_status: string | null };

export async function datosCobro(userId: string): Promise<DatosCobro | null> {
  const { data, error } = await base().rpc("cobro_datos", { p_clave: clave(), p_user: userId });
  if (error) throw new Error(`cobro_datos: ${error.message}`);
  const f = (data as DatosCobro[] | null)?.[0];
  return f ? { ...f, precio: Number(f.precio) } : null;
}

export async function guardarSuscripcion(userId: string, preapproval: string, estado: string): Promise<void> {
  const { error } = await base().rpc("cobro_suscripcion", { p_clave: clave(), p_user: userId, p_preapproval: preapproval, p_estado: estado });
  if (error) throw new Error(`cobro_suscripcion: ${error.message}`);
}

export async function guardarPago(userId: string, pagoId: string, monto: number, estado: string, crudo: unknown): Promise<string> {
  const { data, error } = await base().rpc("cobro_pago", { p_clave: clave(), p_user: userId, p_payment_id: pagoId, p_monto: monto, p_estado: estado, p_raw: crudo ?? {} });
  if (error) throw new Error(`cobro_pago: ${error.message}`);
  return String(data);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const esCuenta = (x: unknown): x is string => typeof x === "string" && UUID.test(x);

/** Cancela la suscripción de Mercado Pago de una cuenta (baja o borrar cuenta). No falla si no hay. */
export async function cancelarDeCuenta(userId: string): Promise<void> {
  if (!cobroConfigurado()) return;
  const d = await datosCobro(userId);
  if (!d?.mp_preapproval_id || d.mp_status === "cancelled") return;
  await cancelarEnMp(d.mp_preapproval_id);
  await guardarSuscripcion(userId, d.mp_preapproval_id, "cancelled");
}
