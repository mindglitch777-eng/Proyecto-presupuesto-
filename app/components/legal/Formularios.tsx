"use client";

import { useActionState } from "react";
import { borrarMiCuenta, darmeDeBaja, pedirArrepentimiento, type RespuestaTramite } from "@/app/acciones-legales";

const entrada = "min-h-[52px] w-full rounded-xl border border-linea2 bg-white px-4 text-[17px] font-medium text-tinta";
const etiqueta = "flex flex-col gap-2 text-[15px] font-semibold text-g1";
const principal = "min-h-[52px] cursor-pointer rounded-xl bg-verde px-6 text-[17px] font-semibold text-white disabled:opacity-60";
const fecha = (iso: string) => new Intl.DateTimeFormat("es-AR", { timeZone: "America/Argentina/Buenos_Aires", day: "numeric", month: "long" }).format(new Date(iso));

function Error({ r }: { r: RespuestaTramite }) {
  return r && !r.ok ? <p role="alert" className="rounded-xl border border-rojo/30 bg-[#fef3f2] px-4 py-3 text-[15px] text-[#b42318]">{r.mensaje}</p> : null;
}
function Listo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div role="status" className="flex flex-col gap-2 rounded-2xl border border-linea bg-white p-6">
      <strong className="font-display text-xl text-tinta">{titulo}</strong>
      {children}
    </div>
  );
}

export function FormArrepentimiento() {
  const [r, accion, enviando] = useActionState(pedirArrepentimiento, null);
  if (r?.ok) {
    return (
      <Listo titulo="Recibimos tu pedido de arrepentimiento">
        <p>Tu número de trámite es <strong className="text-tinta">{r.numero}</strong>. Guardalo.</p>
        <p>Te contactamos dentro de las 24 horas hábiles para devolverte lo que pagaste, por el mismo medio de pago.</p>
      </Listo>
    );
  }
  return (
    <form action={accion} className="flex flex-col gap-4 rounded-2xl border border-linea bg-white p-6">
      <label className={etiqueta}>El mail con el que te registraste<input name="email" type="email" required autoComplete="email" inputMode="email" autoCapitalize="none" className={entrada} /></label>
      <label className={etiqueta}>Tu WhatsApp o teléfono (opcional, para responderte más rápido)<input name="contacto" inputMode="tel" autoComplete="tel" maxLength={80} className={entrada} /></label>
      <Error r={r} />
      <button disabled={enviando} className={principal}>{enviando ? "Enviando…" : "Me arrepiento de la compra"}</button>
    </form>
  );
}

export function BotonBaja() {
  const [r, accion, enviando] = useActionState(darmeDeBaja, null);
  if (r?.ok) {
    return (
      <Listo titulo="Listo, te diste de baja">
        <p>Tu número de trámite es <strong className="text-tinta">{r.numero}</strong>. No se te va a cobrar más.</p>
        {r.hasta && new Date(r.hasta) > new Date() ? <p>Podés seguir usando la app hasta el {fecha(r.hasta)}.</p> : null}
        <p>Si además querés borrar todos tus datos, hacelo desde Ajustes → «Borrar mi cuenta y todos mis datos».</p>
      </Listo>
    );
  }
  return (
    <form action={accion} onSubmit={(e) => { if (!window.confirm("¿Confirmás que te querés dar de baja de En Claro?")) e.preventDefault(); }} className="flex flex-col gap-3">
      <Error r={r} />
      <button disabled={enviando} className="min-h-[52px] cursor-pointer rounded-xl border border-rojo bg-white px-6 text-[17px] font-semibold text-rojo disabled:opacity-60">{enviando ? "Procesando…" : "Darme de baja del servicio"}</button>
    </form>
  );
}

export function BorrarCuenta() {
  const [r, accion, enviando] = useActionState(borrarMiCuenta, null);
  return (
    <details className="rounded-2xl border border-rojo/40 bg-white p-5">
      <summary className="min-h-[44px] cursor-pointer text-[16px] leading-[44px] font-semibold text-rojo">Borrar mi cuenta y todos mis datos</summary>
      <form action={accion} className="mt-3 flex flex-col gap-3">
        <p className="text-[15px] leading-[1.6] text-g1">
          Se borran tu cuenta, tu negocio, los cierres, productos, fiados y la suscripción. <strong>No se puede deshacer</strong> y no se te cobra más.
        </p>
        <label className={etiqueta}>Para confirmar, escribí BORRAR<input name="confirmar" autoComplete="off" autoCapitalize="characters" className={entrada} /></label>
        <Error r={r} />
        <button disabled={enviando} className="min-h-[52px] cursor-pointer rounded-xl bg-rojo px-6 text-[17px] font-semibold text-white disabled:opacity-60">{enviando ? "Borrando…" : "Borrar todo para siempre"}</button>
      </form>
    </details>
  );
}
