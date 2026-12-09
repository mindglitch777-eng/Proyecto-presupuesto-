import type { Metadata } from "next";
import { MarcoAuth } from "@/components/auth/Marco";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { cobroConfigurado, esCuenta, guardarSuscripcion, verSuscripcion } from "@/lib/mercadopago";

export const metadata: Metadata = { title: "Suscripción · En Claro", robots: { index: false } };
export const dynamic = "force-dynamic";

// Mercado Pago vuelve acá con ?preapproval_id=… Se confirma contra la API (no se confía en el link) y se guarda al toque,
// sin esperar el aviso del webhook. El mes se acredita cuando llega el cobro aprobado.
export default async function Listo({ searchParams }: { searchParams: Promise<{ preapproval_id?: string }> }) {
  const { preapproval_id } = await searchParams;
  let estado = "";
  try {
    const supabase = await supabaseServidor();
    const yo = (await supabase.auth.getClaims()).data?.claims?.sub;
    if (cobroConfigurado() && yo && preapproval_id && /^[\w-]{6,64}$/.test(preapproval_id)) {
      const s = await verSuscripcion(preapproval_id);
      if (esCuenta(s.external_reference) && s.external_reference === yo) {
        await guardarSuscripcion(yo, s.id, s.status);
        estado = s.status;
      }
    }
  } catch (e) {
    console.error("[suscribirme/listo]", e instanceof Error ? e.message : e);
  }
  const ok = estado === "authorized";
  return (
    <MarcoAuth titulo={ok ? "¡Listo, ya estás suscripto!" : "Estamos confirmando tu pago"}
      bajada={ok ? "Mercado Pago te va a cobrar solo cada mes. En unos minutos se acredita y seguís usando En Claro sin cortes." : "Si completaste el pago en Mercado Pago, en unos minutos se acredita solo. Si no, podés volver a intentarlo."}>
      <a href="/app" className="min-h-[52px] w-full rounded-xl bg-verde px-6 py-4 text-center text-[17px] font-semibold text-white">Ir a la app</a>
      {ok ? null : <a href="/suscribirme" className="min-h-[48px] w-full rounded-xl border border-linea2 bg-white px-6 py-3 text-center text-base font-semibold text-tinta">Volver a intentar</a>}
    </MarcoAuth>
  );
}
