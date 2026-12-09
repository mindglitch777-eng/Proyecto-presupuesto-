"use client";

import { useActionState } from "react";
import { suscribirme } from "@/app/suscribirme/acciones";

export function FormSuscribir({ email, precio }: { email: string; precio: string }) {
  const [r, accion, enviando] = useActionState(suscribirme, null);
  return (
    <form action={accion} className="flex flex-col gap-3">
      <label className="flex flex-col gap-2 text-[15px] font-semibold text-g1">
        El mail de tu cuenta de Mercado Pago
        <input name="email_mp" type="email" required defaultValue={email} autoComplete="email" inputMode="email" autoCapitalize="none"
          className="min-h-[52px] w-full rounded-xl border border-linea2 bg-white px-4 text-[17px] font-medium text-tinta" />
      </label>
      {r?.error ? <p role="alert" className="rounded-xl border border-rojo/30 bg-[#fef3f2] px-4 py-3 text-[15px] text-[#b42318]">{r.error}</p> : null}
      <button disabled={enviando} className="min-h-[52px] w-full cursor-pointer rounded-xl bg-verde px-6 py-4 text-[17px] font-semibold text-white disabled:opacity-60">
        {enviando ? "Abriendo Mercado Pago…" : `Suscribirme por ${precio} por mes`}
      </button>
      <p className="text-[14px] leading-[1.5] text-g2">Pagás con tarjeta o con el saldo de Mercado Pago. Se cobra solo cada mes y te das de baja cuando quieras con un botón.</p>
    </form>
  );
}
