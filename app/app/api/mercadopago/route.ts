import { firmaValida } from "@/lib/mp-firma";
import { esCuenta, guardarPago, guardarSuscripcion, verPago, verPagoAutorizado, verSuscripcion } from "@/lib/mercadopago";

// Avisos de Mercado Pago (webhook). Nunca se confía en lo que dice el aviso: se consulta el dato real a la API.
export async function POST(req: Request) {
  const url = new URL(req.url);
  const cuerpo = (await req.json().catch(() => ({}))) as { type?: string; topic?: string; action?: string; data?: { id?: string | number } };
  const tipo = cuerpo.type ?? cuerpo.topic ?? url.searchParams.get("type") ?? url.searchParams.get("topic") ?? "";
  const id = url.searchParams.get("data.id") ?? (cuerpo.data?.id != null ? String(cuerpo.data.id) : null) ?? url.searchParams.get("id");

  const secreto = process.env.MP_WEBHOOK_SECRET ?? "";
  if (!secreto) {
    console.error("[mp] falta MP_WEBHOOK_SECRET");
    return new Response("sin configurar", { status: 503 });
  }
  if (!(await firmaValida({ header: req.headers.get("x-signature"), requestId: req.headers.get("x-request-id"), dataId: url.searchParams.get("data.id") ?? id, clave: secreto }))) {
    return new Response("firma inválida", { status: 401 });
  }
  if (!id) return new Response("ok");

  try {
    const r = await procesar(tipo, id);
    console.log("[mp]", tipo, id, r);
    return new Response("ok");
  } catch (e) {
    // 500: Mercado Pago reintenta más tarde.
    console.error("[mp] error", tipo, id, e instanceof Error ? e.message : e);
    return new Response("error", { status: 500 });
  }
}

async function procesar(tipo: string, id: string): Promise<string> {
  if (tipo === "subscription_preapproval" || tipo === "preapproval") {
    const s = await verSuscripcion(id);
    if (!esCuenta(s.external_reference)) return "sin cuenta";
    await guardarSuscripcion(s.external_reference, s.id, s.status);
    return `suscripción ${s.status}`;
  }
  if (tipo === "subscription_authorized_payment" || tipo === "authorized_payment") {
    const a = await verPagoAutorizado(id);
    const pagoId = a.payment?.id != null ? String(a.payment.id) : null;
    const estado = a.payment?.status ?? "";
    if (!pagoId || !estado) return `sin pago todavía (${a.status ?? "?"})`;
    const s = await verSuscripcion(a.preapproval_id);
    if (!esCuenta(s.external_reference)) return "sin cuenta";
    return guardarPago(s.external_reference, pagoId, Number(a.transaction_amount ?? 0), estado, { autorizado: a.id, preapproval: a.preapproval_id });
  }
  if (tipo === "payment") {
    const p = await verPago(id);
    const pre = p.metadata?.preapproval_id ?? p.point_of_interaction?.transaction_data?.subscription_id;
    if (!pre) return "pago suelto (no es de suscripción)";
    const s = await verSuscripcion(pre);
    if (!esCuenta(s.external_reference)) return "sin cuenta";
    return guardarPago(s.external_reference, String(p.id), Number(p.transaction_amount), p.status, { preapproval: pre });
  }
  return "ignorado";
}

export function GET() {
  return new Response("ok");
}
