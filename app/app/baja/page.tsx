import type { Metadata } from "next";
import { PaginaLegal, h2, link } from "@/components/PaginaLegal";
import { FormularioBaja } from "@/components/FormularioBaja";
import { BotonBaja } from "@/components/legal/Formularios";
import { supabaseServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Darme de baja · En Claro" };
export const dynamic = "force-dynamic";

export default async function Baja() {
  let conCuenta = false;
  try {
    const { data } = await (await supabaseServidor()).auth.getClaims();
    conCuenta = Boolean(data?.claims?.sub);
  } catch {
    // sin conexión a la base: igual se muestra la página
  }
  return (
    <PaginaLegal titulo="Darme de baja">
      <h2 className={h2}>Baja del servicio</h2>
      <p>Te das de baja con un botón, sin llamar a nadie (Resolución 316/2018). No se te cobra más y seguís usando la app hasta que termine lo que ya pagaste.</p>
      {conCuenta ? (
        <BotonBaja />
      ) : (
        <a href="/entrar?siguiente=%2Fbaja" className="min-h-[52px] self-start rounded-xl bg-verde px-6 text-[17px] leading-[52px] font-semibold text-white">Entrar para darme de baja</a>
      )}
      <p className="text-[15px]">¿Te olvidaste la contraseña? Usá el <a className={link} href="/arrepentimiento">Botón de arrepentimiento</a> (si pagaste hace 10 días o menos) o escribinos por WhatsApp y te damos de baja igual.</p>

      <h2 className={h2}>Salir de la lista de espera</h2>
      <p>Si solo te anotaste en la lista de espera, poné tu WhatsApp y borramos tus datos. Te damos un número de trámite.</p>
      <FormularioBaja />
    </PaginaLegal>
  );
}
