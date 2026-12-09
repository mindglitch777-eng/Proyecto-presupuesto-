"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ACCIONES, NOMBRE_ESTADO } from "@/lib/admin";
import { redirect } from "next/navigation";
import { ejecutar, entrarPanel, marcarAtendido, quienMira, salirPanel } from "@/lib/admin-servidor";

export type RespuestaAdmin = { ok: boolean; mensaje: string } | null;

const schema = z.object({
  user_id: z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i),
  accion: z.enum(ACCIONES),
  motivo: z.string().trim().max(200).optional(),
});

const LISTO: Record<(typeof ACCIONES)[number], string> = {
  pagado: "Listo: le sumaste 30 días.",
  prueba: "Listo: le sumaste 7 días de prueba.",
  bloquear: "Listo: quedó bloqueado.",
  desbloquear: "Listo: quedó desbloqueado.",
};

export async function accionAdmin(_antes: RespuestaAdmin, form: FormData): Promise<RespuestaAdmin> {
  // Cada acción vuelve a verificar que sea el dueño (no alcanza con haber visto la pantalla).
  if ((await quienMira()) !== "admin") return { ok: false, mensaje: "No tenés permiso." };
  const r = schema.safeParse({ user_id: form.get("user_id"), accion: form.get("accion"), motivo: form.get("motivo") || undefined });
  if (!r.success) return { ok: false, mensaje: "No entendimos qué querías hacer. Recargá la página." };
  try {
    const estado = await ejecutar(r.data.user_id, r.data.accion, r.data.motivo ?? null);
    revalidatePath("/admin");
    return { ok: true, mensaje: `${LISTO[r.data.accion]} Estado: ${NOMBRE_ESTADO[estado] ?? estado}.` };
  } catch (e) {
    const m = e instanceof Error ? e.message : "";
    console.error("[admin]", r.data.accion, m);
    if (m.includes("nunca pagó")) return { ok: false, mensaje: "Solo se extiende la prueba a quien nunca pagó." };
    if (m.includes("Solo para el admin")) return { ok: false, mensaje: "No tenés permiso." };
    return { ok: false, mensaje: "No se pudo guardar. Probá de nuevo." };
  }
}

export type EntradaAdmin = { error: string; usuario: string } | null;

export async function entrarAdmin(_antes: EntradaAdmin, form: FormData): Promise<EntradaAdmin> {
  const usuario = String(form.get("usuario") ?? "").slice(0, 100);
  const clave = String(form.get("clave") ?? "").slice(0, 200);
  if (!usuario || !clave) return { error: "Completá usuario y contraseña.", usuario };
  const error = await entrarPanel(usuario, clave);
  if (error) return { error, usuario }; // el usuario queda escrito; solo se vuelve a poner la contraseña
  redirect("/admin");
}

export async function salirAdmin() {
  await salirPanel();
  redirect("/admin");
}

export async function tramiteAtendido(form: FormData): Promise<void> {
  if ((await quienMira()) !== "admin") return;
  const numero = String(form.get("numero") ?? "");
  if (!/^[0-9A-F]{8}$/.test(numero)) return;
  await marcarAtendido(numero);
  revalidatePath("/admin");
}
