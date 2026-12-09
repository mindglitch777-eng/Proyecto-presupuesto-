"use client";

import { useState } from "react";
import { CLAVE_MINIMA, emailValido, traducirError } from "@/lib/acceso";
import { LEGAL } from "@/lib/legal";
import { supabaseNavegador } from "@/lib/supabase/navegador";
import { leerUtm } from "../UtmCapture";
import { Alerta, botonPrincipal, entrada } from "./Marco";
import { CampoClave } from "./CampoClave";

type Estado = { fase: "listo" } | { fase: "enviando" } | { fase: "error"; mensaje: string } | { fase: "confirmar" };

export function FormRegistro({ fundador = false }: { fundador?: boolean }) {
  const [email, setEmail] = useState("");
  const [clave, setClave] = useState("");
  const [acepto, setAcepto] = useState(false);
  const [estado, setEstado] = useState<Estado>({ fase: "listo" });

  async function crear(e: React.FormEvent) {
    e.preventDefault();
    if (!emailValido(email)) return setEstado({ fase: "error", mensaje: "Escribí tu mail completo, por ejemplo nombre@gmail.com." });
    if (clave.length < CLAVE_MINIMA) return setEstado({ fase: "error", mensaje: `La contraseña tiene que tener al menos ${CLAVE_MINIMA} caracteres.` });
    if (!acepto) return setEstado({ fase: "error", mensaje: "Para crear tu cuenta tenés que aceptar los términos y la política de privacidad." });
    setEstado({ fase: "enviando" });
    const utm = leerUtm();
    try {
      const { data, error } = await supabaseNavegador().auth.signUp({
        email: email.trim(),
        password: clave,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: { utm_source: utm.source ?? null, utm_content: utm.content ?? null, acepto_terminos: LEGAL.version, acepto_terminos_at: new Date().toISOString(), ...(fundador ? { fundador: "si" } : {}) },
        },
      });
      if (error) return setEstado({ fase: "error", mensaje: traducirError(error) });
      if (data.session) return window.location.assign("/app");
      setEstado({ fase: "confirmar" });
    } catch (err) {
      setEstado({ fase: "error", mensaje: traducirError(err as Error) });
    }
  }

  if (estado.fase === "confirmar") {
    return (
      <div className="flex flex-col gap-4">
        <Alerta tipo="ok">Te mandamos un mail a <strong>{email.trim()}</strong>. Tocá el link que trae para confirmar tu cuenta y empezar tus 7 días gratis.</Alerta>
        <p className="text-[15px] text-g1">Si no lo ves, mirá la carpeta de spam. A veces tarda un minuto.</p>
      </div>
    );
  }
  const ocupado = estado.fase === "enviando";
  return (
    <form onSubmit={crear} className="flex flex-col gap-5" noValidate>
      <label className="flex flex-col gap-2 text-[15px] font-semibold text-g1">
        Tu mail
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" autoCapitalize="none" className={entrada} />
      </label>
      <CampoClave etiqueta="Elegí una contraseña" valor={clave} onChange={setClave} nueva ayuda={`Al menos ${CLAVE_MINIMA} caracteres. Tocá «Ver» para revisar que esté bien escrita.`} />
      <p role="note" className="rounded-xl border border-ambar/50 bg-crema px-4 py-3 text-[14px] leading-[1.5] text-oro2">
        <strong>Anotá tu contraseña en un lugar seguro.</strong> Si te la olvidás, no se puede recuperar: no la volvemos a mostrar ni mandamos mails para cambiarla.
      </p>
      <label className="flex min-h-[44px] cursor-pointer items-start gap-3 text-[15px] leading-[1.5] text-g1">
        <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} className="mt-0.5 h-6 w-6 shrink-0 accent-[#0e3b2a]" />
        <span>Leí y acepto los <a href="/terminos" target="_blank" className="font-semibold underline">términos y condiciones</a> y la <a href="/privacidad" target="_blank" className="font-semibold underline">política de privacidad</a>.</span>
      </label>
      {estado.fase === "error" ? <Alerta>{estado.mensaje}</Alerta> : null}
      <button type="submit" disabled={ocupado} className={botonPrincipal}>{ocupado ? "Un segundo…" : fundador ? "Crear mi cuenta de fundador" : "Crear mi cuenta"}</button>
      <p className="text-center text-[15px] text-g1">¿Ya tenés cuenta? <a href="/entrar" className="font-semibold text-hoja">Entrar</a></p>
    </form>
  );
}
