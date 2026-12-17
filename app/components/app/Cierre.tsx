"use client";

import { useEffect, useRef, useState } from "react";
import { entenderCierre } from "@/lib/voz";
import { rubroPorId } from "@/lib/rubros";
import { CATEGORIAS, comisionDe, resultadoDelDia, type Gasto } from "@/lib/cierre";
import { conPuntos, pesos, soloDigitos } from "@/lib/formato";
import type { Resultado } from "@/lib/resultado";
import { Alerta, botonPrincipal, botonSecundario, entrada } from "../auth/Marco";
import { Plata } from "./Campos";

type Producto = { id: string; nombre: string; precio: number | null; stock: number | null };
type ItemUI = { clave: string; rubro: string; rubroNombre: string; texto: string; monto: string; unidades: number | null; medida: string | null; productoId: string | null; precio: number | null; stock: number | null };

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** Unidades a descontar del stock: las dichas ("10 cocas") o las que salen de la plata y el precio ("30 mil de yerba" ÷ $3.000). */
const aDescontar = (i: ItemUI) => {
  if (!i.productoId) return null;
  if (i.unidades) return i.unidades;
  const m = soloDigitos(i.monto);
  return m && i.precio ? Math.round(m / i.precio) : null;
};
type FiadoUI = { clave: string; nombre: string; monto: string };
type ItemPrevio = { rubro: string; descripcion: string | null; monto: number | null; unidades: number | null; productoId: string | null; descontar: number | null };
type Previo = { ventas: number; tarjeta: number; gastos: Gasto[]; productos: string[]; items?: ItemPrevio[] } | null;
type Fase = "elegir" | "escuchando" | "escribir" | "confirmar" | "guardando" | "listo";

type Reconocedor = { lang: string; continuous: boolean; interimResults: boolean; start(): void; stop(): void; abort(): void; onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };
type ConstructorReconocedor = new () => Reconocedor;

const vacio = () => ({ proveedor: "", flete: "", vuelto: "", otros: "" });

export function Cierre(p: { fecha: string; hoy: string; productos: Producto[]; comisionPct: number | null; fijosMes: number; margen: number | null; previo: Previo; guardar: (d: unknown) => Promise<Resultado> }) {
  const [fase, setFase] = useState<Fase>(p.previo ? "listo" : "elegir");
  const [texto, setTexto] = useState("");
  const [parcial, setParcial] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const enCurso = useRef(false); // evita guardar dos veces con un doble toque
  const [fuente, setFuente] = useState<"voz" | "manual">("manual");
  const [ventas, setVentas] = useState(p.previo ? conPuntos(String(p.previo.ventas)) : "");
  const [tarjeta, setTarjeta] = useState(p.previo?.tarjeta ? conPuntos(String(p.previo.tarjeta)) : "");
  const [gastos, setGastos] = useState<Record<string, string>>(() => {
    const g = vacio() as Record<string, string>;
    for (const x of p.previo?.gastos ?? []) if (x.categoria !== "comision") g[x.categoria] = conPuntos(String(x.monto));
    return g;
  });
  const [movidos, setMovidos] = useState<string[]>(p.previo?.productos ?? []);
  const [items, setItems] = useState<ItemUI[]>(() =>
    (p.previo?.items ?? []).map((it, k) => {
      const prod = it.productoId ? p.productos.find((x) => x.id === it.productoId) ?? null : null;
      const r = rubroPorId(it.rubro);
      return { clave: `g${k}`, rubro: it.rubro, rubroNombre: r?.nombre ?? mayuscula(it.rubro), texto: prod?.nombre ?? mayuscula(it.descripcion ?? it.rubro), monto: it.monto ? conPuntos(String(it.monto)) : "", unidades: it.unidades, medida: null, productoId: it.productoId, precio: prod?.precio ?? null, stock: prod?.stock ?? null };
    }),
  );
  const [itemsTocados, setItemsTocados] = useState(false);
  const [fiados, setFiados] = useState<FiadoUI[]>([]);
  const [busca, setBusca] = useState("");
  const [hayVoz, setHayVoz] = useState(true);
  const rec = useRef<Reconocedor | null>(null);

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: ConstructorReconocedor; webkitSpeechRecognition?: ConstructorReconocedor };
    setHayVoz(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => rec.current?.abort();
  }, []);

  function aplicar(frase: string, origen: "voz" | "manual") {
    const r = entenderCierre(frase, p.productos.map((x) => x.nombre));
    if (!r.ventas && !r.gastos.length && !r.items.length && !r.fiados.length) {
      setError(`No encontré montos en lo que dijiste${frase.trim() ? ` (escuché: «${frase.trim().slice(0, 160)}»)` : ""}. Probá de nuevo, por ejemplo: «vendí ciento veinte mil, le pagué sesenta mil al proveedor».`);
      setFase(origen === "voz" && hayVoz ? "elegir" : "escribir");
      return;
    }
    setError(null);
    setFuente(origen);
    const nuevos: ItemUI[] = r.items.map((it, k) => {
      const prod = it.producto ? p.productos.find((x) => x.nombre === it.producto) ?? null : null;
      return { clave: `${Date.now()}-${k}`, rubro: it.rubro, rubroNombre: it.rubroNombre, texto: prod?.nombre ?? mayuscula(it.texto), monto: it.monto ? conPuntos(String(it.monto)) : "", unidades: it.unidades, medida: it.medida, productoId: prod?.id ?? null, precio: prod?.precio ?? null, stock: prod?.stock ?? null };
    });
    setItems(nuevos);
    setItemsTocados(true);
    setFiados(r.fiados.map((f, k) => ({ clave: `f${Date.now()}-${k}`, nombre: f.nombre, monto: conPuntos(String(f.monto)) })));
    // "10 cocas y 5 alfajores" sin decir la plata: se calcula con los precios cargados.
    const estimado = r.ventas ? 0 : nuevos.reduce((s, i) => s + (i.unidades && i.precio ? i.unidades * i.precio : 0), 0);
    const ventasFinal = r.ventas || estimado;
    setVentas(ventasFinal ? conPuntos(String(Math.round(ventasFinal))) : "");
    setTarjeta(r.tarjeta ? conPuntos(String(r.tarjeta)) : "");
    const g = vacio() as Record<string, string>;
    for (const x of r.gastos) g[x.categoria] = conPuntos(String(x.monto));
    setGastos(g);
    const ids = [...p.productos.filter((x) => r.productos.includes(x.nombre)).map((x) => x.id), ...nuevos.map((i) => i.productoId).filter((x): x is string => Boolean(x))];
    const movidosFinal = Array.from(new Set([...movidos, ...ids]));
    setMovidos(movidosFinal);
    // Sin pasos de más: si se entendió cuánto vendió, se guarda solo y se ve la ganancia en el momento.
    // Solo se pide algo si falta lo único imprescindible (lo vendido) o un dato no cierra.
    const ventasN = Math.round(ventasFinal);
    if (!ventasN) {
      setError("Entendí el resto, pero no cuánto vendiste en total. Ponelo acá o volvé a decirlo.");
      return setFase("confirmar");
    }
    if (r.tarjeta > ventasN) {
      setError("Lo cobrado con tarjeta o QR me dio más que lo vendido. Revisalo.");
      return setFase("confirmar");
    }
    if (r.fiados.some((f) => !f.nombre)) {
      setError("¿A quién le fiaste? Poné el nombre y guardá.");
      return setFase("confirmar");
    }
    void guardar({
      ventas: ventasN,
      tarjeta: r.tarjeta,
      gastos: r.gastos.map((x) => ({ categoria: x.categoria, monto: x.monto })),
      items: nuevos.map((i) => ({ rubro: i.rubro, descripcion: i.texto.slice(0, 120), monto: soloDigitos(i.monto) || null, unidades: i.unidades, productoId: i.productoId, descontar: aDescontar(i) })),
      fiados: r.fiados,
      movidos: movidosFinal,
      fuente: origen,
    });
  }

  function escuchar() {
    setError(null);
    const w = window as unknown as { SpeechRecognition?: ConstructorReconocedor; webkitSpeechRecognition?: ConstructorReconocedor };
    const C = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!C) return setFase("escribir");
    const r = new C();
    r.lang = "es-AR";
    r.continuous = true;
    r.interimResults = true;
    r.onresult = (e) => {
      // Se rearma todo el texto en cada evento (no se va sumando): Chrome de Android a veces repite
      // frases ya entregadas o manda cada frase acumulada ("vendí", "vendí 120 mil", …), y eso duplicaba montos.
      const finales: string[] = [];
      let tmp = "";
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i];
        const tx = res[0].transcript.trim();
        if (!tx) continue;
        if (res.isFinal) {
          const ultima = finales[finales.length - 1];
          if (ultima && tx.startsWith(ultima)) finales[finales.length - 1] = tx;
          else if (!(ultima && ultima.endsWith(tx))) finales.push(tx);
        } else tmp = tx;
      }
      setTexto(finales.join(" "));
      setParcial(tmp);
    };
    r.onerror = (e) => {
      setError(e.error === "not-allowed" || e.error === "service-not-allowed" ? "El celular no dejó usar el micrófono. Podés escribirlo." : "No te escuché bien. Probá de nuevo o escribilo.");
      setFase("escribir");
    };
    rec.current = r;
    setTexto("");
    setParcial("");
    setFase("escuchando");
    r.start();
  }

  function terminarDeHablar() {
    rec.current?.stop();
    const frase = `${texto} ${parcial}`.trim();
    if (!frase) {
      setError("No escuché nada. Tocá el micrófono y hablá cerca del celular.");
      return setFase("elegir");
    }
    setTexto(frase);
    aplicar(frase, "voz");
  }

  const nVentas = soloDigitos(ventas), nTarjeta = soloDigitos(tarjeta);
  const listaGastos: Gasto[] = CATEGORIAS.map((c) => ({ categoria: c.id, monto: soloDigitos(gastos[c.id] ?? "") })).filter((g) => g.monto > 0);
  const resultado = resultadoDelDia({ ventas: nVentas, tarjeta: nTarjeta, gastos: listaGastos, comisionPct: p.comisionPct, fijosMes: p.fijosMes, margenPct: p.margen });

  type Datos = { ventas: number; tarjeta: number; gastos: Gasto[]; items?: ItemPrevio[]; fiados: { nombre: string; monto: number }[]; movidos: string[]; fuente: "voz" | "manual" };
  async function guardar(d?: Datos) {
    setError(null);
    if (!d) {
      if (!nVentas) return setError("Poné cuánto vendiste.");
      if (nTarjeta > nVentas) return setError("Lo que cobraste con tarjeta o QR no puede ser más que lo que vendiste.");
      const listaFiados = fiados.map((f) => ({ nombre: f.nombre.trim(), monto: soloDigitos(f.monto) })).filter((f) => f.monto > 0);
      if (listaFiados.some((f) => !f.nombre)) return setError("Poné a quién le fiaste.");
      d = {
        ventas: nVentas, tarjeta: nTarjeta, gastos: listaGastos, fiados: listaFiados, movidos, fuente,
        items: itemsTocados ? items.map((i) => ({ rubro: i.rubro, descripcion: i.texto.slice(0, 120), monto: soloDigitos(i.monto) || null, unidades: i.unidades, productoId: i.productoId, descontar: aDescontar(i) })) : undefined,
      };
    }
    if (enCurso.current) return;
    enCurso.current = true;
    setOcupado(true);
    setFase("guardando");
    try {
      const r = await p.guardar({ fecha: p.fecha, ventas: d.ventas, tarjeta: d.tarjeta, gastos: d.gastos, productos: d.movidos, fuente: d.fuente, items: d.items, fiados: d.fiados.length ? d.fiados : undefined });
      if (r.ok) setFase("listo");
      else { setError(r.mensaje); setFase("confirmar"); }
    } catch {
      setError("No se pudo guardar. Revisá tu conexión y probá de nuevo.");
      setFase("confirmar");
    } finally {
      enCurso.current = false;
      setOcupado(false);
    }
  }

  // Resultado en vivo: se recalcula con cada palabra que llega del micrófono.
  const enVivo = (() => {
    if (fase !== "escuchando") return null;
    const r = entenderCierre(`${texto} ${parcial}`, p.productos.map((x) => x.nombre));
    const est = r.ventas ? 0 : r.items.reduce((s2, it) => { const pr = p.productos.find((x) => x.nombre === it.producto)?.precio; return s2 + (it.unidades && pr ? it.unidades * pr : 0); }, 0);
    const v = r.ventas || est;
    if (!v) return null;
    const res = resultadoDelDia({ ventas: v, tarjeta: Math.min(r.tarjeta, v), gastos: r.gastos, comisionPct: p.comisionPct, fijosMes: p.fijosMes, margenPct: p.margen });
    return { libres: res.libres, ventas: v, gastos: r.gastos.reduce((a, g) => a + g.monto, 0), fiado: r.fiados.reduce((a, f) => a + f.monto, 0) };
  })();

  if (fase === "guardando") {
    return (
      <section className="flex flex-col items-center gap-3 rounded-[24px] bg-verde px-6 py-10 text-center text-white" aria-live="polite">
        <p className="font-display text-[22px] font-bold">Sacando tu cuenta…</p>
        {texto ? <p className="text-[15px] text-salvia2">«{texto.slice(0, 200)}»</p> : null}
      </section>
    );
  }

  const filtrados = p.productos.filter((x) => !busca.trim() || x.nombre.toLowerCase().includes(busca.trim().toLowerCase()));
  const visibles = busca.trim() ? filtrados : filtrados.slice(0, 12);
  const esHoy = p.fecha === p.hoy;

  if (fase === "listo") {
    return (
      <section className="flex flex-col gap-5" aria-live="polite">
        <div className="flex flex-col gap-4 rounded-[24px] bg-verde p-6 text-white">
          <p className="text-[15px] text-salvia2">{esHoy ? "Ganancia de hoy" : "Ganancia de ese día"}</p>
          <p className={`font-display text-[46px] leading-none font-extrabold tracking-[-0.03em] ${resultado.libres < 0 ? "text-rosa" : ""}`}>{pesos(resultado.libres)}</p>
          <p className="text-[14px] leading-[1.5] text-salvia2">Vendiste {pesos(nVentas)}, que te dejan {pesos(resultado.leDejo)} (ganás {Math.round(resultado.margen)}% en promedio){resultado.comision + resultado.otrosGastos > 0 ? ` · gastos ${pesos(resultado.comision + resultado.otrosGastos)}` : ""} · fijos del día {pesos(resultado.fijosDia)}</p>
          <p className="text-[14px] text-salvia2">Entró a la caja: <strong className="text-white">{pesos(resultado.caja)}</strong>{resultado.proveedor ? ` (ya le pagaste ${pesos(resultado.proveedor)} al proveedor)` : ""}</p>
          <div className="h-3 overflow-hidden rounded-full bg-white/15"><div className={`h-full rounded-full ${resultado.pasaste ? "bg-ambar" : "bg-salvia"}`} style={{ width: `${Math.max(4, resultado.progreso * 100)}%` }} /></div>
          <p className="text-[15px] font-semibold">{resultado.pasaste ? `Pasaste tu número del día (${pesos(resultado.vender)}).` : `Te faltaron ${pesos(resultado.vender - nVentas)} de ventas para tu número del día.`}</p>
        </div>
        {fiados.some((f) => soloDigitos(f.monto) > 0) ? (
          <div className="flex flex-col gap-2 rounded-[20px] border border-linea bg-white p-5">
            <p className="font-display text-[18px] font-bold">Fiaste hoy</p>
            {fiados.filter((f) => soloDigitos(f.monto) > 0).map((f) => (
              <div key={f.clave} className="flex items-center justify-between text-[15px]"><span>{f.nombre.trim()}</span><strong>{pesos(soloDigitos(f.monto))}</strong></div>
            ))}
            <a href="/app/fiados" className="text-[14px] font-semibold text-hoja underline">Quedó anotado en Fiados</a>
          </div>
        ) : null}
        {items.some((i) => soloDigitos(i.monto) || i.unidades) ? (
          <div className="flex flex-col gap-2 rounded-[20px] border border-linea bg-white p-5">
            <p className="font-display text-[18px] font-bold">Lo que más vendiste</p>
            {Object.entries(items.reduce<Record<string, number>>((m, i) => ((m[i.rubroNombre] = (m[i.rubroNombre] ?? 0) + (soloDigitos(i.monto) || (i.unidades && i.precio ? i.unidades * i.precio : 0))), m), {}))
              .sort((a, b) => b[1] - a[1])
              .map(([rubro, monto]) => (
                <div key={rubro} className="flex items-center justify-between text-[15px]"><span>{rubro}</span><strong>{monto ? pesos(monto) : "—"}</strong></div>
              ))}
          </div>
        ) : null}
        <div className="flex flex-col gap-2 rounded-[20px] border border-linea bg-white p-5">
          <p className="font-display text-[18px] font-bold">{texto ? "Lo que entendí" : "Lo que cargaste"}</p>
          {texto ? <p className="text-[14px] text-g2">«{texto.slice(0, 200)}»</p> : null}
          <ul className="flex flex-col gap-1 text-[15px]">
            <li className="flex justify-between"><span>Vendiste</span><strong>{pesos(nVentas)}</strong></li>
            {nTarjeta ? <li className="flex justify-between"><span>Con tarjeta o QR</span><strong>{pesos(nTarjeta)}</strong></li> : null}
            {listaGastos.map((g) => <li key={g.categoria} className="flex justify-between"><span>{CATEGORIAS.find((c) => c.id === g.categoria)?.nombre ?? g.categoria}</span><strong>{pesos(g.monto)}</strong></li>)}
          </ul>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" onClick={hayVoz ? escuchar : () => setFase("escribir")} className="min-h-[48px] cursor-pointer rounded-xl border border-linea2 bg-white px-3 text-[15px] font-semibold text-tinta">Volver a decirlo</button>
            <button type="button" onClick={() => setFase("confirmar")} className="min-h-[48px] cursor-pointer rounded-xl border border-linea2 bg-white px-3 text-[15px] font-semibold text-tinta">Corregir a mano</button>
          </div>
        </div>
        <a href="/app" className={`${botonPrincipal} text-center`}>Ver tu día</a>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em]">{esHoy ? "Cierre de hoy" : "Cierre del día"}</h1>
        <label className="text-[14px] text-g1">
          <span className="sr-only">Fecha del cierre</span>
          <input type="date" value={p.fecha} max={p.hoy} onChange={(e) => e.target.value && window.location.assign(`/app/cierre?fecha=${e.target.value}`)} className="min-h-[44px] rounded-xl border border-linea2 bg-white px-3 text-[15px]" />
        </label>
      </div>

      {fase === "elegir" ? (
        <div className="flex flex-col items-center gap-4 rounded-[24px] bg-verde px-6 py-8 text-center text-white">
          <button type="button" onClick={hayVoz ? escuchar : () => setFase("escribir")} aria-label="Hablar" className="flex size-[120px] cursor-pointer items-center justify-center rounded-full bg-ambar text-tinta shadow-[0_0_0_10px_rgba(245,165,36,0.18)]">
            <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>
          </button>
          <p className="font-display text-[22px] font-bold">{hayVoz ? "Tocá y contame cómo te fue" : "Contame cómo te fue"}</p>
          <p className="max-w-[320px] text-[15px] leading-[1.5] text-salvia2">Decí cuánto vendiste y qué pagaste, como se lo contarías a alguien. Por ejemplo: «vendí ciento veinte mil, ochenta con QR, le pagué sesenta al proveedor». Te muestro la ganancia al toque, sin anotar nada.</p>
          <button type="button" onClick={() => setFase("confirmar")} className="min-h-[44px] cursor-pointer text-[15px] font-semibold underline">Prefiero cargarlo a mano</button>
        </div>
      ) : null}

      {fase === "escuchando" ? (
        <div className="flex flex-col items-center gap-4 rounded-[24px] bg-verde px-6 py-8 text-center text-white" aria-live="polite">
          <span className="relative flex size-[110px] items-center justify-center rounded-full bg-ambar text-tinta">
            <span className="absolute inset-0 animate-ping rounded-full bg-ambar/40 motion-reduce:animate-none" />
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>
          </span>
          <p className="font-display text-[20px] font-bold">Te escucho…</p>
          <p className="min-h-[48px] text-[17px] leading-[1.5]">{texto}<span className="text-salvia2">{parcial}</span></p>
          {enVivo ? (
            <div className="w-full rounded-2xl bg-white/10 px-4 py-3" aria-live="polite">
              <p className="text-[14px] text-salvia2">Tu ganancia, mientras hablás</p>
              <p className={`font-display text-[34px] leading-tight font-extrabold ${enVivo.libres < 0 ? "text-rosa" : ""}`}>{pesos(enVivo.libres)}</p>
              <p className="text-[13px] text-salvia2">Vendiste {pesos(enVivo.ventas)}{enVivo.gastos ? ` · pagaste ${pesos(enVivo.gastos)}` : ""}{enVivo.fiado ? ` · fiaste ${pesos(enVivo.fiado)}` : ""}</p>
            </div>
          ) : null}
          <button type="button" onClick={terminarDeHablar} className="min-h-[52px] w-full cursor-pointer rounded-xl bg-ambar px-6 text-[17px] font-bold text-tinta">Listo</button>
        </div>
      ) : null}

      {fase === "escribir" ? (
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-2 text-[15px] font-semibold text-g1">
            Escribilo como lo dirías
            <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={3} maxLength={1500} placeholder="vendí 120 mil, 80 mil con QR, le pagué 60 mil al proveedor y 5 mil de flete" className={`${entrada} min-h-[110px]`} />
          </label>
          <button type="button" onClick={() => aplicar(texto, "manual")} className={botonPrincipal}>Entender</button>
          <button type="button" onClick={() => setFase("confirmar")} className={botonSecundario}>Cargarlo a mano</button>
        </div>
      ) : null}

      {fase === "confirmar" ? (
        <div className="flex flex-col gap-5">
          {fuente === "voz" || texto ? <p className="rounded-xl border border-hoja/30 bg-menta px-4 py-3 text-[15px] text-verde">Corregí lo que haga falta y guardá. Solo hace falta lo que vendiste.</p> : null}
          <Plata etiqueta="Vendiste" valor={ventas} onChange={setVentas} id="ventas" />
          <Plata etiqueta="De eso, con tarjeta o QR" valor={tarjeta} onChange={setTarjeta} id="tarjeta" ayuda={p.comisionPct ? `Te cobran ${String(p.comisionPct).replace(".", ",")}%: ${pesos(comisionDe(nTarjeta, p.comisionPct))} de comisión.` : "Cargá tu comisión en Ajustes para descontarla."} />
          {items.length ? (
            <fieldset className="flex min-w-0 flex-col gap-3">
              <legend className="mb-1 font-display text-[18px] font-bold">Lo que vendiste</legend>
              <ul className="flex flex-col gap-2">
                {items.map((i) => {
                  const baja = aDescontar(i);
                  return (
                    <li key={i.clave} className="flex min-w-0 items-center gap-2 rounded-2xl border border-linea bg-white py-3 pr-1 pl-4">
                      <span className="flex min-w-0 flex-1 flex-col">
                        <strong className="truncate text-[16px]">{i.unidades ? `${String(i.unidades).replace(".", ",")} ${i.medida ? `${i.medida}${i.unidades === 1 ? "" : "s"} de ` : ""}` : ""}{i.texto}</strong>
                        <span className="text-[13px] text-g2">{i.rubroNombre}{baja !== null ? ` · ${i.stock !== null ? `baja ${baja} del stock` : "sin stock cargado"}` : ""}</span>
                      </span>
                      <label className="w-[104px] flex-none">
                        <span className="sr-only">Plata de {i.texto}</span>
                        <span className="relative block">
                          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[15px] font-semibold text-g3">$</span>
                          <input inputMode="numeric" value={i.monto} placeholder={i.unidades && i.precio ? conPuntos(String(Math.round(i.unidades * i.precio))) : "0"} onChange={(e) => { const v = conPuntos(e.target.value); setItemsTocados(true); setItems((l) => l.map((x) => (x.clave === i.clave ? { ...x, monto: v } : x))); }} className="min-h-[44px] w-full rounded-xl border border-linea2 bg-white pr-2 pl-7 text-[16px] font-semibold" />
                        </span>
                      </label>
                      <button type="button" onClick={() => { setItemsTocados(true); setItems((l) => l.filter((x) => x.clave !== i.clave)); }} aria-label={`Sacar ${i.texto}`} className="flex size-[44px] flex-none cursor-pointer items-center justify-center rounded-xl text-g2 hover:bg-suave">✕</button>
                    </li>
                  );
                })}
              </ul>
              <p className="text-[13px] text-g2">Con esto te mostramos qué rubro te deja más plata. Lo que tiene producto cargado se descuenta del stock.</p>
            </fieldset>
          ) : null}
          <details open={listaGastos.length > 0} className="group rounded-2xl border border-linea bg-white px-4 py-1">
          <summary className="min-h-[48px] cursor-pointer text-[16px] leading-[48px] font-semibold text-tinta">Lo que pagaste hoy (opcional)</summary>
          <fieldset className="flex flex-col gap-3 pb-4">
            <legend className="sr-only">Lo que pagaste hoy</legend>
            <div className="grid grid-cols-2 gap-3">
              {CATEGORIAS.map((c) => <Plata key={c.id} etiqueta={c.nombre} valor={gastos[c.id] ?? ""} onChange={(v) => setGastos((g) => ({ ...g, [c.id]: v }))} id={`gasto-${c.id}`} />)}
            </div>
          </fieldset>
          </details>
          {fiados.length ? (
            <fieldset className="flex min-w-0 flex-col gap-3">
              <legend className="mb-1 font-display text-[18px] font-bold">Fiaste hoy</legend>
              <ul className="flex flex-col gap-2">
                {fiados.map((f) => (
                  <li key={f.clave} className="flex min-w-0 items-center gap-2 rounded-2xl border border-linea bg-white py-2 pr-1 pl-3">
                    <label className="min-w-0 flex-1">
                      <span className="sr-only">A quién le fiaste</span>
                      <input value={f.nombre} placeholder="¿A quién?" maxLength={60} onChange={(e) => setFiados((l) => l.map((x) => (x.clave === f.clave ? { ...x, nombre: e.target.value } : x)))} className="min-h-[44px] w-full rounded-xl border border-linea2 bg-white px-3 text-[16px] font-semibold" />
                    </label>
                    <label className="w-[104px] flex-none">
                      <span className="sr-only">Cuánto le fiaste a {f.nombre || "esa persona"}</span>
                      <span className="relative block">
                        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[15px] font-semibold text-g3">$</span>
                        <input inputMode="numeric" value={f.monto} onChange={(e) => { const v = conPuntos(e.target.value); setFiados((l) => l.map((x) => (x.clave === f.clave ? { ...x, monto: v } : x))); }} className="min-h-[44px] w-full rounded-xl border border-linea2 bg-white pr-2 pl-7 text-[16px] font-semibold" />
                      </span>
                    </label>
                    <button type="button" onClick={() => setFiados((l) => l.filter((x) => x.clave !== f.clave))} aria-label={`Sacar el fiado de ${f.nombre || "esa persona"}`} className="flex size-[44px] flex-none cursor-pointer items-center justify-center rounded-xl text-g2 hover:bg-suave">✕</button>
                  </li>
                ))}
              </ul>
              <p className="text-[13px] text-g2">Al guardar, queda anotado en Fiados. No es un gasto: es plata que te tienen que devolver.</p>
            </fieldset>
          ) : null}
          {p.productos.length ? (
            <details className="rounded-2xl border border-linea bg-white px-4 py-1">
            <summary className="min-h-[48px] cursor-pointer text-[16px] leading-[48px] font-semibold text-tinta">¿Qué se movió hoy? (opcional)</summary>
            <fieldset className="flex flex-col gap-3 pb-4">
              <legend className="sr-only">¿Qué se movió hoy?</legend>
              <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar producto" aria-label="Buscar producto" className={entrada} />
              <div className="flex flex-wrap gap-2">
                {visibles.map((x) => {
                  const on = movidos.includes(x.id);
                  return (
                    <button key={x.id} type="button" aria-pressed={on} onClick={() => setMovidos((m) => (on ? m.filter((y) => y !== x.id) : [...m, x.id]))}
                      className={`min-h-[44px] cursor-pointer rounded-full border px-4 text-[15px] font-semibold ${on ? "border-verde bg-verde text-white" : "border-linea2 bg-white text-tinta"}`}>
                      {on ? "✓ " : ""}{x.nombre}
                    </button>
                  );
                })}
              </div>
              <p className="text-[13px] text-g2">Con esto te avisamos qué productos no se mueven.</p>
            </fieldset>
            </details>
          ) : null}
          {nVentas ? (
            <p className="rounded-xl bg-suave px-4 py-3 text-[15px] text-g1">
              Ganancia del día: <strong className={resultado.libres < 0 ? "text-rojo" : "text-hoja"}>{pesos(resultado.libres)}</strong>. A la caja entran {pesos(resultado.caja)}.
            </p>
          ) : null}
        </div>
      ) : null}

      {error ? <Alerta>{error}</Alerta> : null}

      {fase === "confirmar" ? (
        <div className="fixed inset-x-0 bottom-[60px] z-10 border-t border-linea bg-papel/95 px-5 py-3 backdrop-blur">
          <div className="mx-auto flex max-w-[520px] gap-2">
            {/* Volver a contarlo: también para corregir un cierre ya guardado */}
            {<button type="button" onClick={hayVoz ? escuchar : () => setFase("escribir")} className={`${botonSecundario} w-auto px-4`} aria-label="Volver a hablar"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg></button>}
            <button type="button" disabled={ocupado} onClick={() => guardar()} className={botonPrincipal}>{ocupado ? "Guardando…" : "Guardar cierre"}</button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
