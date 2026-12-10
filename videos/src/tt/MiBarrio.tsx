import React from "react";
import { Freeze, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../public/voces/tt-17b/dialogo.json";
import { clamp, eIO } from "../lib/anim";
import { BODY, DISP } from "../lib/fuentes";
import { guionSchema } from "../lib/guion";
import type { VideoProps } from "../Video";
import { Marco, temblor } from "../v6/comun";
import { entra, sp } from "../v8/comun";
import { Billete, Caja, Kiosquero } from "../v10/ilustra";
import { aGrabacion } from "../fb/DemoFB";
import { Pulso, Voces, lineaDeVoz } from "./motion";

// TT-17 "Armé esta app para los kioscos de mi barrio" (09/12/2026). Estilo "motion de producto" de TT-13 a TT-15:
// colores fuertes, latigazos y zooms de cámara, 2D premium, un sonido por animación, nunca quieto.
// Pantallas reales de la demo de la app (grabaciones del repo): cierre por voz (tt-18), Fiados + WhatsApp (p3),
// "Lo que te deja cada producto" (v8-12). Voz Orus, una frase por toma (guiones/dialogos/tt-17b.json).

const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7"];
const AIRE: Record<string, number> = { f1: 0.15, f2: 0.12, f3: 0.12, f4: 0.12, f5: 0.12, f6: 0.12, f7: 0.12 };
const linea = () => lineaDeVoz(FR, IDS, AIRE, 0.2);
export const durTT17b = () => linea().fin + 0.9;
const g = guionSchema.parse({ id: "tt-17b", titulo: "Armé esta app", duracionSeg: 32, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const TXT: Record<string, string> = {
  f1: "¡KIOSQUERO! Vendés todo el día… ¿y no sabés cuánto ganaste? Armé esto para vos.",
  f2: "Le decís \"vendí 120 mil, le pagué al proveedor\"… y listo. Ganancia en la mano.",
  f3: "¿Cuánto te deben? Lo ves todo. Un toque y les llega el recordatorio por WhatsApp.",
  f4: "Y sabés cuál es el producto que más plata te deja. Ese, a la vista.",
  f5: "Y ves la plata que tenés dormida en el depósito.",
  f6: "Probala 7 días gratis. Los primeros 100 pagan $12.900 por mes.",
  f7: "Escribime y te la dejo andando yo.",
};

// paleta fuerte
const VIOLETA = "#3B0FA8", VIOLETA2 = "#16053F", MAGENTA = "#FF2E88", AMARILLO = "#FFE21A", MENTA = "#00D084", MENTA2 = "#003D2A";
const NARANJA = "#FF6B1A", CIELO = "#1E6BFF", NOCHE = "#0D1030", BLANCO = "#FFFFFF", ORO = "#FFC400", WA = "#25D366";
const TELEFONO = "3756 43-2246";

export const S = (x: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...x });
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const ip = (t: number, a: number, b: number) => clamp((t - a) / Math.max(0.001, b - a), 0, 1);
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- cámara 2D por claves (latigazo expo in-out, velocidad para el desenfoque) ----------
export type K = { t: number; x: number; y: number; z: number; r: number; d?: number };
export function camara(t: number, ks: K[]) {
  let i = 0;
  while (i + 1 < ks.length && ks[i + 1].t <= t) i++;
  const a = ks[Math.max(0, i - 1)], b = ks[i];
  const p = i === 0 ? 1 : clamp((t - b.t) / (b.d ?? 0.4), 0, 1);
  const e = p < 0.5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2;
  const vel = i === 0 ? 0 : Math.sin(Math.PI * p) * Math.min(1, Math.hypot(b.x - a.x, b.y - a.y) / 150 + Math.abs(b.z - a.z) * 0.7);
  return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), z: lerp(a.z, b.z, e), r: lerp(a.r, b.r, e), blur: Math.max(0, vel - 0.55) * 9 };
}
export const Mundo: React.FC<{ c: ReturnType<typeof camara>; children: React.ReactNode }> = ({ c, children }) => (
  <div style={S({ left: 0, top: 0, width: 360, height: 640, transformOrigin: "0 0", transform: `translate(180px, 320px) rotate(${c.r}deg) scale(${c.z}) translate(${-c.x}px, ${-c.y}px)`, filter: c.blur > 0.4 ? `blur(${c.blur}px)` : undefined })}>{children}</div>
);
/** Entrada en latigazo: la cámara llega desde un costado, girada, y frena en el encuadre. */
export const latigo = (a: number, x: number, y: number, z: number, lado = 1): K[] => [{ t: -9, x: x + 260 * lado, y: y - 40, z: z * 0.9, r: 9 * lado }, { t: a, x, y, z, r: 0, d: 0.32 }];

export const FondoColor: React.FC<{ t: number; a: string; b: string; rayas?: string }> = ({ t, a, b, rayas = "#ffffff0f" }) => (
  <div style={S({ left: -200, top: -200, width: 760, height: 1040 })}>
    <div style={S({ inset: 0, background: `radial-gradient(60% 45% at 50% 45%, ${a}, ${b})` })} />
    <div style={S({ inset: 0, background: `repeating-linear-gradient(-45deg, transparent 0 24px, ${rayas} 24px 48px)`, transform: `translateX(${(t * 34) % 67.9}px)` })} />
  </div>
);

// ---------- celular con la grabación real ----------
export const Tel: React.FC<{ src: string; r: number; w: number; alto: number; barra?: boolean; children?: React.ReactNode }> = ({ src, r, w, alto, barra = false, children }) => {
  const sh = w * alto, bh = barra ? (w * 24) / 360 : 0, m = 7;
  return (
    <div style={S({ left: -w / 2 - m, top: -(sh + bh) / 2 - m, width: w + 2 * m, height: sh + bh + 2 * m, borderRadius: 28, background: "linear-gradient(145deg,#2a2f45,#07080f)", boxShadow: "0 30px 60px #0009, inset 0 0 0 2px #3a3f55" })}>
      <div style={S({ left: m, top: m, width: w, height: sh + bh, borderRadius: 22, overflow: "hidden", background: "#F7F8F5" })}>
        {barra ? <div style={S({ left: 0, top: 0, width: w, height: bh, background: "#F7F8F5" })} /> : null}
        <div style={S({ left: 0, top: bh, width: w, height: sh })}>
          <Freeze frame={Math.max(0, Math.round(r * 30))}>
            <OffthreadVideo src={staticFile(src)} muted style={{ position: "absolute", left: 0, top: 0, width: w, height: sh }} />
          </Freeze>
          {children}
        </div>
      </div>
      <div style={S({ left: (w + 2 * m) / 2 - 30, top: m + 5, width: 60, height: 13, borderRadius: 7, background: "#07080f" })} />
    </div>
  );
};
export const Toque: React.FC<{ t: number; en: number; x: number; y: number }> = ({ t, en, x, y }) => {
  const k = ip(t, en, en + 0.55);
  if (t < en || k >= 1) return null;
  return <div style={S({ left: x - 26, top: y - 26, width: 52, height: 52, borderRadius: 26, border: `4px solid ${MAGENTA}`, background: "#ff2e8833", transform: `scale(${0.5 + k * 1.4})`, opacity: 1 - k })} />;
};

// ---------- utilería ----------
const Ticketito: React.FC<{ rot: number; w?: number }> = ({ rot, w = 26 }) => (
  <svg width={w} height={w * 1.35} viewBox="0 0 20 27" style={{ position: "absolute", left: -w / 2, top: -w * 0.67, transform: `rotate(${rot}deg)` }}>
    <path d="M0 0 H20 V24 l-2.5 3 -2.5 -3 -2.5 3 -2.5 -3 -2.5 3 -2.5 -3 -2.5 3 -2.5 -3 Z" fill="#fff" />
    {[5, 9, 13, 17].map((y) => <rect key={y} x={3} y={y} width={y === 17 ? 8 : 14} height={1.6} fill="#c9ced8" />)}
  </svg>
);
const Papelito: React.FC<{ rot: number; color: string }> = ({ rot, color }) => <div style={S({ left: -9, top: -7, width: 18, height: 14, background: color, transform: `rotate(${rot}deg)`, boxShadow: "0 2px 0 #0003" })} />;

/** Ola de billetes, tickets y papelitos que sube hasta `nivel` (y del borde de arriba). */
const Ola: React.FC<{ t: number; nivel: number }> = ({ t, nivel }) => {
  const pts: string[] = [];
  for (let x = -60; x <= 420; x += 12) pts.push(`${x},${(nivel + Math.sin(x * 0.045 + t * 5) * 9 + Math.sin(x * 0.11 - t * 3) * 4).toFixed(1)}`);
  return (
    <>
      <svg width={480} height={700} viewBox="-60 0 480 700" style={{ position: "absolute", left: -60, top: 0, overflow: "visible" }}>
        <polygon points={`-60,700 ${pts.join(" ")} 420,700`} fill="#1d7a4c" />
        <polygon points={`-60,700 ${pts.map((p) => { const [x, y] = p.split(","); return `${x},${+y + 14}`; }).join(" ")} 420,700`} fill="#15603b" />
      </svg>
      {Array.from({ length: 64 }, (_, i) => {
        const x = -20 + rnd(i) * 400, prof = rnd(i + 50);
        const y = nivel - 8 + prof * 300 + Math.sin(t * 4 + i) * 6;
        if (y > 700) return null;
        const rot = (rnd(i + 9) * 360 + t * (40 + rnd(i + 3) * 120) * (i % 2 ? 1 : -1)) % 360;
        const tipo = i % 3;
        return (
          <div key={i} style={S({ left: x + Math.sin(t * 2 + i) * 8, top: y })}>
            {tipo === 0 ? <Billete w={40} rot={rot} /> : tipo === 1 ? <Ticketito rot={rot} /> : <Papelito rot={rot} color={i % 2 ? AMARILLO : "#ff9ac6"} />}
          </div>
        );
      })}
    </>
  );
};

const Persiana: React.FC<{ sube: number }> = ({ sube }) => (
  <div style={S({ left: -40, top: -40 - sube * 760, width: 440, height: 720, background: "repeating-linear-gradient(#9aa3b5 0 14px, #6c7488 14px 17px, #b8c0cf 17px 30px)", boxShadow: "0 20px 40px #000a" })}>
    <div style={S({ left: 0, right: 0, bottom: 0, height: 22, background: "#3d4354" })} />
    <div style={S({ left: 200, bottom: 4, width: 40, height: 10, borderRadius: 5, background: "#22262f" })} />
  </div>
);

const Cuaderno: React.FC<{ s?: number; rot?: number }> = ({ s = 1, rot = 0 }) => (
  <div style={S({ left: -40 * s, top: -28 * s, width: 80 * s, height: 56 * s, transform: `rotate(${rot}deg)` })}>
    <div style={S({ inset: 0, borderRadius: 4, background: "#FFFBEA", boxShadow: "0 4px 0 #0004, inset 0 0 0 2px #e6d9a8" })} />
    <div style={S({ left: 39 * s, top: 0, width: 2 * s, height: 56 * s, background: "#d9cc9c" })} />
    {[14, 24, 34, 44].map((y) => <div key={y} style={S({ left: 6 * s, top: y * s, width: 68 * s, height: 1, background: "#9cc3d5" })} />)}
  </div>
);
const Hoja: React.FC<{ rot: number }> = ({ rot }) => (
  <div style={S({ left: -22, top: -16, width: 44, height: 32, background: "#FFFBEA", boxShadow: "0 2px 0 #0003, inset 0 0 0 1px #e6d9a8", transform: `rotate(${rot}deg)` })}>
    {[8, 15, 22].map((y) => <div key={y} style={S({ left: 4, top: y, width: 36, height: 1, background: "#9cc3d5" })} />)}
  </div>
);
const Calculadora: React.FC<{ t: number; humo: number }> = ({ t, humo }) => (
  <div style={S({ left: -34, top: -48, width: 68, height: 96, transform: `rotate(${Math.sin(t * 40) * 3 * humo}deg)` })}>
    <div style={S({ inset: 0, borderRadius: 10, background: "#2b2f3d", boxShadow: "0 6px 0 #0006" })} />
    <div style={S({ left: 8, top: 8, width: 52, height: 20, borderRadius: 4, background: humo > 0.5 ? "#ff5a5a" : "#b9e3c6", font: `800 13px/20px ${DISP}`, color: "#2b2f3d", textAlign: "center" })}>{humo > 0.5 ? "ERROR" : ""}</div>
    {Array.from({ length: 12 }, (_, i) => <div key={i} style={S({ left: 8 + (i % 3) * 18, top: 34 + Math.floor(i / 3) * 14, width: 14, height: 10, borderRadius: 3, background: i % 3 === 2 ? NARANJA : "#4a5066" })} />)}
    {Array.from({ length: 6 }, (_, i) => {
      const c = ((t * 0.9 + i / 6) % 1);
      return <div key={i} style={S({ left: 20 + Math.sin(i * 2 + t * 3) * 14, top: -10 - c * 70, width: 22 + c * 30, height: 22 + c * 30, borderRadius: "50%", background: "#c9ccd6", opacity: humo * (1 - c) * 0.8, transform: "translate(-50%,-50%)" })} />;
    })}
  </div>
);
const Persona: React.FC<{ color: string; paso: number }> = ({ color, paso }) => (
  <div style={S({ left: 0, top: 0, transform: `translateY(${Math.abs(Math.sin(paso)) * -2}px)` })}>
    <div style={S({ left: -8, top: -8, width: 16, height: 16, borderRadius: 8, background: color, boxShadow: "0 3px 0 #0005" })} />
    <div style={S({ left: -4.5, top: -4.5, width: 9, height: 9, borderRadius: 5, background: "#E0A77A" })} />
  </div>
);
const Casita: React.FC<{ color: string; s?: number }> = ({ color, s = 1 }) => (
  <svg width={46 * s} height={44 * s} viewBox="0 0 46 44" style={{ position: "absolute", left: -23 * s, top: -44 * s }}>
    <path d="M3 20 L23 3 L43 20 Z" fill="#c0392b" />
    <rect x={7} y={19} width={32} height={25} fill={color} />
    <rect x={19} y={29} width={9} height={15} fill="#5a3b2a" />
    <rect x={10} y={24} width={7} height={7} fill="#bfe3ff" />
  </svg>
);
const Avion: React.FC<{ rot: number }> = ({ rot }) => (
  <svg width={34} height={24} viewBox="0 0 34 24" style={{ position: "absolute", left: -17, top: -12, transform: `rotate(${rot}deg)`, filter: "drop-shadow(0 3px 3px #0005)" }}>
    <path d="M0 12 L34 0 L22 24 L16 15 Z" fill="#fff" />
    <path d="M16 15 L34 0 L13 13 Z" fill="#d9e1ee" />
  </svg>
);
export const IconoWA: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" style={{ position: "static", display: "block" }}>
    <path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3z" fill="#fff" />
    <path d="M11.5 9.5c.4-.9 1-.9 1.4-.9h1c.3 0 .7 0 1 .8l1 2.4c.1.3.1.6-.1.9l-.7.9c-.2.3-.3.5 0 .9.9 1.5 2.1 2.6 3.7 3.4.3.2.6.1.8-.1l1-1.2c.3-.3.6-.3.9-.2l2.4 1.1c.4.2.6.4.6.7 0 .9-.3 1.9-1.2 2.5-.9.6-2.4.9-4.5 0-2.6-1.1-5-3.3-6.3-5.9-1.1-2.1-.7-3.9-.1-4.9z" fill={WA} />
  </svg>
);
// productos del podio (los 3 primeros de "Lo que te deja cada producto" en la demo)
const Botella: React.FC = () => (
  <svg width={44} height={92} viewBox="0 0 44 92" style={{ position: "absolute", left: -22, top: -92 }}>
    <rect x={16} y={0} width={12} height={9} rx={2} fill="#1E6BFF" />
    <path d="M14 9 H30 L36 26 V86 Q36 92 30 92 H14 Q8 92 8 86 V26 Z" fill="#bfe6ff" />
    <rect x={8} y={44} width={28} height={22} fill="#1E6BFF" />
    <text x={22} y={59} textAnchor="middle" style={{ font: `800 9px ${DISP}` }} fill="#fff">AGUA</text>
  </svg>
);
const Bolsita: React.FC = () => (
  <svg width={60} height={70} viewBox="0 0 60 70" style={{ position: "absolute", left: -30, top: -70 }}>
    <path d="M6 8 Q30 0 54 8 L50 66 Q30 72 10 66 Z" fill="#ff8fc0" />
    {[14, 30, 46].map((x, i) => <circle key={x} cx={x} cy={34 + (i % 2) * 8} r={6} fill={["#ffe21a", "#00d084", "#1e6bff"][i]} />)}
  </svg>
);
const Alfajor: React.FC = () => (
  <svg width={70} height={44} viewBox="0 0 70 44" style={{ position: "absolute", left: -35, top: -44 }}>
    <ellipse cx={35} cy={34} rx={32} ry={9} fill="#5a3418" />
    <rect x={3} y={14} width={64} height={20} fill="#6b3f1d" />
    <ellipse cx={35} cy={14} rx={32} ry={9} fill="#8a5427" />
    <rect x={3} y={22} width={64} height={5} fill="#f3e3c0" />
  </svg>
);
const CajaCarton: React.FC<{ t: number; abre: number; i: number }> = ({ t, abre, i }) => {
  const resp = 1 + Math.sin(t * 2.6 + i * 1.3) * 0.04 * (1 - abre);
  return (
    <div style={S({ left: -40, top: -60, width: 80, height: 60, transformOrigin: "50% 100%", transform: `scaleY(${resp})` })}>
      <div style={S({ inset: 0, background: "#c98a4b", boxShadow: "inset 0 -8px 0 #a86d34, 0 6px 0 #0004" })} />
      <div style={S({ left: 30, top: 0, width: 20, height: 60, background: "#e8c48f", opacity: 0.55 })} />
      {/* billetes que asoman */}
      <div style={S({ left: 22, top: -6 - abre * 10 })}><Billete w={34} rot={-8} /></div>
      <div style={S({ left: -2, top: -2, width: 42, height: 12, background: "#b77a3d", transformOrigin: "0 100%", transform: `rotate(${-abre * 130}deg)` })} />
      <div style={S({ left: 40, top: -2, width: 42, height: 12, background: "#b77a3d", transformOrigin: "100% 100%", transform: `rotate(${abre * 130}deg)` })} />
    </div>
  );
};

// ---------- textos ----------
export const Golpe: React.FC<{ t: number; desde: number; hasta?: number; texto: React.ReactNode; top: number; size?: number; color?: string; fondo?: string; rot?: number; sombra?: string }> = ({ t, desde, hasta = 999, texto, top, size = 52, color = BLANCO, fondo, rot = 0, sombra = "#0007" }) => {
  const d = t - desde;
  if (d < 0 || t >= hasta) return null;
  const sal = hasta - t < 0.12 ? (hasta - t) / 0.12 : 1;
  const s = (d < 0.1 ? 2.2 - d * 12 : 1 + Math.exp(-10 * (d - 0.1)) * Math.sin((d - 0.1) * 40) * 0.08) * sal;
  const blur = Math.max(0, 9 - d * 100);
  return (
    <div style={S({ left: 0, right: 0, top, textAlign: "center", transform: `scale(${s}) rotate(${rot}deg)`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, opacity: Math.min(1, d * 14) })}>
      <span style={{ position: "static", display: "inline-block", padding: fondo ? "4px 16px 8px" : 0, borderRadius: 12, background: fondo, font: `800 ${size}px/1 ${DISP}`, color, letterSpacing: "-0.02em", textShadow: fondo ? undefined : `0 6px 0 ${sombra}`, boxShadow: fondo ? `0 7px 0 ${sombra}` : undefined }}>{texto}</span>
    </div>
  );
};
export const Chip: React.FC<{ t: number; desde: number; hasta: number; texto: string; top: number; fondo?: string; color?: string; size?: number }> = ({ t, desde, hasta, texto, top, fondo = NOCHE, color = AMARILLO, size = 20 }) => {
  if (t < desde || t >= hasta) return null;
  const s = sp(t - desde, 1.12, 18, 0.5) * (hasta - t < 0.1 ? (hasta - t) / 0.1 : 1);
  return (
    <div style={S({ left: 0, right: 0, top, textAlign: "center", transform: `scale(${s})` })}>
      <span style={{ position: "static", display: "inline-block", padding: "7px 16px", borderRadius: 999, background: fondo, color, font: `800 ${size}px ${DISP}`, boxShadow: "0 8px 20px #0005" }}>{texto}</span>
    </div>
  );
};

/** Subtítulo grande: la frase en tramos de hasta 4 palabras, repartidos por letras dentro de lo que dura la voz. */
function tramoSub(t: number, T: Record<string, number>, d: (id: string) => number) {
  for (const id of IDS) {
    const a = T[id], dd = d(id);
    if (t < a - 0.05 || t > a + dd + 0.15) continue;
    const pal = TXT[id].split(" ");
    const grupos: string[] = [];
    let cur: string[] = [];
    pal.forEach((p) => { cur.push(p); if (cur.length >= 4 || /[.?!…,]$/.test(p)) { grupos.push(cur.join(" ")); cur = []; } });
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
export const Subtitulo: React.FC<{ t: number; tramo: { texto: string; desde: number } | null; top: number }> = ({ t, tramo, top }) => {
  if (!tramo) return null;
  const s = 0.9 + 0.1 * entra((t - tramo.desde) / 0.12);
  return (
    <div style={S({ left: 14, right: 14, top, textAlign: "center", transform: `scale(${s})` })}>
      <span style={{ position: "static", display: "inline-block", padding: "5px 12px 7px", borderRadius: 12, background: "#000000d9", font: `800 22px/1.15 ${BODY}`, color: BLANCO, boxShadow: `0 0 0 2px ${AMARILLO}` }}>{tramo.texto}</span>
    </div>
  );
};

export const MiBarrio: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, fin, d } = linea();
  const total = fin + 0.9;
  const a2 = T.f2 - 0.1, a3 = T.f3 - 0.1, a4 = T.f4 - 0.1, a5 = T.f5 - 0.1, a6 = T.f6 - 0.1, a7 = T.f7 - 0.1;
  const D1 = d("f1"), D2 = d("f2"), D3 = d("f3"), D4 = d("f4"), D5 = d("f5"), D6 = d("f6");
  const escena = t < a2 ? 1 : t < a3 ? 2 : t < a4 ? 3 : t < a5 ? 4 : t < a6 ? 5 : t < a7 ? 6 : 7;
  const sonidos: { en: number; sfx: string; vol?: number }[] = [];
  const golpes: [number, number][] = [];
  let capa: React.ReactNode = null;
  let textos: React.ReactNode = null;

  // ===== 1 · GANCHO: persiana arriba de golpe, ola de billetes hasta el cuello =====
  const q1 = T.f1 + D1 * 0.3, q2 = T.f1 + D1 * 0.72;
  sonidos.push({ en: 0, sfx: "metal", vol: 0.9 }, { en: 0.02, sfx: "slam", vol: 0.7 }, { en: 0.36, sfx: "whoosh", vol: 0.55 }, { en: 0.4, sfx: "agua", vol: 0.35 },
    { en: q1 - 0.05, sfx: "whoosh", vol: 0.45 }, { en: q1, sfx: "thump", vol: 0.5 }, ...[0.6, 1.1, 1.7, 2.3].map((k) => ({ en: k, sfx: "papel", vol: 0.25 })), { en: q2 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: q2 + 0.05, sfx: "ding", vol: 0.4 });
  golpes.push([0.02, 12], [q1, 5], [q2, 4]);
  if (escena === 1) {
    const sube = entra((t - 0.04) / 0.42);
    const nivel = lerp(640, 418, eIO(ip(t, 0.15, 1.0))) - Math.sin(t * 2) * 4;
    const c = camara(t, [
      { t: -9, x: 180, y: 330, z: 1, r: 0 },
      { t: 0.36, x: 180, y: 380, z: 1.55, r: -4, d: 0.35 },
      { t: q1, x: 172, y: 372, z: 1.75, r: 3, d: 0.3 },
      { t: q2, x: 180, y: 360, z: 1.3, r: -2, d: 0.35 },
    ]);
    capa = (
      <>
        <FondoColor t={t} a={MAGENTA} b={VIOLETA2} />
        <Mundo c={c}>
          <div style={S({ left: 180, top: 560 })}><Kiosquero t={t} s={1.45} mira={Math.sin(t * 6) * 0.5} /></div>
          {/* gotas de sudor */}
          {t > q1 ? [0, 1].map((i) => { const k = ((t - q1) * 1.6 + i * 0.5) % 1; return <div key={i} style={S({ left: 150 + i * 62, top: 365 + k * 30, width: 7, height: 10, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: "#9fd8ff", opacity: 1 - k })} />; }) : null}
          <Ola t={t} nivel={nivel} />
        </Mundo>
        <Persiana sube={sube} />
      </>
    );
    textos = (
      <>
        <Golpe t={t} desde={0.08} hasta={q2} texto="¡KIOSQUERO!" top={58} size={54} color={NOCHE} fondo={AMARILLO} rot={-3} sombra={MAGENTA} />
        <Chip t={t} desde={q1} hasta={q2} texto="¿Cuánto ganaste hoy?" top={126} fondo={BLANCO} color={NOCHE} size={22} />
        <Golpe t={t} desde={q2} texto="ARMÉ ESTO PARA VOS" top={74} size={34} color={BLANCO} fondo={NOCHE} rot={-2} sombra={AMARILLO} />
      </>
    );
  }

  // ===== 2 · CAJA: cuaderno → montaña, calculadora con humo, todo se chupa al celular, GANANCIA =====
  const m1 = a2 + D2 * 0.2, chupa0 = a2 + D2 * 0.22, chupa1 = a2 + D2 * 0.34, gan = a2 + D2 * 0.76;
  const anclas2: [number, number][] = [[chupa0, 1.15], [chupa1, 1.6], [a2 + D2 * 0.56, 4.05], [a2 + D2 * 0.64, 4.73], [a2 + D2 * 0.7, 6.35]];
  sonidos.push({ en: a2 - 0.05, sfx: "whoosh", vol: 0.55 }, ...[0.05, 0.25, 0.45, 0.65].map((k) => ({ en: a2 + k, sfx: "hoja", vol: 0.35 })), { en: a2 + 0.3, sfx: "spray", vol: 0.3 }, { en: a2 + 0.35, sfx: "buzz", vol: 0.3 },
    { en: chupa0, sfx: "riser", vol: 0.35 }, { en: chupa1 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: chupa1, sfx: "thump", vol: 0.45 }, { en: a2 + D2 * 0.64, sfx: "click", vol: 0.5 },
    { en: gan - 0.04, sfx: "slam", vol: 0.7 }, { en: gan, sfx: "coins", vol: 0.55 }, { en: gan + 0.1, sfx: "caja", vol: 0.45 });
  golpes.push([gan, 10], [chupa1, 4]);
  if (escena === 2) {
    const k = ip(t, a2, m1), chupa = eIO(ip(t, chupa0, chupa1));
    const tel = entra((t - chupa0 + 0.2) / 0.4);
    const PX = 236, PY = 300;
    const c = camara(t, [
      ...latigo(a2, 160, 360, 1.15),
      { t: m1 - 0.2, x: 150, y: 330, z: 1.0, r: -2, d: 0.5 },
      { t: chupa1, x: PX, y: PY, z: 1.45, r: 2, d: 0.35 },
      { t: a2 + D2 * 0.66, x: PX, y: PY - 40, z: 1.55, r: 0, d: 0.4 },
      { t: gan, x: PX - 30, y: PY, z: 1.05, r: -3, d: 0.25 },
    ]);
    const r = aGrabacion(t, anclas2, 12.1);
    capa = (
      <>
        <FondoColor t={t} a="#FF9F1A" b="#B83A00" />
        <Mundo c={c}>
          <div style={S({ left: -100, top: 520, width: 560, height: 300, background: "#5a2a0e" })} />
          <div style={S({ left: 110, top: 548 })}><Kiosquero t={t} s={1.05} mira={tel > 0.5 ? 1 : 0} /></div>
          {/* montaña de hojas que lo tapa y después se chupa al celular */}
          {Array.from({ length: 26 }, (_, i) => {
            const nace = a2 + (i / 26) * (m1 - a2);
            if (t < nace) return null;
            const fila = Math.floor(i / 6);
            const x0 = 110 + ((i % 6) - 2.5) * 26 + Math.sin(i) * 6, y0 = 520 - fila * 24 - (i % 2) * 8;
            const cae = entra((t - nace) / 0.25);
            const x = lerp(x0, PX, chupa), y = lerp(y0 - (1 - cae) * 180, PY, chupa);
            return <div key={i} style={S({ left: x, top: y, transform: `scale(${1 - chupa * 0.8}) rotate(${chupa * 540 + i * 30}deg)`, opacity: chupa > 0.95 ? 0 : 1 })}><Hoja rot={rnd(i) * 40 - 20} /></div>;
          })}
          {k < 0.3 ? <div style={S({ left: 110, top: 470 })}><Cuaderno s={1.2} rot={-6} /></div> : null}
          <div style={S({ left: lerp(300, PX, chupa), top: lerp(470, PY, chupa), transform: `scale(${1 - chupa * 0.9})`, opacity: chupa > 0.95 ? 0 : 1 })}><Calculadora t={t} humo={ip(t, a2 + 0.2, a2 + 0.6)} /></div>
          {/* onda de voz que sale de su boca */}
          {t > chupa0 - 0.2 && t < a2 + D2 * 0.6 ? [0, 1, 2].map((i) => { const q = ((t * 1.8 + i / 3) % 1); return <div key={i} style={S({ left: 140 + q * 40, top: 430 - q * 40, width: 20 + q * 30, height: 20 + q * 30, borderRadius: "50%", border: `3px solid ${AMARILLO}`, borderLeftColor: "transparent", borderBottomColor: "transparent", opacity: 1 - q, transform: "translate(-50%,-50%) rotate(45deg)" })} />; }) : null}
          {tel > 0 ? (
            <div style={S({ left: PX, top: PY + (1 - tel) * 400, transform: `rotate(${(1 - tel) * 20 + 2}deg) scale(${1 + 0.05 * Math.max(0, 1 - Math.abs(t - chupa1) * 6)})` })}>
              <Tel src="tomas/tt-18/app.mp4" r={r} w={168} alto={616 / 360} barra />
            </div>
          ) : null}
          {/* lluvia de billetes en GANANCIA */}
          {t > gan ? Array.from({ length: 14 }, (_, i) => { const q = ip(t, gan + i * 0.03, gan + 1.2 + i * 0.03); const an = (i / 14) * Math.PI * 2; return q > 0 && q < 1 ? <div key={i} style={S({ left: PX - 30 + Math.cos(an) * q * 220, top: PY + Math.sin(an) * q * 220 + q * q * 120 })}><Billete w={40} rot={q * 600 + i * 20} /></div> : null; }) : null}
        </Mundo>
      </>
    );
    textos = (
      <>
        <Chip t={t} desde={chupa1} hasta={gan} texto="Le hablás. Listo." top={44} />
        {t >= gan ? <div style={S({ inset: 0, background: `radial-gradient(circle at 50% 30%, ${AMARILLO}66, transparent 60%)`, opacity: 1 - ip(t, gan, gan + 0.6) * 0.6 })} /> : null}
        <Golpe t={t} desde={gan} texto="GANANCIA" top={70} size={58} color={NOCHE} fondo={AMARILLO} rot={-4} sombra="#B83A00" />
      </>
    );
  }

  // ===== 3 · FIADOS: la fila da vuelta a la manzana → lista real → WhatsApp → aviones a cada casa =====
  const telIn3 = a3 + D3 * 0.36, tap3 = a3 + D3 * 0.64;
  const anclas3: [number, number][] = [[telIn3, 0], [tap3 - 0.25, 1.5], [tap3, 1.86], [tap3 + 0.4, 2.4]];
  const casas3: [number, number, string][] = [[44, 90, "#ffd166"], [318, 120, "#9be3b0"], [36, 260, "#ff9ac6"], [324, 300, "#bfe3ff"], [48, 430, "#ffe21a"], [312, 470, "#ffb36b"]];
  sonidos.push({ en: a3 - 0.05, sfx: "whoosh", vol: 0.55 }, ...Array.from({ length: 6 }, (_, i) => ({ en: a3 + 0.15 + i * 0.28, sfx: "tic", vol: 0.25 })), { en: a3 + D3 * 0.25, sfx: "whoosh", vol: 0.4 },
    { en: telIn3 - 0.05, sfx: "whoosh", vol: 0.55 }, { en: telIn3 + 0.1, sfx: "thump", vol: 0.4 }, { en: tap3, sfx: "click", vol: 0.6 }, { en: tap3 + 0.08, sfx: "ding", vol: 0.45 },
    ...casas3.map((_, i) => ({ en: tap3 + 0.25 + i * 0.12, sfx: "whoosh", vol: 0.22 })), ...casas3.map((_, i) => ({ en: tap3 + 0.85 + i * 0.12, sfx: "tic", vol: 0.3 })));
  golpes.push([telIn3 + 0.1, 4], [tap3, 5]);
  if (escena === 3) {
    // manzana vista de arriba: recorrido alrededor del cuadrado
    const B = { x0: 70, y0: 150, x1: 290, y1: 470 };
    const per = 2 * (B.x1 - B.x0 + B.y1 - B.y0);
    const enRecorrido = (s: number) => {
      const w = B.x1 - B.x0, h = B.y1 - B.y0;
      let u = ((s % per) + per) % per;
      if (u < w) return [B.x0 + u, B.y1];
      u -= w; if (u < h) return [B.x1, B.y1 - u];
      u -= h; if (u < w) return [B.x1 - u, B.y0];
      u -= w; return [B.x0, B.y0 + u];
    };
    const avance = (t - a3) * 330;
    const c = camara(t, [
      ...latigo(a3, 100, 440, 1.6, -1),
      { t: a3 + D3 * 0.1, x: 250, y: 380, z: 1.3, r: 4, d: 0.7 },
      { t: a3 + D3 * 0.22, x: 180, y: 310, z: 0.85, r: 0, d: 0.8 },
      { t: telIn3, x: 180, y: 320, z: 1.0, r: 0, d: 0.3 },
      { t: tap3 - 0.3, x: 180, y: 380, z: 1.3, r: -2, d: 0.35 },
      { t: tap3 + 0.25, x: 180, y: 320, z: 0.95, r: 0, d: 0.4 },
    ]);
    const tel = entra((t - telIn3) / 0.3);
    const r = aGrabacion(t, anclas3, 4.85);
    const persas = Array.from({ length: 30 }, (_, i) => i);
    capa = (
      <>
        <FondoColor t={t} a={CIELO} b="#071a5c" />
        <Mundo c={c}>
          {/* calles y manzana */}
          <div style={S({ left: B.x0 - 26, top: B.y0 - 26, width: B.x1 - B.x0 + 52, height: B.y1 - B.y0 + 52, borderRadius: 18, background: "#2a3350" })} />
          <div style={S({ left: B.x0 + 16, top: B.y0 + 16, width: B.x1 - B.x0 - 32, height: B.y1 - B.y0 - 32, borderRadius: 10, background: "#3d8f5a", opacity: 1 - tel * 0.6 })} />
          {Array.from({ length: 8 }, (_, i) => <div key={i} style={S({ left: B.x0 + 30 + (i % 4) * 46, top: B.y0 + 34 + Math.floor(i / 4) * 210, width: 34, height: 34, borderRadius: 4, background: ["#e2725b", "#f4b860", "#8ecae6", "#c9ada7"][i % 4], boxShadow: "0 4px 0 #0004" })} />)}
          {/* kiosco: la puerta de donde sale la fila */}
          <div style={S({ left: B.x0 - 50, top: B.y1 + 6, width: 52, height: 40, borderRadius: 6, background: AMARILLO, boxShadow: "0 4px 0 #0005", font: `800 9px/40px ${DISP}`, color: NOCHE, textAlign: "center" })}>KIOSCO</div>
          {persas.map((i) => {
            const s = avance - i * 22;
            if (s < 0) return null;
            const [x, y] = enRecorrido(s);
            return <div key={i} style={S({ left: x, top: y, opacity: 1 - tel * 0.85, transform: "scale(1.45)" })}><Persona color={["#ff2e88", "#ffe21a", "#00d084", "#ff6b1a", "#b48cff", "#fff"][i % 6]} paso={t * 12 + i} /></div>;
          })}
          {/* casas a las que llega el recordatorio */}
          {casas3.map(([x, y, col], i) => {
            const llega = tap3 + 0.85 + i * 0.12;
            const late = t > llega ? 1 + Math.exp(-8 * (t - llega)) * 0.35 : 1;
            return <div key={i} style={S({ left: x, top: y, transform: `scale(${tel * late})` })}><Casita color={col} />{t > llega ? <div style={S({ left: 8, top: -52, width: 18, height: 18, borderRadius: 9, background: WA, font: `800 11px/18px ${DISP}`, color: "#fff", textAlign: "center" })}>✓</div> : null}</div>;
          })}
          {tel > 0 ? (
            <div style={S({ left: 180, top: 320 + (1 - tel) * 420, transform: `rotate(${(1 - tel) * -14}deg)` })}>
              <Tel src="tomas/p3/app.mp4" r={r} w={176} alto={780 / 360}>
                <Toque t={t} en={tap3} x={88} y={176 * (780 / 360) * 0.883} />
              </Tel>
            </div>
          ) : null}
          {/* aviones de papel del celular a cada casa */}
          {casas3.map(([x, y], i) => {
            const q = eIO(ip(t, tap3 + 0.25 + i * 0.12, tap3 + 0.9 + i * 0.12));
            if (q <= 0 || q >= 1) return null;
            const x0 = 180, y0 = 400, cx = (x0 + x) / 2, cy = Math.min(y0, y) - 90;
            const px = (1 - q) ** 2 * x0 + 2 * (1 - q) * q * cx + q * q * x, py = (1 - q) ** 2 * y0 + 2 * (1 - q) * q * cy + q * q * (y - 30);
            const vx = 2 * (1 - q) * (cx - x0) + 2 * q * (x - cx), vy = 2 * (1 - q) * (cy - y0) + 2 * q * (y - 30 - cy);
            return <div key={i} style={S({ left: px, top: py })}><Avion rot={(Math.atan2(vy, vx) * 180) / Math.PI + 20} /></div>;
          })}
        </Mundo>
      </>
    );
    textos = (
      <>
        <Golpe t={t} desde={a3 + 0.05} hasta={telIn3} texto="¿CUÁNTO TE DEBEN?" top={52} size={34} color={NOCHE} fondo={AMARILLO} rot={-2} sombra={MAGENTA} />
        <Chip t={t} desde={telIn3 + 0.1} hasta={tap3} texto="Lo ves todo" top={30} />
        <Chip t={t} desde={tap3} hasta={a4} texto="1 toque · WhatsApp" top={30} fondo={WA} color="#fff" />
      </>
    );
  }

  // ===== 4 · PODIO: el producto que más te deja se ilumina dorado → ranking real =====
  const suben = a4 + 0.15, gana = a4 + D4 * 0.42, telIn4 = a4 + D4 * 0.62;
  sonidos.push({ en: a4 - 0.05, sfx: "whoosh", vol: 0.55 }, ...[0, 1, 2].map((i) => ({ en: suben + i * 0.18, sfx: "thump", vol: 0.35 })), { en: suben + 0.4, sfx: "riser", vol: 0.35 },
    { en: gana - 0.03, sfx: "sello", vol: 0.55 }, { en: gana, sfx: "ding", vol: 0.5 }, { en: telIn4 - 0.05, sfx: "whoosh", vol: 0.55 }, { en: telIn4 + 0.35, sfx: "ding", vol: 0.35 });
  golpes.push([gana, 7]);
  if (escena === 4) {
    const c = camara(t, [
      ...latigo(a4, 180, 330, 1.1),
      { t: gana - 0.15, x: 180, y: 300, z: 1.5, r: -2, d: 0.25 },
      { t: gana + 0.4, x: 180, y: 320, z: 1.25, r: 1, d: 0.6 },
      { t: telIn4, x: 180, y: 320, z: 1.0, r: 0, d: 0.3 },
      { t: telIn4 + 0.4, x: 180, y: 260, z: 1.3, r: -1, d: 0.9 },
    ]);
    const dorado = entra((t - gana) / 0.25);
    const tel = entra((t - telIn4) / 0.3);
    const prods: [React.ReactNode, number, number, number][] = [[<Bolsita key="b" />, 92, 412, 1], [<Botella key="a" />, 180, 368, 0], [<Alfajor key="c" />, 268, 436, 2]];
    capa = (
      <>
        <FondoColor t={t} a={dorado > 0 ? "#3a2a00" : VIOLETA} b={dorado > 0 ? "#120900" : VIOLETA2} />
        <Mundo c={c}>
          {/* rayos dorados */}
          {dorado > 0 ? <div style={S({ left: 180 - 300, top: 300 - 300, width: 600, height: 600, borderRadius: "50%", background: `repeating-conic-gradient(from ${t * 30}deg, ${ORO}55 0 10deg, transparent 10deg 20deg)`, opacity: dorado * (1 - tel), maskImage: "radial-gradient(circle, #000 20%, transparent 65%)", WebkitMaskImage: "radial-gradient(circle, #000 20%, transparent 65%)" })} /> : null}
          {/* góndola de donde salen */}
          <div style={S({ left: 30, top: 150, width: 300, height: 12, background: "#8a94a8", opacity: 1 - tel })} />
          {/* podio */}
          <div style={S({ left: 0, top: 0, opacity: 1 - tel })}>
            {[[92, 412, 118, "#9aa3b5"], [180, 368, 162, ORO], [268, 436, 94, "#c98a4b"]].map(([x, y, h, col], i) => (
              <div key={i} style={S({ left: (x as number) - 42, top: y as number, width: 84, height: h as number, background: i === 1 ? (dorado > 0 ? ORO : "#9aa3b5") : (col as string), boxShadow: "inset 0 -10px 0 #0003, 0 10px 20px #0006", filter: dorado > 0 && i !== 1 ? "grayscale(1) brightness(.6)" : undefined })}>
                {i === 1 ? <div style={S({ left: 0, right: 0, top: 12, textAlign: "center", font: `800 30px ${DISP}`, color: "#7a5600" })}>★</div> : null}
              </div>
            ))}
            {prods.map(([p, x, y, i]) => {
              const sale = entra((t - suben - (i as number) * 0.18) / 0.3);
              const yy = lerp(150, y as number, sale) - Math.sin(sale * Math.PI) * 60 + (i === 0 && dorado > 0 ? -Math.abs(Math.sin(t * 6)) * 6 : 0);
              const gris = dorado > 0 && i !== 0;
              return <div key={i as number} style={S({ left: x as number, top: yy, transform: `scale(${i === 0 ? 1 + dorado * 0.35 : 1})`, filter: gris ? "grayscale(1) brightness(.55)" : i === 0 && dorado > 0 ? `drop-shadow(0 0 14px ${ORO})` : undefined })}>{p}</div>;
            })}
          </div>
          {tel > 0 ? (
            <div style={S({ left: 180, top: 320 + (1 - tel) * 420 })}>
              <Tel src="tomas/v8-12/app.mp4" r={Math.min(2.2, (t - telIn4) * 0.8)} w={176} alto={780 / 360}>
                {t > telIn4 + 0.3 ? <div style={S({ left: 4, top: 176 * (780 / 360) * 0.455, width: 168, height: 176 * (780 / 360) * 0.085, borderRadius: 10, border: `3px solid ${ORO}`, boxShadow: `0 0 16px ${ORO}`, opacity: 0.6 + 0.4 * Math.sin(t * 8) ** 2, transform: `scale(${sp(t - telIn4 - 0.3, 1.1)})` })} /> : null}
              </Tel>
            </div>
          ) : null}
        </Mundo>
      </>
    );
    textos = (
      <>
        <Chip t={t} desde={a4 + 0.1} hasta={gana} texto="¿Cuál te deja más?" top={40} fondo={BLANCO} color={NOCHE} />
        <Golpe t={t} desde={gana} hasta={telIn4} texto="ESE." top={50} size={64} color={NOCHE} fondo={ORO} rot={-4} sombra="#7a5600" />
        <Chip t={t} desde={telIn4 + 0.05} hasta={a5} texto="A la vista" top={30} fondo={ORO} color={NOCHE} />
      </>
    );
  }

  // ===== 5 · PLATA DORMIDA: cajas que roncan, se abren y la plata vuela a la caja =====
  const abre5 = a5 + D5 * 0.45;
  sonidos.push({ en: a5 - 0.05, sfx: "whoosh", vol: 0.55 }, ...[0, 0.7, 1.4].map((k) => ({ en: a5 + 0.1 + k, sfx: "viento", vol: 0.25 })), { en: abre5, sfx: "cajon", vol: 0.55 }, { en: abre5 + 0.05, sfx: "rattle", vol: 0.4 },
    ...Array.from({ length: 6 }, (_, i) => ({ en: abre5 + 0.2 + i * 0.12, sfx: "coins", vol: 0.22 })), { en: abre5 + 1.0, sfx: "caja", vol: 0.6 });
  golpes.push([abre5, 7], [abre5 + 1.0, 5]);
  if (escena === 5) {
    const abre = entra((t - abre5) / 0.25);
    const c = camara(t, [
      ...latigo(a5, 150, 300, 1.4, -1),
      { t: abre5 - 0.25, x: 150, y: 300, z: 1.6, r: 2, d: 0.3 },
      { t: abre5 + 0.05, x: 190, y: 360, z: 1.05, r: -2, d: 0.6 },
      { t: abre5 + 0.9, x: 240, y: 430, z: 1.35, r: 0, d: 0.35 },
    ]);
    const cajas: [number, number][] = [[80, 300], [160, 300], [120, 240], [240, 300], [200, 240]];
    capa = (
      <>
        <FondoColor t={t} a={abre > 0 ? MENTA : "#2b2f6b"} b={abre > 0 ? MENTA2 : "#0b0d26"} />
        <Mundo c={c}>
          <div style={S({ left: 20, top: 300, width: 290, height: 12, background: "#6c4a2a", boxShadow: "0 6px 0 #0005" })} />
          {cajas.map(([x, y], i) => <div key={i} style={S({ left: x, top: y })}><CajaCarton t={t} abre={abre} i={i} /></div>)}
          {/* ZZZ */}
          {abre < 1 ? Array.from({ length: 6 }, (_, i) => { const q = ((t - a5) * 0.8 + i / 6) % 1; const [x, y] = cajas[i % cajas.length]; return <div key={i} style={S({ left: x + 20 + q * 30, top: y - 70 - q * 60, font: `800 ${14 + q * 14}px ${DISP}`, color: "#cfd6ff", opacity: (1 - q) * (1 - abre) })}>z</div>; }) : null}
          <div style={S({ left: 260, top: 520, transform: `scale(${1 + Math.max(0, Math.exp(-6 * (t - abre5 - 1.0))) * 0.15 * (t > abre5 + 1.0 ? 1 : 0)})` })}><Caja t={t} escala={0.9} visor={t > abre5 + 1.0 ? "+$" : ""} /></div>
          {/* billetes que vuelan de las cajas a la caja registradora */}
          {abre > 0 ? Array.from({ length: 15 }, (_, i) => {
            const [x0, y0] = cajas[i % cajas.length];
            const q = eIO(ip(t, abre5 + 0.1 + i * 0.05, abre5 + 0.9 + i * 0.05));
            if (q <= 0 || q >= 1) return null;
            const x = lerp(x0, 260, q), y = lerp(y0 - 70, 470, q) - Math.sin(q * Math.PI) * 120;
            return <div key={i} style={S({ left: x, top: y })}><Billete w={40} rot={q * 720 + i * 25} /></div>;
          }) : null}
        </Mundo>
      </>
    );
    textos = (
      <>
        <Golpe t={t} desde={a5 + 0.05} hasta={abre5} texto="PLATA DORMIDA" top={52} size={40} color={BLANCO} fondo={VIOLETA} rot={-2} sombra="#000" />
        <Golpe t={t} desde={abre5} texto="¡A LA CAJA!" top={52} size={44} color={NOCHE} fondo={AMARILLO} rot={3} sombra={MENTA2} />
      </>
    );
  }

  // ===== 6 · PRECIO: la tarjeta golpea la pantalla =====
  const precio2 = a6 + D6 * 0.42;
  sonidos.push({ en: a6 - 0.05, sfx: "whoosh", vol: 0.6 }, { en: a6 + 0.02, sfx: "slam", vol: 0.75 }, { en: a6 + 0.25, sfx: "thump", vol: 0.4 }, { en: precio2, sfx: "ding", vol: 0.5 }, { en: precio2 + 0.4, sfx: "tic", vol: 0.35 }, { en: a6 + 0.5, sfx: "click", vol: 0.3 });
  golpes.push([a6 + 0.02, 12], [precio2, 4]);
  if (escena === 6) {
    const golpe = t - a6;
    const s = golpe < 0.12 ? 2.6 - golpe * 13.3 : 1 + Math.exp(-9 * (golpe - 0.12)) * Math.sin((golpe - 0.12) * 38) * 0.06;
    const c = camara(t, [{ t: -9, x: 180, y: 300, z: 1, r: 0 }, { t: a6 + 0.3, x: 180, y: 260, z: 1.06, r: -1, d: 2.4 }]);
    const l2 = sp(t - precio2, 1.1), l3 = sp(t - precio2 - 0.35, 1.1);
    capa = (
      <>
        <FondoColor t={t} a={AMARILLO} b="#FF9F1A" rayas="#0000000d" />
        {/* grietas del golpe */}
        <svg width={360} height={640} viewBox="0 0 360 640" style={{ position: "absolute", left: 0, top: 0, opacity: clamp(1 - (t - a6) * 0.5, 0.3, 1) }}>
          {Array.from({ length: 9 }, (_, i) => { const an = (i / 9) * Math.PI * 2 + 0.3; const L = 160 + rnd(i) * 120; return <polyline key={i} points={`180,250 ${180 + Math.cos(an) * L * 0.4 + 8},${250 + Math.sin(an) * L * 0.4} ${180 + Math.cos(an + 0.1) * L},${250 + Math.sin(an + 0.1) * L}`} stroke="#ffffffaa" strokeWidth={2} fill="none" />; })}
        </svg>
        <Mundo c={c}>
          <div style={S({ left: 26, top: 104, width: 308, height: 236, borderRadius: 24, background: BLANCO, boxShadow: `0 14px 0 ${NOCHE}, 0 30px 60px #0006`, transform: `scale(${s}) rotate(${-2 + Math.sin(t * 2) * 0.6}deg)` })}>
            <div style={S({ left: 0, right: 0, top: 18, textAlign: "center" })}><span style={{ position: "static", display: "inline-block", padding: "6px 18px", borderRadius: 999, background: MAGENTA, font: `800 30px ${DISP}`, color: "#fff" }}>7 días gratis</span></div>
            <div style={S({ left: 0, right: 0, top: 84, textAlign: "center", transform: `scale(${l2})` })}>
              <div style={{ position: "relative", font: `800 44px/1 ${DISP}`, color: NOCHE, letterSpacing: "-0.03em" }}>$12.900 <span style={{ position: "static", font: `800 20px ${DISP}` }}>por mes</span></div>
              <div style={{ position: "relative", marginTop: 6, font: `700 16px ${BODY}`, color: "#00995c" }}>para los primeros 100</div>
            </div>
            <div style={S({ left: 0, right: 0, top: 186, textAlign: "center", transform: `scale(${l3})`, font: `700 15px ${BODY}`, color: "#5a6075" })}>después $19.900 por mes</div>
          </div>
        </Mundo>
      </>
    );
  }

  // ===== 7 · CIERRE: botón de WhatsApp latiendo en el centro =====
  sonidos.push({ en: a7 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a7 + 0.05, sfx: "thump", vol: 0.5 }, ...Array.from({ length: 6 }, (_, i) => ({ en: a7 + 0.4 + i * 0.6, sfx: "tic", vol: 0.25 })));
  golpes.push([a7 + 0.05, 6]);
  if (escena === 7) {
    const c = camara(t, [...latigo(a7, 180, 300, 1.0), { t: a7 + 0.5, x: 180, y: 300, z: 1.08, r: 0, d: 2.0 }]);
    const s = sp(t - a7, 1.1);
    const late = 1 + 0.06 * Math.pow(Math.abs(Math.sin((t - a7) * Math.PI / 0.6)), 6);
    capa = (
      <>
        <FondoColor t={t} a="#0b5c3a" b="#021a10" />
        <Mundo c={c}>
          {[0, 1, 2].map((i) => { const q = ((t - a7) / 1.2 + i / 3) % 1; return <div key={i} style={S({ left: 180 - 150, top: 214 - 150, width: 300, height: 300, borderRadius: "50%", border: `3px solid ${WA}`, transform: `scale(${0.4 + q})`, opacity: (1 - q) * 0.7 })} />; })}
          <div style={S({ left: 0, right: 0, top: 46, textAlign: "center", opacity: entra((t - a7 - 0.2) / 0.3) })}>
            <span style={{ position: "static", font: `800 32px ${DISP}`, color: "#fff", letterSpacing: "-0.02em" }}>En <span style={{ position: "static", color: AMARILLO }}>Claro</span></span>
          </div>
          <div style={S({ left: 180 - 62, top: 214 - 62, width: 124, height: 124, borderRadius: 62, background: WA, boxShadow: "0 10px 0 #0a6b32, 0 0 50px #25d36699", transform: `scale(${s * late})`, display: "flex", alignItems: "center", justifyContent: "center" })}>
            <IconoWA size={74} />
          </div>
          <div style={S({ left: 0, right: 0, top: 296, textAlign: "center", transform: `scale(${sp(t - a7 - 0.25, 1.1)})` })}>
            <span style={{ position: "static", font: `800 42px ${DISP}`, color: "#fff", letterSpacing: "-0.01em", textShadow: "0 5px 0 #000a" }}>{TELEFONO}</span>
          </div>
        </Mundo>
      </>
    );
  }

  // barra fija de WhatsApp desde el precio hasta el final
  const barra = t >= a6 + 0.3 ? (
    <div style={S({ left: 34, right: 34, top: 420, height: 50, borderRadius: 25, background: WA, boxShadow: "0 6px 0 #0a6b32", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, transform: `translateY(${(1 - entra((t - a6 - 0.3) / 0.3)) * 120}px)` })}>
      <div style={{ position: "relative" }}><IconoWA size={30} /></div>
      <span style={{ position: "static", font: `800 24px ${DISP}`, color: "#fff" }}>{TELEFONO}</span>
    </div>
  ) : null;

  const tramo = tramoSub(t, T, d);
  const fondo = (
    <>
      {capa}
      {textos}
      {barra}
      <Subtitulo t={t} tramo={tramo} top={escena === 6 ? 378 : escena === 7 ? 366 : 440} />
      <div style={S({ inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, #0008 100%)" })} />
      {[0.02, a2, a3, a4, a5, a6, a7].map((x, i) => (t >= x && t < x + 0.14 ? <div key={i} style={S({ inset: 0, background: "#fff", opacity: (i === 0 ? 0.8 : 0.45) * (1 - (t - x) / 0.14) })} /> : null))}
    </>
  );
  const hs = temblor(t, golpes);
  return (
    <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos.filter((s) => s.en >= 0 && s.en < total)} ocultos={[]} fondo={fondo} frente={null}
      sobre={<><Voces carpeta="tt-17b" T={T} ids={IDS} fps={fps} /><Pulso fps={fps} fin={total} silencios={[]} vol={0.1} /></>} />
  );
};
