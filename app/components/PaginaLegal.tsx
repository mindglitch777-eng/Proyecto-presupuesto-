import { Logo } from "./Iconos";
import { LEGAL } from "@/lib/legal";

/** Marco común de las páginas legales (términos, privacidad, arrepentimiento y baja). */
export function PaginaLegal({ titulo, children, vigencia = false }: { titulo: string; children: React.ReactNode; vigencia?: boolean }) {
  return (
    <>
      <div className="toldo" aria-hidden="true" />
      <header className="border-b border-linea bg-papel">
        <div className="mx-auto flex max-w-[820px] items-center justify-between gap-4 px-5 py-3.5">
          <a href="/" className="flex items-center gap-2.5 text-tinta no-underline"><Logo size={30} /><span className="font-display text-lg font-extrabold">En Claro</span></a>
          <a href="/" className="text-[15px] font-medium text-g1 hover:text-hoja">Volver al inicio</a>
        </div>
      </header>
      <main className="mx-auto flex max-w-[820px] flex-col gap-4 px-5 py-12 text-base leading-[1.7] text-g1">
        <h1 className="font-display text-[clamp(30px,4vw,42px)] font-extrabold tracking-[-0.03em] text-tinta">{titulo}</h1>
        {vigencia ? <p className="text-[14px] text-g2">Vigente desde el {LEGAL.vigencia}.</p> : null}
        {children}
      </main>
    </>
  );
}

export const h2 = "mt-5 font-display text-[22px] font-bold text-tinta";
export const link = "font-semibold text-hoja underline";
