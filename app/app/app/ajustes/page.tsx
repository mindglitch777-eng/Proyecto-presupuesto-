import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Pantalla } from "@/components/app/Pantalla";
import { Ajustes } from "@/components/app/Ajustes";
import { SinConexion } from "@/components/auth/Marco";
import { obtenerDatos, SinAcceso } from "@/lib/datos";
import { ConfigFaltante } from "@/lib/supabase/config";
import { guardarAjustes } from "../acciones";
import { BorrarCuenta, BotonBaja } from "@/components/legal/Formularios";

export const metadata: Metadata = { title: "Ajustes · En Claro", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PaginaAjustes() {
  let d;
  try {
    const datos = await obtenerDatos();
    const [negocio, fijos] = await Promise.all([datos.negocio(), datos.fijos()]);
    d = { negocio, fijos };
  } catch (e) {
    if (e instanceof ConfigFaltante) return <SinConexion />;
    if (e instanceof SinAcceso) redirect("/suscribirme");
    throw e;
  }
  const n = d.negocio;
  return (
    <Pantalla seccion="dia" negocio={n.nombre}>
      <Ajustes inicial={{ nombre: n.nombre, ciudad: n.ciudad, comisionPct: n.comisionPct, alertaPct: n.alertaPct, diasDormida: n.diasDormida, redondeo: n.redondeo, fijos: d.fijos }} guardar={guardarAjustes} />
      <section aria-labelledby="tu-cuenta" className="flex flex-col gap-3">
        <h2 id="tu-cuenta" className="font-display text-[20px] font-bold text-tinta">Tu cuenta</h2>
        <a href="/suscribirme" className="min-h-[52px] rounded-xl border border-linea2 bg-white px-6 text-center text-[17px] leading-[52px] font-semibold text-tinta">Mi suscripción</a>
        <BotonBaja />
        <BorrarCuenta />
        <p className="text-[14px] text-g2"><a href="/terminos" className="underline">Términos</a> · <a href="/privacidad" className="underline">Privacidad</a> · <a href="/arrepentimiento" className="underline">Botón de arrepentimiento</a></p>
      </section>
      <form action="/auth/salir" method="post"><button type="submit" className="min-h-[48px] w-full cursor-pointer rounded-xl border border-linea2 bg-white px-6 text-base font-semibold text-tinta">Salir de mi cuenta</button></form>
    </Pantalla>
  );
}
