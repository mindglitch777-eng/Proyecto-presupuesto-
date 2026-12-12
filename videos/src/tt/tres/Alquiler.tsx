import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../../public/voces/tt-27/dialogo.json";
import { clamp } from "../../lib/anim";
import { BODY, DISP } from "../../lib/fuentes";
import { guionSchema } from "../../lib/guion";
import type { VideoProps } from "../../Video";
import { Marco, temblor } from "../../v6/comun";
import { entra, sp } from "../../v8/comun";
import { Billete, Camion } from "../../v8/iconos";
import { aGrabacion } from "../../fb/DemoFB";
import { Pulso, Voces, lineaDeVoz } from "../motion";
import { Chip, Golpe, Mundo, S, Subtitulo, Tel, camara, ip, latigo, lerp, rnd } from "../MiBarrio";
import { Nora, O, Ruben, estrella } from "./personajes";
import { Pj, Vecino } from "./TresKiosqueros";
import { Fachada, Papelito } from "./Carteles";
import { Polilla } from "./Torta";

// TT-27 "Día 10: no llega al alquiler" (12/12/2026). P2 de guiones/TT-PLATA-4-GUIONES.md, versión agresiva pedida por el dueño:
// gancho a los golpes (el dueño del local abollando la persiana), animación 2D exagerada (estirar y aplastar, líneas de velocidad,
// impactos), rebobinado del mes (día 3 fiado, día 12 precios congelados, día 20 récord con billetes que se van volando),
// "faltan $120.000 = 5 días de laburo regalados" y Nora que lo sabe cada noche (pantalla real tt-18). Guion: guiones/TT-27-ALQUILER.md.

const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9"];
const AIRE: Record<string, number> = { f1: 0.1, f2: 0.12, f3: 0.12, f4: 0.15, f5: 0.12, f6: 0.15, f7: 0.55, f8: 0.3, f9: 0.15 };
const linea = () => lineaDeVoz(FR, IDS, AIRE, 0.2);
export const durTT27 = () => linea().fin + 1.2;
const g = guionSchema.parse({ id: "tt-27", titulo: "Día 10: no llega al alquiler", duracionSeg: 40, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const TXT: Record<string, string> = {
  f1: "¡Rubén! ¡Es día diez! ¡¿Y mi alquiler?!",
  f2: "Vendió todo el mes… y no llega al alquiler.",
  f3: "¡Pero si la caja estuvo llena todos los días!",
  f4: "¿Llena? Rebobinemos el mes… Día tres: le fió a medio barrio.",
  f5: "Día doce: el proveedor le subió todo, y él no tocó un solo precio.",
  f6: "Y el día que más plata perdió… fue el día del récord.",
  f7: "Le faltan ciento veinte mil: cinco días de laburo, regalados.",
  f8: "Yo no me entero el día diez: lo sé cada noche, y decido a tiempo.",
  f9: "¿Qué día del mes te llega a vos? Comentalo, y mandáselo a tu socio.",
};

const ROJO = "#E5262F", VERDE = "#16C172", AMARILLO = "#FFE21A", BLANCO = "#fff", HIELO = "#9BE3FF";
export const SOMBRA = "drop-shadow(0 7px 0 #0003) drop-shadow(0 0 1px #0006)";

// ---------- animación exagerada ----------
/** Estirar y aplastar después de un golpe en `en`: devuelve [sx, sy]. */
export const rebote = (t: number, en: number, fuerza = 0.35): [number, number] => {
  const d = t - en;
  if (d < 0 || d > 1.2) return [1, 1];
  const k = Math.exp(-6 * d) * Math.cos(d * 26) * fuerza;
  return [1 + k, 1 - k];
};

/** Estrella de impacto de historieta con texto. */
export const Impacto: React.FC<{ t: number; en: number; x: number; y: number; texto?: string; color?: string; r?: number }> = ({ t, en, x, y, texto = "¡PUM!", color = AMARILLO, r = 46 }) => {
  const d = t - en;
  if (d < 0 || d > 0.5) return null;
  const s = d < 0.06 ? 0.4 + d * 12 : 1.1 - (d - 0.06) * 0.4;
  const op = d > 0.38 ? 1 - (d - 0.38) / 0.12 : 1;
  return (
    <div style={S({ left: x - r * 1.4, top: y - r * 1.4, width: r * 2.8, height: r * 2.8, transform: `scale(${s}) rotate(${(en * 97) % 30 - 15}deg)`, opacity: op })}>
      <svg viewBox="-70 -70 140 140" width={r * 2.8} height={r * 2.8} style={{ overflow: "visible" }}>
        <polygon points={estrella(0, 0, 66, 34, 11)} fill={ROJO} stroke={O} strokeWidth={5} />
        <polygon points={estrella(0, 0, 50, 26, 11, 0.2)} fill={color} />
        <text x={0} y={9} textAnchor="middle" style={{ font: `900 26px ${DISP}` }} fill={O}>{texto}</text>
      </svg>
    </div>
  );
};

/** Líneas de velocidad de manga alrededor de un punto. */
export const Rayas: React.FC<{ t: number; x: number; y: number; color?: string; op?: number }> = ({ t, x, y, color = "#fff", op = 0.5 }) => (
  <svg viewBox="-400 -400 800 800" width={800} height={800} style={{ position: "absolute", left: x - 400, top: y - 400, opacity: op }}>
    {Array.from({ length: 44 }, (_, i) => {
      const a = (i / 44) * Math.PI * 2 + rnd(i) * 0.1;
      const r0 = 120 + ((rnd(i * 3) * 160 + t * 900) % 160);
      const w = 4 + rnd(i * 7) * 9;
      const r1 = 420;
      const p = (r: number, s: number) => `${Math.cos(a + s) * r},${Math.sin(a + s) * r}`;
      return <polygon key={i} points={`${p(r0, 0)} ${p(r1, w / 400)} ${p(r1, -w / 400)}`} fill={color} />;
    })}
  </svg>
);

/** Hoja de almanaque. */
export const Almanaque: React.FC<{ n: number | string; w?: number; sello?: string; selloK?: number; rot?: number; color?: string }> = ({ n, w = 110, sello, selloK = 0, rot = 0, color = ROJO }) => (
  <div style={S({ left: -w / 2, top: -w * 0.6, width: w, height: w * 1.2, transform: `rotate(${rot}deg)`, filter: SOMBRA })}>
    <div style={S({ inset: 0, borderRadius: w * 0.08, background: "linear-gradient(#fffdf6, #efe7d4)", border: `${w * 0.035}px solid ${O}`, overflow: "hidden" })}>
      <div style={S({ left: 0, right: 0, top: 0, height: w * 0.3, background: color, borderBottom: `${w * 0.035}px solid ${O}`, font: `900 ${w * 0.17}px/${w * 0.3}px ${DISP}`, color: BLANCO, textAlign: "center", letterSpacing: "0.08em" })}>DÍA</div>
      <div style={S({ left: 0, right: 0, top: w * 0.3, height: w * 0.9, font: `900 ${w * 0.62}px/${w * 0.9}px ${DISP}`, color: O, textAlign: "center", letterSpacing: "-0.04em" })}>{n}</div>
    </div>
    {[0.25, 0.75].map((k) => <div key={k} style={S({ left: w * k - w * 0.05, top: -w * 0.06, width: w * 0.1, height: w * 0.16, borderRadius: w * 0.05, background: "#888", border: `${w * 0.025}px solid ${O}` })} />)}
    {sello && selloK > 0 && (
      <div style={S({ left: -w * 0.1, right: -w * 0.1, top: w * 0.45, textAlign: "center", transform: `rotate(-14deg) scale(${lerp(2.6, 1, selloK)})`, opacity: Math.min(1, selloK * 3) })}>
        <span style={{ position: "relative", display: "inline-block", padding: `0 ${w * 0.05}px`, border: `${w * 0.035}px solid ${ROJO}`, borderRadius: w * 0.05, font: `900 ${w * 0.2}px ${DISP}`, color: ROJO, background: "#fff8", letterSpacing: "0.02em" }}>{sello}</span>
      </div>
    )}
  </div>
);

/** El dueño del local: cabeza roja de furia con vapor por las orejas. Pies en (0,0) del contenedor. */
const Casero: React.FC<{ t: number; furia: number }> = ({ t, furia }) => {
  const late = 1 + Math.sin(t * 18) * 0.025 * furia;
  return (
    <svg viewBox="0 0 220 300" width={220} height={300} style={{ overflow: "visible", filter: SOMBRA }}>
      {/* vapor */}
      {[0, 1, 2, 3].map((i) => {
        const q = ((t * 1.6 + i * 0.25) % 1), lado = i % 2 ? 1 : -1;
        return <circle key={i} cx={110 + lado * (78 + q * 40)} cy={92 - q * 70} r={8 + q * 16} fill="#fff" opacity={(1 - q) * 0.85 * furia} stroke="#0002" />;
      })}
      {/* cuerpo */}
      <path d="M22 300 Q30 196 110 186 Q190 196 198 300 Z" fill="#4A4F63" stroke={O} strokeWidth={6} />
      <path d="M92 190 L110 232 L128 190" fill="#fff" stroke={O} strokeWidth={5} />
      <path d="M104 200 L110 262 L116 200 Z" fill={ROJO} stroke={O} strokeWidth={4} />
      {/* cabeza */}
      <g transform={`translate(110 112) scale(${late})`}>
        <ellipse cx={-70} cy={6} rx={14} ry={20} fill="#E86B5A" stroke={O} strokeWidth={5} />
        <ellipse cx={70} cy={6} rx={14} ry={20} fill="#E86B5A" stroke={O} strokeWidth={5} />
        <ellipse cx={0} cy={0} rx={70} ry={80} fill={`rgb(${232},${lerp(150, 92, furia)},${lerp(120, 76, furia)})`} stroke={O} strokeWidth={6} />
        <ellipse cx={-20} cy={-52} rx={26} ry={12} fill="#fff5" />
        {/* venas */}
        <path d="M30 -58 l10 8 l-8 6 l12 6" fill="none" stroke="#9e1f2b" strokeWidth={4} strokeLinecap="round" opacity={furia} />
        {/* cejas en V */}
        <path d="M-50 -24 L-10 -6" stroke={O} strokeWidth={11} strokeLinecap="round" />
        <path d="M50 -24 L10 -6" stroke={O} strokeWidth={11} strokeLinecap="round" />
        <circle cx={-26} cy={8} r={9} fill="#fff" stroke={O} strokeWidth={4} /><circle cx={-24} cy={10} r={4} fill={O} />
        <circle cx={26} cy={8} r={9} fill="#fff" stroke={O} strokeWidth={4} /><circle cx={24} cy={10} r={4} fill={O} />
        {/* bigote y boca gritando */}
        <path d="M-34 30 Q-16 18 0 28 Q16 18 34 30 Q16 40 0 34 Q-16 40 -34 30 Z" fill="#5a3a26" stroke={O} strokeWidth={4} />
        <path d={`M-24 40 Q0 ${70 + Math.sin(t * 30) * 6} 24 40 Z`} fill="#7a1420" stroke={O} strokeWidth={5} />
        <rect x={-14} y={40} width={28} height={7} fill="#fff" />
      </g>
      {/* sobre del alquiler */}
      <g transform={`translate(20 220) rotate(${-12 + Math.sin(t * 9) * 6})`}>
        <rect x={-34} y={-24} width={78} height={50} rx={4} fill="#fffdf2" stroke={O} strokeWidth={5} />
        <path d="M-34 -24 L5 6 L44 -24" fill="none" stroke={O} strokeWidth={4} />
        <text x={5} y={20} textAnchor="middle" style={{ font: `900 12px ${DISP}` }} fill={ROJO}>ALQUILER</text>
      </g>
    </svg>
  );
};

/** Billete con alas que aletean (para el récord que se va volando). */
export const BilleteAlas: React.FC<{ t: number; i: number }> = ({ t, i }) => {
  const al = Math.sin(t * 28 + i) * 35;
  return (
    <div style={S({ left: -24, top: -14 })}>
      <svg viewBox="-40 -30 80 60" width={80} height={60} style={{ position: "absolute", left: -16, top: -16, overflow: "visible" }}>
        <path d={`M-6 -2 Q-34 ${-20 - al * 0.4} -40 ${-4 - al * 0.3} Q-24 2 -6 4 Z`} fill="#fff" stroke={O} strokeWidth={3} />
        <path d={`M6 -2 Q34 ${-20 - al * 0.4} 40 ${-4 - al * 0.3} Q24 2 6 4 Z`} fill="#fff" stroke={O} strokeWidth={3} />
      </svg>
      <Billete w={48} />
    </div>
  );
};

/** Adentro del kiosco: pared con luz cálida, góndolas con productos y etiquetas, mostrador. */
export const Interior: React.FC<{ t: number; children?: React.ReactNode; frio?: number; flechas?: number; tinte?: number; ruben?: React.ReactNode }> = ({ t, children, frio = 0, flechas = 0, tinte = 0, ruben }) => {
  const COL = ["#E5383B", "#F5A524", "#2F6FD6", "#16794A", "#B15C8A", "#FFD23F"];
  return (
    <>
      <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "linear-gradient(#FFE7B5 0%, #F6C07D 55%, #E39B5B 100%)" })} />
      <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "repeating-linear-gradient(115deg, #ffffff22 0 40px, transparent 40px 120px)", transform: `translateX(${Math.sin(t * 0.7) * 10}px)` })} />
      {[150, 222, 294].map((y, r) => (
        <React.Fragment key={r}>
          {Array.from({ length: 9 }, (_, i) => {
            const h = 34 + ((i + r) % 3) * 8;
            return (
              <div key={i} style={S({ left: 4 + i * 40, top: y - h, width: 30, height: h, borderRadius: 6, background: `linear-gradient(90deg, ${COL[(i + r * 2) % 6]} 0 70%, #0002 70%)`, border: `3px solid ${O}` })}>
                <div style={S({ left: 4, top: 5, width: 6, height: h - 14, borderRadius: 3, background: "#fff6" })} />
              </div>
            );
          })}
          <div style={S({ left: -20, top: y, width: 400, height: 10, background: "linear-gradient(#a3774b, #6e4a2a)", border: `3px solid ${O}` })} />
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} style={S({ left: 6 + i * 40, top: y + 12, width: 26, height: 14, background: frio > 0 ? `rgb(${lerp(255, 190, frio)},${lerp(255, 235, frio)},255)` : "#fff", border: `2px solid ${O}`, font: `800 8px/10px ${DISP}`, color: O, textAlign: "center" })}>$900</div>
          ))}
          {flechas > 0 && Array.from({ length: 9 }, (_, i) => {
            const q = sp(flechas * 2 - i * 0.08 - r * 0.05, 1.2);
            return <div key={i} style={S({ left: 8 + i * 40, top: y - 74, width: 22, font: `900 20px ${DISP}`, color: ROJO, textAlign: "center", transform: `scale(${q}) translateY(${Math.sin(t * 10 + i) * 3}px)`, textShadow: `0 2px 0 ${O}` })}>▲</div>;
          })}
          {frio > 0 && Array.from({ length: 12 }, (_, i) => (
            <div key={i} style={S({ left: i * 31 + (r % 2) * 12, top: y + 10, width: 0, height: 0, borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: `${14 * frio + (i % 3) * 5 * frio}px solid ${HIELO}` })} />
          ))}
        </React.Fragment>
      ))}
      {ruben}
      <div style={S({ left: -300, top: 400, width: 960, height: 16, background: "linear-gradient(#E6B27A, #B9824D)", border: `4px solid ${O}` })} />
      <div style={S({ left: -300, top: 416, width: 960, height: 600, background: "linear-gradient(#8B5A32, #4f311b)" })} />
      {Array.from({ length: 8 }, (_, i) => <div key={i} style={S({ left: i * 52 - 10, top: 430, width: 4, height: 220, background: "#0002" })} />)}
      {children}
      {tinte > 0 && <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "#0A0F2E", opacity: tinte })} />}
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

const fmt = (v: number) => "$" + Math.round(v).toLocaleString("es-AR");

export const Alquiler: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, fin, d } = linea();
  const total = fin + 1.2;
  const A = IDS.map((id) => T[id] - 0.1);
  const [, a2, a3, a4, a5, a6, a7, a8, a9] = A;
  const D = (n: number) => d(`f${n}`);
  const loop = total - 0.75;
  const escena = t >= loop ? 10 : A.reduce((e, a, i) => (t >= a ? i + 1 : e), 1);
  const sonidos: { en: number; sfx: string; vol?: number }[] = [];
  const golpes: [number, number][] = [];
  let capa: React.ReactNode = null;
  let textos: React.ReactNode = null;
  let subTop = 500;
  let tablero = false;

  // momentos medidos en las voces (silencedetect sobre public/voces/tt-27)
  const jaw = T.f2 + 1.75; // "y no llega al alquiler"
  const rebob = T.f4 + 0.55; // "Rebobinemos el mes…"
  const dia3 = T.f4 + 2.0; // "Día tres"
  const choque = T.f5 + 0.95; // "el proveedor le subió todo"
  const congela = T.f5 + 2.7; // "y él no tocó un solo precio"
  const record = T.f6 + 2.15; // "fue el día del récord"
  const cae = T.f7 + 0.05; // "Le faltan ciento veinte mil"
  const cinco = T.f7 + 1.85; // "cinco días de laburo"
  const res = a8 + D(8) * 0.7;

  // ===== 1 · GANCHO: el dueño del local abolla la persiana =====
  const golpesPuerta = (base: number) => [base, base + T.f1 + 1.25, base + T.f1 + 2.9];
  const gancho = (tl: number, pounds: number[]) => {
    const prev = pounds.filter((p) => tl >= p - 0.001);
    const ultimo = prev.length ? prev[prev.length - 1] : -9;
    const prox = pounds.find((p) => p > tl) ?? 99;
    const atras = ip(tl, prox - 0.22, prox - 0.02);
    const vuelve = ip(tl, ultimo + 0.05, ultimo + 0.4);
    const k = prox - tl < 0.22 ? entra(atras / 1) ** 3 : 1 - vuelve * 0.75;
    const [sx, sy] = rebote(tl, ultimo, 0.45);
    const fx = lerp(330, 262, k), fy = lerp(470, 300, k);
    const salto = Math.max(0, Math.exp(-7 * (tl - ultimo)) * Math.sin((tl - ultimo) * 20)) * 14;
    return (
      <>
        <div style={S({ left: 0, top: 0, width: 360, height: 640, transform: `translateY(${-salto}px)` })}>
          <Fachada t={tl} ruben={<Pj x={110} y={260} w={150} sx={sx} sy={sy * (1 + salto * 0.01)}><Ruben expr="shock" t={tl} /></Pj>} />
          {/* abolladuras en la persiana */}
          {prev.map((p, i) => <div key={i} style={S({ left: 238 + i * 14 - 26, top: 280 + i * 22 - 20, width: 52, height: 40, borderRadius: "50%", background: "radial-gradient(circle at 45% 40%, #5c6070, #9EA2AE 70%)", border: `3px solid ${O}`, transform: `scale(${sp(tl - p, 1.2, 20, 0.4)})` })} />)}
        </div>
        {/* el casero y su brazo */}
        <div style={S({ left: 196, top: 330 + Math.sin(tl * 3) * 4 })}><Casero t={tl} furia={1} /></div>
        <div style={S({ left: 300, top: 410, width: Math.hypot(fx - 300, fy - 410), height: 30, borderRadius: 15, background: "#4A4F63", border: `5px solid ${O}`, transformOrigin: "0 15px", transform: `rotate(${(Math.atan2(fy - 410, fx - 300) * 180) / Math.PI}deg)` })} />
        <div style={S({ left: fx - 30, top: fy - 30, width: 60, height: 60, transform: `scale(${1 + (1 - k) * 0.1}, ${1 - Math.max(0, sy - 1)})` })}>
          <svg viewBox="-30 -30 60 60" width={60} height={60} style={{ overflow: "visible" }}>
            <circle r={26} fill="#E86B5A" stroke={O} strokeWidth={5} />
            {[-14, -4, 6].map((y) => <path key={y} d={`M-22 ${y} Q-30 ${y + 4} -22 ${y + 9}`} fill="none" stroke={O} strokeWidth={4} />)}
          </svg>
        </div>
        <div style={S({ left: 78, top: 500, transform: `rotate(-8deg)` })}><Almanaque n={10} w={96} sello="¡PAGÁ!" selloK={ip(tl, ultimo, ultimo + 0.15)} /></div>
        {pounds.map((p, i) => <Impacto key={i} t={tl} en={p} x={262} y={300} texto={["¡PUM!", "¡BAM!", "¡PUM!"][i]} />)}
      </>
    );
  };
  const p1 = golpesPuerta(0);
  p1.forEach((p) => { sonidos.push({ en: p, sfx: "metal", vol: 0.75 }, { en: p, sfx: "slam", vol: 0.55 }); golpes.push([p + 0.01, 9]); });
  if (escena === 1) {
    const c = camara(t, [{ t: -9, x: 190, y: 330, z: 1.12, r: -2 }, { t: p1[1], x: 200, y: 320, z: 1.2, r: 2, d: 0.2 }, { t: p1[2], x: 190, y: 330, z: 1.3, r: -3, d: 0.2 }]);
    capa = <Mundo c={c}>{gancho(t, p1)}</Mundo>;
    textos = <Golpe t={t} desde={-0.2} texto={<>NO LLEGA AL<br />ALQUILER</>} top={22} size={44} color={AMARILLO} sombra={O} rot={-3} />;
    subTop = 572;
  }

  // ===== 2 · Vendió todo el mes… y no llega (sobre en la cara, la mandíbula al piso) =====
  sonidos.push({ en: a2, sfx: "whoosh", vol: 0.55 }, { en: a2 + 0.22, sfx: "thump", vol: 0.6 }, ...Array.from({ length: 10 }, (_, i) => ({ en: a2 + 0.4 + i * 0.1, sfx: "tic", vol: 0.2 })), { en: jaw, sfx: "slam", vol: 0.5 }, { en: jaw + 0.15, sfx: "rayon", vol: 0.35 });
  golpes.push([a2 + 0.22, 6], [jaw, 7]);
  if (escena === 2) {
    tablero = true;
    const c = camara(t, [...latigo(a2, 180, 380, 1.2), { t: jaw, x: 180, y: 400, z: 1.2, r: 0, d: jaw - a2 - 0.32 }, { t: jaw + 0.2, x: 180, y: 380, z: 1.5, r: -2, d: 0.2 }]);
    const sobre = entra((t - a2) / 0.22);
    const [sx, sy] = rebote(t, jaw, 0.5);
    const boca = ip(t, jaw, jaw + 0.15);
    capa = (
      <Mundo c={c}>
        <Interior t={t} ruben={<Pj x={180} y={478} w={165} sx={sx} sy={sy * (1 + boca * 0.18)}><Ruben expr={t >= jaw ? "shock" : "feliz"} t={t} /></Pj>}>
          {t >= jaw && (
            <>
              <div style={S({ left: lerp(180, 300, ip(t, jaw + 0.2, jaw + 1.4)), top: lerp(440, 220, ip(t, jaw + 0.2, jaw + 1.4)) + Math.sin(t * 9) * 8 })}><Polilla t={t} /></div>
            </>
          )}
          <div style={S({ left: 180, top: 430, transform: `translate(${-50}px, ${lerp(-300, 0, sobre)}px) rotate(${lerp(-40, -6, sobre)}deg) scale(${lerp(3.2, 1, sobre)})`, transformOrigin: "50% 50%", filter: SOMBRA })}>
            <div style={S({ left: 0, top: 0, width: 100, height: 62, borderRadius: 5, background: "#fffdf2", border: `4px solid ${O}` })}>
              <svg viewBox="0 0 100 62" width={100} height={62} style={{ position: "absolute", left: -4, top: -4 }}><path d="M2 2 L50 34 L98 2" fill="none" stroke={O} strokeWidth={4} /></svg>
              <div style={S({ left: 0, right: 0, top: 36, textAlign: "center", font: `900 14px ${DISP}`, color: ROJO })}>ALQUILER</div>
            </div>
          </div>
        </Interior>
      </Mundo>
    );
  }

  // ===== 3 · "¡Pero si la caja estuvo llena!" (primer plano, rayas de manga, recuerdo de la caja que explota) =====
  sonidos.push({ en: a3, sfx: "whoosh", vol: 0.5 }, { en: a3 + 0.5, sfx: "caja", vol: 0.45 }, { en: a3 + 0.7, sfx: "coins", vol: 0.45 });
  golpes.push([a3 + 0.05, 5]);
  if (escena === 3) {
    tablero = true;
    const c = camara(t, [...latigo(a3, 180, 360, 1.0, -1), { t: a3 + D(3), x: 180, y: 350, z: 1.12, r: 0, d: D(3) }]);
    const grita = 1 + Math.abs(Math.sin((t - a3) * 9)) * 0.06;
    const nube = sp(t - a3 - 0.25, 1.1);
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "radial-gradient(circle at 50% 60%, #FF9F1C, #E5262F 70%)" })} />
        <Rayas t={t} x={180} y={420} color="#FFE9A8" op={0.6} />
        {/* nube del recuerdo */}
        <div style={S({ left: 180, top: 230, transform: `scale(${nube})` })}>
          <div style={S({ left: -130, top: -100, width: 260, height: 170, borderRadius: "50%", background: "#F3E1BC", border: `5px solid ${O}`, overflow: "hidden", filter: "sepia(0.5)" })}>
            <div style={S({ left: 80, top: 78, width: 100, height: 58, borderRadius: 8, background: "#8a8f9e", border: `4px solid ${O}` })} />
            <div style={S({ left: 96, top: 60, width: 68, height: 24, borderRadius: 4, background: "#2b2f3a", border: `3px solid ${O}`, font: `900 12px/18px ${DISP}`, color: "#7CFF9E", textAlign: "center" })}>$$$$</div>
            {Array.from({ length: 14 }, (_, i) => {
              const q = ((t - a3) * 1.4 + i / 14) % 1;
              const ang = -Math.PI / 2 + (rnd(i) - 0.5) * 2.2;
              return <div key={i} style={S({ left: 130 + Math.cos(ang) * q * 140 - 14, top: 80 + Math.sin(ang) * q * 120 + q * q * 90, transform: `rotate(${q * 500 + i * 30}deg)` })}><Billete w={30} /></div>;
            })}
          </div>
          {[[-110, 92, 22], [-132, 120, 13]].map(([x, y, r], i) => <div key={i} style={S({ left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: "#F3E1BC", border: `4px solid ${O}` })} />)}
        </div>
        <div style={S({ left: 180, top: 640, transform: `rotate(${Math.sin(t * 30) * 3}deg) scale(${grita})`, transformOrigin: "50% 100%" })}>
          <Pj x={-30} y={0} w={330}><Ruben expr="shock" t={t} busto /></Pj>
        </div>
      </Mundo>
    );
  }

  // ===== 4 · Rebobinado del mes + día 3: le fió a medio barrio =====
  sonidos.push({ en: rebob - 0.1, sfx: "rebobinado", vol: 0.6 }, { en: rebob, sfx: "glitch", vol: 0.35 }, { en: dia3 - 0.05, sfx: "thump", vol: 0.55 });
  const vecinos = 9;
  const salePapel = (i: number) => dia3 + 0.45 + i * ((D(4) - 2.1) / vecinos);
  if (escena === 4) {
    if (t < dia3) {
      // rebobinado VHS
      const q = ip(t, rebob, dia3 - 0.1);
      const dia = Math.max(1, Math.round(lerp(10, 3, q)));
      const c = camara(t, [{ t: -9, x: 180, y: 360, z: 1.0, r: 0 }, { t: dia3, x: 180, y: 340, z: 1.25, r: 2, d: dia3 - a4 }]);
      capa = (
        <>
          <div style={S({ inset: 0, filter: "grayscale(0.85) contrast(1.25)" })}>
            <Mundo c={c}>
              <Interior t={-t * 3} ruben={<Pj x={180 + Math.sin(t * 40) * 6} y={478} w={165} rot={Math.sin(t * 25) * 6}><Ruben expr="feliz" t={-t * 4} /></Pj>} />
              {Array.from({ length: 6 }, (_, i) => {
                const k = ((t - a4) * 3 + i / 6) % 1;
                return <div key={i} style={S({ left: 60 + rnd(i) * 240, top: lerp(700, -100, k), transform: `rotate(${k * 360 * (i % 2 ? 1 : -1)}deg)` })}><Almanaque n={10 - i} w={70} /></div>;
              })}
              <div style={S({ left: 180, top: 300, transform: `scale(${1 + Math.sin(t * 30) * 0.04})` })}><Almanaque n={dia} w={150} /></div>
            </Mundo>
          </div>
          {Array.from({ length: 4 }, (_, i) => <div key={i} style={S({ left: 0, right: 0, top: ((t * 520 + i * 170) % 700) - 30, height: 10 + i * 3, background: "#ffffff55", filter: "blur(1px)" })} />)}
          <div style={S({ inset: 0, background: "repeating-linear-gradient(#0000 0 3px, #0003 3px 4px)" })} />
          {t >= rebob && <div style={S({ left: 18, top: 24, font: `900 30px monospace`, color: BLANCO, textShadow: "2px 2px 0 #000" })}>◀◀ {Math.sin(t * 8) > 0 ? "REW" : ""}</div>}
        </>
      );
    } else {
      // día 3: la fila de vecinos sale con bolsas y le pega papelitos de fiado
      const c = camara(t, [...latigo(dia3, 180, 380, 1.08), { t: a5, x: 180, y: 380, z: 1.0, r: 0, d: a5 - dia3 }]);
      const pegados = Array.from({ length: vecinos }, (_, i) => i).filter((i) => t >= salePapel(i) + 0.18);
      const [sx, sy] = rebote(t, pegados.length ? salePapel(pegados.length - 1) + 0.18 : -9, 0.2);
      capa = (
        <Mundo c={c}>
          <Interior t={t} ruben={
            <div style={S({ left: 0, top: 0 })}>
              <Pj x={180} y={478} w={165} sx={sx} sy={sy}><Ruben expr="feliz" t={t} /></Pj>
              {pegados.map((i) => <div key={i} style={S({ left: 128 + (rnd(i * 5) * 104), top: 280 + rnd(i * 9) * 120, transform: `scale(${sp(t - salePapel(i) - 0.18, 1.3, 20, 0.4)})` })}><Papelito rot={(rnd(i) - 0.5) * 50} /></div>)}
            </div>
          }>
            {Array.from({ length: vecinos }, (_, i) => {
              const en = dia3 + 0.1 + i * ((D(4) - 2.1) / vecinos);
              const k = (t - en) / 1.6;
              if (k < 0 || k > 1) return null;
              const x = lerp(300, -70, k);
              const papel = ip(t, salePapel(i), salePapel(i) + 0.18);
              return (
                <React.Fragment key={i}>
                  <div style={S({ left: x, top: 560 - Math.abs(Math.sin(t * 14 + i)) * 12, transform: `scale(1.9) rotate(${Math.sin(t * 14 + i) * 6}deg)` })}><Vecino color={["#2F6FD6", "#16794A", "#B15C8A", "#F5A524", "#5B6CD6"][i % 5]} paso={t * 14 + i} bolsa /></div>
                  {papel > 0 && papel < 1 && <div style={S({ left: lerp(x, 128 + rnd(i * 5) * 104, papel), top: lerp(480, 280 + rnd(i * 9) * 120, papel) - Math.sin(papel * Math.PI) * 80, transform: `rotate(${papel * 720}deg)` })}><Papelito rot={0} /></div>}
                </React.Fragment>
              );
            })}
          </Interior>
          <div style={S({ left: 300, top: 70 })}><Almanaque n={3} w={84} rot={6} /></div>
        </Mundo>
      );
    }
  }
  Array.from({ length: vecinos }, (_, i) => sonidos.push({ en: salePapel(i) + 0.18, sfx: "papel", vol: 0.4 }));

  // ===== 5 · Día 12: el camión del proveedor choca, la factura se estampa, los precios se congelan =====
  sonidos.push({ en: a5, sfx: "thump", vol: 0.5 }, { en: choque - 0.6, sfx: "rattle", vol: 0.5 }, { en: choque, sfx: "slam", vol: 0.75 }, { en: choque + 0.35, sfx: "papel_arrancado", vol: 0.5 }, { en: congela, sfx: "vidrio", vol: 0.5 }, { en: congela + 0.1, sfx: "viento", vol: 0.4 });
  golpes.push([choque, 11], [congela, 5]);
  if (escena === 5) {
    const c = camara(t, [...latigo(a5, 180, 380, 1.0), { t: choque, x: 180, y: 380, z: 1.0, r: 0, d: 0.1 }, { t: choque + 0.15, x: 200, y: 370, z: 1.15, r: 4, d: 0.15 }, { t: congela + 0.3, x: 180, y: 400, z: 1.25, r: -2, d: 0.3 }]);
    const llega = clamp((t - (choque - 0.55)) / 0.55, 0, 1);
    const [cx, cy] = rebote(t, choque, 0.5);
    const factura = entra((t - choque - 0.25) / 0.3);
    const frio = ip(t, congela, congela + 0.5);
    capa = (
      <Mundo c={c}>
        <Interior t={t} frio={frio} flechas={ip(t, choque + 0.4, choque + 1.4)} ruben={
          <div style={S({ left: 0, top: 0 })}>
            <Pj x={180 + (frio > 0 ? Math.sin(t * 70) * 2 : 0)} y={478} w={165} sx={t < choque ? 1 : cy} sy={t < choque ? 1 : cx}><Ruben expr={t < choque ? "feliz" : "shock"} t={t} /></Pj>
            {frio > 0 && (
              <div style={S({ left: 92, top: 236 + (1 - frio) * 230, width: 176, height: 230 * frio, borderRadius: 14, background: "linear-gradient(135deg, #DDF6FFcc, #8FD8F8aa)", border: `4px solid #4BB8E8`, boxShadow: "inset 0 0 20px #fff" })}>
                <div style={S({ left: 14, top: 12, width: 16, height: 70 * frio, borderRadius: 8, background: "#fff9" })} />
              </div>
            )}
          </div>
        }>
          {/* el camión entra derrapando */}
          {llega > 0 && (
            <div style={S({ left: lerp(520, 150, entra(llega) ** 0.6), top: 470, transform: `scale(${1.6 * cx}, ${1.6 * cy}) rotate(${t < choque ? -3 : Math.sin(t * 30) * 2}deg)`, transformOrigin: "50% 100%", filter: SOMBRA })}><Camion w={160} t={t} /></div>
          )}
          {t >= choque && Array.from({ length: 6 }, (_, i) => <div key={i} style={S({ left: 230 + i * 18, top: 620 + (i % 2) * 6, width: 40, height: 5, borderRadius: 3, background: "#222", opacity: 0.6 })} />)}
        </Interior>
        {factura > 0 && (
          <div style={S({ left: 180, top: 180, transform: `translate(-80px, ${lerp(400, 0, factura)}px) rotate(${lerp(40, -7, factura)}deg) scale(${lerp(0.3, 1, factura)})`, filter: SOMBRA })}>
            <div style={S({ left: 0, top: 0, width: 160, height: 110, background: "#fffdf4", border: `4px solid ${O}`, borderRadius: 4 })}>
              <div style={S({ left: 10, top: 8, font: `900 14px ${DISP}`, color: O })}>FACTURA</div>
              {[0, 1, 2].map((i) => <div key={i} style={S({ left: 10, top: 34 + i * 12, width: 90 - i * 18, height: 5, background: "#bbb" })} />)}
              <div style={S({ right: 8, bottom: 6, font: `900 34px ${DISP}`, color: ROJO, transform: `rotate(-8deg) scale(${sp(t - choque - 0.5, 1.3)})` })}>+15%</div>
            </div>
          </div>
        )}
        <div style={S({ left: 300, top: 70 })}><Almanaque n={12} w={84} rot={-5} /></div>
      </Mundo>
    );
    subTop = 530;
    if (t >= congela) textos = <Golpe t={t} desde={congela + 0.1} texto="PRECIOS CONGELADOS" top={430} size={30} color="#E9FAFF" sombra="#2a7ea8" rot={-3} />;
  }

  // ===== 6 · El día del récord: los billetes se van volando =====
  sonidos.push({ en: a6, sfx: "piano_grave", vol: 0.5 }, ...Array.from({ length: 4 }, (_, i) => ({ en: a6 + 0.3 + i * 0.45, sfx: "heart", vol: 0.45 })), { en: record - 0.05, sfx: "riser", vol: 0.35 }, { en: record, sfx: "ding", vol: 0.6 }, { en: record + 0.05, sfx: "caja", vol: 0.5 }, { en: record + 0.1, sfx: "coins", vol: 0.5 }, ...Array.from({ length: 6 }, (_, i) => ({ en: record + 0.4 + i * 0.22, sfx: "whoosh", vol: 0.22 })));
  golpes.push([record, 8]);
  if (escena === 6) {
    if (t < record) {
      const q = ip(t, a6 + 0.2, record - 0.1);
      const c = camara(t, [{ t: -9, x: 180, y: 330, z: 1.0, r: 0 }, { t: record, x: 180, y: 310, z: 1.6, r: 0, d: record - a6 }]);
      capa = (
        <Mundo c={c}>
          <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "#0b0814" })} />
          <div style={S({ left: 0, top: 120, width: 360, height: 400, background: "radial-gradient(ellipse at 50% 45%, #fff3c4aa, transparent 60%)" })} />
          <div style={S({ left: 180, top: 320, transform: `scale(${1 + 0.06 * Math.pow(Math.abs(Math.sin((t - a6) * Math.PI / 0.45)), 10)})` })}><Almanaque n={Math.round(lerp(13, 20, q))} w={150} /></div>
        </Mundo>
      );
    } else {
      const c = camara(t, [...latigo(record, 180, 370, 1.05, -1), { t: a7, x: 180, y: 370, z: 1.0, r: 0, d: a7 - record }]);
      const salta = Math.abs(Math.sin((t - record) * 9)) * 22;
      capa = (
        <Mundo c={c}>
          <Interior t={t} ruben={
            <div style={S({ left: 0, top: 0 })}>
              <Pj x={180} y={478 - salta} w={165} sx={1 - salta * 0.004} sy={1 + salta * 0.008}><Ruben expr="feliz" t={t} /></Pj>
              <div style={S({ left: 160, top: 262 - salta, width: 0, height: 0, borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderBottom: `44px solid ${AMARILLO}`, transform: "rotate(-14deg)", filter: SOMBRA })} />
            </div>
          }>
            {Array.from({ length: 14 }, (_, i) => {
              const en = record + 0.25 + i * 0.12;
              if (t < en) return null;
              const k = (t - en) / 1.4;
              if (k > 1) return null;
              const x = lerp(180, i % 2 ? 420 : -60, k) + Math.sin(k * 9 + i) * 20;
              const y = lerp(420, -60 + rnd(i) * 200, k);
              return <div key={i} style={S({ left: x, top: y, transform: `rotate(${Math.sin(t * 6 + i) * 20}deg)` })}><BilleteAlas t={t} i={i} /></div>;
            })}
            {Array.from({ length: 30 }, (_, i) => {
              const q = ((t - record) * 0.6 + rnd(i)) % 1;
              return <div key={i} style={S({ left: rnd(i * 3) * 360, top: -40 + q * 700, width: 8, height: 14, background: [ROJO, AMARILLO, VERDE, "#3A7BD5", "#B15C8A"][i % 5], transform: `rotate(${q * 900 + i * 40}deg)` })} />;
            })}
          </Interior>
          <div style={S({ left: 300, top: 70 })}><Almanaque n={20} w={84} rot={5} color={VERDE} /></div>
        </Mundo>
      );
      textos = <Golpe t={t} desde={record} texto="¡RÉCORD!" top={58} size={54} color={AMARILLO} sombra={O} rot={-5} />;
    }
  }

  // ===== 7 · Le faltan $120.000: cinco días de laburo, regalados =====
  const sellos = Array.from({ length: 5 }, (_, i) => cinco + i * 0.27);
  sonidos.push({ en: cae, sfx: "slam", vol: 0.85 }, { en: cae + 0.05, sfx: "vidrio", vol: 0.45 }, ...sellos.map((s) => ({ en: s, sfx: "sello", vol: 0.6 })));
  golpes.push([cae, 14], ...sellos.map((s) => [s, 4] as [number, number]));
  if (escena === 7) {
    const c = camara(t, [{ t: -9, x: 180, y: 330, z: 1.25, r: 0 }, { t: cae + 0.1, x: 180, y: 330, z: 1.05, r: -2, d: 0.15 }, { t: cinco + 1.5, x: 180, y: 350, z: 1.0, r: 0, d: 1.4 }]);
    const caida = entra((t - cae) / 0.16);
    const aplasta = ip(t, sellos[4], sellos[4] + 0.12);
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "radial-gradient(circle at 50% 40%, #5a0b12, #120306 70%)" })} />
        {t >= cae && <Rayas t={t} x={180} y={200} color="#ff4d5a" op={0.25} />}
        {t >= cae && (
          <svg viewBox="0 0 360 120" width={360} height={120} style={{ position: "absolute", left: 0, top: 250 }}>
            {[[180, 0, 120, 70, 60, 110], [180, 0, 240, 60, 300, 100], [180, 0, 175, 90]].map((p, i) => <polyline key={i} points={p.join(" ")} fill="none" stroke="#ff8a8a" strokeWidth={4} />)}
          </svg>
        )}
        <div style={S({ left: 0, right: 0, top: lerp(-200, 170, caida), textAlign: "center", transform: `scale(${t >= cae ? 1 + Math.exp(-9 * (t - cae)) * 0.25 : 1})` })}>
          <div style={S({ position: "relative", font: `900 22px ${DISP}`, color: "#ffb3b8", letterSpacing: "0.1em" })}>LE FALTAN</div>
          <div style={S({ position: "relative", font: `900 76px/1 ${DISP}`, color: ROJO, textShadow: `0 6px 0 ${O}, 0 0 30px #ff2a2a88`, letterSpacing: "-0.03em" })}>$120.000</div>
        </div>
        {sellos.map((s, i) => {
          const k = entra((t - s) / 0.12);
          if (t < s) return null;
          return <div key={i} style={S({ left: 42 + i * 69, top: lerp(-150, 395, k) + aplasta * 110 })}><Almanaque n={21 + i} w={62} rot={(i - 2) * 4} sello="GRATIS" selloK={ip(t, s + 0.08, s + 0.2)} /></div>;
        })}
        <Pj x={180} y={650} w={185} sx={1 + aplasta * 0.35} sy={1 - aplasta * 0.45}><Ruben expr="llora" t={t} /></Pj>
      </Mundo>
    );
    subTop = 580;
  }

  // ===== 8 · Nora: lo sabe cada noche (cierre por voz real, tt-18) =====
  sonidos.push({ en: a8 - 0.05, sfx: "whoosh", vol: 0.55 }, { en: a8 + 0.6, sfx: "click", vol: 0.4 }, { en: res, sfx: "ding", vol: 0.55 }, ...Array.from({ length: 7 }, (_, i) => ({ en: a8 + 1.2 + i * 0.35, sfx: "tic", vol: 0.25 })));
  if (escena === 8) {
    const c = camara(t, [...latigo(a8, 180, 330, 1.0), { t: a8 + D(8), x: 180, y: 335, z: 1.05, r: 0, d: D(8) }]);
    const r = aGrabacion(t, [[a8 + 0.3, 1.0], [res, 6.4]], 12.1);
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "radial-gradient(circle at 60% 40%, #FFF6DA, #F5C77A 75%)" })} />
        <Rayas t={t * 0.3} x={250} y={420} color="#ffffff" op={0.35} />
        <div style={S({ left: -300, top: 540, width: 960, height: 400, background: "linear-gradient(#C9935A, #8B5A32)", borderTop: `5px solid ${O}` })} />
        {/* almanaque de la semana: cada noche se prende verde */}
        <div style={S({ left: 18, top: 106, width: 324, height: 54, display: "flex", gap: 6 })}>
          {Array.from({ length: 7 }, (_, i) => {
            const on = t >= a8 + 1.2 + i * 0.35;
            return <div key={i} style={{ position: "relative", flex: 1, borderRadius: 8, background: on ? VERDE : "#fff", border: `3px solid ${O}`, font: `900 16px/48px ${DISP}`, color: on ? BLANCO : O, textAlign: "center", transform: `scale(${on ? sp(t - a8 - 1.2 - i * 0.35, 1.25, 20, 0.4) : 1})` }}>{on ? "✓" : i + 1}</div>;
          })}
        </div>
        <Pj x={88} y={690} w={175} sx={sp(t - a8, 1.15)} sy={sp(t - a8, 1.15)}><Nora expr={t > res ? "gana" : "calma"} t={t} /></Pj>
        <div style={S({ left: 248, top: 360, transform: `rotate(${lerp(10, 2, entra((t - a8) / 0.5))}deg) scale(${sp(t - a8 - 0.1, 1.12)})` })}>
          <Tel src="tomas/tt-18/app.mp4" r={r} w={160} alto={616 / 360} barra />
        </div>
      </Mundo>
    );
    textos = <Chip t={t} desde={a8 + 0.3} hasta={a9} texto="🌙 LO SABE CADA NOCHE" top={62} fondo={VERDE} color={BLANCO} size={19} />;
    subTop = 565;
  }

  // ===== 9 · CTA: ¿qué día te llega? =====
  const cta = a9 + D(9) * 0.45;
  sonidos.push({ en: a9 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: cta, sfx: "ding", vol: 0.5 }, ...Array.from({ length: 6 }, (_, i) => ({ en: cta + 0.12 + i * 0.08, sfx: "tic", vol: 0.25 })), { en: loop - 0.05, sfx: "whoosh", vol: 0.5 });
  if (escena === 9) {
    const c = camara(t, [...latigo(a9, 180, 390, 1.0, -1), { t: a9 + 0.4, x: 180, y: 390, z: 1.0, r: 0, d: 3 }]);
    const dia = ["DÍA 10", "DÍA 15", "DÍA 25", "NUNCA 😅"][Math.floor(clamp((t - cta) / 0.5, 0, 3.99))];
    capa = (
      <Mundo c={c}>
        <Interior t={t} ruben={<Pj x={120} y={478} w={165} rot={Math.sin(t * 3) * 3}><Ruben expr="shock" t={t} /></Pj>}>
          <Pj x={290} y={690} w={150}><Nora expr="gana" t={t} /></Pj>
        </Interior>
      </Mundo>
    );
    textos = (
      <>
        {t >= cta && (
          <div style={S({ left: 26, right: 26, top: 40, height: 64, borderRadius: 32, background: BLANCO, border: `3px solid ${O}`, transform: `scale(${sp(t - cta, 1.1)})`, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", boxShadow: "0 8px 0 #0006" })}>
            <span style={{ position: "relative", font: `600 17px ${BODY}`, color: "#888" }}>Comentá:</span>
            <span style={{ position: "relative", font: `900 28px ${DISP}`, color: O }}>{dia}<span style={{ position: "relative", opacity: Math.sin(t * 12) > 0 ? 1 : 0, color: "#FE2C55" }}>|</span></span>
          </div>
        )}
        <Chip t={t} desde={a9 + D(9) * 0.7} hasta={999} texto="7 días gratis · $12.900 por mes" top={118} fondo={VERDE} color={BLANCO} size={17} />
      </>
    );
  }

  // ===== 10 · Loop: vuelve el primer golpe =====
  if (escena === 10) {
    const tl = t - total; // el último cuadro queda justo antes del golpe del cuadro 0
    const c = camara(tl, [{ t: -9, x: 190, y: 330, z: 1.12, r: -2 }]);
    capa = <Mundo c={c}>{gancho(tl, golpesPuerta(0))}</Mundo>;
    textos = <Golpe t={t} desde={loop} texto={<>NO LLEGA AL<br />ALQUILER</>} top={22} size={44} color={AMARILLO} sombra={O} rot={-3} />;
  }

  // ---- tablero fijo: ALQUILER vs EN LA CAJA ----
  const enCaja = Math.round(lerp(0, 260000, ip(t, a2 + 0.4, a2 + 1.4)) / 1000) * 1000;
  const tab = tablero && (
    <div style={S({ left: 30, right: 30, top: 18, height: 82, borderRadius: 14, background: "#111", border: `4px solid ${O}`, boxShadow: "0 6px 0 #0008" })}>
      <div style={S({ left: 14, top: 9, font: `900 14px ${BODY}`, color: "#aaa" })}>ALQUILER:</div>
      <div style={S({ right: 14, top: 4, font: `900 24px ${DISP}`, color: ROJO })}>$380.000</div>
      <div style={S({ left: 14, top: 48, font: `900 14px ${BODY}`, color: "#aaa" })}>EN LA CAJA:</div>
      <div style={S({ right: 14, top: 43, font: `900 24px ${DISP}`, color: t >= jaw ? AMARILLO : VERDE, transform: `scale(${t >= jaw ? sp(t - jaw, 1.25) : 1})` })}>{fmt(enCaja)}</div>
    </div>
  );

  const tramo = tramoSub(t, T, d);
  const grano = (
    <svg width={360} height={640} style={{ position: "absolute", left: 0, top: 0, opacity: 0.07, mixBlendMode: "multiply" }}>
      <filter id="grano27"><feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={frame % 7} /></filter>
      <rect width={360} height={640} filter="url(#grano27)" />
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
      {[a2 + 0.22, a3, dia3, choque, record, cae, a8].map((x, k) => (t >= x && t < x + 0.12 ? <div key={k} style={S({ inset: 0, background: k === 5 ? ROJO : "#fff", opacity: 0.5 * (1 - (t - x) / 0.12) })} /> : null))}
    </>
  );
  const hs = temblor(t, golpes);
  return (
    <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos.filter((x) => x.en >= 0 && x.en < total)} ocultos={[]} fondo={fondo} frente={null}
      sobre={<><Voces carpeta="tt-27" T={T} ids={IDS} fps={fps} /><Pulso fps={fps} fin={total} silencios={[[a6, record], [a7 - 0.5, cinco]]} vol={0.12} /></>} />
  );
};
