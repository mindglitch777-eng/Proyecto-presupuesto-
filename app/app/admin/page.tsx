import type { Metadata } from "next";
import { Logo } from "@/components/Iconos";
import { AccionesCuenta } from "@/components/admin/AccionesCuenta";
import { EntrarAdmin } from "@/components/admin/EntrarAdmin";
import { salirAdmin, tramiteAtendido } from "./acciones";
import { ConfigFaltante } from "@/lib/supabase/config";
import { cuentas as leerCuentas, listaEspera, quienMira, tramites as leerTramites } from "@/lib/admin-servidor";
import { FILTROS, NOMBRE_ESTADO, fecha, filtrar, linkWhatsapp, puedeExtenderPrueba, resumen, vencimiento, type Anotado, type Cuenta, type Filtro, type Tramite, NOMBRE_TRAMITE } from "@/lib/admin";
import { pesos } from "@/lib/formato";
import { LUGARES_FUNDADORES } from "@/lib/listaEspera";

export const metadata: Metadata = { title: "Admin · En Claro", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const COLOR: Record<string, string> = {
  trial: "bg-menta text-verde",
  active: "bg-verde text-white",
  past_due: "bg-crema text-oro2",
  expired: "bg-suave text-g1",
  cancelled: "bg-suave text-g1",
  blocked: "bg-rojo text-white",
  none: "bg-suave text-g1",
};
const RUBRO: Record<string, string> = { kiosco: "Kiosco", almacen: "Almacén", dietetica: "Dietética" };

type Props = { searchParams: Promise<{ ver?: string; q?: string }> };

export default async function Admin({ searchParams }: Props) {
  const { ver, q = "" } = await searchParams;
  const filtro: Filtro = FILTROS.some((f) => f.id === ver) ? (ver as Filtro) : "todos";
  let todas: Cuenta[] = [];
  let espera: Anotado[] = [];
  let pedidos: Tramite[] = [];
  let falta: string | null = null;
  try {
    if ((await quienMira()) === "nadie") return <EntrarAdmin />;
    [todas, espera, pedidos] = await Promise.all([leerCuentas(), listaEspera(), leerTramites()]);
  } catch (e) {
    if (e instanceof ConfigFaltante) falta = `Falta cargar ${e.variable} en Netlify.`;
    else if (e instanceof Error && /admin_(usuarios|lista_espera|tramites)/.test(e.message)) falta = "No se pudo leer la base. Probá recargar en un rato.";
    else throw e;
  }
  const r = resumen(todas);
  const lista = filtrar(todas, filtro, q);

  return (
    <>
      <div className="toldo" aria-hidden="true" />
      <header className="mx-auto flex max-w-[620px] items-center justify-between gap-3 px-5 pt-4">
        <span className="flex items-center gap-2.5"><Logo size={28} /><span className="font-display text-[17px] font-extrabold">Admin</span></span>
        <form action={salirAdmin}><button className="min-h-[44px] cursor-pointer rounded-xl px-2 text-[14px] font-semibold text-g1">Salir</button></form>
      </header>
      <main className="mx-auto flex max-w-[620px] flex-col gap-5 px-5 pt-3 pb-16">
        {falta ? <p role="alert" className="rounded-2xl border border-rojo bg-white p-4 text-[15px] font-semibold text-rojo">{falta}</p> : null}

        <section aria-label="Resumen" className="grid grid-cols-2 gap-3">
          {[
            ["En prueba", String(r.prueba)],
            ["Pagando", String(r.pagando)],
            ["Vencidos", String(r.vencidos)],
            ["Entra por mes", pesos(r.porMes)],
            ["Fundadores", `${r.fundadores} de ${LUGARES_FUNDADORES}`],
            ["Lista de espera", String(espera.length)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-linea bg-white px-4 py-3">
              <p className="text-[13px] text-g2">{k}</p>
              <p className="font-display text-[22px] font-bold text-tinta">{v}</p>
            </div>
          ))}
          <p className="col-span-2 text-[13px] text-g2">
            De {r.total} cuentas: {r.conBienvenida} terminaron la bienvenida y {r.con3Cierres} hicieron 3 cierres o más.
          </p>
        </section>

        <nav aria-label="Filtros" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          {FILTROS.map((f) => (
            <a key={f.id} href={`/admin?ver=${f.id}`} aria-current={f.id === filtro ? "page" : undefined}
              className={`min-h-[40px] shrink-0 rounded-full px-4 text-[14px] leading-[40px] font-semibold ${f.id === filtro ? "bg-verde text-white" : "border border-linea2 bg-white text-g1"}`}>
              {f.texto}
            </a>
          ))}
        </nav>

        {pedidos.some((t) => !t.atendido_at) && filtro !== "tramites" ? (
          <a href="/admin?ver=tramites" className="rounded-2xl border border-rojo/40 bg-[#fef3f2] p-4 text-[15px] font-semibold text-[#b42318]">
            Tenés {pedidos.filter((t) => !t.atendido_at).length} trámite(s) sin atender (arrepentimiento o baja). Tocá para verlos.
          </a>
        ) : null}

        {filtro === "tramites" ? (
          <section aria-label="Trámites" className="flex flex-col gap-3">
            <p className="text-[14px] text-g2">Arrepentimiento: devolvé lo pagado dentro de los 10 días por Mercado Pago y marcalo atendido. Baja: no le cobres más.</p>
            {pedidos.length === 0 ? <p className="text-g2">No hay trámites.</p> : null}
            {pedidos.map((t) => (
              <article key={t.numero} className="flex flex-col gap-2 rounded-2xl border border-linea bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold text-tinta">{NOMBRE_TRAMITE[t.tipo] ?? t.tipo}</p>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-[13px] font-semibold ${t.atendido_at ? "bg-[#ecfdf3] text-[#067647]" : "bg-[#fef3f2] text-[#b42318]"}`}>{t.atendido_at ? "Atendido" : "Pendiente"}</span>
                </div>
                <p className="text-[14px] text-g1">N.º {t.numero} · {fecha(t.created_at)}{t.email ? ` · ${t.email}` : ""}{t.contacto ? ` · ${t.contacto}` : ""}</p>
                {!t.atendido_at ? (
                  <div className="flex gap-2">
                    {t.contacto && t.contacto.replace(/\D/g, "").length >= 8 ? (
                      <a href={linkWhatsapp(t.contacto, t.email ?? "")} target="_blank" rel="noopener noreferrer" className="min-h-[44px] rounded-xl bg-hoja px-3 text-[14px] leading-[44px] font-semibold text-white">WhatsApp</a>
                    ) : null}
                    <form action={tramiteAtendido}>
                      <input type="hidden" name="numero" value={t.numero} />
                      <button className="min-h-[44px] cursor-pointer rounded-xl border border-linea2 bg-white px-3 text-[14px] font-semibold text-tinta">Marcar atendido</button>
                    </form>
                  </div>
                ) : null}
              </article>
            ))}
          </section>
        ) : filtro === "espera" ? (
          <section aria-label="Lista de espera" className="flex flex-col gap-3">
            <a href="/admin/lista-espera" className="min-h-[48px] rounded-xl border border-linea2 bg-white px-4 text-center text-[15px] leading-[48px] font-semibold text-tinta">Bajar la lista (Excel / CSV)</a>
            {espera.length === 0 ? <p className="text-g2">Todavía no hay nadie anotado.</p> : null}
            {espera.map((a) => (
              <article key={a.numero} className="flex items-center justify-between gap-3 rounded-2xl border border-linea bg-white p-4">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-tinta">#{a.numero} · {a.nombre}</p>
                  <p className="text-[13px] text-g2">{RUBRO[a.rubro] ?? a.rubro}{a.ciudad ? ` · ${a.ciudad}` : ""} · {fecha(a.creado)}{a.utm_content ? ` · video ${a.utm_content}` : ""}</p>
                </div>
                <a href={linkWhatsapp(a.whatsapp, a.nombre)} target="_blank" rel="noopener noreferrer" className="min-h-[44px] shrink-0 rounded-xl bg-hoja px-3 text-[14px] leading-[44px] font-semibold text-white">WhatsApp</a>
              </article>
            ))}
          </section>
        ) : (
          <section aria-label="Cuentas" className="flex flex-col gap-3">
            <form action="/admin" className="flex gap-2">
              <input type="hidden" name="ver" value={filtro} />
              <label className="sr-only" htmlFor="q">Buscar</label>
              <input id="q" name="q" defaultValue={q} placeholder="Mail, negocio o ciudad" className="min-h-[48px] min-w-0 flex-1 rounded-xl border border-linea2 bg-white px-4 text-[16px]" />
              <button className="min-h-[48px] cursor-pointer rounded-xl bg-verde px-4 text-[15px] font-semibold text-white">Buscar</button>
            </form>
            {lista.length === 0 ? <p className="text-g2">{q ? "No encontramos a nadie con eso." : "No hay cuentas acá."}</p> : null}
            {lista.map((c) => (
              <article key={c.user_id} className="flex flex-col gap-3 rounded-2xl border border-linea bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-[17px] font-bold text-tinta">{c.negocio ?? "Sin negocio"}</p>
                    <p className="truncate text-[14px] text-g1">{c.email}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-[13px] font-semibold ${COLOR[c.estado] ?? COLOR.none}`}>{NOMBRE_ESTADO[c.estado] ?? c.estado}</span>
                </div>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-[14px]">
                  <dt className="text-g2">Plan</dt><dd className="text-tinta">{c.plan === "fundador" ? "Fundador" : "Normal"} · {pesos(Number(c.precio ?? 0))}</dd>
                  <dt className="text-g2">Vence</dt><dd className="text-tinta">{vencimiento(c)}</dd>
                  <dt className="text-g2">Cierres</dt><dd className="text-tinta">{c.cierres}{c.ultimo_cierre ? ` · último ${fecha(c.ultimo_cierre + "T12:00:00Z")}` : ""}</dd>
                  <dt className="text-g2">Alta</dt><dd className="text-tinta">{fecha(c.creado)}{c.bienvenida_hecha ? "" : " · sin bienvenida"}{c.utm_content ? ` · video ${c.utm_content}` : ""}</dd>
                  {c.rubro || c.ciudad ? (<><dt className="text-g2">Dónde</dt><dd className="text-tinta">{[RUBRO[c.rubro ?? ""] ?? c.rubro, c.ciudad].filter(Boolean).join(" · ")}</dd></>) : null}
                </dl>
                <AccionesCuenta userId={c.user_id} negocio={c.negocio ?? c.email} puedePrueba={puedeExtenderPrueba(c)} bloqueado={c.estado === "blocked"} />
              </article>
            ))}
          </section>
        )}
      </main>
    </>
  );
}
