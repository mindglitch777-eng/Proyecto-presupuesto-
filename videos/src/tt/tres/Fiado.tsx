import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../../public/voces/tt-28/dialogo.json";
import { clamp } from "../../lib/anim";
import { BODY, DISP } from "../../lib/fuentes";
import { guionSchema } from "../../lib/guion";
import type { VideoProps } from "../../Video";
import { Marco, temblor } from "../../v6/comun";
import { entra, sp } from "../../v8/comun";
import { Billete } from "../../v8/iconos";
import { aGrabacion } from "../../fb/DemoFB";
import { Pulso, Voces, lineaDeVoz } from "../motion";
import { Chip, Golpe, Mundo, S, Subtitulo, Tel, camara, ip, latigo, lerp, rnd } from "../MiBarrio";
import { Gota, Nora, O, Ruben } from "./personajes";
import { Pj } from "./TresKiosqueros";
import { Cartel, Globo } from "./Carteles";
import { Almanaque, Impacto, Interior, Rayas, SOMBRA, rebote } from "./Alquiler";

// TT-28 "Cómo cobrar un fiado sin pasar vergüenza" (12/12/2026). P3 de guiones/TT-PLATA-4-GUIONES.md, en el estilo exagerado del TT-27.
// A Rubén le deben $96.000 y se pone rojo como un tomate: prueba indirectas, cara de crisis y esperar (le crece el bigote hasta el piso).
// 4 días de laburo fiados. Nora toca "Recordale por WhatsApp" (pantalla real p3), Marta se acuerda y paga (pantalla real tt-19: $96.000 → $64.000).
// Guion: guiones/TT-28-FIADO-SIN-VERGUENZA.md. Voces: guiones/dialogos/tt-28.json.

const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8"];
const AIRE: Record<string, number> = { f1: 0.1, f2: 0.12, f3: 0.15, f4: 0.15, f5: 0.45, f6: 0.3, f7: 0.15, f8: 0.15 };
const linea = () => lineaDeVoz(FR, IDS, AIRE, 0.2);
export const durTT28 = () => linea().fin + 1.2;
const g = guionSchema.parse({ id: "tt-28", titulo: "Cómo cobrar un fiado sin pasar vergüenza", duracionSeg: 40, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const TXT: Record<string, string> = {
  f1: "Le deben noventa y seis mil… y le da vergüenza cobrar.",
  f2: "¿Cómo le cobro a Marta, si es mi vecina de toda la vida?",
  f3: "Probó con indirectas… probó poner cara de crisis…",
  f4: "Y la peor de todas: esperar a que se acuerde sola.",
  f5: "Cuatro días de laburo, fiados.",
  f6: "Yo toco un botón, y le llega un recordatorio amable por WhatsApp, sin cara de nada.",
  f7: "¡Ay, Rubén, me había olvidado! Tomá, nene.",
  f8: "¿A quién le tenés que cobrar vos? No digas el nombre… o sí. Mandáselo a quien le fiás.",
};

const ROJO = "#E5262F", VERDE = "#16C172", AMARILLO = "#FFE21A", BLANCO = "#fff", WA = "#25D366";

/** Marta: la vecina de toda la vida. Rulos violetas, anteojos, saco rosa y changuito. Pies abajo al centro (viewBox 200×320). */
export const Marta: React.FC<{ t: number; expr: "dulce" | "susto" | "corre"; saluda?: number; style?: React.CSSProperties }> = ({ t, expr, saluda = 0, style }) => {
  const brazo = saluda > 0 ? -60 + Math.sin(t * 14) * 25 : 10;
  const paso = expr === "corre" ? Math.sin(t * 30) * 30 : 0;
  return (
    <svg viewBox="0 0 200 320" style={{ overflow: "visible", ...style }} strokeLinejoin="round">
      {/* piernas */}
      <rect x={78} y={250} width={16} height={62} rx={8} fill="#E6A57E" stroke={O} strokeWidth={4} transform={`rotate(${paso} 86 252)`} />
      <rect x={106} y={250} width={16} height={62} rx={8} fill="#E6A57E" stroke={O} strokeWidth={4} transform={`rotate(${-paso} 114 252)`} />
      <ellipse cx={84} cy={312} rx={16} ry={8} fill="#6B3E7A" stroke={O} strokeWidth={4} />
      <ellipse cx={118} cy={312} rx={16} ry={8} fill="#6B3E7A" stroke={O} strokeWidth={4} />
      {/* pollera y saco */}
      <path d="M58 200 L142 200 L156 262 L44 262 Z" fill="#5B6CD6" stroke={O} strokeWidth={5} />
      <path d="M56 130 Q100 112 144 130 L150 214 L50 214 Z" fill="#F28CB1" stroke={O} strokeWidth={5} />
      <path d="M100 126 L100 212" stroke={O} strokeWidth={3} />
      {[150, 172, 194].map((y) => <circle key={y} cx={108} cy={y} r={3.5} fill="#fff" stroke={O} strokeWidth={2} />)}
      {/* brazo que saluda */}
      <g transform={`rotate(${brazo} 142 140)`}>
        <rect x={136} y={136} width={18} height={66} rx={9} fill="#F28CB1" stroke={O} strokeWidth={4} />
        <circle cx={145} cy={206} r={11} fill="#E6A57E" stroke={O} strokeWidth={4} />
      </g>
      {/* brazo con la bolsa */}
      <rect x={42} y={136} width={18} height={62} rx={9} fill="#F28CB1" stroke={O} strokeWidth={4} transform={`rotate(${expr === "susto" ? 150 : 8} 52 140)`} />
      {expr !== "susto" && (
        <g transform="translate(18 196)">
          <path d="M0 10 L36 10 L32 52 L4 52 Z" fill="#F5E9D0" stroke={O} strokeWidth={4} />
          <path d="M8 10 Q18 -8 28 10" fill="none" stroke={O} strokeWidth={4} />
          <rect x={10} y={-6} width={6} height={22} fill="#2E86C1" stroke={O} strokeWidth={2} />
          <circle cx={26} cy={4} r={7} fill="#F5A524" stroke={O} strokeWidth={2.5} />
        </g>
      )}
      {/* cabeza */}
      <circle cx={100} cy={82} r={44} fill="#F0B48F" stroke={O} strokeWidth={5} />
      {Array.from({ length: 11 }, (_, i) => {
        const a = Math.PI * (1.05 + (i / 10) * 0.9);
        return <circle key={i} cx={100 + Math.cos(a) * 46} cy={74 + Math.sin(a) * 40} r={15} fill="#9B6BC7" stroke={O} strokeWidth={4} />;
      })}
      <circle cx={100} cy={30} r={18} fill="#9B6BC7" stroke={O} strokeWidth={4} />
      {/* cara */}
      <circle cx={82} cy={84} r={12} fill="#fff8" stroke={O} strokeWidth={3.5} />
      <circle cx={118} cy={84} r={12} fill="#fff8" stroke={O} strokeWidth={3.5} />
      <path d="M94 84 L106 84" stroke={O} strokeWidth={3} />
      {expr === "susto" ? (
        <>
          <circle cx={82} cy={84} r={6} fill="#fff" stroke={O} strokeWidth={2} /><circle cx={82} cy={84} r={2.5} fill={O} />
          <circle cx={118} cy={84} r={6} fill="#fff" stroke={O} strokeWidth={2} /><circle cx={118} cy={84} r={2.5} fill={O} />
          <ellipse cx={100} cy={110} rx={9} ry={12} fill="#7a1420" stroke={O} strokeWidth={3.5} />
        </>
      ) : (
        <>
          <path d="M76 86 Q82 80 88 86" fill="none" stroke={O} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M112 86 Q118 80 124 86" fill="none" stroke={O} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M88 104 Q100 116 112 104" fill="#7a1420" stroke={O} strokeWidth={3.5} />
        </>
      )}
      <ellipse cx={70} cy={100} rx={8} ry={5} fill="#F28CB1" opacity={0.7} />
      <ellipse cx={130} cy={100} rx={8} ry={5} fill="#F28CB1" opacity={0.7} />
    </svg>
  );
};

/** Termómetro de la vergüenza: sube hasta arriba y explota. */
const Vergonzometro: React.FC<{ t: number; k: number; explota: number }> = ({ t, k, explota }) => (
  <div style={S({ left: -26, top: -150, width: 52, height: 200, filter: SOMBRA, transform: `rotate(${explota > 0 ? Math.sin(t * 60) * 6 : Math.sin(t * 25) * k * 3}deg)` })}>
    <div style={S({ left: 12, top: 0, width: 28, height: 160, borderRadius: 14, background: "#fff", border: `4px solid ${O}` })}>
      <div style={S({ left: 4, right: 4, bottom: 4, height: `${clamp(k, 0, 1) * 92}%`, borderRadius: 10, background: `linear-gradient(${ROJO}, #ff7a3d)` })} />
    </div>
    <div style={S({ left: 0, top: 146, width: 52, height: 52, borderRadius: "50%", background: ROJO, border: `4px solid ${O}` })} />
    {[0.25, 0.5, 0.75].map((y) => <div key={y} style={S({ left: 42, top: 160 * (1 - y), width: 10, height: 3, background: O })} />)}
    <div style={S({ left: -40, right: -40, top: -26, textAlign: "center", font: `900 11px ${DISP}`, color: O, letterSpacing: "0.05em" })}>VERGÜENZA</div>
  </div>
);

/** Telaraña de rincón que crece con k. */
const Telarana: React.FC<{ k: number; x: number; y: number; flip?: boolean }> = ({ k, x, y, flip }) => (
  <svg viewBox="0 0 100 100" width={120} height={120} style={{ position: "absolute", left: x, top: y, opacity: k, transform: `scale(${(flip ? -1 : 1) * (0.3 + k * 0.7)}, ${0.3 + k * 0.7})`, transformOrigin: flip ? "100% 0" : "0 0" }}>
    {[0, 22, 45, 68, 90].map((a) => <line key={a} x1={0} y1={0} x2={Math.cos((a * Math.PI) / 180) * 100} y2={Math.sin((a * Math.PI) / 180) * 100} stroke="#fff" strokeWidth={1.6} />)}
    {[25, 45, 65, 85].map((r) => <path key={r} d={`M${r} 0 Q${r * 0.8} ${r * 0.35} ${r * 0.7} ${r * 0.7} Q${r * 0.35} ${r * 0.8} 0 ${r}`} fill="none" stroke="#fff" strokeWidth={1.4} />)}
  </svg>
);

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

const fmt = (v: number) => "$" + Math.round(v).toLocaleString("es-AR");

export const FiadoSinVerguenza: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, fin, d } = linea();
  const total = fin + 1.2;
  const A = IDS.map((id) => T[id] - 0.1);
  const [, a2, a3, a4, a5, a6, a7, a8] = A;
  const D = (n: number) => d(`f${n}`);
  const loop = total - 0.75;
  const escena = t >= loop ? 9 : A.reduce((e, a, i) => (t >= a ? i + 1 : e), 1);
  const sonidos: { en: number; sfx: string; vol?: number }[] = [];
  const golpes: [number, number][] = [];
  let capa: React.ReactNode = null;
  let textos: React.ReactNode = null;
  let subTop = 500;
  let tablero = true;

  // momentos medidos en las voces (public/voces/tt-28)
  const verguenza = T.f1 + 2.85; // "…y le da vergüenza cobrar"
  const crisis = T.f3 + 1.6; // "probó poner cara de crisis"
  const pago = T.f7 + 2.6; // "Tomá, nene"

  // ---- Rubén rojo de vergüenza (filtro que lo tiñe) ----
  const rojo = (_k: number): string | undefined => undefined;
  /** Cachetes y frente rojos como un tomate: mancha roja multiplicada sobre la cara del Pj (x, y = pies; busto = primer plano). */
  const rubor = (x: number, y: number, w: number, k: number, busto = false) => {
    if (k <= 0) return null;
    const cy = busto ? y - 0.75 * w : y - 1.075 * w, r = busto ? 0.4 * w : 0.28 * w;
    return <div style={S({ left: x - r, top: cy - r * 0.9, width: r * 2, height: r * 1.9, borderRadius: "50%", background: "radial-gradient(circle at 50% 55%, #ff2a2acc, #ff2a2a55 60%, transparent 72%)", mixBlendMode: "multiply", opacity: k })} />;
  };
  const vapor = (x: number, y: number, k: number) =>
    k > 0 && Array.from({ length: 4 }, (_, i) => {
      const q = (t * 1.5 + i * 0.25) % 1, lado = i % 2 ? 1 : -1;
      return <div key={i} style={S({ left: x + lado * (30 + q * 30) - 10, top: y - q * 60, width: 20 + q * 22, height: 20 + q * 22, borderRadius: "50%", background: "#fff", opacity: (1 - q) * 0.85 * k })} />;
    });

  // ===== 1 · GANCHO: te deben $96.000 y te da vergüenza =====
  const hook = (tl: number, vg: number) => {
    const k = clamp(0.25 + (tl / Math.max(0.3, vg)) * 0.75, 0, 1);
    const explota = tl >= vg ? 1 : 0;
    const hunde = entra((tl - vg) / 0.25);
    const [sx, sy] = rebote(tl, vg, 0.4);
    return (
      <Interior t={tl} ruben={
        <div style={S({ left: 0, top: 0, filter: rojo(Math.min(1, k * 1.1)) })}>
          <Pj x={180} y={478 + hunde * 35} w={165} sx={sx * (1 + hunde * 0.1)} sy={sy * (1 - hunde * 0.2)} rot={Math.sin(tl * 22) * 2 * k}><Ruben expr="shock" t={tl} /></Pj>
          {rubor(180, 478 + hunde * 35 + 165 * 0.2 * hunde, 165, Math.min(1, k * 1.1))}
        </div>
      }>
        {vapor(180, 240 + hunde * 35, k)}
        {Array.from({ length: 6 }, (_, i) => {
          const q = ((tl * 1.8 + i / 6) % 1);
          return <svg key={i} width={40} height={40} style={{ position: "absolute", left: 180 + (i % 2 ? 1 : -1) * (40 + q * 90) - 20, top: 270 + hunde * 35 + q * q * 160 - q * 60 }}><Gota x={20} y={20} s={0.8} rot={(i % 2 ? 1 : -1) * 30} /></svg>;
        })}
        <div style={S({ left: 318, top: 380 })}>{explota ? null : <Vergonzometro t={tl} k={k} explota={0} />}</div>
        {explota > 0 && Array.from({ length: 10 }, (_, i) => {
          const q = clamp((tl - vg) / 0.7, 0, 1), a = (i / 10) * Math.PI * 2;
          return <div key={i} style={S({ left: 318 + Math.cos(a) * q * 110, top: 300 + Math.sin(a) * q * 110 + q * q * 80, width: 14, height: 9, background: i % 2 ? ROJO : "#fff", border: `2px solid ${O}`, transform: `rotate(${q * 600 + i * 40}deg)`, opacity: 1 - q })} />;
        })}
        <Impacto t={tl} en={vg} x={318} y={300} texto="¡PLOP!" />
      </Interior>
    );
  };
  sonidos.push({ en: 0, sfx: "slam", vol: 0.7 }, { en: 0.02, sfx: "riser", vol: 0.4 }, { en: verguenza, sfx: "vidrio", vol: 0.6 }, { en: verguenza + 0.02, sfx: "slam", vol: 0.6 }, { en: verguenza + 0.15, sfx: "whoosh", vol: 0.4 });
  golpes.push([0.01, 8], [verguenza, 9]);
  if (escena === 1) {
    const c = camara(t, [{ t: -9, x: 180, y: 360, z: 1.2, r: -2 }, { t: verguenza, x: 190, y: 380, z: 1.35, r: 0, d: verguenza }, { t: verguenza + 0.2, x: 200, y: 400, z: 1.2, r: 3, d: 0.2 }]);
    capa = <Mundo c={c}>{hook(t, verguenza)}</Mundo>;
    textos = <Golpe t={t} desde={verguenza} texto="¡Y LE DA VERGÜENZA!" top={128} size={32} color={AMARILLO} sombra={O} rot={-4} />;
  }

  // ===== 2 · "¿Cómo le cobro a Marta?" (Rubén transpira, Marta saluda con corazones) =====
  sonidos.push({ en: a2, sfx: "whoosh", vol: 0.5 }, { en: a2 + D(2) * 0.45, sfx: "ding", vol: 0.35 });
  golpes.push([a2 + 0.05, 4]);
  if (escena === 2) {
    const c = camara(t, [...latigo(a2, 180, 340, 1.0), { t: a2 + D(2), x: 180, y: 330, z: 1.1, r: 0, d: D(2) }]);
    const marta = entra((t - a2 - 0.6) / 0.4);
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "radial-gradient(circle at 70% 35%, #FFD3E2, #F29BB8 70%)" })} />
        <Rayas t={t * 0.4} x={270} y={300} color="#ffffff" op={0.35} />
        <div style={S({ left: lerp(420, 250, marta), top: 150, width: 150, height: 240 })}>
          <Marta t={t} expr="dulce" saluda={1} style={{ width: 150, height: 240 }} />
        </div>
        {marta > 0.5 && Array.from({ length: 5 }, (_, i) => {
          const q = ((t - a2) * 0.7 + i / 5) % 1;
          return <div key={i} style={S({ left: 250 + Math.sin(q * 8 + i) * 50, top: 170 - q * 140, font: `900 ${18 + i * 3}px ${DISP}`, color: ROJO, opacity: 1 - q })}>♥</div>;
        })}
        <div style={S({ left: 0, top: 0, filter: rojo(0.9), transform: `translate(${Math.sin(t * 40) * 3}px, 0)` })}>
          <Pj x={110} y={660} w={300}><Ruben expr="shock" t={t} busto /></Pj>
          {rubor(110, 660, 300, 0.95, true)}
          <svg width={360} height={640} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            {Array.from({ length: 6 }, (_, i) => {
              const q = ((t * 1.6 + i / 6) % 1);
              return <Gota key={i} x={110 + (i % 2 ? 1 : -1) * (70 + q * 90)} y={330 - q * 50 + q * q * 220} s={1.2} rot={(i % 2 ? 1 : -1) * 35} />;
            })}
          </svg>
        </div>
      </Mundo>
    );
    subTop = 520;
  }

  // ===== 3 · Indirectas (cartel) y cara de crisis (ojos de cachorro) =====
  sonidos.push({ en: a3 + 0.15, sfx: "thump", vol: 0.55 }, { en: a3 + D(3) * 0.38, sfx: "rayon", vol: 0.5 }, { en: crisis, sfx: "whoosh", vol: 0.5 }, { en: crisis + 0.3, sfx: "piano_grave", vol: 0.35 }, { en: a4 - 0.25, sfx: "rayon", vol: 0.5 });
  golpes.push([a3 + 0.15, 5]);
  if (escena === 3) {
    if (t < crisis) {
      const c = camara(t, [...latigo(a3, 180, 380, 1.05), { t: crisis, x: 180, y: 390, z: 1.1, r: 0, d: crisis - a3 - 0.32 }]);
      const cae = entra((t - a3 - 0.05) / 0.25);
      const tacha = ip(t, a3 + (crisis - a3) * 0.7, a3 + (crisis - a3) * 0.7 + 0.25);
      capa = (
        <Mundo c={c}>
          <Interior t={t} ruben={<div style={S({ left: 0, top: 0, filter: rojo(0.5) })}><Pj x={200} y={478} w={165}><Ruben expr="feliz" t={t} /></Pj>{rubor(200, 478, 165, 0.6)}</div>}>
            <div style={S({ left: 120, top: lerp(-200, 470, cae), transform: `rotate(${Math.sin((t - a3) * 8) * 6 * Math.exp(-(t - a3) * 2)}deg)` })}>
              <Cartel texto={"HOY NO SE FÍA\nMAÑANA SÍ"} w={170} rot={-3} tachado={tacha} />
            </div>
            <div style={S({ left: 240, top: 420, width: 140, height: 224 })}><Marta t={t} expr="dulce" saluda={t > a3 + 0.8 ? 1 : 0} style={{ width: 140, height: 224 }} /></div>
          </Interior>
          <Globo t={t} desde={a3 + 0.7} x={196} y={350} texto="¡Mañana vengo!" size={18} />
        </Mundo>
      );
    } else {
      const c = camara(t, [...latigo(crisis, 180, 330, 1.0, -1), { t: a4, x: 180, y: 320, z: 1.15, r: 0, d: a4 - crisis }]);
      const ojos = sp(t - crisis - 0.1, 1.25, 16, 0.4);
      const palmada = ip(t, crisis + 0.9, crisis + 1.1) - ip(t, crisis + 1.3, crisis + 1.5);
      capa = (
        <Mundo c={c}>
          <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "radial-gradient(circle at 50% 45%, #4A5BA8, #1D2244 70%)" })} />
          {Array.from({ length: 30 }, (_, i) => <div key={i} style={S({ left: rnd(i) * 360, top: ((rnd(i * 3) * 640 + t * 120) % 640), width: 2, height: 16, background: "#9fb3ff", opacity: 0.5 })} />)}
          <Pj x={180} y={700} w={330}><Ruben expr="llora" t={t} busto /></Pj>
          {[-1, 1].map((l) => (
            <div key={l} style={S({ left: 180 + l * 44 - 34, top: 340, width: 68, height: 68, transform: `scale(${ojos})` })}>
              <div style={S({ inset: 0, borderRadius: "50%", background: O, border: `4px solid ${O}` })} />
              <div style={S({ left: 10, top: 8, width: 26, height: 26, borderRadius: "50%", background: "#fff" })} />
              <div style={S({ left: 40, top: 38, width: 12, height: 12, borderRadius: "50%", background: "#fff" })} />
              <div style={S({ left: 22, top: 66, width: 22 + Math.sin(t * 6) * 3, height: lerp(0, 230, ip(t, crisis + 0.3, crisis + 1.2)), borderRadius: 12, background: "#8FD8FFcc", border: "3px solid #3a9fd8" })} />
            </div>
          ))}
          {palmada > 0 && <div style={S({ left: 230, top: lerp(140, 230, palmada), transform: "rotate(-20deg)" })}><svg width={70} height={60} viewBox="0 0 70 60"><ellipse cx={35} cy={30} rx={30} ry={22} fill="#E6A57E" stroke={O} strokeWidth={4} /></svg></div>}
          <Globo t={t} desde={crisis + 1.0} x={30} y={150} texto="¡Ay, pobre! Tomá un caramelo" size={16} />
          {t >= a4 - 0.3 && <div style={S({ left: 60, top: 200, width: 240, height: 200, transform: `scale(${sp(t - a4 + 0.3, 1.2)})` })}><svg viewBox="0 0 100 76" width={240} height={200}><path d="M8 8 L92 68 M92 8 L8 68" stroke={ROJO} strokeWidth={9} strokeLinecap="round" /></svg></div>}
        </Mundo>
      );
    }
  }

  // ===== 4 · La peor: esperar a que se acuerde sola (le crece el bigote, telarañas) =====
  sonidos.push({ en: a4, sfx: "reloj", vol: 0.5 }, ...Array.from({ length: 8 }, (_, i) => ({ en: a4 + 0.4 + i * 0.32, sfx: "hoja", vol: 0.3 })), { en: a4 + 0.3, sfx: "viento", vol: 0.35 });
  if (escena === 4) {
    const k = ip(t, a4 + 0.2, a5);
    const c = camara(t, [...latigo(a4, 180, 360, 1.05), { t: a5, x: 180, y: 400, z: 0.95, r: 0, d: a5 - a4 - 0.3 }]);
    capa = (
      <Mundo c={c}>
        <Interior t={t} tinte={k * 0.35} ruben={
          <div style={S({ left: 0, top: 0 })}>
            <Pj x={180} y={478} w={165} rot={k * -4}><Ruben expr="feliz" t={t * (1 - k)} /></Pj>
            <div style={S({ left: 150, top: 330, width: 60, height: lerp(0, 330, k), background: "linear-gradient(90deg, #8a8a8a, #cfcfcf 40%, #8a8a8a)", border: `3px solid ${O}`, borderRadius: "10px 10px 30px 30px" })} />
          </div>
        }>
          <Telarana k={k} x={-20} y={-20} />
          <Telarana k={k} x={260} y={-20} flip />
          <Telarana k={ip(t, a4 + 0.8, a5)} x={110} y={180} />
          <div style={S({ left: 40, top: 120 })}>
            <svg width={80} height={80} viewBox="-40 -40 80 80" style={{ filter: SOMBRA }}>
              <circle r={34} fill="#fff" stroke={O} strokeWidth={5} />
              <line x1={0} y1={0} x2={0} y2={-24} stroke={O} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(t - a4) * 1440})`} />
              <line x1={0} y1={0} x2={0} y2={-15} stroke={ROJO} strokeWidth={6} strokeLinecap="round" transform={`rotate(${(t - a4) * 120})`} />
            </svg>
          </div>
          {Array.from({ length: 6 }, (_, i) => {
            const q = ((t - a4) * 1.6 + i / 6) % 1;
            return <div key={i} style={S({ left: 290 + q * 120, top: 120 - q * 200, transform: `rotate(${q * 400}deg)` })}><Almanaque n={3 + i * 5 + Math.floor((t - a4) * 3) % 5} w={50} /></div>;
          })}
          {Array.from({ length: 20 }, (_, i) => <div key={i} style={S({ left: rnd(i) * 360, top: 150 + rnd(i * 7) * 300 + Math.sin(t + i) * 10, width: 4, height: 4, borderRadius: 2, background: "#fff", opacity: k * 0.6 })} />)}
        </Interior>
      </Mundo>
    );
    textos = <Golpe t={t} desde={a4 + 0.05} texto="LA PEOR DE TODAS" top={120} size={34} color={AMARILLO} sombra={O} rot={-3} />;
  }

  // ===== 5 · Cuatro días de laburo, fiados =====
  const sellos = Array.from({ length: 4 }, (_, i) => a5 + 0.15 + i * (D(5) / 4.2));
  sonidos.push({ en: a5 - 0.3, sfx: "piano_grave", vol: 0.5 }, ...sellos.map((s) => ({ en: s, sfx: "sello", vol: 0.65 })));
  golpes.push(...sellos.map((s) => [s, 6] as [number, number]));
  if (escena === 5) {
    const c = camara(t, [{ t: -9, x: 180, y: 330, z: 1.2, r: -2 }, { t: sellos[3] + 0.4, x: 180, y: 340, z: 1.0, r: 1, d: sellos[3] + 0.4 - a5 }]);
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "radial-gradient(circle at 50% 40%, #5a0b12, #120306 70%)" })} />
        <Rayas t={t} x={180} y={330} color="#ff4d5a" op={0.22} />
        {sellos.map((s, i) => {
          const k = entra((t - s) / 0.14);
          if (t < s) return null;
          const x = 100 + (i % 2) * 160, y = 290 + Math.floor(i / 2) * 165;
          return (
            <React.Fragment key={i}>
              <div style={S({ left: x, top: lerp(-150, y, k) })}><Almanaque n={i + 1} w={112} rot={(i % 2 ? 4 : -4)} sello="FIADO" selloK={ip(t, s + 0.08, s + 0.22)} /></div>
              <div style={S({ left: x - 50, width: 100, top: y + 80, textAlign: "center", font: `900 20px ${DISP}`, color: "#ffb3b8", opacity: ip(t, s + 0.15, s + 0.3) })}>$24.000</div>
            </React.Fragment>
          );
        })}
      </Mundo>
    );
    textos = <Golpe t={t} desde={a5 + 0.05} texto="4 DÍAS DE LABURO" top={120} size={36} color={BLANCO} sombra={ROJO} rot={-2} />;
    subTop = 580;
  }

  // ===== 6 · Nora: un botón y el recordatorio sale solo (pantalla real p3) =====
  sonidos.push({ en: a6 - 0.05, sfx: "whoosh", vol: 0.55 }, { en: a6 + (T.f6 - a6 + 1.0), sfx: "click", vol: 0.5 }, { en: a6 + D(6) * 0.55, sfx: "ding", vol: 0.5 });
  if (escena === 6) {
    tablero = false;
    const c = camara(t, [...latigo(a6, 180, 330, 1.0), { t: a6 + D(6), x: 180, y: 335, z: 1.05, r: 0, d: D(6) }]);
    const r = aGrabacion(t, [[a6 + 0.2, 0.2], [a6 + D(6) * 0.5, 1.857], [a6 + D(6) * 0.95, 4.2]], 4.858);
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "radial-gradient(circle at 60% 40%, #E9FFF2, #8FE3B5 75%)" })} />
        <Rayas t={t * 0.3} x={250} y={380} color="#ffffff" op={0.4} />
        <div style={S({ left: -300, top: 540, width: 960, height: 400, background: "linear-gradient(#C9935A, #8B5A32)", borderTop: `5px solid ${O}` })} />
        <Pj x={86} y={690} w={175} sx={sp(t - a6, 1.15)} sy={sp(t - a6, 1.15)}><Nora expr={t > a6 + D(6) * 0.55 ? "gana" : "calma"} t={t} /></Pj>
        <div style={S({ left: 232, top: 232, transform: `rotate(${lerp(10, 2, entra((t - a6) / 0.5))}deg) scale(${sp(t - a6 - 0.1, 1.12)})` })}>
          <Tel src="tomas/p3/app.mp4" r={r} w={150} alto={780 / 360} />
        </div>
        {t > a6 + (T.f6 - a6 + 1.0) && t < a6 + (T.f6 - a6 + 1.0) + 0.5 && <div style={S({ left: 232 + 75 - 26, top: 232 + 150 * (780 / 360) * 0.86 - 26, width: 52, height: 52, borderRadius: "50%", border: `5px solid ${AMARILLO}`, transform: `scale(${1 + (t - a6 - (T.f6 - a6 + 1.0)) * 2})`, opacity: 1 - (t - a6 - (T.f6 - a6 + 1.0)) * 2 })} />}
      </Mundo>
    );
    textos = <Chip t={t} desde={a6 + 0.3} hasta={a7} texto="1 TOQUE · SIN VERGÜENZA" top={64} fondo={WA} color={BLANCO} size={19} />;
    subTop = 575;
  }

  // ===== 7 · Marta se acuerda y paga (pantalla real tt-19: $96.000 → $64.000) =====
  sonidos.push({ en: a7 - 0.05, sfx: "beep", vol: 0.5 }, { en: a7 + 0.2, sfx: "slam", vol: 0.45 }, { en: pago, sfx: "caja", vol: 0.55 }, { en: pago + 0.1, sfx: "coins", vol: 0.55 });
  golpes.push([a7 + 0.2, 6], [pago, 5]);
  if (escena === 7) {
    const c = camara(t, [...latigo(a7, 180, 360, 1.0, -1), { t: a7 + D(7), x: 180, y: 360, z: 1.05, r: 0, d: D(7) }]);
    const r = aGrabacion(t, [[a7, 4.4], [pago - 0.1, 7.8], [pago + 0.7, 9.2]], 11.161);
    const [sx, sy] = rebote(t, a7 + 0.2, 0.5);
    const corre = t > a7 + D(7) * 0.35;
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "radial-gradient(circle at 30% 45%, #FFF1C4, #F7B955 75%)" })} />
        <Rayas t={t} x={110} y={380} color="#ffffff" op={corre ? 0.55 : 0.3} />
        <div style={S({ left: 20 + (corre ? Math.sin(t * 40) * 4 : 0), top: 230, width: 170, height: 272, transform: `scale(${sx}, ${sy})`, transformOrigin: "50% 100%" })}>
          <Marta t={t} expr={corre ? "corre" : "susto"} style={{ width: 170, height: 272 }} />
        </div>
        {corre && Array.from({ length: 5 }, (_, i) => {
          const q = ((t * 2.5 + i / 5) % 1);
          return <div key={i} style={S({ left: 40 - q * 60, top: 470 + (i % 3) * 10, width: 30 + q * 30, height: 30 + q * 30, borderRadius: "50%", background: "#e8d6b0", opacity: (1 - q) * 0.8 })} />;
        })}
        {t >= a7 && t < a7 + 0.9 && <div style={S({ left: 120, top: 170, font: `900 46px ${DISP}`, color: ROJO, transform: `scale(${sp(t - a7, 1.3)})`, textShadow: `0 4px 0 ${O}` })}>!!</div>}
        {t >= pago - 0.3 && Array.from({ length: 6 }, (_, i) => {
          const q = clamp((t - pago + 0.3 - i * 0.08) / 0.6, 0, 1);
          if (q <= 0 || q >= 1) return null;
          return <div key={i} style={S({ left: lerp(150, 270, q), top: lerp(380, 300, q) - Math.sin(q * Math.PI) * 90, transform: `rotate(${q * 360}deg)` })}><Billete w={40} /></div>;
        })}
        <div style={S({ left: 206, top: 250, transform: `rotate(3deg) scale(${sp(t - a7 - 0.05, 1.1)})` })}>
          <Tel src="tomas/tt-19/app.mp4" r={r} w={150} alto={616 / 360} barra />
        </div>
      </Mundo>
    );
    textos = <Globo t={t} desde={a7 + 0.1} x={20} y={150} texto="¡Me olvidé!" size={22} />;
    subTop = 560;
  }

  // ===== 8 · CTA: ¿a quién le tenés que cobrar? =====
  const cta = a8 + D(8) * 0.35;
  sonidos.push({ en: a8 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: cta, sfx: "ding", vol: 0.5 }, ...Array.from({ length: 8 }, (_, i) => ({ en: cta + 0.12 + i * 0.1, sfx: "tic", vol: 0.22 })), { en: loop - 0.05, sfx: "whoosh", vol: 0.5 });
  if (escena === 8) {
    const c = camara(t, [...latigo(a8, 180, 390, 1.0), { t: a8 + 0.4, x: 180, y: 390, z: 1.0, r: 0, d: 3 }]);
    const nombre = ["MARTA 👀", "EL TANO", "MI SUEGRO 😅", "NO DIGO 🤐"][Math.floor(clamp((t - cta) / 0.8, 0, 3.99))];
    capa = (
      <Mundo c={c}>
        <Interior t={t} ruben={<Pj x={180} y={478} w={165} sy={1 + Math.abs(Math.sin(t * 6)) * 0.04}><Ruben expr="feliz" t={t} /></Pj>}>
          <div style={S({ left: -6, top: 470, width: 130, height: 208 })}><Marta t={t} expr="dulce" saluda={1} style={{ width: 130, height: 208 }} /></div>
          <Pj x={300} y={690} w={140}><Nora expr="gana" t={t} /></Pj>
        </Interior>
      </Mundo>
    );
    textos = (
      <>
        {t >= cta && (
          <div style={S({ left: 22, right: 22, top: 112, height: 62, borderRadius: 31, background: BLANCO, border: `3px solid ${O}`, transform: `scale(${sp(t - cta, 1.1)})`, display: "flex", alignItems: "center", gap: 10, padding: "0 16px", boxShadow: "0 8px 0 #0006" })}>
            <span style={{ position: "relative", font: `600 16px ${BODY}`, color: "#888" }}>Comentá:</span>
            <span style={{ position: "relative", font: `900 24px ${DISP}`, color: O, whiteSpace: "nowrap" }}>{nombre}<span style={{ position: "relative", opacity: Math.sin(t * 12) > 0 ? 1 : 0, color: "#FE2C55" }}>|</span></span>
          </div>
        )}
        <Chip t={t} desde={a8 + D(8) * 0.75} hasta={999} texto="7 días gratis · $12.900 por mes" top={600} fondo={VERDE} color={BLANCO} size={17} />
      </>
    );
  }

  // ===== 9 · Loop =====
  if (escena === 9) {
    const tl = t - total;
    const c = camara(tl, [{ t: -9, x: 180, y: 360, z: 1.2, r: -2 }]);
    capa = <Mundo c={c}>{hook(0, verguenza)}</Mundo>;
  }

  // ---- tablero fijo: TE DEBEN ----
  const debe = escena === 9 || escena < 7 ? 96000 : Math.round(lerp(96000, 64000, ip(t, pago, pago + 0.5)) / 1000) * 1000;
  const cambio = t >= pago && escena >= 7 && escena < 9;
  const tab = tablero && (
    <div style={S({ left: 46, right: 46, top: 18, height: 96, borderRadius: 16, background: "#111", border: `4px solid ${O}`, boxShadow: "0 6px 0 #0008", textAlign: "center", transform: `scale(${escena === 1 && t < 0.3 ? sp(t + 0.25, 1.1) : 1})` })}>
      <div style={S({ left: 0, right: 0, top: 8, font: `900 15px ${BODY}`, color: "#aaa", letterSpacing: "0.12em" })}>TE DEBEN</div>
      <div style={S({ left: 0, right: 0, top: 26, font: `900 52px/1 ${DISP}`, color: cambio ? AMARILLO : ROJO, transform: `scale(${cambio ? sp(t - pago, 1.25) : 1 + Math.sin(t * 8) * 0.02})`, letterSpacing: "-0.03em" })}>{fmt(debe)}</div>
    </div>
  );

  const tramo = tramoSub(t, T, d);
  const grano = (
    <svg width={360} height={640} style={{ position: "absolute", left: 0, top: 0, opacity: 0.07, mixBlendMode: "multiply" }}>
      <filter id="grano28"><feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={frame % 7} /></filter>
      <rect width={360} height={640} filter="url(#grano28)" />
    </svg>
  );
  const fondo = (
    <>
      {capa}
      {tab}
      {textos}
      <Subtitulo t={t} tramo={tramo} top={subTop} />
      <div style={S({ inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, #0008 100%)" })} />
      {grano}
      {[verguenza, a2, crisis, a5, a6, pago].map((x, k) => (t >= x && t < x + 0.12 ? <div key={k} style={S({ inset: 0, background: k === 0 ? ROJO : "#fff", opacity: 0.45 * (1 - (t - x) / 0.12) })} /> : null))}
    </>
  );
  const hs = temblor(t, golpes);
  return (
    <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos.filter((x) => x.en >= 0 && x.en < total)} ocultos={[]} fondo={fondo} frente={null}
      sobre={<><Voces carpeta="tt-28" T={T} ids={IDS} fps={fps} /><Pulso fps={fps} fin={total} silencios={[[a4, a5 + D(5)]]} vol={0.12} /></>} />
  );
};
