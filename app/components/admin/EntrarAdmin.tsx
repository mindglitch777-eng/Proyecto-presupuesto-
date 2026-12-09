"use client";

import { useActionState, useState } from "react";
import { entrarAdmin, type EntradaAdmin } from "@/app/admin/acciones";
import { Logo } from "@/components/Iconos";

const campo = "min-h-[52px] w-full rounded-xl border border-linea2 bg-white px-4 text-[17px]";

/** Entrada al admin: usuario y contraseña propios, aparte de las cuentas de la app. */
export function EntrarAdmin() {
  const [r, accion, enviando] = useActionState<EntradaAdmin, FormData>(entrarAdmin, null);
  const [ver, setVer] = useState(false);
  return (
    <main className="mx-auto flex min-h-dvh max-w-[420px] flex-col justify-center gap-6 px-5 py-10">
      <div className="flex items-center gap-3"><Logo size={36} /><h1 className="font-display text-[26px] font-extrabold text-tinta">Admin de En Claro</h1></div>
      <form action={accion} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-[15px] font-semibold text-g1">Usuario
          <input key={r?.usuario ?? ""} name="usuario" defaultValue={r?.usuario ?? ""} autoComplete="username" autoCapitalize="none" required className={campo} />
        </label>
        <label className="flex flex-col gap-1.5 text-[15px] font-semibold text-g1">Contraseña
          <span className="flex gap-2">
            <input name="clave" type={ver ? "text" : "password"} autoComplete="current-password" required className={campo} />
            <button type="button" onClick={() => setVer(!ver)} className="min-h-[52px] shrink-0 cursor-pointer rounded-xl border border-linea2 bg-white px-3 text-[14px] font-semibold text-tinta">{ver ? "Ocultar" : "Ver"}</button>
          </span>
        </label>
        {r?.error ? <p role="alert" className="text-[15px] font-semibold text-rojo">{r.error}</p> : null}
        <button disabled={enviando} className="min-h-[52px] cursor-pointer rounded-xl bg-verde px-6 text-[17px] font-semibold text-white disabled:opacity-60">{enviando ? "Entrando…" : "Entrar"}</button>
      </form>
    </main>
  );
}
