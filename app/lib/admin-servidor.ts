import "server-only";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { configPublica } from "@/lib/supabase/config";
import { modoPrueba } from "@/lib/datos";
import { type Accion, type Anotado, type Cuenta, type EstadoCuenta, type Tramite } from "@/lib/admin";

// El admin tiene usuario y contraseña propios (tabla admin_panel), separados de las cuentas de la app.
// Al entrar, la base da un código de sesión que se guarda en una cookie que solo ve el servidor.
export const COOKIE_PANEL = "enclaro_panel";
const DURACION = 30 * 24 * 3600; // 30 días, igual que en la base

function base() {
  const { url, clave } = configPublica();
  return createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });
}
async function token() {
  return (await cookies()).get(COOKIE_PANEL)?.value ?? "";
}

/** "admin" si tiene una sesión del panel válida; si no, "nadie" (se le muestra la pantalla de entrar). */
export async function quienMira(): Promise<"admin" | "nadie"> {
  if (await modoPrueba()) return "admin";
  const t = await token();
  if (!/^[0-9a-f]{64}$/.test(t)) return "nadie";
  const { data } = await base().rpc("panel_valido", { p_token: t });
  return data === true ? "admin" : "nadie";
}

/** Entrar con usuario y contraseña. Devuelve null si entró, o el mensaje para mostrar. */
export async function entrarPanel(usuario: string, clave: string): Promise<string | null> {
  const { data, error } = await base().rpc("panel_entrar", { p_usuario: usuario, p_clave: clave });
  if (error) return "No se pudo conectar. Probá de nuevo.";
  if (data === "bloqueado") return "Demasiados intentos. Esperá 15 minutos.";
  if (typeof data !== "string" || !/^[0-9a-f]{64}$/.test(data)) return "Usuario o contraseña incorrectos.";
  (await cookies()).set(COOKIE_PANEL, data, { httpOnly: true, secure: true, sameSite: "strict", path: "/admin", maxAge: DURACION });
  return null;
}

export async function salirPanel() {
  const t = await token();
  if (t) await base().rpc("panel_salir", { p_token: t });
  (await cookies()).delete({ name: COOKIE_PANEL, path: "/admin" });
}

export async function cuentas(): Promise<Cuenta[]> {
  if (await modoPrueba()) return memoria.cuentas;
  const { data, error } = await base().rpc("panel_usuarios", { p_token: await token() });
  if (error) throw new Error(`admin_usuarios: ${error.message}`);
  return ((data ?? []) as Cuenta[]).map((c) => ({ ...c, precio: c.precio == null ? null : Number(c.precio), cierres: Number(c.cierres) }));
}

export async function listaEspera(): Promise<Anotado[]> {
  if (await modoPrueba()) return memoria.espera;
  const { data, error } = await base().rpc("panel_lista_espera", { p_token: await token() });
  if (error) throw new Error(`admin_lista_espera: ${error.message}`);
  return (data ?? []) as Anotado[];
}

export async function tramites(): Promise<Tramite[]> {
  if (await modoPrueba()) return memoria.tramites;
  const { data, error } = await base().rpc("panel_tramites", { p_token: await token() });
  if (error) throw new Error(`admin_tramites: ${error.message}`);
  return (data ?? []) as Tramite[];
}

export async function marcarAtendido(numero: string): Promise<void> {
  if (await modoPrueba()) {
    const t = memoria.tramites.find((x) => x.numero === numero);
    if (t) t.atendido_at = new Date().toISOString();
    return;
  }
  const { error } = await base().rpc("panel_tramite_atendido", { p_token: await token(), p_numero: numero });
  if (error) throw new Error(error.message);
}

/** Ejecuta la acción en la base y devuelve el estado nuevo. */
export async function ejecutar(userId: string, accion: Accion, motivo: string | null): Promise<EstadoCuenta> {
  if (await modoPrueba()) return accionMemoria(userId, accion);
  const { data, error } = await base().rpc("panel_accion", { p_token: await token(), p_user: userId, p_accion: accion, p_motivo: motivo });
  if (error) throw new Error(error.message);
  return data as EstadoCuenta;
}

// ---- Datos de ejemplo, solo con ENCLARO_MODO_PRUEBA=1 (pruebas automáticas y capturas) ----
const dia = 86_400_000;
const en = (d: number) => new Date(Date.now() + d * dia).toISOString();
function ejemplo(): { cuentas: Cuenta[]; espera: Anotado[]; tramites: Tramite[] } {
  const base = { rubro: "kiosco", ciudad: "Posadas", bloqueado_desde: null, utm_content: null, bienvenida_hecha: true };
  return {
    cuentas: [
      { ...base, user_id: "00000000-0000-0000-0000-000000000001", email: "marta.kiosco@ejemplo.com", negocio: "Kiosco Marta", estado: "trial", plan: "fundador", precio: 12900, prueba_hasta: en(4), pago_hasta: null, cierres: 3, ultimo_cierre: en(-1).slice(0, 10), creado: en(-3), utm_content: "tt-03" },
      { ...base, user_id: "00000000-0000-0000-0000-000000000002", email: "almacen.don.tito@ejemplo.com", negocio: "Almacén Don Tito", rubro: "almacen", ciudad: "Oberá", estado: "expired", plan: "mensual", precio: 19900, prueba_hasta: en(-2), pago_hasta: null, cierres: 6, ultimo_cierre: en(-3).slice(0, 10), creado: en(-9) },
      { ...base, user_id: "00000000-0000-0000-0000-000000000003", email: "dietetica.sol@ejemplo.com", negocio: "Dietética Sol", rubro: "dietetica", estado: "active", plan: "fundador", precio: 12900, prueba_hasta: en(-20), pago_hasta: en(16), cierres: 21, ultimo_cierre: en(0).slice(0, 10), creado: en(-27) },
      { ...base, user_id: "00000000-0000-0000-0000-000000000004", email: "nuevo@ejemplo.com", negocio: "Mi negocio", rubro: null, ciudad: null, estado: "trial", plan: "mensual", precio: 19900, prueba_hasta: en(7), pago_hasta: null, bienvenida_hecha: false, cierres: 0, ultimo_cierre: null, creado: en(0) },
    ],
    espera: [
      { numero: 12, nombre: "Rubén Acosta", whatsapp: "5493764123456", rubro: "kiosco", ciudad: "Garupá", numero_del_dia: 48000, utm_content: "v8-13", creado: en(-1) },
      { numero: 11, nombre: "Lili", whatsapp: "5493755987654", rubro: "almacen", ciudad: null, numero_del_dia: null, utm_content: null, creado: en(-5) },
    ],
    tramites: [
      { numero: "A1B2C3D4", tipo: "arrepentimiento", email: "almacen.don.tito@ejemplo.com", contacto: "3755 123456", detalle: null, atendido_at: null, created_at: en(-0.2) },
      { numero: "0F0E0D0C", tipo: "baja", email: "dietetica.sol@ejemplo.com", contacto: null, detalle: null, atendido_at: en(-1), created_at: en(-2) },
    ],
  };
}
const g = globalThis as unknown as { __enclaroAdmin?: ReturnType<typeof ejemplo> };
const memoria = (g.__enclaroAdmin ??= ejemplo());
export function reiniciarAdminMemoria() {
  Object.assign(memoria, ejemplo());
}
function accionMemoria(userId: string, accion: Accion): EstadoCuenta {
  const c = memoria.cuentas.find((x) => x.user_id === userId);
  if (!c) throw new Error("Esa cuenta no tiene suscripción.");
  if (accion === "pagado") {
    const desde = Math.max(Date.now(), c.pago_hasta ? new Date(c.pago_hasta).getTime() : 0);
    Object.assign(c, { estado: "active", bloqueado_desde: null, pago_hasta: new Date(desde + 30 * dia).toISOString() });
  } else if (accion === "prueba") {
    if (c.pago_hasta || !["trial", "expired"].includes(c.estado)) throw new Error("Solo se extiende la prueba a quien nunca pagó.");
    const desde = Math.max(Date.now(), c.prueba_hasta ? new Date(c.prueba_hasta).getTime() : 0);
    Object.assign(c, { estado: "trial", prueba_hasta: new Date(desde + 7 * dia).toISOString() });
  } else if (accion === "bloquear") Object.assign(c, { estado: "blocked", bloqueado_desde: new Date().toISOString() });
  else Object.assign(c, { estado: c.pago_hasta && new Date(c.pago_hasta).getTime() > Date.now() ? "active" : c.prueba_hasta && new Date(c.prueba_hasta).getTime() > Date.now() ? "trial" : "expired", bloqueado_desde: null });
  return c.estado;
}
