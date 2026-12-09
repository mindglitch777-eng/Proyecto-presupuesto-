// Mini admin: reglas puras (sin base), para poder probarlas solas.

export type EstadoCuenta = "trial" | "active" | "past_due" | "expired" | "cancelled" | "blocked" | "none";

export type Cuenta = {
  user_id: string;
  email: string;
  negocio: string | null;
  rubro: string | null;
  ciudad: string | null;
  estado: EstadoCuenta;
  plan: string | null;
  precio: number | null;
  prueba_hasta: string | null;
  pago_hasta: string | null;
  bloqueado_desde: string | null;
  bienvenida_hecha: boolean;
  cierres: number;
  ultimo_cierre: string | null;
  utm_content: string | null;
  creado: string;
};

export type Anotado = {
  numero: number;
  nombre: string;
  whatsapp: string;
  rubro: string;
  ciudad: string | null;
  numero_del_dia: number | null;
  utm_content: string | null;
  creado: string;
};

export const ACCIONES = ["pagado", "prueba", "bloquear", "desbloquear"] as const;
export type Accion = (typeof ACCIONES)[number];

export const NOMBRE_ESTADO: Record<EstadoCuenta, string> = {
  trial: "En prueba",
  active: "Pagando",
  past_due: "Atrasado",
  expired: "Vencido",
  cancelled: "Se dio de baja",
  blocked: "Bloqueado",
  none: "Sin cuenta",
};

export type Tramite = { numero: string; tipo: "arrepentimiento" | "baja" | "cuenta_borrada"; email: string | null; contacto: string | null; detalle: string | null; atendido_at: string | null; created_at: string };
export const NOMBRE_TRAMITE: Record<Tramite["tipo"], string> = { arrepentimiento: "Arrepentimiento (devolver la plata)", baja: "Baja del servicio", cuenta_borrada: "Borró su cuenta" };

export type Filtro = "todos" | "prueba" | "pagando" | "vencidos" | "espera" | "tramites";
export const FILTROS: { id: Filtro; texto: string }[] = [
  { id: "todos", texto: "Todos" },
  { id: "prueba", texto: "En prueba" },
  { id: "pagando", texto: "Pagando" },
  { id: "vencidos", texto: "Vencidos" },
  { id: "espera", texto: "Lista de espera" },
  { id: "tramites", texto: "Trámites" },
];

export function filtrar(cuentas: Cuenta[], filtro: Filtro, busqueda = ""): Cuenta[] {
  const q = busqueda.trim().toLowerCase();
  return cuentas.filter((c) => {
    if (filtro === "prueba" && c.estado !== "trial") return false;
    if (filtro === "pagando" && c.estado !== "active" && c.estado !== "past_due") return false;
    if (filtro === "vencidos" && !["expired", "cancelled", "blocked"].includes(c.estado)) return false;
    if (q && ![c.email, c.negocio, c.ciudad].some((v) => (v ?? "").toLowerCase().includes(q))) return false;
    return true;
  });
}

/** Contadores de arriba: cuántos hay en cada estado, fundadores y cuánta plata entra por mes. */
export function resumen(cuentas: Cuenta[]) {
  const n = (f: (c: Cuenta) => boolean) => cuentas.filter(f).length;
  const pagando = cuentas.filter((c) => c.estado === "active" || c.estado === "past_due");
  return {
    total: cuentas.length,
    prueba: n((c) => c.estado === "trial"),
    pagando: pagando.length,
    vencidos: n((c) => ["expired", "cancelled", "blocked"].includes(c.estado)),
    fundadores: n((c) => c.plan === "fundador"),
    porMes: pagando.reduce((s, c) => s + Number(c.precio ?? 0), 0),
    conBienvenida: n((c) => c.bienvenida_hecha),
    con3Cierres: n((c) => c.cierres >= 3),
  };
}

const fmt = new Intl.DateTimeFormat("es-AR", { timeZone: "America/Argentina/Buenos_Aires", day: "2-digit", month: "2-digit" });
export function fecha(iso: string | null | undefined): string {
  if (!iso) return "—";
  const p = Object.fromEntries(fmt.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${String(p.day).padStart(2, "0")}/${String(p.month).padStart(2, "0")}`;
}

/** La línea de vencimiento de cada cuenta, en criollo. */
export function vencimiento(c: Cuenta, ahora = new Date()): string {
  if (c.estado === "blocked") return `Bloqueado desde el ${fecha(c.bloqueado_desde)}`;
  const hasta = c.estado === "trial" ? c.prueba_hasta : c.pago_hasta ?? c.prueba_hasta;
  if (!hasta) return "Sin fecha";
  const dias = Math.ceil((new Date(hasta).getTime() - ahora.getTime()) / 86_400_000);
  if (c.estado === "trial") return dias <= 0 ? "La prueba vence hoy" : `Prueba hasta el ${fecha(hasta)} (${dias} ${dias === 1 ? "día" : "días"})`;
  if (c.estado === "active" || c.estado === "past_due") return dias < 0 ? `Venció el ${fecha(hasta)} (tiene 3 días de gracia)` : `Pagó hasta el ${fecha(hasta)}`;
  return `Venció el ${fecha(hasta)}`;
}

/** Se puede extender la prueba solo a quien nunca pagó. */
export const puedeExtenderPrueba = (c: Cuenta) => !c.pago_hasta && (c.estado === "trial" || c.estado === "expired");

/** Lista de espera en CSV (se abre con Excel o Google Sheets). */
export function csvListaEspera(filas: Anotado[]): string {
  const celda = (v: unknown) => {
    const s = v == null ? "" : String(v);
    const seguro = /^[=+\-@]/.test(s) ? "'" + s : s; // que Excel no lo tome como fórmula
    return /[",\n;]/.test(seguro) ? `"${seguro.replace(/"/g, '""')}"` : seguro;
  };
  const cab = ["numero", "nombre", "whatsapp", "rubro", "ciudad", "numero_del_dia", "video", "fecha"];
  return [cab.join(","), ...filas.map((f) => [f.numero, f.nombre, f.whatsapp, f.rubro, f.ciudad, f.numero_del_dia, f.utm_content, f.creado.slice(0, 10)].map(celda).join(","))].join("\n") + "\n";
}

/** Link de WhatsApp con un saludo listo para mandar. */
export function linkWhatsapp(numero: string, nombre: string, sitio = "https://en-claro.mindglitch777.workers.dev"): string {
  const texto = `Hola ${nombre.trim().split(" ")[0]}, te escribo de En Claro: ya podés usar la app. Si te registrás desde este link sos socio fundador, $12.900 por mes para siempre: ${sitio}/fundadores`;
  return `https://wa.me/${numero.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;
}
