import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../../public/voces/tt-25/dialogo.json";
import { clamp } from "../../lib/anim";
import { BODY, DISP } from "../../lib/fuentes";
import { guionSchema } from "../../lib/guion";
import type { VideoProps } from "../../Video";
import { Marco, temblor } from "../../v6/comun";
import { entra, sp } from "../../v8/comun";
import { aGrabacion } from "../../fb/DemoFB";
import { Pulso, Voces, lineaDeVoz } from "../motion";
import { Chip, Golpe, Mundo, S, Subtitulo, Tel, camara, ip, latigo, lerp } from "../MiBarrio";
import { Nora, O, Ruben, Tito } from "./personajes";
import { Pj, Vecino } from "./TresKiosqueros";
import { Papelito } from "./Carteles";

// TT-25 "¿Quién se lleva cuánto?" (10/12/2026). H6 de guiones/TT-HUMOR-10-VIRALES.md (referencia #6: de cada $1.000, quién se lleva cuánto).
// Cumpleaños del kiosco: la venta de $1.000 es una torta y cada invitado se lleva su porción (preventista, alquiler, luz, tarjeta, fiado).
// A Tito le queda una miga y se la roba una polilla. Nora corta distinto: ranking real de Precios (tomas/v8-12).
// Porciones "más o menos, en un kiosco de barrio": no se muestran porcentajes. Guion: guiones/TT-25-QUIEN-SE-LLEVA.md. Voces: guiones/dialogos/tt-25.json.

const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9", "f10", "f11"];
const AIRE: Record<string, number> = { f1: 0.2, f2: 0.1, f3: 0.12, f4: 0.12, f5: 0.12, f6: 0.2, f7: 0.15, f8: 0.4, f9: 0.3, f10: 0.15, f11: 0.1 };
const linea = () => lineaDeVoz(FR, IDS, AIRE, 0.2);
export const durTT25 = () => linea().fin + 1.2;
const g = guionSchema.parse({ id: "tt-25", titulo: "¿Quién se lleva cuánto?", duracionSeg: 40, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const TXT: Record<string, string> = {
  f1: "De cada mil pesos que vende un kiosco… ¿quién se lleva cuánto?",
  f2: "¡Llegó la torta! ¡Mil pesos de venta, a repartir!",
  f3: "Primero el preventista, que se lleva la porción más grande.",
  f4: "Después el alquiler, la luz… y la tarjeta, que muerde.",
  f5: "¡Y una porcioncita para el Tano, otra para la Marta, anotalo en el cuaderno!",
  f6: "¿Y para el dueño?",
  f7: "¿Esto? ¿Esto es lo mío?",
  f8: "Y ni la miga le dejaron.",
  f9: "Yo corto distinto: la app me dice qué producto me deja porción grande, y cuál me deja miga.",
  f10: "No importa cuánto vendés: importa cuánto te queda de cada venta.",
  f11: "¿Cuánto te queda a vos de cada mil pesos? Contalo en los comentarios.",
};

const ROJO = "#E5262F", VERDE = "#16C172", AMARILLO = "#FFE21A", BLANCO = "#fff", ROSA = "#F7B6C8", VIOLETA = "#6C4AB6";

// ---------- la torta-billete ----------
type Porcion = { id: string; a: number; b: number; color: string; nombre: string };
const PORCIONES: Porcion[] = [
  { id: "prev", a: 0, b: 0.68, color: "#3A7BD5", nombre: "PREVENTISTA" },
  { id: "alq", a: 0.68, b: 0.77, color: "#8E5BD8", nombre: "ALQUILER" },
  { id: "luz", a: 0.77, b: 0.82, color: "#F5A623", nombre: "LUZ" },
  { id: "tar", a: 0.82, b: 0.86, color: "#E05A8A", nombre: "TARJETA" },
  { id: "tano", a: 0.86, b: 0.91, color: "#E5262F", nombre: "FIADO" },
  { id: "marta", a: 0.91, b: 0.96, color: "#E5262F", nombre: "FIADO" },
  { id: "duen", a: 0.96, b: 1, color: AMARILLO, nombre: "VOS" },
];
const R = 120;
const ang = (f: number) => -Math.PI / 2 + f * Math.PI * 2;
const cuña = (a: number, b: number, r = R) => {
  const p = (f: number) => `${(Math.cos(ang(f)) * r).toFixed(2)} ${(Math.sin(ang(f)) * r).toFixed(2)}`;
  return `M0 0 L${p(a)} A${r} ${r} 0 ${b - a > 0.5 ? 1 : 0} 1 ${p(b)} Z`;
};

/** Torta con forma de billete vista desde arriba en diagonal. Cada porción se va con (dx, dy) cuando k = 1. Centro en (0, 0). */
const Torta: React.FC<{ mov: Record<string, { k: number; dx: number; dy: number; o?: number }>; cuchillo?: number; corte?: { f: number; k: number } }> = ({ mov, cuchillo = 0, corte }) => (
  <div style={S({ left: -150, top: -150, width: 300, height: 300, transform: "scaleY(0.56)" })}>
    <svg viewBox="-150 -150 300 340" width={300} height={340} style={{ overflow: "visible" }}>
      <defs>
        {PORCIONES.map((p) => <clipPath key={p.id} id={`tt25-${p.id}`}><path d={cuña(p.a, p.b)} /></clipPath>)}
      </defs>
      {[0, 1].map((capa) => PORCIONES.map((p) => {
        const m = mov[p.id] ?? { k: 0, dx: 0, dy: 0 };
        const o = m.o ?? 1;
        if (o <= 0) return null;
        const sale = m.k > 0 ? Math.sin(m.k * Math.PI) * 30 : 0;
        return (
          <g key={`${capa}${p.id}`} transform={`translate(${m.dx * m.k} ${m.dy * m.k - sale})`} opacity={o}>
            {capa === 0 ? (
              <>
                <path d={cuña(p.a, p.b)} transform="translate(0 34)" fill="#B9783F" stroke={O} strokeWidth={5} />
                {Array.from({ length: 16 }, (_, i) => <path key={i} d={cuña(p.a, p.b)} transform={`translate(0 ${32 - i * 2})`} fill={i === 7 || i === 8 ? "#F6E7C8" : "#B9783F"} />)}
              </>
            ) : (
              <>
                <g clipPath={`url(#tt25-${p.id})`}>
                  <circle r={R} fill="#BFE3C4" />
                  <circle r={R - 12} fill="none" stroke="#7DBB8A" strokeWidth={5} strokeDasharray="10 7" />
                  <text x={0} y={22} textAnchor="middle" style={{ font: `900 58px ${DISP}` }} fill="#1E7A47">$1.000</text>
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={i} cx={Math.cos(i * 0.785 + 0.4) * 100} cy={Math.sin(i * 0.785 + 0.4) * 100} r={8} fill={i % 2 ? ROJO : BLANCO} stroke={O} strokeWidth={2} />)}
                </g>
                <path d={cuña(p.a, p.b)} fill="none" stroke={O} strokeWidth={4} />
              </>
            )}
          </g>
        );
      }))}
      {corte && corte.k > 0 && corte.k < 1 && (
        <line x1={0} y1={0} x2={Math.cos(ang(corte.f)) * R * 1.15 * entra(corte.k * 2)} y2={Math.sin(ang(corte.f)) * R * 1.15 * entra(corte.k * 2)} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={1 - corte.k} />
      )}
      {cuchillo > 0 && (
        <g transform={`translate(${70} ${lerp(-420, 10, cuchillo)}) rotate(28) scale(0.9 1.5)`}>
          <path d="M-7 -120 L7 -120 L7 -20 Q0 6 -7 -20 Z" fill="#DCE3EA" stroke={O} strokeWidth={4} />
          <rect x={-10} y={-178} width={20} height={58} rx={6} fill="#8A5A33" stroke={O} strokeWidth={4} />
        </g>
      )}
    </svg>
  </div>
);

/** Invitados (pies en 0, 0). */
const Preventista: React.FC<{ t: number; come: number }> = ({ t, come }) => (
  <svg viewBox="0 0 200 260" width={200} height={260} style={{ left: -100, top: -260, overflow: "visible" }}>
    <rect x={60} y={200} width={26} height={60} rx={10} fill="#2D3550" stroke={O} strokeWidth={4} />
    <rect x={114} y={200} width={26} height={60} rx={10} fill="#2D3550" stroke={O} strokeWidth={4} />
    <ellipse cx={100} cy={160} rx={86} ry={72} fill="#3A7BD5" stroke={O} strokeWidth={5} />
    <text x={100} y={178} textAnchor="middle" style={{ font: `900 20px ${DISP}` }} fill="#fff">PREVENTA</text>
    <circle cx={100} cy={70} r={50} fill="#E6A57E" stroke={O} strokeWidth={5} />
    <path d="M48 58 Q100 0 152 58 L162 62 L48 62 Z" fill="#2155A8" stroke={O} strokeWidth={5} />
    <rect x={120} y={56} width={58} height={12} rx={6} fill="#2155A8" stroke={O} strokeWidth={4} />
    <path d="M76 76 Q84 66 92 76 M108 76 Q116 66 124 76" fill="none" stroke={O} strokeWidth={5} strokeLinecap="round" />
    <ellipse cx={100} cy={100} rx={22} ry={8 + Math.abs(Math.sin(t * 12)) * 10 * come} fill="#7A2230" stroke={O} strokeWidth={4} />
    <circle cx={70} cy={92} r={7} fill="#F28C8C" opacity={0.7} /><circle cx={130} cy={92} r={7} fill="#F28C8C" opacity={0.7} />
  </svg>
);
const CasaGalera: React.FC<{ t: number }> = ({ t }) => (
  <svg viewBox="0 0 160 220" width={160} height={220} style={{ left: -80, top: -220, overflow: "visible" }}>
    <rect x={50} y={180} width={14} height={40} fill={O} transform={`rotate(${Math.sin(t * 10) * 12} 57 180)`} />
    <rect x={96} y={180} width={14} height={40} fill={O} transform={`rotate(${-Math.sin(t * 10) * 12} 103 180)`} />
    <rect x={30} y={90} width={100} height={95} fill="#E9D3B0" stroke={O} strokeWidth={5} />
    <path d="M18 94 L80 42 L142 94 Z" fill="#8E5BD8" stroke={O} strokeWidth={5} />
    <rect x={56} y={-14} width={48} height={50} fill="#1d1d24" stroke={O} strokeWidth={4} /><rect x={42} y={34} width={76} height={10} rx={4} fill="#1d1d24" stroke={O} strokeWidth={4} />
    <circle cx={62} cy={122} r={10} fill="#fff" stroke={O} strokeWidth={4} /><circle cx={98} cy={122} r={14} fill="#fff" stroke={O} strokeWidth={4} />
    <circle cx={62} cy={124} r={4} fill={O} /><circle cx={98} cy={124} r={5} fill={O} />
    <path d="M112 124 Q124 150 118 170" fill="none" stroke="#c9a400" strokeWidth={2} />
    <path d="M62 158 Q80 150 98 158" fill="none" stroke={O} strokeWidth={5} strokeLinecap="round" />
  </svg>
);
const Enchufe: React.FC<{ t: number }> = ({ t }) => (
  <svg viewBox="0 0 120 200" width={120} height={200} style={{ left: -60, top: -200, overflow: "visible" }}>
    <rect x={40} y={8} width={10} height={36} rx={3} fill="#C9CED6" stroke={O} strokeWidth={3} /><rect x={70} y={8} width={10} height={36} rx={3} fill="#C9CED6" stroke={O} strokeWidth={3} />
    <rect x={20} y={40} width={80} height={110} rx={20} fill="#F5F0E6" stroke={O} strokeWidth={5} />
    <rect x={38} y={146} width={10} height={54} fill={O} transform={`rotate(${Math.sin(t * 14) * 20} 43 146)`} />
    <rect x={72} y={146} width={10} height={54} fill={O} transform={`rotate(${-Math.sin(t * 14) * 20} 77 146)`} />
    <circle cx={45} cy={82} r={8} fill={O} /><circle cx={75} cy={82} r={8} fill={O} />
    <path d="M44 112 Q60 128 76 112" fill="none" stroke={O} strokeWidth={5} strokeLinecap="round" />
    {Math.sin(t * 25) > 0 && <path d="M100 20 L116 30 L106 34 L122 46" fill="none" stroke="#F5A623" strokeWidth={4} />}
  </svg>
);
const Posnet: React.FC<{ t: number; muerde: number }> = ({ t, muerde }) => {
  const boca = 6 + Math.abs(Math.sin(t * 16)) * 26 * muerde;
  return (
    <svg viewBox="0 0 120 200" width={120} height={200} style={{ left: -60, top: -200, overflow: "visible" }}>
      <rect x={36} y={160} width={12} height={40} fill={O} /><rect x={72} y={160} width={12} height={40} fill={O} />
      <rect x={14} y={20} width={92} height={146} rx={16} fill="#2E2E3A" stroke={O} strokeWidth={5} />
      <rect x={26} y={32} width={68} height={40} rx={6} fill="#8FE3B0" />
      <circle cx={46} cy={52} r={7} fill={O} /><circle cx={74} cy={52} r={7} fill={O} />
      <path d="M36 42 L54 46 M84 42 L66 46" stroke={O} strokeWidth={4} />
      <rect x={24} y={92} width={72} height={boca} rx={6} fill="#7A2230" stroke="#fff" strokeWidth={2} />
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${28 + i * 14} 92 l6 10 l6 -10 Z M${28 + i * 14} ${92 + boca} l6 -10 l6 10 Z`} fill="#fff" />)}
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={30 + c * 22} y={118 + r * 14 + Math.max(0, boca - 30)} width={16} height={9} rx={2} fill="#555" />))}
    </svg>
  );
};
export const Polilla: React.FC<{ t: number }> = ({ t }) => {
  const ala = Math.sin(t * 40) * 0.7;
  return (
    <svg viewBox="-50 -40 100 80" width={80} height={64} style={{ left: -40, top: -32, overflow: "visible" }}>
      <ellipse cx={-22} cy={-4} rx={26} ry={18 * Math.abs(Math.cos(ala))} fill="#C8B79A" stroke={O} strokeWidth={3} transform="rotate(-20)" />
      <ellipse cx={22} cy={-4} rx={26} ry={18 * Math.abs(Math.cos(ala))} fill="#C8B79A" stroke={O} strokeWidth={3} transform="rotate(20)" />
      <ellipse cx={0} cy={4} rx={8} ry={20} fill="#8C7A5E" stroke={O} strokeWidth={3} />
      <path d="M-3 -14 Q-10 -30 -16 -32 M3 -14 Q10 -30 16 -32" fill="none" stroke={O} strokeWidth={2} />
      <circle cx={-3} cy={-10} r={2} fill="#fff" /><circle cx={3} cy={-10} r={2} fill="#fff" />
    </svg>
  );
};
/** Gorrito de cumpleaños para un Pj de ancho w con los pies en (x, y). */
const Gorrito: React.FC<{ x: number; y: number; w: number; color?: string }> = ({ x, y, w, color = VIOLETA }) => (
  <svg viewBox="0 0 40 50" width={w * 0.28} height={w * 0.35} style={{ left: x - w * 0.14, top: y - w * 1.86, overflow: "visible" }}>
    <path d="M4 48 L20 4 L36 48 Z" fill={color} stroke={O} strokeWidth={3} />
    <path d="M10 32 L30 32 M14 20 L26 20" stroke={AMARILLO} strokeWidth={4} />
    <circle cx={20} cy={4} r={5} fill={AMARILLO} stroke={O} strokeWidth={2} />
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

export const QuienSeLleva: React.FC<VideoProps> = () => {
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

  // cuándo se corta cada porción y para dónde se va (coordenadas de la torta)
  const t4 = (i: number) => a4 + 0.15 + i * (D(4) / 3);
  const CORTE: Record<string, { en: number; dx: number; dy: number }> = {
    prev: { en: a3 + D(3) * 0.45, dx: 260, dy: 260 },
    alq: { en: t4(0), dx: -300, dy: 200 },
    luz: { en: t4(1), dx: 300, dy: 200 },
    tar: { en: t4(2), dx: -300, dy: 220 },
    tano: { en: a5 + D(5) * 0.25, dx: 320, dy: 120 },
    marta: { en: a5 + D(5) * 0.5, dx: 320, dy: 260 },
    duen: { en: a7 - 0.05, dx: 0, dy: 160 },
  };
  const mov: Record<string, { k: number; dx: number; dy: number; o?: number }> = {};
  for (const [id, c] of Object.entries(CORTE)) {
    const k = entra((t - c.en - 0.18) / 0.5);
    mov[id] = { k, dx: c.dx, dy: c.dy, o: id === "duen" ? 1 : 1 - ip(t, c.en + 0.6, c.en + 0.85) };
    sonidos.push({ en: c.en, sfx: "tijera", vol: 0.5 }, { en: c.en + 0.2, sfx: "whoosh", vol: 0.35 });
  }
  const corteActual = Object.entries(CORTE).map(([id, c]) => ({ id, ...c })).filter((c) => t >= c.en && t < c.en + 0.35).pop();
  const corte = corteActual ? { f: PORCIONES.find((p) => p.id === corteActual.id)!.a, k: (t - corteActual.en) / 0.35 } : undefined;
  const cuchilloK = t < a3 ? entra(t / 0.22) : 0;
  const fresca = (m: typeof mov) => m;

  const salon = (contenido: React.ReactNode, tortaNodo: React.ReactNode, tito: React.ReactNode = null) => (
    <>
      <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "linear-gradient(#FFD5E2, #F6B1C9)" })} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <div key={i} style={S({ left: -120 + i * 70, top: -300, width: 34, height: 1240, background: "#ffffff26" })} />)}
      <svg width={560} height={120} viewBox="0 0 560 120" style={{ left: -100, top: 40, overflow: "visible" }}>
        <path d="M0 10 Q280 70 560 10" fill="none" stroke={O} strokeWidth={3} />
        {"KIOSCO".split("").map((l, i) => {
          const x = 130 + i * 52, y = 10 + 60 * (1 - Math.pow((x - 280) / 280, 2)) * 0.68;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(t * 2 + i) * 4})`}>
              <path d="M-22 0 L22 0 L0 46 Z" fill={[ROJO, AMARILLO, VERDE, "#3A7BD5", VIOLETA, "#F5A623"][i]} stroke={O} strokeWidth={3} />
              <text x={0} y={22} textAnchor="middle" style={{ font: `900 20px ${DISP}` }} fill={O}>{l}</text>
            </g>
          );
        })}
      </svg>
      {[[20, 150, ROJO], [330, 170, "#3A7BD5"], [300, 110, AMARILLO]].map(([x, y, c], i) => (
        <div key={i} style={S({ left: (x as number) - 22, top: (y as number) + Math.sin(t * 1.5 + i) * 8, width: 44, height: 54, borderRadius: "50% 50% 48% 48%", background: c as string, border: `3px solid ${O}` })} />
      ))}
      {tito}
      <div style={S({ left: -300, top: 430, width: 960, height: 600, background: "#FFF3F7", borderTop: `6px solid ${O}` })} />
      {Array.from({ length: 14 }, (_, i) => <div key={i} style={S({ left: -300 + i * 70, top: 430, width: 70, height: 26, borderRadius: "0 0 35px 35px", background: i % 2 ? "#FFF3F7" : "#F7C6D6", border: `3px solid ${O}`, borderTop: "none" })} />)}
      <div style={S({ left: 180, top: 418, transform: "scale(0.88)" })}>
        <div style={S({ left: -150, top: -30, width: 300, height: 80, borderRadius: "50%", background: "#ffffffcc", border: `4px solid ${O}` })} />
        {tortaNodo}
      </div>
      {contenido}
    </>
  );
  const torta = (extra?: Partial<Parameters<typeof Torta>[0]>) => <Torta mov={fresca(mov)} cuchillo={cuchilloK} corte={corte} {...extra} />;
  const titoFondo = (expr: "manija" | "panico" | "aplastado" = "manija") => (
    <>
      <Pj x={180} y={445} w={150} rot={Math.sin(t * 3) * 2}><Tito expr={expr} t={t} cajas={false} /></Pj>
      <Gorrito x={180} y={445} w={150} />
    </>
  );

  // ===== 1 · GANCHO: el cuchillo cae en la torta =====
  sonidos.push({ en: 0, sfx: "slam", vol: 0.8 }, { en: 0.2, sfx: "thump", vol: 0.6 }, { en: a2 - 0.05, sfx: "whoosh", vol: 0.5 });
  golpes.push([0.01, 10], [0.22, 8]);
  if (escena === 1) {
    const c = camara(t, [{ t: -9, x: 180, y: 380, z: 1.6, r: -3 }, { t: 0.3, x: 180, y: 360, z: 1.15, r: 0, d: 0.45 }, { t: a2 - 0.3, x: 180, y: 360, z: 1.25, r: 0, d: 1.5 }]);
    capa = <Mundo c={c}>{salon(null, torta(), titoFondo())}</Mundo>;
    textos = <Golpe t={t} desde={-0.1} texto={<>$1.000:<br />¿QUIÉN SE LLEVA CUÁNTO?</>} top={22} size={34} color={AMARILLO} sombra={O} />;
  }

  // ===== 2 · Tito festeja =====
  if (escena === 2) {
    const c = camara(t, [...latigo(a2, 180, 340, 1.25), { t: a2 + D(2) * 0.7, x: 180, y: 360, z: 1.1, r: 0, d: 0.8 }]);
    capa = <Mundo c={c}>{salon(
      <>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => { const q = ((t - a2) * 0.6 + i / 12) % 1; return <div key={i} style={S({ left: 20 + ((i * 53) % 320), top: -40 + q * 700, width: 10, height: 16, background: [ROJO, AMARILLO, VERDE, "#3A7BD5"][i % 4], transform: `rotate(${q * 900 + i * 40}deg)` })} />; })}</>,
      torta(), titoFondo("manija"))}</Mundo>;
    sonidos.push({ en: a2 + 0.1, sfx: "ding", vol: 0.4 }, { en: a2 + 0.3, sfx: "riser", vol: 0.3 });
    textos = <Chip t={t} desde={a2 + 0.3} hasta={a3} texto="VENTA DEL DÍA: $1.000" top={74} fondo={VERDE} color={BLANCO} size={18} />;
  }

  // ===== 3 · El preventista se lleva la porción más grande =====
  if (escena === 3) {
    const c = camara(t, [...latigo(a3, 220, 380, 1.1), { t: CORTE.prev.en, x: 200, y: 400, z: 1.0, r: 0, d: 0.5 }]);
    const llega = entra((t - a3) / 0.45);
    capa = <Mundo c={c}>{salon(
      <div style={S({ left: lerp(520, 330, llega), top: 660 })}><Preventista t={t} come={ip(t, CORTE.prev.en + 0.6, CORTE.prev.en + 0.7)} /></div>,
      torta(), titoFondo("panico"))}</Mundo>;
    sonidos.push({ en: a3 + 0.05, sfx: "thump", vol: 0.5 }, { en: CORTE.prev.en + 0.7, sfx: "coins", vol: 0.4 });
    textos = <Chip t={t} desde={a3 + 0.3} hasta={a4} texto="PREVENTISTA" top={74} fondo="#3A7BD5" color={BLANCO} size={20} />;
  }

  // ===== 4 · Alquiler, luz y tarjeta =====
  if (escena === 4) {
    const i = t < t4(1) - 0.15 ? 0 : t < t4(2) - 0.15 ? 1 : 2;
    const desde = i === 0 ? a4 : t4(i) - 0.15;
    const lado = i === 1 ? 1 : -1;
    const c = camara(t, [...latigo(a4, 180, 380, 1.1, -1), { t: a4 + D(4), x: 180, y: 390, z: 1.05, r: 0, d: D(4) }]);
    const llega = entra((t - desde) / 0.3);
    const x = lado > 0 ? lerp(480, 300, llega) : lerp(-120, 60, llega);
    const quien = i === 0 ? <CasaGalera t={t} /> : i === 1 ? <Enchufe t={t} /> : <Posnet t={t} muerde={ip(t, CORTE.tar.en - 0.2, CORTE.tar.en)} />;
    capa = <Mundo c={c}>{salon(<div style={S({ left: x, top: 640 })}>{quien}</div>, torta(), titoFondo("panico"))}</Mundo>;
    const nombres = ["ALQUILER", "LUZ", "TARJETA"], colores = ["#8E5BD8", "#F5A623", "#E05A8A"];
    sonidos.push({ en: desde + 0.02, sfx: "whoosh", vol: 0.4 });
    if (i === 2) sonidos.push({ en: CORTE.tar.en + 0.05, sfx: "rattle", vol: 0.4 });
    textos = <Chip key={i} t={t} desde={desde + 0.05} hasta={i === 2 ? a5 : t4(i + 1) - 0.15} texto={nombres[i]} top={74} fondo={colores[i]} color={BLANCO} size={20} />;
  }

  // ===== 5 · Rubén reparte fiado =====
  if (escena === 5) {
    const c = camara(t, [...latigo(a5, 200, 390, 1.05), { t: a5 + D(5), x: 190, y: 400, z: 1.0, r: 0, d: D(5) }]);
    capa = <Mundo c={c}>{salon(
      <>
        <Pj x={50} y={650} w={150} rot={Math.sin(t * 4) * 3}><Ruben expr="feliz" t={t} /></Pj>
        <Gorrito x={50} y={650} w={150} color={ROJO} />
        {[["tano", 290, "#5B8DEF"], ["marta", 335, "#E07AA5"]].map(([id, x, col], k) => {
          const en = CORTE[id as string].en;
          const llega = entra((t - a5 - k * 0.3) / 0.4);
          return (
            <React.Fragment key={id}>
              <div style={S({ left: lerp(460, x as number, llega), top: 660, transform: "scale(1.9)", transformOrigin: "0 100%" })}><Vecino color={col as string} paso={t * 8} /></div>
              {t >= en + 0.5 && <div style={S({ left: (x as number) - 20, top: 440 - sp(t - en - 0.5, 1.2) * 20, transform: `scale(${sp(t - en - 0.5, 1.2)})` })}><Papelito rot={-8 + k * 14} /></div>}
            </React.Fragment>
          );
        })}
      </>,
      torta(), titoFondo("panico"))}</Mundo>;
    sonidos.push({ en: CORTE.tano.en + 0.5, sfx: "birome", vol: 0.4 }, { en: CORTE.marta.en + 0.5, sfx: "birome", vol: 0.4 });
    textos = <Chip t={t} desde={a5 + 0.3} hasta={a6} texto="FIADO" top={74} fondo={ROJO} color={BLANCO} size={22} />;
  }

  // ===== 6 · Re-gancho: ¿y para el dueño? =====
  sonidos.push({ en: a6 - 0.05, sfx: "piano_grave", vol: 0.5 }, { en: a7, sfx: "slam", vol: 0.5 });
  golpes.push([a6 + 0.05, 6], [a7 + 0.05, 7]);
  if (escena === 6) {
    const c = camara(t, [{ t: -9, x: 190, y: 400, z: 1.0, r: 0 }, { t: a6 + 0.35, x: 172, y: 366, z: 2.4, r: -3, d: 0.35 }, { t: a7, x: 172, y: 366, z: 2.6, r: -3, d: D(6) }]);
    capa = (
      <>
        <Mundo c={c}>{salon(null, torta(), titoFondo("panico"))}</Mundo>
        <div style={S({ inset: 0, background: "radial-gradient(circle at 50% 50%, transparent 70px, #000c 150px)", opacity: ip(t, a6, a6 + 0.4) })} />
      </>
    );
    textos = <Golpe t={t} desde={a6 + 0.05} texto="¿Y PARA EL DUEÑO?" top={120} size={40} color={AMARILLO} sombra={O} rot={-2} />;
  }

  // ===== 7-8 · La miga… y la polilla =====
  const roba = a8 + D(8) * 0.15;
  sonidos.push({ en: roba - 0.4, sfx: "buzz", vol: 0.4 }, { en: roba, sfx: "tic", vol: 0.5 }, { en: roba + 0.6, sfx: "whoosh", vol: 0.4 });
  if (escena === 7 || escena === 8) {
    const c = escena === 7
      ? camara(t, [...latigo(a7, 180, 300, 1.5), { t: a7 + D(7), x: 180, y: 320, z: 1.6, r: 0, d: D(7) }])
      : camara(t, [{ t: -9, x: 180, y: 320, z: 1.6, r: 0 }, { t: roba, x: 180, y: 330, z: 1.35, r: 2, d: 0.3 }]);
    const pol = ip(t, roba - 0.6, roba);
    const huye = ip(t, roba + 0.1, roba + 1.0);
    const polX = huye > 0 ? lerp(180, 420, huye) : lerp(400, 180, pol);
    const polY = huye > 0 ? lerp(478, 150, huye) : lerp(160, 478, pol) + Math.sin(t * 9) * 12 * (1 - pol);
    const miga = t < roba ? 1 : 0;
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "linear-gradient(#FFD5E2, #F6B1C9)" })} />
        <Pj x={180} y={640} w={260} rot={Math.sin(t * 18) * (escena === 8 ? 2 : 0)}><Tito expr={escena === 8 ? "aplastado" : "panico"} t={t} cajas={false} /></Pj>
        <Gorrito x={180} y={640} w={260} />
        <div style={S({ left: 120, top: 470, width: 120, height: 26, borderRadius: "50%", background: "#fff", border: `4px solid ${O}` })} />
        {miga > 0 && <svg width={20} height={14} viewBox="0 0 20 14" style={{ left: 172, top: 468 }}><path d="M0 14 L10 0 L20 14 Z" fill="#B9783F" stroke={O} strokeWidth={2} /></svg>}
        {escena === 8 && t > roba - 0.6 && (
          <div style={S({ left: polX, top: polY, transform: `rotate(${huye > 0 ? -20 : 10}deg)` })}>
            <Polilla t={t} />
            {t >= roba && <svg width={16} height={12} viewBox="0 0 20 14" style={{ left: -8, top: 20 }}><path d="M0 14 L10 0 L20 14 Z" fill="#B9783F" stroke={O} strokeWidth={2} /></svg>}
          </div>
        )}
      </Mundo>
    );
    textos = escena === 7 ? <Chip t={t} desde={a7 + 0.2} hasta={a8} texto="LO DEL DUEÑO: UNA MIGA" top={120} fondo={AMARILLO} color={O} size={20} /> : null;
    subTop = 500;
  }

  // ===== 9 · Nora corta distinto (ranking real de Precios) =====
  const grande = a9 + D(9) * 0.45, chica = a9 + D(9) * 0.85;
  sonidos.push({ en: a9 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: grande, sfx: "ding", vol: 0.45 }, { en: chica, sfx: "beep", vol: 0.45 });
  if (escena === 9) {
    const c = camara(t, [...latigo(a9, 180, 320, 1.0), { t: a9 + D(9), x: 180, y: 330, z: 1.05, r: 0, d: D(9) }]);
    const r = aGrabacion(t, [[a9 + 0.3, 0.2], [chica - 0.2, 2.6]], 7.25);
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "linear-gradient(#DFF5E8, #A9DDBF)" })} />
        <Pj x={80} y={660} w={170}><Nora expr={t > grande ? "gana" : "calma"} t={t} /></Pj>
        <div style={S({ left: 240, top: 350, transform: `rotate(${lerp(8, 2, entra((t - a9) / 0.5))}deg) scale(${sp(t - a9, 1.1)})` })}>
          <Tel src="tomas/v8-12/app.mp4" r={r} w={150} alto={780 / 360} />
        </div>
      </Mundo>
    );
    textos = (
      <>
        <Chip t={t} desde={grande} hasta={a10} texto="✔ PORCIÓN GRANDE" top={70} fondo={VERDE} color={BLANCO} size={18} />
        <Chip t={t} desde={chica} hasta={a10} texto="✘ MIGA" top={112} fondo={ROJO} color={BLANCO} size={18} />
      </>
    );
    subTop = 545;
  }

  // ===== 10 · Comparación: el gráfico de torta de verdad =====
  sonidos.push({ en: a10 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a10 + 0.5, sfx: "thump", vol: 0.45 }, { en: a10 + 1.0, sfx: "ding", vol: 0.45 });
  if (escena === 10) {
    const k = entra((t - a10) / 0.5);
    const pulso = 1 + Math.max(0, Math.sin((t - a10) * 8)) * 0.08;
    capa = (
      <>
        <div style={S({ inset: 0, background: "#16121F" })} />
        <svg viewBox="-180 -180 360 360" width={320} height={320} style={{ left: 20, top: 130, transform: `rotate(${(1 - k) * -90}deg) scale(${k})`, overflow: "visible" }}>
          {PORCIONES.map((p) => {
            const mid = ang((p.a + p.b) / 2), fuera = p.id === "duen" ? 26 : 0;
            return <path key={p.id} d={cuña(p.a, p.b, 140)} fill={p.id === "duen" ? AMARILLO : p.id === "prev" ? "#3A7BD5" : "#4a4458"} stroke="#16121F" strokeWidth={4} transform={`translate(${Math.cos(mid) * fuera} ${Math.sin(mid) * fuera}) ${p.id === "duen" ? `scale(${pulso})` : ""}`} />;
          })}
        </svg>
        <div style={S({ left: 120, top: 300, font: `900 26px ${DISP}`, color: BLANCO, opacity: ip(t, a10 + 0.4, a10 + 0.7), textShadow: "0 3px 0 #0008" })}>PREVENTISTA</div>
        <div style={S({ left: 40, top: 92, font: `900 30px ${DISP}`, color: AMARILLO, opacity: ip(t, a10 + 0.9, a10 + 1.1), transform: `scale(${sp(t - a10 - 0.9, 1.2)})` })}>VOS →</div>
        <div style={S({ left: 0, right: 0, top: 30, textAlign: "center", font: `900 22px ${DISP}`, color: "#bbb" })}>DE CADA $1.000 QUE VENDÉS</div>
      </>
    );
    subTop = 500;
  }

  // ===== 11 · CTA =====
  const cta = a11 + D(11) * 0.55;
  sonidos.push({ en: a11 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: cta, sfx: "ding", vol: 0.5 }, ...Array.from({ length: 6 }, (_, i) => ({ en: cta + 0.12 + i * 0.07, sfx: "tic", vol: 0.25 })), { en: loop - 0.05, sfx: "whoosh", vol: 0.55 }, { en: loop, sfx: "slam", vol: 0.6 });
  golpes.push([loop, 8]);
  if (escena === 11) {
    const c = camara(t, [...latigo(a11, 180, 400, 1.0), { t: a11 + 0.4, x: 180, y: 400, z: 1.0, r: 0, d: 3 }]);
    const tipeo = "KIOSCO".slice(0, Math.floor(clamp((t - cta - 0.1) / 0.42, 0, 1) * 6));
    const vacia: typeof mov = Object.fromEntries(PORCIONES.map((p) => [p.id, { k: 0, dx: 0, dy: 0, o: p.id === "duen" ? 0 : 0 }]));
    capa = (
      <Mundo c={c}>
        {salon(
          <>
            <Pj x={50} y={660} w={140}><Ruben expr="llora" t={t} /></Pj>
            <Pj x={300} y={660} w={150}><Nora expr="gana" t={t} /></Pj>
          </>,
          <Torta mov={vacia} />, titoFondo("aplastado"))}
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

  // ===== 12 · Loop =====
  if (escena === 12) {
    const c = camara(t, [{ t: -9, x: 180, y: 380, z: 1.6, r: -3 }]);
    const entera: typeof mov = Object.fromEntries(PORCIONES.map((p) => [p.id, { k: 0, dx: 0, dy: 0 }]));
    capa = <Mundo c={c}>{salon(null, <Torta mov={entera} cuchillo={1} />, titoFondo())}</Mundo>;
    textos = <Golpe t={t} desde={loop} texto={<>$1.000:<br />¿QUIÉN SE LLEVA CUÁNTO?</>} top={22} size={34} color={AMARILLO} sombra={O} />;
  }

  const tramo = tramoSub(t, T, d);
  const fondo = (
    <>
      {capa}
      {textos}
      <Subtitulo t={t} tramo={tramo} top={subTop} />
      <div style={S({ inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, #0007 100%)" })} />
      {[0.01, a2, a3, a9, a10, a11, loop].map((x, k) => (t >= x && t < x + 0.14 ? <div key={k} style={S({ inset: 0, background: "#fff", opacity: (k === 0 ? 0.7 : 0.4) * (1 - (t - x) / 0.14) })} /> : null))}
    </>
  );
  const hs = temblor(t, golpes);
  return (
    <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos.filter((x) => x.en >= 0 && x.en < total)} ocultos={[]} fondo={fondo} frente={null}
      sobre={<><Voces carpeta="tt-25" T={T} ids={IDS} fps={fps} /><Pulso fps={fps} fin={total} silencios={[[a6 - 0.1, a6 + D(6) + 0.2]]} vol={0.1} /></>} />
  );
};
