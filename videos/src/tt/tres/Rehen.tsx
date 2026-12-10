import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../../public/voces/tt-21/dialogo.json";
import { clamp } from "../../lib/anim";
import { BODY, DISP } from "../../lib/fuentes";
import { guionSchema } from "../../lib/guion";
import type { VideoProps } from "../../Video";
import { Marco, temblor } from "../../v6/comun";
import { entra, sp } from "../../v8/comun";
import { aGrabacion } from "../../fb/DemoFB";
import { Pulso, Voces, lineaDeVoz } from "../motion";
import { Chip, FondoColor, Golpe, Mundo, S, Subtitulo, Tel, camara, ip, latigo, lerp, rnd } from "../MiBarrio";
import { O, Tito } from "./personajes";

// TT-21 "Tu kiosco te tiene de rehén" (10/12/2026). Variante del TT-13 (cargar todo a la noche y no saber cuánto ganaste),
// contada como un secuestro de dibujo animado: el kiosco es el villano, la computadora lo ata con cables, le crece la barba,
// la milanesa se congela, el ticket de 3 metros no dice la ganancia. Truco: pantalla real de la app (tt-18). Guion: guiones/TT-21-KIOSCO-REHEN.md.

// La línea de la pareja ("¿Venís a comer?") va en globos de texto, sin voz: 1,7 s fijos.
const FR = { ...(dialogo.frases as Record<string, { dur: number }>), f3: { dur: 1.7 } };
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8"];
const AIRE: Record<string, number> = { f1: 0.15, f2: 0.12, f3: 0.12, f4: 0.12, f5: 0.45, f6: 0.15, f7: 0.15, f8: 0.1 };
const linea = () => lineaDeVoz(FR, IDS, AIRE, 0.2);
export const durTT21 = () => linea().fin + 1.2;
const g = guionSchema.parse({ id: "tt-21", titulo: "Tu kiosco te tiene de rehén", duracionSeg: 32, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const TXT: Record<string, string> = {
  f1: "¡Son las doce y cuarenta… y el kiosco no te suelta!",
  f2: "Código, precio, cantidad… código, precio, cantidad…",
  f3: "¿Venís a comer?",
  f4: "Lo peor no es la hora… es lo que pasa cuando terminás.",
  f5: "Te dice cuánto vendiste… ¿y cuánto ganaste? Ni idea.",
  f6: "Dos horas por noche: sesenta por mes… cinco días enteros de kiosco, regalados.",
  f7: "Ahora mirá: veinte segundos hablándole al celular… y sabés cuánto ganaste.",
  f8: "Mandáselo al que sigue cargando a medianoche. Comentá KIOSCO.",
};

const ROJO = "#FF2E3B", VERDE = "#16C172", AMARILLO = "#FFE21A", BLANCO = "#fff", NOCHE = "#0B1024";
const MARKER = `"Permanent Marker", ${BODY}`;
const fmtN = (n: number) => Math.round(n).toLocaleString("es-AR");

// ---------- piezas ----------
const Pj: React.FC<{ x: number; y: number; w: number; rot?: number; sx?: number; sy?: number; children: React.ReactElement<{ style?: React.CSSProperties }> }> = ({ x, y, w, rot = 0, sx = 1, sy = 1, children }) => (
  <div style={S({ left: x - w / 2, top: y - w * 1.55, width: w, height: w * 1.6, transformOrigin: "50% 97%", transform: `rotate(${rot}deg) scale(${sx}, ${sy})` })}>
    {React.cloneElement(children, { style: { width: w, height: w * 1.6 } })}
  </div>
);

/** El kiosco villano: reloj 00:47 arriba, toldo-cejas, ojos en la vidriera, persiana-boca con dientes. */
const KioscoVillano: React.FC<{ t: number; w: number; boca?: number; hora?: string }> = ({ t, w, boca = 0.5, hora = "00:47" }) => {
  const m = 0.5 + 0.5 * Math.sin(t * 7);
  const persiana = 150 + (boca * 0.6 + m * 0.25) * 30;
  return (
    <svg viewBox="0 0 240 300" width={w} height={(w * 300) / 240} style={{ overflow: "visible" }}>
      <rect x={14} y={60} width={212} height={236} fill="#3A3346" stroke={O} strokeWidth={5} />
      <rect x={70} y={6} width={100} height={42} rx={6} fill="#120A0A" stroke={O} strokeWidth={5} />
      <text x={120} y={38} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={30} fill="#FF3B3B" opacity={0.75 + 0.25 * Math.sin(t * 9)}>{hora}</text>
      <rect x={30} y={120} width={180} height={150} fill="#7CFFB2" stroke={O} strokeWidth={5} />
      <rect x={30} y={120} width={180} height={150} fill="url(#brilloRehen)" />
      <defs>
        <radialGradient id="brilloRehen" cx="0.6" cy="0.8" r="0.7">
          <stop offset="0" stopColor="#d9fff0" stopOpacity={0.9} />
          <stop offset="1" stopColor="#0f5f3a" stopOpacity={0.6} />
        </radialGradient>
      </defs>
      <g fill="#0b1a12">
        <circle cx={100} cy={220} r={16} />
        <rect x={82} y={236} width={36} height={40} rx={10} />
        <rect x={136} y={210} width={44} height={32} rx={3} />
        <rect x={152} y={242} width={12} height={20} />
      </g>
      {[0, 1].map((i) => <path key={i} d={`M150 ${236 + i * 12} Q130 ${225 + Math.sin(t * 6 + i) * 8} 112 ${246 + i * 8}`} stroke="#0b1a12" strokeWidth={5} fill="none" />)}
      <rect x={30} y={120} width={180} height={persiana - 120} fill="#8C8F9C" stroke={O} strokeWidth={5} />
      {Array.from({ length: 6 }, (_, i) => <line key={i} x1={30} x2={210} y1={128 + i * 9} y2={128 + i * 9} stroke="#6E717E" strokeWidth={3} opacity={128 + i * 9 < persiana ? 1 : 0} />)}
      {Array.from({ length: 9 }, (_, i) => <polygon key={i} points={`${34 + i * 20},${persiana} ${44 + i * 20},${persiana + 14} ${54 + i * 20},${persiana}`} fill="#fff" stroke={O} strokeWidth={3} />)}
      {[80, 160].map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy={102} rx={30} ry={22} fill="#FFE21A" stroke={O} strokeWidth={5} />
          <circle cx={x + (i ? -6 : 6) + Math.sin(t * 2) * 4} cy={106} r={9} fill={O} />
        </g>
      ))}
      <path d={`M4 ${58 + Math.sin(t * 5) * 2} L116 92 L116 78 L8 44 Z`} fill="#C62828" stroke={O} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M236 ${58 + Math.sin(t * 5) * 2} L124 92 L124 78 L232 44 Z`} fill="#C62828" stroke={O} strokeWidth={5} strokeLinejoin="round" />
    </svg>
  );
};

const RelojPared: React.FC<{ t: number; r: number; vel?: number; hora?: string }> = ({ t, r, vel = 1, hora = "00:47" }) => (
  <div style={S({ left: -r, top: -r, width: 2 * r, height: 2 * r })}>
    <div style={S({ inset: 0, borderRadius: "50%", background: "#F7F1E3", border: `5px solid ${O}`, boxShadow: "0 6px 0 #0006" })} />
    {Array.from({ length: 12 }, (_, i) => <div key={i} style={S({ left: r - 2, top: 4, width: 4, height: 8, background: O, transformOrigin: `2px ${r - 4}px`, transform: `rotate(${i * 30}deg)` })} />)}
    <div style={S({ left: r - 3, top: r * 0.45, width: 6, height: r * 0.55, background: O, borderRadius: 3, transformOrigin: `3px ${r * 0.55}px`, transform: `rotate(${t * 40 * vel}deg)` })} />
    <div style={S({ left: r - 2, top: r * 0.2, width: 4, height: r * 0.8, background: ROJO, borderRadius: 2, transformOrigin: `2px ${r * 0.8}px`, transform: `rotate(${t * 480 * vel}deg)` })} />
    <div style={S({ left: 0, right: 0, top: r * 2 + 4, textAlign: "center", font: `900 ${r * 0.5}px ${DISP}`, color: ROJO, textShadow: `0 3px 0 ${O}` })}>{hora}</div>
  </div>
);

const Monitor: React.FC<{ t: number; w: number; brazos?: number; enojo?: number }> = ({ t, w, brazos = 0, enojo = 1 }) => {
  const h = w * 0.72;
  return (
    <div style={S({ left: -w / 2, top: -h, width: w, height: h + 30 })}>
      {brazos > 0 && [-1, 1].map((s) => (
        <div key={s} style={S({ left: s < 0 ? -26 : w - 4, top: h * 0.45 - brazos * 30, width: 30, height: 8, background: "#2B2F3A", border: `3px solid ${O}`, borderRadius: 4, transform: `rotate(${s * -50 * brazos}deg)`, transformOrigin: s < 0 ? "100% 50%" : "0 50%" })} />
      ))}
      <div style={S({ left: 0, top: brazos * -10, width: w, height: h, borderRadius: 10, background: "#2B2F3A", border: `5px solid ${O}` })}>
        <div style={S({ left: 7, top: 7, right: 7, bottom: 7, borderRadius: 5, background: "#0E2A5C", overflow: "hidden" })}>
          {Array.from({ length: 7 }, (_, i) => <div key={i} style={S({ left: 6, top: 6 + ((i * 9 + t * 60) % 70), width: 20 + rnd(i + Math.floor(t * 4)) * (w * 0.5), height: 4, background: "#5FA8FF", opacity: 0.5 })} />)}
          {[0.3, 0.7].map((x, i) => (
            <div key={i} style={S({ left: w * x - 22, top: h * 0.26, width: 30, height: 18, borderRadius: "50%", background: AMARILLO, border: `3px solid ${O}` })}>
              <div style={S({ left: 9 + Math.sin(t * 3) * 3, top: 3, width: 9, height: 9, borderRadius: "50%", background: O })} />
            </div>
          ))}
          {enojo > 0 && [0.3, 0.7].map((x, i) => <div key={i} style={S({ left: w * x - 24, top: h * 0.16, width: 34, height: 6, background: ROJO, transform: `rotate(${(i ? -1 : 1) * 22 * enojo}deg)` })} />)}
          <div style={S({ left: w * 0.32, top: h * 0.6, width: w * 0.3, height: 8, borderRadius: 4, background: AMARILLO, transform: `scaleY(${brazos > 0 ? -1 : 1})` })} />
        </div>
      </div>
      <div style={S({ left: w / 2 - 10, top: h, width: 20, height: 18, background: "#2B2F3A", border: `3px solid ${O}` })} />
      <div style={S({ left: w / 2 - 34, top: h + 14, width: 68, height: 10, borderRadius: 5, background: "#2B2F3A", border: `3px solid ${O}` })} />
    </div>
  );
};

const CodigoBarras: React.FC<{ w?: number; rot?: number }> = ({ w = 40, rot = 0 }) => (
  <div style={S({ left: -w / 2, top: -w * 0.35, width: w, height: w * 0.7, background: "#fff", border: `2px solid ${O}`, borderRadius: 3, transform: `rotate(${rot}deg)`, padding: 3 })}>
    {Array.from({ length: 14 }, (_, i) => <div key={i} style={S({ left: 4 + i * (w - 8) / 14, top: 4, width: i % 3 === 0 ? 2.5 : 1.2, height: w * 0.45, background: O })} />)}
  </div>
);

const Milanesa: React.FC<{ t: number; frio: number; humo: number }> = ({ t, frio, humo }) => (
  <div style={S({ left: -90, top: -50, width: 180, height: 100 })}>
    <div style={S({ left: 0, top: 22, width: 180, height: 70, borderRadius: "50%", background: "#F7F7F7", border: `4px solid ${O}` })} />
    <div style={S({ left: 30, top: 32, width: 120, height: 46, borderRadius: "44% 56% 50% 50%", background: "#D9902E", border: `4px solid ${O}`, boxShadow: "inset -8px -6px 0 #B06A18" })} />
    <div style={S({ left: 120, top: 40, width: 26, height: 26, borderRadius: "50%", background: "#F4E04D", border: `3px solid ${O}` })} />
    {humo > 0 && [0, 1, 2].map((i) => {
      const q = ((t * 0.9 + i / 3) % 1);
      return <div key={i} style={S({ left: 60 + i * 26 + Math.sin(t * 4 + i) * 8, top: 10 - q * 70, width: 14, height: 34, borderRadius: 10, border: "4px solid #ffffff", borderLeftColor: "transparent", borderBottomColor: "transparent", opacity: (1 - q) * 0.8 * humo })} />;
    })}
    {frio > 0 && (
      <>
        <div style={S({ left: 26, top: 28, width: 128, height: 54, borderRadius: "44% 56% 50% 50%", background: "#BFE9FF", opacity: 0.75 * frio })} />
        {Array.from({ length: 7 }, (_, i) => <div key={i} style={S({ left: 34 + i * 17, top: 72, width: 0, height: 0, borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: `${14 * frio}px solid #DFF5FF` })} />)}
        {Array.from({ length: 10 }, (_, i) => <div key={i} style={S({ left: rnd(i) * 180, top: ((t * 40 + rnd(i + 3) * 120) % 120) - 30, font: "16px sans-serif", color: "#E6F7FF", opacity: frio })}>✻</div>)}
      </>
    )}
  </div>
);

const Silueta: React.FC<{ w: number; color?: string }> = ({ w, color = "#05060c" }) => (
  <div style={S({ left: -w / 2, top: -w * 1.3, width: w, height: w * 1.3 })}>
    <div style={S({ left: w * 0.28, top: 0, width: w * 0.44, height: w * 0.48, borderRadius: "50%", background: color })} />
    <div style={S({ left: 0, top: w * 0.46, width: w, height: w * 0.9, borderRadius: `${w * 0.4}px ${w * 0.4}px 0 0`, background: color })} />
  </div>
);

const Cables: React.FC<{ t: number; cortado: number }> = ({ t, cortado }) => (
  <svg width={360} height={640} viewBox="0 0 360 640" style={{ left: 0, top: 0, overflow: "visible" }}>
    {[0, 1, 2, 3].map((i) => {
      const y0 = 360 + i * 12, yt = 380 + i * 14;
      const w = Math.sin(t * 4 + i * 1.7) * 18;
      const d = `M300 ${y0} C${270 + w} ${y0 - 60 - i * 10}, ${230 - w} ${yt + 40}, ${190 + w * 0.3} ${yt}`;
      const col = ["#3A3F55", "#C62828", "#4B5563", "#1F6FB2"][i];
      return (
        <g key={i} opacity={1 - cortado} fill="none" strokeLinecap="round" transform={cortado > 0 ? `translate(${(i % 2 ? 1 : -1) * cortado * 80} ${cortado * 120}) rotate(${cortado * (i % 2 ? 40 : -40)} 250 400)` : undefined}>
          <path d={d} stroke={O} strokeWidth={14} />
          <path d={d} stroke={col} strokeWidth={8} />
        </g>
      );
    })}
  </svg>
);

const Pieza: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>;

function tramoSub(t: number, T: Record<string, number>, d: (id: string) => number) {
  for (const id of IDS.filter((x) => x !== "f3")) {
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

/** El cuarto de atrás del kiosco: pared, reloj, calendario, escritorio, computadora y Tito atado. */
const Cuarto: React.FC<{ t: number; barba: number; tecla?: number; hojas?: number; expr?: "manija" | "panico" | "aplastado"; cortado?: number; titoVuela?: number; brazos?: number; enojo?: number; reloj?: number }> = ({ t, barba, tecla = 0, hojas = 0, expr = "panico", cortado = 0, titoVuela = 0, brazos = 0, enojo = 1, reloj = 1 }) => (
  <>
    <div style={S({ left: -200, top: -200, width: 760, height: 1040, background: "linear-gradient(#1E2440, #141830)" })} />
    <div style={S({ left: -200, top: 470, width: 760, height: 400, background: "#0B0E1C" })} />
    <div style={S({ left: 60, top: 214 })}><RelojPared t={t} r={30} vel={reloj} /></div>
    <div style={S({ left: 266, top: 176, width: 70, height: 82, background: "#fff", border: `4px solid ${O}`, borderRadius: 4 })}>
      <div style={S({ left: 0, right: 0, top: 0, height: 20, background: ROJO, font: `900 13px/20px ${DISP}`, color: "#fff", textAlign: "center" })}>DIC</div>
      <div style={S({ left: 0, right: 0, top: 22, textAlign: "center", font: `900 40px ${DISP}`, color: O })}>{10 + Math.floor(hojas)}</div>
    </div>
    {hojas > 0 && Array.from({ length: Math.floor(hojas) }, (_, i) => {
      const q = clamp(hojas - i, 0, 1.6);
      return <div key={i} style={S({ left: 266 + q * 60, top: 196 + q * 120, width: 60, height: 50, background: "#fff", border: `3px solid ${O}`, transform: `rotate(${q * 200}deg)`, opacity: Math.max(0, 1 - q / 1.6) })} />;
    })}
    <svg width={80} height={80} viewBox="0 0 80 80" style={{ left: 0, top: 0, opacity: clamp(barba * 1.5, 0, 1) }}>
      {[0, 20, 40, 60].map((r) => <path key={r} d={`M0 ${r + 8} Q${r / 2 + 6} ${r / 2 + 6} ${r + 8} 0`} stroke="#ffffff66" strokeWidth={2} fill="none" />)}
      <line x1={0} y1={0} x2={70} y2={70} stroke="#ffffff66" strokeWidth={2} />
    </svg>
    <div style={S({ left: 0, top: 0, transform: `translate(${titoVuela * -40}px, ${-Math.sin(clamp(titoVuela, 0, 1) * Math.PI) * 260 - titoVuela * 10}px) rotate(${titoVuela * -340}deg)`, transformOrigin: "140px 380px" })}>
      <Pj x={140} y={500} w={170}><Tito expr={expr} t={t} atado={titoVuela === 0} barba={barba} cajas={false} /></Pj>
    </div>
    <Cables t={t} cortado={cortado} />
    <div style={S({ left: 20, top: 420, width: 320, height: 26, background: "#6B4A2E", border: `4px solid ${O}`, borderRadius: 4 })} />
    <div style={S({ left: 40, top: 446, width: 14, height: 80, background: "#4A321E", border: `3px solid ${O}` })} />
    <div style={S({ left: 306, top: 446, width: 14, height: 80, background: "#4A321E", border: `3px solid ${O}` })} />
    <div style={S({ left: 270, top: 400 })}><Monitor t={t} w={120} brazos={brazos} enojo={enojo} /></div>
    <div style={S({ left: 120, top: 404, width: 110, height: 16, background: "#D9D9E3", border: `3px solid ${O}`, borderRadius: 3, transformOrigin: "50% 50%", transform: `scaleX(${1 + tecla * 0.9 + Math.max(0, Math.sin(t * 7)) * tecla * 0.4})` })}>
      {Array.from({ length: 9 }, (_, i) => <div key={i} style={S({ left: 4 + i * 11.5, top: 3, width: 8, height: 7, background: "#fff", border: "1px solid #888", transform: `translateY(${Math.sin(t * 30 + i) > 0.6 ? 2 : 0}px)` })} />)}
    </div>
  </>
);

export const Rehen: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, fin, d } = linea();
  const total = fin + 1.2;
  const A = IDS.map((id) => T[id] - 0.1);
  const [, a2, a3, a4, a5, a6, a7, a8] = A;
  const D = (n: number) => d(`f${n}`);
  const loop = total - 0.75;
  const escena = t < a2 ? 1 : t < a3 ? 2 : t < a4 ? 3 : t < a5 ? 4 : t < a6 ? 5 : t < a7 ? 6 : t < a8 ? 7 : t < loop ? 8 : 9;
  const sonidos: { en: number; sfx: string; vol?: number }[] = [];
  const golpes: [number, number][] = [];
  let capa: React.ReactNode = null;
  let textos: React.ReactNode = null;
  let subTop = 456;

  const contador = (tt: number) => (tt < a2 ? lerp(1203, 1847, ip(tt, 0, a2)) : 1847 + (tt - a2) * 140);
  const ContadorChip = (k: number) => (
    <div style={S({ left: 0, right: 0, top: 124, textAlign: "center", opacity: k })}>
      <span style={{ position: "static", display: "inline-block", padding: "5px 14px", borderRadius: 10, background: "#000c", border: `2px solid ${ROJO}`, font: `800 17px ${BODY}`, color: BLANCO }}>
        PRODUCTOS CARGADOS: <span style={{ position: "static", color: ROJO, fontWeight: 900 }}>{fmtN(contador(t))}</span>
      </span>
    </div>
  );

  // ===== 1 · GANCHO: el kiosco villano y adentro Tito atado =====
  const dentro1 = T.f1 + D(1) * 0.45;
  sonidos.push({ en: 0, sfx: "slam", vol: 0.8 }, { en: 0.02, sfx: "metal", vol: 0.5 }, ...[0.25, 0.45, 0.65, 0.85, 1.05].map((en) => ({ en, sfx: "beep", vol: 0.3 })), { en: dentro1 - 0.08, sfx: "whoosh", vol: 0.6 }, { en: dentro1, sfx: "glitch", vol: 0.45 });
  golpes.push([0.01, 12], [dentro1, 5]);
  const exterior = (k: number, hora = "00:47") => (
    <>
      <div style={S({ left: -200, top: -200, width: 760, height: 1040, background: `linear-gradient(${NOCHE}, #24204a)` })} />
      {Array.from({ length: 16 }, (_, i) => <div key={i} style={S({ left: rnd(i) * 360, top: rnd(i + 9) * 220, width: 3, height: 3, borderRadius: 2, background: "#fff", opacity: 0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i)) })} />)}
      <div style={S({ left: 290, top: 70, width: 44, height: 44, borderRadius: "50%", background: "#FFF3C4", boxShadow: "0 0 30px #fff3c4" })} />
      <div style={S({ left: -200, top: 470, width: 760, height: 400, background: "#151320", borderTop: `5px solid ${O}` })} />
      <div style={S({ left: 180 - 130, top: 146 + k })}><KioscoVillano t={t} w={260} boca={0.5 + 0.5 * Math.sin(t * 3)} hora={hora} /></div>
    </>
  );
  if (escena === 1) {
    const afuera = t < dentro1;
    const c = afuera
      ? camara(t, [{ t: -9, x: 180, y: 300, z: 1.35, r: -3 }, { t: 0.3, x: 180, y: 320, z: 1.05, r: 0, d: 0.45 }, { t: dentro1 - 0.3, x: 180, y: 400, z: 3.2, r: 0, d: 0.3 }])
      : camara(t, [{ t: -9, x: 180, y: 330, z: 1.6, r: 6 }, { t: dentro1, x: 180, y: 330, z: 1.05, r: 0, d: 0.35 }]);
    capa = (
      <>
        <Mundo c={c}>{afuera ? exterior(0) : <Cuarto t={t} barba={0} />}</Mundo>
        {!afuera && ContadorChip(entra((t - dentro1) / 0.2))}
      </>
    );
    textos = <Golpe t={t} desde={-0.1} texto={<>TU KIOSCO TE<br />TIENE DE REHÉN</>} top={30} size={44} color={AMARILLO} sombra={O} />;
  }

  // ===== 2 · "Código, precio, cantidad": lluvia de códigos, teclado acordeón, barba al piso =====
  const bips2 = Array.from({ length: 14 }, (_, i) => a2 + 0.1 + i * (D(2) / 14));
  sonidos.push({ en: a2 - 0.05, sfx: "whoosh", vol: 0.45 }, ...bips2.map((en, i) => ({ en, sfx: i % 2 ? "click" : "beep", vol: 0.28 })));
  if (escena === 2) {
    const k = ip(t, a2, a3);
    const c = camara(t, [...latigo(a2, 180, 330, 1.15), ...Array.from({ length: 6 }, (_, i) => ({ t: a2 + 0.25 + (i * D(2)) / 6, x: 160 + (i % 2 ? 22 : -18), y: 330 + ((i % 3) - 1) * 18, z: 1.2 + (i % 2) * 0.3 + i * 0.03, r: i % 2 ? 4 : -4, d: 0.2 }))]);
    capa = (
      <>
        <Mundo c={c}>
          <Cuarto t={t} barba={k * 0.55} tecla={k} hojas={k * 4} />
          {Array.from({ length: 18 }, (_, i) => {
            const y = ((t - a2) * (220 + rnd(i) * 160) + rnd(i + 4) * 500) % 560 - 60;
            return <div key={i} style={S({ left: 10 + rnd(i + 1) * 340, top: y })}><CodigoBarras w={36 + rnd(i) * 14} rot={(t * 90 + i * 40) % 360} /></div>;
          })}
          <div style={S({ left: 300, top: 300, width: 220, height: 3, background: ROJO, boxShadow: `0 0 10px ${ROJO}`, transformOrigin: "0 50%", transform: `rotate(${150 + Math.sin(t * 20) * 25}deg)`, opacity: Math.sin(t * 40) > 0 ? 1 : 0.3 })} />
        </Mundo>
        {ContadorChip(1)}
      </>
    );
  }

  // ===== 3 · "¿Venís a comer?": la puerta, la silueta, la milanesa humeando =====
  const no3 = a3 + 0.85;
  sonidos.push({ en: a3 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a3 + 0.02, sfx: "cajon", vol: 0.45 }, { en: a3 + 0.3, sfx: "click", vol: 0.5 }, { en: no3 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: no3, sfx: "thump", vol: 0.5 });
  golpes.push([no3, 6]);
  if (escena === 3) {
    const globo = (texto: string, desde: number, x: number, y: number, cola: number, color = BLANCO) => (
      <div style={S({ left: x, top: y, transform: `scale(${sp(t - desde, 1.2, 18, 0.45)}) rotate(${cola * -3}deg)`, transformOrigin: `${cola < 0 ? "20%" : "80%"} 100%` })}>
        <div style={S({ left: 0, top: 0, padding: "8px 14px", borderRadius: 18, background: color, border: `4px solid ${O}`, font: `900 24px ${DISP}`, color: O, whiteSpace: "nowrap", boxShadow: "0 6px 0 #0006" })}>{texto}</div>
        <div style={S({ left: cola < 0 ? 22 : 130, top: 46, width: 0, height: 0, borderLeft: "10px solid transparent", borderRight: "10px solid transparent", borderTop: `18px solid ${O}` })} />
      </div>
    );
    if (t < no3) {
      const c = camara(t, [...latigo(a3, 120, 320, 1.1, -1), { t: a3 + 0.3, x: 130, y: 320, z: 1.2, r: 0, d: 0.6 }]);
      const abre = entra((t - a3) / 0.3);
      capa = (
        <Mundo c={c}>
          <div style={S({ left: -200, top: -200, width: 760, height: 1040, background: "#141830" })} />
          <div style={S({ left: 50, top: 140, width: 150, height: 330, background: "linear-gradient(#FFE6A8, #FFB347)", border: `6px solid ${O}` })}>
            <div style={S({ left: 75, top: 330, width: 0, height: 0 })}><Silueta w={118} /></div>
          </div>
          <div style={S({ left: 50, top: 140, width: 150, height: 330, background: "#5A3A22", border: `6px solid ${O}`, transformOrigin: "0 50%", transform: `perspective(400px) rotateY(${-abre * 70}deg)` })} />
          <div style={S({ left: -200, top: 470, width: 760, height: 300, background: "#0B0E1C" })} />
          {t > a3 + 0.3 && globo("¿Venís a comer?", a3 + 0.3, 30, 110, -1)}
        </Mundo>
      );
    } else {
      const c = camara(t, [...latigo(no3, 150, 330, 1.35), { t: no3 + 0.3, x: 150, y: 320, z: 1.45, r: 0, d: 0.6 }]);
      capa = (
        <Mundo c={c}>
          <Cuarto t={t} barba={0.58} tecla={1} hojas={4} />
          <div style={S({ left: 0, top: 0, transform: `translateX(${Math.sin(t * 40) * 4}px)` })}>{globo("¡NO PUEDO!", no3 + 0.05, 52, 170, 1, "#FFE0E0")}</div>
        </Mundo>
      );
    }
  }

  // ===== 4 · La milanesa se congela · ENTER gigante =====
  const b4 = a4 + D(4) * 0.5, enter = b4 + D(4) * 0.38;
  sonidos.push({ en: a4 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a4 + 0.3, sfx: "viento", vol: 0.5 }, { en: a4 + 0.9, sfx: "sello", vol: 0.5 }, { en: b4 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: enter, sfx: "slam", vol: 0.9 });
  golpes.push([enter, 12]);
  if (escena === 4) {
    if (t < b4) {
      const c = camara(t, [...latigo(a4, 180, 320, 1.25), { t: a4 + 0.3, x: 180, y: 330, z: 1.45, r: 0, d: D(4) * 0.5 }]);
      const frio = ip(t, a4 + 0.2, a4 + 0.9);
      capa = (
        <Mundo c={c}>
          <div style={S({ left: -200, top: -200, width: 760, height: 1040, background: "linear-gradient(#2a1d12, #120c08)" })} />
          <div style={S({ left: -40, top: 330, width: 440, height: 200, background: "#7A4E2D", borderTop: `6px solid ${O}` })} />
          <div style={S({ left: 180, top: 330 })}><Milanesa t={t} frio={frio} humo={1 - frio} /></div>
          {t > a4 + 0.9 && <div style={S({ left: 160, top: 236, padding: "2px 12px", border: `4px solid #5FC8FF`, borderRadius: 8, font: `30px ${MARKER}`, color: "#5FC8FF", background: "#ffffffcc", transform: `rotate(-12deg) scale(${sp(t - a4 - 0.9, 1.3, 20, 0.4) * (t - a4 - 0.9 < 0.08 ? 1.8 - (t - a4 - 0.9) * 10 : 1)})` })}>FRÍA</div>}
          <div style={S({ inset: -200, background: "#9fdcff", opacity: frio * 0.18 })} />
        </Mundo>
      );
    } else {
      const c = camara(t, [...latigo(b4, 170, 300, 1.5, -1), { t: enter, x: 180, y: 400, z: 1.9, r: -5, d: 0.15 }, { t: enter + 0.2, x: 180, y: 380, z: 1.6, r: 2, d: 0.3 }]);
      const ek = t >= enter ? sp(t - enter, 1.15, 20, 0.4) : 0;
      capa = (
        <Mundo c={c}>
          <Cuarto t={t} barba={0.62} tecla={1} hojas={4} />
          {t >= enter - 0.25 && (
            <div style={S({ left: 180 - 70, top: 330, width: 140, height: 80, borderRadius: 12, background: "#F1F1F6", border: `5px solid ${O}`, boxShadow: `0 ${t >= enter ? 4 : 12}px 0 #888`, font: `900 34px/72px ${DISP}`, color: O, textAlign: "center", transform: `scale(${t < enter ? lerp(2.4, 1.3, ip(t, enter - 0.25, enter)) : 1.3 * ek}) rotate(-6deg)` })}>ENTER</div>
          )}
        </Mundo>
      );
    }
  }

  // ===== 5 · El ticket de tres metros: "VENDISTE $120.000"… ¿GANANCIA? =====
  const ni = a5 + D(5) * 0.82;
  sonidos.push({ en: a5 - 0.05, sfx: "whoosh", vol: 0.45 }, ...Array.from({ length: 8 }, (_, i) => ({ en: a5 + 0.1 + i * 0.28, sfx: "papel", vol: 0.3 })), { en: ni, sfx: "glitch", vol: 0.5 }, { en: ni + 0.05, sfx: "thump", vol: 0.4 });
  golpes.push([ni, 4]);
  if (escena === 5) {
    const largo = lerp(40, 1100, entra((t - a5) / (D(5) * 0.75)));
    const arriba = t >= ni;
    const c = arriba
      ? camara(t, [{ t: -9, x: 180, y: 700, z: 1.2, r: 0 }, { t: ni, x: 200, y: 300, z: 1.35, r: 3, d: 0.25 }])
      : camara(t, [...latigo(a5, 200, 330, 1.2), { t: a5 + 0.35, x: 200, y: 340, z: 1.2, r: 0, d: 0.3 }, { t: a5 + D(5) * 0.35, x: 190, y: 700, z: 1.15, r: -2, d: D(5) * 0.45 }]);
    capa = (
      <Mundo c={c}>
        <Cuarto t={t} barba={0.7} hojas={4} brazos={arriba ? entra((t - ni) / 0.15) : 0} enojo={arriba ? 0 : 1} expr="panico" />
        <div style={S({ left: 230, top: 352, width: 86, height: largo, background: "#FFFDF4", border: `3px solid ${O}`, borderTop: "none", transformOrigin: "50% 0", transform: `rotate(${Math.sin(t * 2) * 2}deg)` })}>
          <div style={S({ left: 4, right: 4, top: 14, textAlign: "center", font: `900 11px ${BODY}`, color: O })}>VENDISTE</div>
          <div style={S({ left: 0, right: 0, top: 30, textAlign: "center", font: `900 16px ${DISP}`, color: O })}>$120.000</div>
          {Array.from({ length: 40 }, (_, i) => (60 + i * 24 < largo - 60 ? <div key={i} style={S({ left: 8, top: 60 + i * 24, width: 30 + rnd(i) * 40, height: 4, background: "#bbb" })} /> : null))}
          {largo > 900 && <div style={S({ left: 0, right: 0, top: largo - 56, textAlign: "center", font: `900 12px ${BODY}`, color: ROJO })}>¿GANANCIA?<br /><span style={{ position: "static", font: `900 18px ${DISP}` }}>???</span></div>}
        </div>
        {arriba && <div style={S({ left: 270 - 60, top: 230, width: 120, textAlign: "center", font: `900 22px ${BODY}`, color: AMARILLO, textShadow: `0 3px 0 ${O}`, transform: `scale(${sp(t - ni, 1.2)}) rotate(${Math.sin(t * 9) * 6}deg)` })}>¯\_(ツ)_/¯</div>}
      </Mundo>
    );
    textos = arriba ? <Golpe t={t} desde={ni} texto="NI IDEA" top={60} size={72} color={ROJO} sombra={O} rot={-4} /> : null;
  }

  // ===== 6 · Dolor traducido: 2 h → 60 h → 5 días (soles y lunas sobre el kiosco) =====
  const p6a = a6 + D(6) * 0.3, p6b = a6 + D(6) * 0.62;
  const dias = Array.from({ length: 5 }, (_, i) => p6b + 0.1 + i * ((D(6) * 0.38 - 0.1) / 5));
  sonidos.push({ en: a6 + 0.05, sfx: "thump", vol: 0.5 }, { en: a6 + 0.1, sfx: "reloj", vol: 0.4 }, { en: p6a, sfx: "slam", vol: 0.5 }, { en: p6b, sfx: "slam", vol: 0.6 }, ...dias.map((en) => ({ en, sfx: "sello", vol: 0.4 })));
  golpes.push([a6 + 0.05, 5], [p6a, 5], [p6b, 8]);
  if (escena === 6) {
    const c = camara(t, [...latigo(a6, 180, 330, 1.0), { t: a6 + 0.4, x: 180, y: 330, z: 1.06, r: 0, d: D(6) }]);
    const ciclo = (t - a6) / D(6) * 5;
    const ang = (ciclo % 1) * Math.PI;
    const dia = Math.sin(ang) > 0 && Math.floor(ciclo * 2) % 2 === 0;
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -200, top: -200, width: 760, height: 1040, background: dia ? "linear-gradient(#5BB8FF, #BDE6FF)" : `linear-gradient(${NOCHE}, #24204a)` })} />
        <div style={S({ left: 180 + Math.cos(ang) * -170 - 26, top: 300 - Math.sin(ang) * 220 - 26, width: 52, height: 52, borderRadius: "50%", background: Math.floor(ciclo * 2) % 2 === 0 ? "#FFD34D" : "#FFF3C4", boxShadow: "0 0 30px #fff7" })} />
        <div style={S({ left: -200, top: 470, width: 760, height: 400, background: "#151320", borderTop: `5px solid ${O}` })} />
        <div style={S({ left: 180 - 110, top: 196 })}><KioscoVillano t={t} w={220} hora={["00:47", "01:30", "02:10"][Math.floor(t * 3) % 3]} /></div>
        <div style={S({ left: 40, top: 128, width: 280, height: 44, display: "flex", gap: 6 })}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={S({ left: i * 57, top: 0, width: 50, height: 44, background: "#fff", border: `3px solid ${O}`, borderRadius: 4, font: `900 20px/40px ${DISP}`, color: O, textAlign: "center" })}>
              {i + 1}
              {t >= dias[i] && <div style={S({ left: -4, top: -4, font: `900 46px/44px ${DISP}`, color: ROJO, width: 56, textAlign: "center", transform: `scale(${sp(t - dias[i], 1.3, 20, 0.4)})` })}>✕</div>}
            </div>
          ))}
        </div>
      </Mundo>
    );
    textos = (
      <>
        <Golpe t={t} desde={a6 + 0.05} hasta={p6a} texto="2 HORAS POR NOCHE" top={56} size={33} color={ROJO} sombra={O} />
        <Golpe t={t} desde={p6a} hasta={p6b} texto="60 HORAS POR MES" top={56} size={35} color={ROJO} sombra={O} />
        <Golpe t={t} desde={p6b} texto="5 DÍAS REGALADOS" top={56} size={36} color={ROJO} sombra={O} rot={-3} />
      </>
    );
  }

  // ===== 7 · Truco: tijera, sale volando, pantalla partida 2 HORAS vs 20 SEGUNDOS con la app real =====
  const corte = a7 + 0.32, parte = a7 + 0.75;
  sonidos.push({ en: a7 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: corte, sfx: "tijera", vol: 0.8 }, { en: corte + 0.05, sfx: "whoosh", vol: 0.5 }, { en: parte, sfx: "slam", vol: 0.5 }, { en: a7 + D(7) * 0.78, sfx: "ding", vol: 0.55 }, { en: a7 + D(7) * 0.8, sfx: "coins", vol: 0.35 });
  golpes.push([corte, 7], [parte, 5]);
  if (escena === 7) {
    if (t < parte) {
      const c = camara(t, [...latigo(a7, 180, 340, 1.2), { t: corte, x: 180, y: 300, z: 1.0, r: -3, d: 0.3 }]);
      const cierra = ip(t, a7 + 0.05, corte);
      capa = (
        <Mundo c={c}>
          <Cuarto t={t} barba={0.7} hojas={4} cortado={ip(t, corte, corte + 0.4)} titoVuela={ip(t, corte, parte + 0.3)} expr="manija" />
          {t < corte + 0.2 && [-1, 1].map((s) => (
            <div key={s} style={S({ left: 260, top: 390, width: 190, height: 26, borderRadius: "50% 8px 8px 50%", background: "linear-gradient(#f2f4f8, #9aa1b0)", border: `4px solid ${O}`, transformOrigin: "100% 50%", transform: `translateX(-170px) rotate(${s * (28 - cierra * 28)}deg)` })}>
              <div style={S({ left: 150, top: s < 0 ? -26 : 18, width: 48, height: 34, borderRadius: "50%", border: `8px solid ${ROJO}` })} />
            </div>
          ))}
        </Mundo>
      );
    } else {
      const r = aGrabacion(t, [[parte, 1.2], [a7 + D(7) * 0.62, 4.1], [a7 + D(7) * 0.76, 6.4]], 9.5);
      const kk = entra((t - parte) / 0.3);
      capa = (
        <>
          <div style={S({ inset: 0, background: O })} />
          <div style={S({ left: 8 - (1 - kk) * 200, top: 70, width: 168, height: 370, borderRadius: 16, overflow: "hidden", background: "linear-gradient(#3a0a10, #160407)", border: `4px solid ${ROJO}` })}>
            <div style={S({ left: 84, top: 150, transform: "scale(0.9)" })}><Monitor t={t} w={110} /></div>
            <div style={S({ left: 84, top: 240 })}><RelojPared t={t} r={30} vel={4} hora="" /></div>
            <div style={S({ left: 0, right: 0, top: 18, textAlign: "center", font: `900 30px ${DISP}`, color: ROJO })}>2 HORAS</div>
          </div>
          <div style={S({ left: 184 + (1 - kk) * 200, top: 70, width: 168, height: 370, borderRadius: 16, overflow: "hidden", background: "linear-gradient(#0d3a26, #041a10)", border: `4px solid ${VERDE}` })}>
            <div style={S({ left: 84, top: 212 })}><Tel src="tomas/tt-18/app.mp4" r={r} w={128} alto={616 / 360} barra /></div>
            <div style={S({ left: 0, right: 0, top: 18, textAlign: "center", font: `900 26px ${DISP}`, color: VERDE })}>20 SEGUNDOS</div>
          </div>
        </>
      );
    }
  }

  // ===== 8 · Cierre: la cena con la familia, "¿A qué hora terminás vos?", comentá KIOSCO =====
  const cta = a8 + D(8) * 0.62;
  sonidos.push({ en: a8 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a8 + 0.05, sfx: "thump", vol: 0.4 }, { en: cta, sfx: "ding", vol: 0.5 }, ...Array.from({ length: 6 }, (_, i) => ({ en: cta + 0.12 + i * 0.07, sfx: "tic", vol: 0.25 })), { en: loop - 0.05, sfx: "whoosh", vol: 0.55 }, { en: loop, sfx: "slam", vol: 0.6 });
  golpes.push([a8 + 0.05, 4], [loop, 8]);
  if (escena === 8) {
    const c = camara(t, [...latigo(a8, 180, 320, 1.0), { t: a8 + 0.4, x: 180, y: 320, z: 1.08, r: 0, d: 3 }]);
    const tipeo = "KIOSCO".slice(0, Math.floor(clamp((t - cta - 0.1) / 0.42, 0, 1) * 6));
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -200, top: -200, width: 760, height: 1040, background: "radial-gradient(60% 45% at 50% 40%, #FFD9A0, #7A3E10)" })} />
        <div style={S({ left: 150, top: 60, width: 60, height: 40, borderRadius: "0 0 30px 30px", background: "#FFF3C4", boxShadow: "0 0 60px 30px #FFE9A8" })} />
        <Pj x={180} y={470} w={160} rot={Math.sin(t * 3) * 2}><Tito expr="manija" t={t} cajas={false} /></Pj>
        <div style={S({ left: -20, top: 390, width: 400, height: 260, background: "#C9773A", borderTop: `6px solid ${O}` })} />
        <div style={S({ left: 180, top: 420 })}><Milanesa t={t} frio={0} humo={1} /></div>
        <div style={S({ left: 50, top: 640 })}><Silueta w={120} color="#2a1405" /></div>
        <div style={S({ left: 310, top: 640 })}><Silueta w={90} color="#2a1405" /></div>
      </Mundo>
    );
    textos = (
      <>
        <Golpe t={t} desde={a8 + 0.05} hasta={cta} texto={<>¿A QUÉ HORA<br />TERMINÁS VOS?</>} top={40} size={44} color={AMARILLO} sombra={O} />
        {t >= cta && (
          <div style={S({ left: 30, right: 30, top: 40, height: 60, borderRadius: 30, background: BLANCO, border: `3px solid ${O}`, transform: `scale(${sp(t - cta, 1.1)})`, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", boxShadow: "0 8px 0 #0006" })}>
            <span style={{ position: "relative", font: `600 18px ${BODY}`, color: "#888" }}>Comentá:</span>
            <span style={{ position: "relative", font: `900 30px ${DISP}`, color: O }}>{tipeo}<span style={{ position: "relative", opacity: Math.sin(t * 12) > 0 ? 1 : 0, color: "#FE2C55" }}>|</span></span>
          </div>
        )}
        <Chip t={t} desde={a8 + D(8) + 0.1} hasta={999} texto="7 días gratis · $12.900 por mes" top={116} fondo={VERDE} color={BLANCO} size={17} />
      </>
    );
    subTop = 150;
  }

  // ===== 9 · Loop: vuelve al kiosco villano, igual que el cuadro 0 =====
  if (escena === 9) {
    const c = camara(t, [{ t: -9, x: 180, y: 300, z: 1.35, r: -3 }]);
    capa = <Mundo c={c}>{exterior(0)}</Mundo>;
    textos = <Golpe t={t} desde={loop} texto={<>TU KIOSCO TE<br />TIENE DE REHÉN</>} top={30} size={44} color={AMARILLO} sombra={O} />;
  }

  const tramo = tramoSub(t, T, d);
  const fondo = (
    <>
      {capa}
      {textos}
      <Subtitulo t={t} tramo={tramo} top={subTop} />
      <div style={S({ inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, #0009 100%)" })} />
      {[0.01, a2, a3, a4, a5, a6, a7, a8, loop].map((x, i) => (t >= x && t < x + 0.14 ? <div key={i} style={S({ inset: 0, background: "#fff", opacity: (i === 0 ? 0.7 : 0.4) * (1 - (t - x) / 0.14) })} /> : null))}
    </>
  );
  const hs = temblor(t, golpes);
  return (
    <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos.filter((s) => s.en >= 0 && s.en < total)} ocultos={[]} fondo={fondo} frente={null}
      sobre={<><Voces carpeta="tt-21" T={T} ids={IDS} fps={fps} /><Pulso fps={fps} fin={total} silencios={[[a6 - 0.45, a6]]} vol={0.1} /></>} />
  );
};

void Pieza;
void FondoColor;
