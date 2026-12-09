import type { Metadata } from "next";
import { PaginaLegal } from "@/components/PaginaLegal";

export const metadata: Metadata = { title: "Cuenta borrada · En Claro", robots: { index: false } };

export default async function CuentaBorrada({ searchParams }: { searchParams: Promise<{ tramite?: string }> }) {
  const { tramite } = await searchParams;
  const numero = /^[0-9A-F]{8}$/.test(tramite ?? "") ? tramite : null;
  return (
    <PaginaLegal titulo="Listo, borramos tu cuenta">
      <p>Se borraron tu cuenta y todos los datos de tu negocio. No se te va a cobrar nada más.</p>
      {numero ? <p>Tu número de trámite es <strong className="text-tinta">{numero}</strong>. Guardalo por si lo necesitás.</p> : null}
      <p>Gracias por haber probado En Claro. Si algún día querés volver, te registrás de nuevo.</p>
    </PaginaLegal>
  );
}
