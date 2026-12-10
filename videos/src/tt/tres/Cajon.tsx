import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../../public/voces/tt-26/dialogo.json";
import { clamp } from "../../lib/anim";
import { BODY, DISP } from "../../lib/fuentes";
import { guionSchema } from "../../lib/guion";
import type { VideoProps } from "../../Video";
import { Marco, temblor } from "../../v6/comun";
import { entra, sp } from "../../v8/comun";
import { aGrabacion } from "../../fb/DemoFB";
import { Pulso, Voces, lineaDeVoz } from "../motion";
import { Chip, Golpe, Mundo, S, Subtitulo, Tel, camara, ip, latigo, lerp, rnd } from "../MiBarrio";
import { Nora, O, Ruben, Tito } from "./personajes";
import { Pj } from "./TresKiosqueros";
import { Papelito } from "./Carteles";
import { Polilla } from "./Torta";

// TT-26 "Abrimos el cajón de Tito" (10/12/2026). H1 de guiones/TT-HUMOR-10-VIRALES.md (referencia #1: el lavadero que abre la caja).
// "Unboxing" de la caja a las 22 h: entraron $310.000, manos de dibujo animado se llevan los fajos (proveedor, alquiler, luz, tarjeta,
// fiado y… el mismo Tito). El número de lo que quedó está tapado con cinta todo el video y se destapa al final: $41.000.
// Nora lo sabe en 20 segundos con el cierre por voz (pantalla real tt-18). Guion: guiones/TT-26-CAJON.md. Voces: guiones/dialogos/tt-26.json.

const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9", "f10", "f11"];
const AIRE: Record<string, number> = { f1: 0.2, f2: 0.15, f3: 0.2, f4: 0.12, f5: 0.12, f6: 0.2, f7: 0.15, f8: 0.3, f9: 0.3, f10: 0.15, f11: 0.1 };
const linea = () => lineaDeVoz(FR, IDS, AIRE, 0.2);
export const durTT26 = () => linea().fin + 1.2;
const g = guionSchema.parse({ id: "tt-26", titulo: "Abrimos el cajón de Tito", duracionSeg: 40, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const TXT: Record<string, string> = {
  f1: "Abrimos el cajón de un kiosco a las diez de la noche… ¿cuánto le quedó?",
  f2: "¡Mirá esto! ¡Trescientos diez mil pesos! ¡Hoy la rompí!",
  f3: "Pero entonces, aparecieron las manos.",
  f4: "El proveedor, el alquiler, la luz, la tarjeta…",
  f5: "¡Y el fiado! ¡Eso te lo pagan el lunes, seguro!",
  f6: "Y falta la mano que más se lleva…",
  f7: "¿Yo? ¡Si saqué para el súper nomás!",
  f8: "Le quedaron cuarenta y un mil pesos… y una polilla.",
  f9: "Yo eso lo sé todas las noches en veinte segundos, hablándole al celular.",
  f10: "Entraron trescientos diez mil: le quedaron cuarenta y uno.",
  f11: "¿Cuánto creés que le queda a tu kiosco de cada cien mil pesos? Comentalo.",
};

const ROJO = "#E5262F", VERDE = "#16C172", AMARILLO = "#FFE21A", BLANCO = "#fff", ORO = "#FFC83D";

// ---------- fajos en pirámide sobre el mostrador ----------
const FILAS = [8, 7, 5, 4];
const POS: [number, number][] = FILAS.flatMap((n, r) => Array.from({ length: n }, (_, j) => [180 + (j - (n - 1) / 2) * 35, 392 - r * 15] as [number, number]));
type Duenio = "prov" | "alq" | "luz" | "tar" | "fia" | "vos" | "queda";
const DUENIO: Duenio[] = POS.map((_, i) => {
  if (i >= 15 || [8, 9, 10, 13, 14].includes(i)) return "prov";
  if (i === 0 || i === 1) return "alq";
  if (i === 7) return "luz";
  if (i === 6) return "tar";
  if (i === 5 || i === 12) return "fia";
  if (i === 2) return "vos";
  return "queda";
});

const Fajo: React.FC<{ w?: number }> = ({ w = 34 }) => (
  <svg viewBox="0 0 34 16" width={w} height={(w * 16) / 34} style={{ left: -w / 2, top: (-w * 16) / 34 / 2, overflow: "visible" }}>
    <rect x={1} y={1} width={32} height={14} rx={2} fill="#7CC88A" stroke={O} strokeWidth={2} />
    <rect x={3} y={3} width={28} height={10} rx={1} fill="#9FDCA9" />
    <rect x={13} y={1} width={8} height={14} fill="#F5F0E6" stroke={O} strokeWidth={1.5} />
    <text x={17} y={11} textAnchor="middle" style={{ font: `900 8px ${DISP}` }} fill="#1E7A47">$</text>
  </svg>
);

type Mano = { id: Duenio; en: number; ox: number; oy: number; color: string; etiqueta: string; esc?: number };

/** Brazo de dibujo animado que sale de (ox, oy), llega a (tx, ty) con k = 0..1 y agarra. */
const Brazo: React.FC<{ ox: number; oy: number; x: number; y: number; color: string; etiqueta: string; agarra: boolean; esc?: number }> = ({ ox, oy, x, y, color, etiqueta, agarra, esc = 1 }) => {
  const dx = x - ox, dy = y - oy, L = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) * 180) / Math.PI;
  const w = 26 * esc;
  return (
    <>
      <div style={S({ left: ox, top: oy - w / 2, width: L, height: w, borderRadius: w / 2, background: color, border: `4px solid ${O}`, transformOrigin: `0 ${w / 2}px`, transform: `rotate(${a}deg)` })} />
      <div style={S({ left: x - 20 * esc, top: y - 20 * esc, width: 40 * esc, height: 40 * esc, transform: `rotate(${a + 90}deg)` })}>
        <svg viewBox="-20 -20 40 40" width={40 * esc} height={40 * esc} style={{ overflow: "visible" }}>
          {agarra ? (
            <circle r={15} fill="#fff" stroke={O} strokeWidth={3} />
          ) : (
            <>
              {[-10, -3.5, 3.5, 10].map((fx, i) => <rect key={i} x={fx - 3.5} y={-24} width={7} height={16} rx={3.5} fill="#fff" stroke={O} strokeWidth={2.5} />)}
              <circle r={14} fill="#fff" stroke={O} strokeWidth={3} />
            </>
          )}
        </svg>
      </div>
      <div style={S({ left: ox + dx * 0.55 - 40, top: oy + dy * 0.55 - 30, width: 80, textAlign: "center" })}>
        <span style={{ position: "relative", display: "inline-block", padding: "2px 7px", borderRadius: 6, background: BLANCO, border: `3px solid ${O}`, font: `900 ${12 * Math.min(1.2, esc)}px ${DISP}`, color: O, whiteSpace: "nowrap" }}>{etiqueta}</span>
      </div>
    </>
  );
};

function tramoSub(t: number, T: Record<string, number>, d: (id: string) => number) {
  for (const id of IDS) {
    const a = T[id], dd = d(id);
    if (t < a - 0.05 || t > a + dd + 0.15) continue;
    const pal = TXT[id].split(" ");
    const grupos: string[] = [];
    let cur: string[] = [];
    pal.forEach((p) => { cur.push(p); if (cur.length >= 4 || /[.?!…,:]$/.test(p)) { grupos.push(cur.join(" ")); cur = []; } });
    if (cur.length) grupos.push(cur.join(" "));
    const total = grupos.reduce((s, x) => s + x.length + 3, 0);
    let c = a;
    for (const gr of grupos) {
      const dg = (dd * (gr.length + 3)) / total;
      if (t < c + dg || gr === grupos[grupos.length - 1]) return { texto: gr, desde: c };
      c += dg;
    }
  }
  return null;
}

export const CajonTito: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, fin, d } = linea();
  const total = fin + 1.2;
  const A = IDS.map((id) => T[id] - 0.1);
  const [, a2, a3, a4, a5, a6, a7, a8, a9, a10, a11] = A;
  const D = (n: number) => d(`f${n}`);
  const loop = total - 0.75;
  const escena = t >= loop ? 12 : A.reduce((e, a, i) => (t >= a ? i + 1 : e), 1);
  const sonidos: { en: number; sfx: string; vol?: number }[] = [];
  const golpes: [number, number][] = [];
  let capa: React.ReactNode = null;
  let textos: React.ReactNode = null;
  let subTop = 478;
  let tablero = true;

  // ---- manos ----
  const t4 = (i: number) => a4 + 0.05 + i * (D(4) / 4);
  const MANOS: Mano[] = [
    { id: "prov", en: t4(0), ox: 440, oy: 250, color: "#3A7BD5", etiqueta: "PROVEEDOR", esc: 1.5 },
    { id: "alq", en: t4(1), ox: -80, oy: 300, color: "#8E5BD8", etiqueta: "ALQUILER" },
    { id: "luz", en: t4(2), ox: 440, oy: 120, color: "#F5A623", etiqueta: "LUZ" },
    { id: "tar", en: t4(3), ox: 440, oy: 420, color: "#E05A8A", etiqueta: "TARJETA" },
    { id: "fia", en: a5 + D(5) * 0.15, ox: -80, oy: 520, color: ROJO, etiqueta: "FIADO" },
    { id: "vos", en: a6 + D(6) * 0.55, ox: 205, oy: 330, color: "#2E6DB4", etiqueta: "VOS", esc: 0.55 },
  ];
  const centro = (id: Duenio) => {
    const ps = POS.filter((_, i) => DUENIO[i] === id);
    return [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
  };
  const estadoMano = (m: Mano) => {
    const lento = m.id === "vos" ? 2.2 : 1;
    const ext = entra((t - m.en) / (0.32 * lento));
    const vuelve = ip(t, m.en + 0.5 * lento, m.en + 1.0 * lento);
    const k = ext * (1 - vuelve * vuelve);
    const [tx, ty] = centro(m.id);
    return { k, agarra: t >= m.en + 0.36 * lento, x: lerp(m.ox, tx, k), y: lerp(m.oy, ty, k), tx, ty, visible: t >= m.en && vuelve < 1 };
  };
  MANOS.forEach((m) => sonidos.push({ en: m.en, sfx: "whoosh", vol: 0.4 }, { en: m.en + 0.36 * (m.id === "vos" ? 2.2 : 1), sfx: "papel", vol: 0.45 }));

  // ---- fajos ----
  const salen = a2 + 0.15;
  const fajos = (soloQueda = false) =>
    POS.map(([px, py], i) => {
      const dn = DUENIO[i];
      if (soloQueda && dn !== "queda") return null;
      const en = salen + i * 0.06;
      const q = entra((t - en) / 0.35);
      if (!soloQueda && q <= 0) return null;
      let x = soloQueda ? px : lerp(180, px, q), y = soloQueda ? py : lerp(440, py, q) - Math.sin(q * Math.PI) * 60;
      const m = MANOS.find((mm) => mm.id === dn);
      if (m && !soloQueda) {
        const e = estadoMano(m);
        if (e.agarra) {
          if (!e.visible) return null;
          x = e.x + (px - e.tx) * 0.45;
          y = e.y + (py - e.ty) * 0.45;
        }
      }
      return <div key={i} style={S({ left: x, top: y })}><Fajo /></div>;
    });
  const papelitos = () =>
    POS.map(([px, py], i) => {
      if (DUENIO[i] !== "fia") return null;
      const m = estadoMano(MANOS[4]);
      if (!m.agarra) return null;
      return <div key={i} style={S({ left: px - 14, top: py - 12, transform: `scale(${sp(t - MANOS[4].en - 0.5, 1.2)})` })}><Papelito rot={-6 + i} /></div>;
    });
  const manos = (ids: Duenio[]) =>
    MANOS.filter((m) => ids.includes(m.id)).map((m) => {
      const e = estadoMano(m);
      return e.visible ? <Brazo key={m.id} ox={m.ox} oy={m.oy} x={e.x} y={e.y} color={m.color} etiqueta={m.etiqueta} agarra={e.agarra} esc={m.esc} /> : null;
    });

  // ---- el cajón ----
  const abre = entra(t / 0.4);
  const kiosco = (opts: { tito?: React.ReactNode; contenido?: React.ReactNode; luz?: number; abierto?: number }) => {
    const ab = opts.abierto ?? abre;
    const luz = opts.luz ?? 1;
    return (
      <>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "linear-gradient(#241a3d, #0f0b1c)" })} />
        {[150, 230, 310].map((y, r) => (
          <React.Fragment key={r}>
            <div style={S({ left: -40, top: y, width: 440, height: 8, background: "#5a4330", border: `2px solid ${O}` })} />
            {Array.from({ length: 11 }, (_, i) => (
              <div key={i} style={S({ left: -30 + i * 40, top: y - 34 - (i % 3) * 6, width: 30, height: 34 + (i % 3) * 6, borderRadius: 4, background: ["#C0392B", "#2E86C1", "#F1C40F", "#27AE60", "#8E44AD"][(i + r * 2) % 5], border: `2px solid ${O}`, opacity: 0.55 })} />
            ))}
          </React.Fragment>
        ))}
        <div style={S({ left: 120, top: 70, width: 120, height: 40, borderRadius: 10, border: `3px solid ${ROJO}`, boxShadow: `0 0 18px ${ROJO}, inset 0 0 12px ${ROJO}`, font: `900 24px/34px ${DISP}`, color: "#ffd6d6", textAlign: "center", textShadow: `0 0 10px ${ROJO}`, opacity: 0.7 + 0.3 * Math.sign(Math.sin(t * 7) + 0.9) })}>KIOSCO</div>
        <div style={S({ left: 290, top: 85, width: 46, height: 46, borderRadius: "50%", background: "#f5f0e6", border: `3px solid ${O}`, font: `900 11px/46px ${DISP}`, color: O, textAlign: "center" })}>22:00</div>
        {opts.tito}
        <div style={S({ left: -300, top: 400, width: 960, height: 14, background: "#C9935A", border: `3px solid ${O}` })} />
        <div style={S({ left: -300, top: 414, width: 960, height: 600, background: "linear-gradient(#7a4f2c, #4a2f19)" })} />
        {/* cajón que se abre hacia nosotros, con luz dorada */}
        {ab > 0.05 && <div style={S({ left: 180 - 260, top: 300, width: 520, height: 400, background: `radial-gradient(ellipse at 50% 40%, ${ORO}aa, transparent 60%)`, opacity: ab * luz * (0.85 + Math.sin(t * 5) * 0.15) })} />}
        {ab > 0.05 && luz > 0.3 && Array.from({ length: 9 }, (_, i) => <div key={i} style={S({ left: 180, top: 430, width: 260, height: 6, background: `linear-gradient(90deg, ${ORO}cc, transparent)`, transformOrigin: "0 50%", transform: `rotate(${-90 + (i - 4) * 18 + Math.sin(t * 2 + i) * 4}deg)`, opacity: ab * luz * 0.6 })} />)}
        <div style={S({ left: 105, top: 418 + ab * 22, width: 150, height: 24 + ab * 10, background: "#2a1a0d", border: `3px solid ${O}`, borderBottom: "none" })} />
        <div style={S({ left: 100 - ab * 8, top: 440 + ab * 30, width: 160 + ab * 16, height: 50, borderRadius: 6, background: "#9b6a3c", border: `4px solid ${O}` })}>
          <div style={S({ left: "50%", top: 16, width: 44, height: 10, marginLeft: -22, borderRadius: 5, background: "#d8c08a", border: `2px solid ${O}` })} />
        </div>
        {opts.contenido}
      </>
    );
  };
  const tito = (expr: "manija" | "panico" | "aplastado", sac = 0) => <Pj x={180} y={470} w={150} rot={Math.sin(t * 20) * sac}><Tito expr={expr} t={t} cajas={false} /></Pj>;

  // ===== 1 · GANCHO: se abre el cajón =====
  sonidos.push({ en: 0, sfx: "slam", vol: 0.8 }, { en: 0.05, sfx: "riser", vol: 0.45 }, { en: 0.35, sfx: "ding", vol: 0.5 }, { en: a2 - 0.05, sfx: "whoosh", vol: 0.5 });
  golpes.push([0.01, 10]);
  if (escena === 1) {
    const c = camara(t, [{ t: -9, x: 180, y: 400, z: 1.45, r: -3 }, { t: 0.35, x: 180, y: 380, z: 1.2, r: 0, d: 0.45 }, { t: a2 - 0.3, x: 180, y: 370, z: 1.3, r: 0, d: 2 }]);
    capa = <Mundo c={c}>{kiosco({ tito: tito("manija") })}</Mundo>;
    textos = <Golpe t={t} desde={-0.1} texto="ABRIMOS EL CAJÓN" top={18} size={36} color={AMARILLO} sombra={O} />;
  }

  // ===== 2 · Tito cuenta: $310.000 =====
  sonidos.push(...Array.from({ length: 12 }, (_, i) => ({ en: salen + 0.2 + i * 0.12, sfx: "papel", vol: 0.22 })), { en: salen + 1.8, sfx: "coins", vol: 0.45 });
  if (escena === 2) {
    const c = camara(t, [...latigo(a2, 180, 360, 1.3), { t: a2 + D(2), x: 180, y: 360, z: 1.15, r: 0, d: D(2) }]);
    capa = (
      <Mundo c={c}>
        {kiosco({
          tito: tito("manija"),
          contenido: (
            <>
              {fajos()}
              {Array.from({ length: 14 }, (_, i) => { const q = ((t - a2) * 0.55 + i / 14) % 1; return <div key={i} style={S({ left: 10 + ((i * 53) % 340), top: -40 + q * 700, width: 9, height: 15, background: [ROJO, AMARILLO, VERDE, "#3A7BD5"][i % 4], transform: `rotate(${q * 900 + i * 40}deg)` })} />; })}
            </>
          ),
        })}
      </Mundo>
    );
  }

  // ===== 3 · Se apaga la luz: ojos en la oscuridad =====
  sonidos.push({ en: a3, sfx: "buzz", vol: 0.45 }, { en: a3 + 0.15, sfx: "piano_grave", vol: 0.55 });
  golpes.push([a3 + 0.1, 5]);
  if (escena === 3) {
    const c = camara(t, [{ t: -9, x: 180, y: 360, z: 1.15, r: 0 }, { t: a3 + D(3) + 0.2, x: 180, y: 380, z: 1.0, r: 0, d: D(3) + 0.2 }]);
    const titila = t < a3 + 0.5 ? (Math.sin(t * 60) > 0 ? 1 : 0.2) : 0.25;
    capa = (
      <>
        <Mundo c={c}>{kiosco({ tito: tito("panico", 1), contenido: fajos(), luz: titila })}</Mundo>
        <div style={S({ inset: 0, background: "radial-gradient(circle at 50% 62%, transparent 90px, #000e 230px)", opacity: 1 - titila * 0.5 })} />
        {[[30, 240], [320, 180], [40, 520], [318, 470], [180, 600]].map(([x, y], i) => {
          const en = a3 + 0.4 + i * 0.22, parpa = Math.abs(Math.sin(t * 3 + i)) > 0.12 ? 1 : 0.1;
          return t >= en ? <div key={i} style={S({ left: x - 16, top: y, width: 32, height: 12, opacity: ip(t, en, en + 0.2) * parpa })}><div style={S({ left: 0, top: 0, width: 12, height: 12, borderRadius: "50%", background: AMARILLO, boxShadow: `0 0 10px ${AMARILLO}` })} /><div style={S({ left: 20, top: 0, width: 12, height: 12, borderRadius: "50%", background: AMARILLO, boxShadow: `0 0 10px ${AMARILLO}` })} /></div> : null;
        })}
      </>
    );
  }

  // ===== 4-5 · Las manos se llevan los fajos =====
  if (escena === 4 || escena === 5) {
    const c = escena === 4
      ? camara(t, [{ t: -9, x: 180, y: 380, z: 1.0, r: 0 }, { t: a4 + D(4), x: 180, y: 390, z: 0.95, r: 0, d: D(4) }])
      : camara(t, [{ t: -9, x: 180, y: 390, z: 0.95, r: 0 }, { t: a5 + 0.4, x: 160, y: 420, z: 1.1, r: -2, d: 0.4 }]);
    capa = (
      <>
        <Mundo c={c}>
          {kiosco({
            tito: tito("panico", 1.5),
            luz: 0.7,
            contenido: (
              <>
                {papelitos()}
                {fajos()}
                {manos(["prov", "alq", "luz", "tar", "fia"])}
                {escena === 5 && <Pj x={lerp(-90, 10, entra((t - a5) / 0.35))} y={720} w={180} rot={8}><Ruben expr="feliz" t={t} /></Pj>}
              </>
            ),
          })}
        </Mundo>
        <div style={S({ inset: 0, background: "radial-gradient(circle at 50% 60%, transparent 150px, #000a 320px)" })} />
      </>
    );
  }

  // ===== 6-7 · La mano chiquita… ¡es Tito! =====
  const revela = a7 + 0.05;
  sonidos.push({ en: a6, sfx: "piano_grave", vol: 0.45 }, { en: revela, sfx: "slam", vol: 0.55 }, { en: revela + 0.1, sfx: "rayon", vol: 0.4 });
  golpes.push([revela, 7]);
  if (escena === 6 || escena === 7) {
    const c = escena === 6
      ? camara(t, [{ t: -9, x: 180, y: 400, z: 1.0, r: 0 }, { t: a6 + 0.5, x: 175, y: 385, z: 2.0, r: 0, d: 0.5 }, { t: a7, x: 175, y: 385, z: 2.3, r: 0, d: D(6) }])
      : camara(t, [{ t: -9, x: 175, y: 385, z: 2.3, r: 0 }, { t: revela + 0.2, x: 180, y: 360, z: 1.2, r: 3, d: 0.25 }]);
    capa = (
      <>
        <Mundo c={c}>{kiosco({ tito: tito(escena === 7 ? "panico" : "manija", escena === 7 ? 2 : 0), luz: 0.5, contenido: <>{papelitos()}{fajos()}{manos(["vos"])}</> })}</Mundo>
        {escena === 6 && <div style={S({ inset: 0, background: "radial-gradient(circle at 50% 52%, transparent 70px, #000d 170px)", opacity: ip(t, a6, a6 + 0.4) })} />}
      </>
    );
    textos = escena === 7 ? <Golpe t={t} desde={revela} texto="¡ERA TITO!" top={200} size={44} color={AMARILLO} sombra={O} rot={-4} /> : null;
  }

  // ===== 8 · Se destapa: $41.000 (y la polilla) =====
  const destapa = a8 + D(8) * 0.45;
  sonidos.push({ en: destapa - 0.05, sfx: "cinta_larga", vol: 0.6 }, { en: destapa + 0.2, sfx: "slam", vol: 0.5 }, { en: a8 + D(8) * 0.8, sfx: "buzz", vol: 0.35 });
  golpes.push([destapa + 0.2, 8]);
  if (escena === 8) {
    const c = camara(t, [...latigo(a8, 180, 360, 1.25), { t: a8 + D(8) + 0.3, x: 180, y: 360, z: 1.1, r: 0, d: D(8) }]);
    const pol = ip(t, a8 + D(8) * 0.65, a8 + D(8) * 0.95);
    capa = (
      <Mundo c={c}>
        {kiosco({
          tito: tito("aplastado"),
          luz: 0.4,
          contenido: (
            <>
              {papelitos()}
              {fajos(true)}
              {pol > 0 && <div style={S({ left: lerp(420, 210, pol), top: lerp(160, 330, pol) + Math.sin(t * 9) * 8 * (1 - pol) })}><Polilla t={t} /></div>}
            </>
          ),
        })}
      </Mundo>
    );
  }

  // ===== 9 · Nora: "lo sé en 20 segundos" (cierre por voz real) =====
  const res = a9 + D(9) * 0.72;
  sonidos.push({ en: a9 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a9 + 0.6, sfx: "click", vol: 0.4 }, { en: res, sfx: "ding", vol: 0.5 });
  if (escena === 9) {
    tablero = false;
    const c = camara(t, [...latigo(a9, 180, 320, 1.0), { t: a9 + D(9), x: 180, y: 330, z: 1.05, r: 0, d: D(9) }]);
    const r = aGrabacion(t, [[a9 + 0.3, 1.0], [res, 6.4]], 12.1);
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "linear-gradient(#FFE9B8, #F5C77A)" })} />
        <div style={S({ left: -300, top: 520, width: 960, height: 400, background: "#C9935A", borderTop: `5px solid ${O}` })} />
        <Pj x={80} y={660} w={170}><Nora expr={t > res ? "gana" : "calma"} t={t} /></Pj>
        <div style={S({ left: 240, top: 330, transform: `rotate(${lerp(8, 2, entra((t - a9) / 0.5))}deg) scale(${sp(t - a9, 1.1)})` })}>
          <Tel src="tomas/tt-18/app.mp4" r={r} w={150} alto={616 / 360} barra />
        </div>
      </Mundo>
    );
    textos = <Chip t={t} desde={a9 + 0.3} hasta={a10} texto="⏱ 20 SEGUNDOS" top={74} fondo={VERDE} color={BLANCO} size={20} />;
    subTop = 545;
  }

  // ===== 10 · Comparación: lo que entró vs lo que quedó =====
  sonidos.push({ en: a10 - 0.05, sfx: "whoosh", vol: 0.5 }, ...Array.from({ length: 8 }, (_, i) => ({ en: a10 + 0.2 + i * 0.09, sfx: "tic", vol: 0.25 })), { en: a10 + D(10) * 0.55, sfx: "thump", vol: 0.5 });
  if (escena === 10) {
    tablero = false;
    const pila = (x: number, n: number, desde: number, col: string, titulo: string, monto: string) => (
      <>
        {Array.from({ length: n }, (_, i) => {
          const en = desde + i * 0.035;
          return t >= en ? <div key={i} style={S({ left: x, top: lerp(-40, 470 - i * 13, entra((t - en) / 0.25)) })}><Fajo w={70} /></div> : null;
        })}
        <div style={S({ left: x - 90, width: 180, top: 470 - n * 13 - 90, textAlign: "center", opacity: ip(t, desde + n * 0.035, desde + n * 0.035 + 0.2) })}>
          <div style={S({ position: "relative", font: `900 18px ${DISP}`, color: "#bbb" })}>{titulo}</div>
          <div style={S({ position: "relative", font: `900 34px ${DISP}`, color: col })}>{monto}</div>
        </div>
      </>
    );
    capa = (
      <>
        <div style={S({ inset: 0, background: "#16121F" })} />
        <div style={S({ left: 0, right: 0, top: 486, height: 6, background: "#444" })} />
        {pila(105, 24, a10 + 0.15, VERDE, "ENTRÓ", "$310.000")}
        {pila(260, 3, a10 + D(10) * 0.55, ROJO, "LE QUEDÓ", "$41.000")}
      </>
    );
    subTop = 520;
  }

  // ===== 11 · CTA =====
  const cta = a11 + D(11) * 0.55;
  sonidos.push({ en: a11 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: cta, sfx: "ding", vol: 0.5 }, ...Array.from({ length: 6 }, (_, i) => ({ en: cta + 0.12 + i * 0.07, sfx: "tic", vol: 0.25 })), { en: loop - 0.05, sfx: "whoosh", vol: 0.55 }, { en: loop, sfx: "slam", vol: 0.6 });
  golpes.push([loop, 8]);
  if (escena === 11) {
    tablero = false;
    const c = camara(t, [...latigo(a11, 180, 390, 1.0), { t: a11 + 0.4, x: 180, y: 390, z: 1.0, r: 0, d: 3 }]);
    const tipeo = "KIOSCO".slice(0, Math.floor(clamp((t - cta - 0.1) / 0.42, 0, 1) * 6));
    capa = (
      <Mundo c={c}>
        {kiosco({
          tito: tito("aplastado"),
          luz: 0.5,
          contenido: (
            <>
              {papelitos()}
              {fajos(true)}
              <div style={S({ left: 206, top: 250 + Math.sin(t * 4) * 3 })}><Polilla t={t} /></div>
              <Pj x={300} y={680} w={150}><Nora expr="gana" t={t} /></Pj>
            </>
          ),
        })}
      </Mundo>
    );
    textos = (
      <>
        {t >= cta && (
          <div style={S({ left: 30, right: 30, top: 40, height: 60, borderRadius: 30, background: BLANCO, border: `3px solid ${O}`, transform: `scale(${sp(t - cta, 1.1)})`, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", boxShadow: "0 8px 0 #0006" })}>
            <span style={{ position: "relative", font: `600 18px ${BODY}`, color: "#888" }}>Comentá:</span>
            <span style={{ position: "relative", font: `900 30px ${DISP}`, color: O }}>{tipeo}<span style={{ position: "relative", opacity: Math.sin(t * 12) > 0 ? 1 : 0, color: "#FE2C55" }}>|</span></span>
          </div>
        )}
        <Chip t={t} desde={a11 + D(11) + 0.1} hasta={999} texto="7 días gratis · $12.900 por mes" top={116} fondo={VERDE} color={BLANCO} size={17} />
      </>
    );
  }

  // ===== 12 · Loop: el cajón cerrado otra vez =====
  if (escena === 12) {
    const c = camara(t, [{ t: -9, x: 180, y: 400, z: 1.45, r: -3 }]);
    capa = <Mundo c={c}>{kiosco({ tito: tito("manija"), abierto: 0 })}</Mundo>;
    textos = <Golpe t={t} desde={loop} texto="ABRIMOS EL CAJÓN" top={18} size={36} color={AMARILLO} sombra={O} />;
  }

  // ---- tablero fijo: ENTRÓ / LE QUEDÓ (tapado con cinta hasta el final) ----
  const entro = escena === 12 ? 0 : Math.round(lerp(0, 310, ip(t, salen + 0.2, salen + 1.8)));
  const tapado = escena === 12 || t < destapa;
  const cinta = escena === 12 ? 0 : ip(t, destapa, destapa + 0.35);
  const tab = tablero && (
    <div style={S({ left: 40, right: 40, top: escena === 1 || escena === 12 ? 66 : 20, height: 84, borderRadius: 12, background: "#111", border: `4px solid ${O}`, boxShadow: "0 6px 0 #0008" })}>
      <div style={S({ left: 14, top: 8, font: `900 15px ${BODY}`, color: "#aaa" })}>ENTRÓ:</div>
      <div style={S({ right: 14, top: 4, font: `900 24px ${DISP}`, color: VERDE })}>${entro === 0 ? "0" : `${entro}.000`}</div>
      <div style={S({ left: 14, top: 48, font: `900 15px ${BODY}`, color: "#aaa" })}>LE QUEDÓ:</div>
      <div style={S({ right: 14, top: 42, font: `900 26px ${DISP}`, color: !tapado ? ROJO : "#666", transform: `scale(${!tapado ? sp(t - destapa, 1.3) : 1})` })}>{!tapado ? "$41.000" : "$ ???"}</div>
      {cinta < 1 && [[-8, 0], [6, 1]].map(([rot, i]) => (
        <div key={i} style={S({ right: 4 + cinta * (i ? -200 : 0), top: 40 + i * 8, width: 140, height: 22, background: "#E8D9A8ee", border: "1px solid #b9a56b", transform: `rotate(${rot + cinta * (i ? 40 : -60)}deg) translateY(${cinta * -80}px)`, opacity: 1 - cinta })} />
      ))}
    </div>
  );

  const tramo = tramoSub(t, T, d);
  const fondo = (
    <>
      {capa}
      {tab}
      {textos}
      <Subtitulo t={t} tramo={tramo} top={subTop} />
      <div style={S({ inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, #0007 100%)" })} />
      {[0.01, a2, a9, a10, a11, loop].map((x, k) => (t >= x && t < x + 0.14 ? <div key={k} style={S({ inset: 0, background: k === 0 ? ORO : "#fff", opacity: (k === 0 ? 0.7 : 0.4) * (1 - (t - x) / 0.14) })} /> : null))}
      {t >= destapa && t < destapa + 0.15 && <div style={S({ inset: 0, background: ROJO, opacity: 0.35 * (1 - (t - destapa) / 0.15) })} />}
    </>
  );
  const hs = temblor(t, golpes);
  void rnd;
  return (
    <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos.filter((x) => x.en >= 0 && x.en < total)} ocultos={[]} fondo={fondo} frente={null}
      sobre={<><Voces carpeta="tt-26" T={T} ids={IDS} fps={fps} /><Pulso fps={fps} fin={total} silencios={[[a3, a4], [a6, a7]]} vol={0.1} /></>} />
  );
};
