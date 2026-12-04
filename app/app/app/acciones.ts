"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { obtenerDatos } from "@/lib/datos";
import { ERROR_GUARDAR, primerError, type Resultado } from "@/lib/resultado";
import { hoyArgentina, sumarDias } from "@/lib/fechas";
import { pesos } from "@/lib/formato";

// Todo lo que se guarda desde la app. Valida en el servidor y guarda con la sesión de la persona (RLS).
const plata = z.number({ message: "Revisá el monto." }).int("Usá pesos enteros.").min(0, "Revisá el monto.").max(1_000_000_000, "Ese monto es demasiado grande.");
const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Revisá la fecha.");
const id = z.string().min(1).max(64);

async function correr(fn: () => Promise<void>): Promise<Resultado> {
  try {
    await fn();
    revalidatePath("/app", "layout");
    return { ok: true };
  } catch {
    return { ok: false, mensaje: ERROR_GUARDAR };
  }
}

const cierreSchema = z
  .object({
    fecha,
    ventas: plata.refine((v) => v > 0, "Poné cuánto vendiste."),
    tarjeta: plata,
    gastos: z.array(z.object({ categoria: z.enum(["proveedor", "flete", "vuelto", "otros"]), monto: plata })).max(20),
    productos: z.array(id).max(200),
    fuente: z.enum(["voz", "manual"]),
    items: z
      .array(
        z.object({
          rubro: z.string().trim().min(1).max(40),
          descripcion: z.string().trim().max(120).nullable(),
          monto: plata.nullable(),
          unidades: z.number().min(0).max(100_000).nullable(),
          productoId: id.nullable(),
          descontar: z.number().min(0).max(100_000).nullable(),
        }),
      )
      .max(60)
      .optional(),
    // Lo que se fió hoy, dicho en el cierre: se anota en Fiados a nombre de cada persona (se crea si no estaba).
    fiados: z.array(z.object({ nombre: z.string().trim().min(1, "Poné a quién le fiaste.").max(60), monto: plata.refine((v) => v > 0, "Revisá el monto del fiado.") })).max(20).optional(),
  })
  .refine((c) => c.tarjeta <= c.ventas, { message: "Lo que cobraste con tarjeta o QR no puede ser más que lo que vendiste." })
  .refine((c) => c.fecha <= hoyArgentina() && c.fecha >= sumarDias(hoyArgentina(), -60), { message: "Podés cargar o corregir cierres de los últimos 60 días." });

export async function guardarCierre(datos: unknown): Promise<Resultado> {
  const v = cierreSchema.safeParse(datos);
  if (!v.success) return { ok: false, mensaje: primerError(v.error) };
  const { fiados, ...cierre } = v.data;
  return correr(async () => {
    const datos = await obtenerDatos();
    await datos.guardarCierre(cierre);
    if (!fiados?.length) return;
    const clientes = await datos.clientes();
    const clave = (n: string) => n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    for (const f of fiados) {
      const ya = clientes.find((c) => clave(c.nombre) === clave(f.nombre));
      const clienteId = ya?.id ?? (await datos.guardarCliente({ nombre: f.nombre, telefono: null, diaCobro: null, nota: null }));
      await datos.movimiento(clienteId, "fio", f.monto, cierre.fecha, "Del cierre del día");
    }
  });
}

const productoSchema = z
  .object({ id: id.optional(), nombre: z.string().trim().min(1, "Poné el nombre.").max(120), precio: plata.nullable(), costo: plata.nullable(), stock: z.number().int().min(0).max(1_000_000).nullable() })
  .refine((p) => p.precio === null || p.precio > 0, { message: "Poné a cuánto lo vendés." });

export async function guardarProducto(datos: unknown): Promise<Resultado> {
  const v = productoSchema.safeParse(datos);
  if (!v.success) return { ok: false, mensaje: primerError(v.error) };
  return correr(async () => void (await (await obtenerDatos()).guardarProducto(v.data, "manual")));
}

const preciosSchema = z.object({
  cambios: z.array(z.object({ id, costo: plata, precio: plata.refine((p) => p > 0, "Revisá los precios.") })).max(200),
  nuevos: z.array(z.object({ nombre: z.string().trim().min(1).max(120), costo: plata, precio: plata.refine((p) => p > 0, "Revisá los precios."), stock: z.number().int().min(0).max(1_000_000).nullable() })).max(100),
});
/** Aplica de una vez los precios nuevos (de la foto de la factura o de "el proveedor aumentó X%"). */
export async function aplicarPrecios(datos: unknown): Promise<Resultado> {
  const v = preciosSchema.safeParse(datos);
  if (!v.success) return { ok: false, mensaje: primerError(v.error) };
  return correr(async () => {
    const d = await obtenerDatos();
    for (const c of v.data.cambios) await d.nuevoCosto(c.id, c.costo, c.precio, "factura");
    for (const n of v.data.nuevos) await d.guardarProducto({ nombre: n.nombre, costo: n.costo, precio: n.precio, stock: n.stock }, "factura");
  });
}

export async function vendiHoy(productoId: unknown): Promise<Resultado> {
  const v = id.safeParse(productoId);
  if (!v.success) return { ok: false, mensaje: "Revisá el producto." };
  return correr(async () => (await obtenerDatos()).vendiHoy(v.data, hoyArgentina()));
}

const dormidoSchema = z.object({ id, accion: z.enum(["no_reponer", "liquidar", "mantener"]), stock: z.number().int().min(0).max(1_000_000).nullable(), precio: plata.nullable() });
export async function accionDormido(datos: unknown): Promise<Resultado> {
  const v = dormidoSchema.safeParse(datos);
  if (!v.success) return { ok: false, mensaje: primerError(v.error) };
  const hasta = v.data.accion === "mantener" ? sumarDias(hoyArgentina(), 30) : null;
  return correr(async () => (await obtenerDatos()).accionDormido(v.data.id, v.data.accion, v.data.stock, v.data.accion === "liquidar" ? v.data.precio : null, hasta));
}

const clienteSchema = z.object({
  id: id.optional(),
  nombre: z.string().trim().min(1, "Poné el nombre.").max(120),
  telefono: z.string().trim().max(30).nullable().transform((t) => t || null),
  diaCobro: z.number().int().min(1, "El día de cobro va del 1 al 31.").max(31, "El día de cobro va del 1 al 31.").nullable(),
  nota: z.string().trim().max(500).nullable().transform((t) => t || null),
});
export async function guardarCliente(datos: unknown): Promise<Resultado> {
  const v = clienteSchema.safeParse(datos);
  if (!v.success) return { ok: false, mensaje: primerError(v.error) };
  return correr(async () => void (await (await obtenerDatos()).guardarCliente(v.data)));
}

const movSchema = z.object({ clienteId: id, tipo: z.enum(["fio", "pago"]), monto: plata.refine((m) => m > 0, "Poné el monto."), nota: z.string().trim().max(300).nullable() });
export async function movimiento(datos: unknown): Promise<Resultado> {
  const v = movSchema.safeParse(datos);
  if (!v.success) return { ok: false, mensaje: primerError(v.error) };
  try {
    if (v.data.tipo === "pago") {
      const c = (await (await obtenerDatos()).clientes()).find((x) => x.id === v.data.clienteId);
      const debe = c ? c.movimientos.reduce((s2, m) => s2 + (m.tipo === "fio" ? m.monto : -m.monto), 0) : 0;
      if (v.data.monto > debe) return { ok: false, mensaje: debe > 0 ? `Te debe ${pesos(debe)}: no puede pagarte más que eso.` : "No te debe nada." };
    }
  } catch {
    return { ok: false, mensaje: ERROR_GUARDAR };
  }
  return correr(async () => (await obtenerDatos()).movimiento(v.data.clienteId, v.data.tipo, v.data.monto, hoyArgentina(), v.data.nota || null));
}

const ajustesSchema = z.object({
  nombre: z.string().trim().min(2, "Escribí el nombre de tu negocio.").max(120),
  ciudad: z.string().trim().max(120).nullable().transform((t) => t || null),
  comisionPct: z.number().min(0, "La comisión va de 0 a 20%.").max(20, "La comisión va de 0 a 20%.").nullable(),
  alertaPct: z.number().int().min(0).max(100, "El aviso de margen va de 0 a 100%."),
  diasDormida: z.number().int().min(7, "Los días sin ventas van de 7 a 365.").max(365, "Los días sin ventas van de 7 a 365."),
  redondeo: z.union([z.literal(1), z.literal(5), z.literal(10), z.literal(50), z.literal(100)]),
  fijos: z.array(z.object({ concepto: z.string().trim().max(80), monto: plata })).max(20),
});
export async function guardarAjustes(datos: unknown): Promise<Resultado> {
  const v = ajustesSchema.safeParse(datos);
  if (!v.success) return { ok: false, mensaje: primerError(v.error) };
  return correr(async () => (await obtenerDatos()).guardarAjustes(v.data));
}

export async function recordado(clienteId: unknown): Promise<Resultado> {
  const v = id.safeParse(clienteId);
  if (!v.success) return { ok: false, mensaje: "Revisá el cliente." };
  return correr(async () => (await obtenerDatos()).recordado(v.data));
}
