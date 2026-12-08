"use client";

import { useActionState } from "react";
import { accionAdmin, type RespuestaAdmin } from "@/app/admin/acciones";

const PREGUNTA: Record<string, string> = {
  pagado: "¿Confirmás que pagó? Se le suman 30 días.",
  prueba: "¿Le sumás 7 días de prueba?",
  bloquear: "¿Bloquear esta cuenta? No va a poder usar la app.",
  desbloquear: "¿Desbloquear esta cuenta?",
};

const boton = "min-h-[44px] cursor-pointer rounded-xl px-3 py-2 text-[14px] font-semibold disabled:opacity-60";

/** Botones de cada cuenta. Piden confirmación antes de tocar nada. */
export function AccionesCuenta({ userId, negocio, puedePrueba, bloqueado }: { userId: string; negocio: string; puedePrueba: boolean; bloqueado: boolean }) {
  const [r, accion, enviando] = useActionState<RespuestaAdmin, FormData>(accionAdmin, null);
  return (
    <form
      action={accion}
      onSubmit={(e) => {
        const quien = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
        if (!quien || !window.confirm(`${negocio}\n\n${PREGUNTA[quien.value] ?? "¿Seguro?"}`)) e.preventDefault();
      }}
      className="flex flex-col gap-2"
    >
      <input type="hidden" name="user_id" value={userId} />
      <div className="flex flex-wrap gap-2">
        <button name="accion" value="pagado" disabled={enviando} className={`${boton} bg-verde text-white`}>Pagó: +30 días</button>
        {puedePrueba ? <button name="accion" value="prueba" disabled={enviando} className={`${boton} border border-linea2 bg-white text-tinta`}>+7 días de prueba</button> : null}
        {bloqueado ? (
          <button name="accion" value="desbloquear" disabled={enviando} className={`${boton} border border-linea2 bg-white text-tinta`}>Desbloquear</button>
        ) : (
          <button name="accion" value="bloquear" disabled={enviando} className={`${boton} border border-linea2 bg-white text-rojo`}>Bloquear</button>
        )}
      </div>
      {r ? <p role="status" className={`text-[14px] font-semibold ${r.ok ? "text-hoja" : "text-rojo"}`}>{r.mensaje}</p> : null}
    </form>
  );
}
