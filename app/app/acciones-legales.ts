"use server";

import { redirect } from "next/navigation";
import { rpc } from "@/lib/supabase";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { cancelarDeCuenta } from "@/lib/mercadopago";

// La baja y el borrado también cancelan la suscripción en Mercado Pago, para que no se cobre más.
async function cancelarCobro(userId: string | undefined) {
  if (!userId) return;
  try {
    await cancelarDeCuenta(userId);
  } catch (e) {
    console.error("[baja] no se pudo cancelar en Mercado Pago", e instanceof Error ? e.message : e);
  }
}

export type RespuestaTramite = { ok: true; numero: string; hasta?: string | null } | { ok: false; mensaje: string } | null;

const MAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Botón de arrepentimiento: no hace falta entrar a la cuenta. */
export async function pedirArrepentimiento(_antes: RespuestaTramite, form: FormData): Promise<RespuestaTramite> {
  const email = String(form.get("email") ?? "").trim().slice(0, 200);
  const contacto = String(form.get("contacto") ?? "").trim().slice(0, 80);
  if (!MAIL.test(email)) return { ok: false, mensaje: "Escribí el mail con el que te registraste, por ejemplo nombre@gmail.com." };
  try {
    const numero = await rpc<string>("pedir_arrepentimiento", { p_email: email, p_contacto: contacto || null });
    return { ok: true, numero };
  } catch (e) {
    const m = e instanceof Error ? e.message : "";
    if (m.includes("Ya recibimos")) return { ok: false, mensaje: "Ya recibimos tu pedido. Te vamos a contactar." };
    return { ok: false, mensaje: "No se pudo enviar. Probá de nuevo en un rato o escribinos por WhatsApp." };
  }
}

/** Botón de baja (con la cuenta abierta). */
export async function darmeDeBaja(_antes: RespuestaTramite): Promise<RespuestaTramite> {
  try {
    const supabase = await supabaseServidor();
    const { data: c } = await supabase.auth.getClaims();
    if (!c?.claims?.sub) redirect("/entrar?siguiente=%2Fbaja");
    await cancelarCobro(c.claims.sub);
    const { data, error } = await supabase.rpc("darme_de_baja");
    if (error) throw error;
    const fila = (data as { numero: string; hasta: string | null }[])[0];
    return { ok: true, numero: fila.numero, hasta: fila.hasta };
  } catch (e) {
    if (e && typeof e === "object" && "digest" in e) throw e; // el redirect de Next
    return { ok: false, mensaje: "No se pudo registrar la baja. Probá de nuevo o escribinos por WhatsApp." };
  }
}

/** Borrar la cuenta y todos los datos. Pide escribir BORRAR para no hacerlo sin querer. */
export async function borrarMiCuenta(_antes: RespuestaTramite, form: FormData): Promise<RespuestaTramite> {
  if (String(form.get("confirmar") ?? "").trim().toUpperCase() !== "BORRAR") return { ok: false, mensaje: "Para confirmar, escribí BORRAR." };
  let numero: string;
  try {
    const supabase = await supabaseServidor();
    await cancelarCobro((await supabase.auth.getClaims()).data?.claims?.sub);
    const { data, error } = await supabase.rpc("borrar_mi_cuenta");
    if (error || typeof data !== "string") throw error ?? new Error("sin número");
    numero = data;
    await supabase.auth.signOut();
  } catch {
    return { ok: false, mensaje: "No se pudo borrar. Probá de nuevo o escribinos por WhatsApp." };
  }
  redirect(`/cuenta-borrada?tramite=${encodeURIComponent(numero)}`);
}
