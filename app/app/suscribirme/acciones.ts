"use server";

import { redirect } from "next/navigation";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { CobroSinConfigurar, crearSuscripcion, datosCobro, guardarSuscripcion } from "@/lib/mercadopago";

export type RespuestaSuscribir = { error: string } | null;
const MAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function suscribirme(_antes: RespuestaSuscribir, form: FormData): Promise<RespuestaSuscribir> {
  const email = String(form.get("email_mp") ?? "").trim().toLowerCase().slice(0, 200);
  if (!MAIL.test(email)) return { error: "Escribí el mail de tu cuenta de Mercado Pago." };
  let link: string;
  try {
    const supabase = await supabaseServidor();
    const { data } = await supabase.auth.getClaims();
    const yo = data?.claims?.sub;
    if (!yo) redirect("/entrar?siguiente=%2Fsuscribirme");
    const d = await datosCobro(yo);
    if (!d) return { error: "No encontramos tu cuenta. Salí y volvé a entrar." };
    const enPrueba = d.estado === "trial" && d.prueba_hasta && new Date(d.prueba_hasta) > new Date();
    const sitio = process.env.APP_URL ?? "https://en-claro.mindglitch777.workers.dev";
    const s = await crearSuscripcion({ userId: yo, email, monto: d.precio, plan: d.plan, inicio: enPrueba ? d.prueba_hasta : null, volver: `${sitio}/suscribirme/listo` });
    if (!s.init_point) throw new Error("Mercado Pago no devolvió el link");
    await guardarSuscripcion(yo, s.id, s.status);
    link = s.init_point;
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e;
    console.error("[suscribirme]", e instanceof Error ? e.message : e);
    if (e instanceof CobroSinConfigurar) return { error: "El cobro automático todavía no está activo. Usá el link de pago o escribinos por WhatsApp." };
    if (e instanceof Error && /payer_email|email/i.test(e.message)) return { error: "Mercado Pago no aceptó ese mail. Revisá que sea el de tu cuenta de Mercado Pago." };
    return { error: "No pudimos conectar con Mercado Pago. Probá de nuevo en un rato." };
  }
  redirect(link);
}
