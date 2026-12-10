import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../../public/voces/tt-22/dialogo.json";
import { clamp } from "../../lib/anim";
import { BODY, DISP } from "../../lib/fuentes";
import { guionSchema } from "../../lib/guion";
import type { VideoProps } from "../../Video";
import { Marco, temblor } from "../../v6/comun";
import { entra, sp } from "../../v8/comun";
import { aGrabacion } from "../../fb/DemoFB";
import { Pulso, Voces, lineaDeVoz } from "../motion";
import { Chip, Golpe, Mundo, S, Subtitulo, Tel, camara, ip, latigo, lerp, rnd } from "../MiBarrio";
import { O, Ruben } from "./personajes";
import { CuadernoMonstruo, Moneda, Pj, Vecino } from "./TresKiosqueros";

// TT-22 "5 carteles para no fiar (el 5 es el que funciona)" (10/12/2026). Referencia #8 de VIRALES-A-RECREAR.md.
// Rubén prueba 4 carteles cada vez más exagerados y todos fallan; el 5 no es un cartel: es la app (Fiados + WhatsApp, pantalla real p3).
// Guion: guiones/TT-22-CARTELES-NO-FIAR.md. Voz Orus frase por frase (guiones/dialogos/tt-22.json).

const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8"];
const AIRE: Record<string, number> = { f1: 0.15, f2: 0.15, f3: 0.15, f4: 0.15, f5: 0.2, f6: 0.2, f7: 0.15, f8: 0.1 };
const linea = () => lineaDeVoz(FR, IDS, AIRE, 0.2);
export const durTT22 = () => linea().fin + 1.2;
const g = guionSchema.parse({ id: "tt-22", titulo: "5 carteles para no fiar", duracionSeg: 40, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const TXT: Record<string, string> = {
  f1: "¡Cinco carteles para no fiar… y el quinto es el único que funciona!",
  f2: "Uno: hoy no se fía, mañana sí… y al otro día: ¡ya es mañana!",
  f3: "Dos: solo a mayores de cien años… y vino doña Elba, con documento.",
  f4: "Tres: si fío, que me parta un rayo… y chamuscado, siguió anotando.",
  f5: "Cuatro: la lista de deudores en la puerta… ahora nadie le habla, y nadie pagó.",
  f6: "Y el cuaderno ya suma noventa y seis mil pesos.",
  f7: "El quinto no es un cartel: la app te dice quién te debe, y con un toque le mandás un recordatorio por WhatsApp.",
  f8: "Mandáselo al que le fía a todo el barrio… ¿y tu cartel qué dice?",
};
// Dónde cae el remate de cada cartel dentro de su frase (fracción de la frase: después de los "…").
const REMATE: Record<number, number> = { 2: 0.54, 3: 0.55, 4: 0.555, 5: 0.54 };

const ROJO = "#E5262F", VERDE = "#16C172", AMARILLO = "#FFE21A", BLANCO = "#fff", WA = "#25D366";
const MARKER = `"Permanent Marker", ${BODY}`;
const fmtN = (n: number) => Math.round(n).toLocaleString("es-AR");
const CARTELES = ["HOY NO SE FÍA,\nMAÑANA SÍ", "SOLO A MAYORES\nDE 100 AÑOS", "SI FÍO, QUE ME\nPARTA UN RAYO", "DEUDORES:"];
const SX = 266, SY = 286; // centro del cartel sobre la persiana
const COLORES = ["#E5383B", "#2F6FD6", "#16794A", "#B15C8A", "#F5A524", "#6D4C9F"];

// ---------- piezas ----------
/** Cartel de cartón escrito con fibrón. */
export const Cartel: React.FC<{ texto: string; w?: number; rot?: number; tachado?: number }> = ({ texto, w = 156, rot = -4, tachado = 0 }) => (
  <div style={S({ left: -w / 2, top: -w * 0.38, width: w, height: w * 0.76, transform: `rotate(${rot}deg)` })}>
    <div style={S({ inset: 0, background: "#E9C98F", border: `4px solid ${O}`, borderRadius: 4, boxShadow: "0 8px 0 #0005, inset 0 0 0 6px #D9B474" })} />
    <div style={S({ left: w / 2 - 5, top: -12, width: 10, height: 10, borderRadius: "50%", background: "#888", border: `3px solid ${O}` })} />
    <div style={S({ left: 6, right: 6, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", whiteSpace: "pre-line", font: `${w * 0.118}px/1.15 ${MARKER}`, color: "#1a1a1a" })}>{texto}</div>
    {tachado > 0 && (
      <svg viewBox="0 0 100 76" width={w} height={w * 0.76} style={{ left: 0, top: 0, overflow: "visible", transform: `scale(${1 + (1 - Math.min(1, tachado * 4)) * 0.8})` }}>
        <path d="M8 8 L92 68 M92 8 L8 68" stroke={ROJO} strokeWidth={9} strokeLinecap="round" opacity={0.92} />
      </svg>
    )}
  </div>
);

/** Doña Elba: 101 años, rodete, anteojos, bastón. Pies en (0, 0), ancho w. */
export const Elba: React.FC<{ w: number; t: number; paso: number }> = ({ w, t, paso }) => (
  <svg viewBox="0 0 100 170" width={w} height={w * 1.7} style={{ left: -w / 2, top: -w * 1.7, overflow: "visible" }}>
    <line x1={80} y1={92} x2={86 + Math.sin(paso) * 3} y2={168} stroke="#5A3A22" strokeWidth={6} strokeLinecap="round" />
    <rect x={34} y={130} width={10} height={36} rx={4} fill="#E6B89C" transform={`rotate(${Math.sin(paso) * 10} 39 130)`} />
    <rect x={54} y={130} width={10} height={36} rx={4} fill="#E6B89C" transform={`rotate(${-Math.sin(paso) * 10} 59 130)`} />
    <path d="M22 96 Q50 84 78 96 L84 140 Q50 148 16 140 Z" fill="#7B4FA0" stroke={O} strokeWidth={4} />
    <path d="M26 62 Q50 50 74 62 L78 104 Q50 112 22 104 Z" fill="#D46A8C" stroke={O} strokeWidth={4} />
    {[74, 84, 94].map((y) => <circle key={y} cx={50} cy={y} r={2.5} fill="#fff" />)}
    <path d="M74 70 Q90 80 82 94" fill="none" stroke="#D46A8C" strokeWidth={9} strokeLinecap="round" />
    <circle cx={50} cy={36} r={22} fill="#F2C3A6" stroke={O} strokeWidth={4} />
    <circle cx={50} cy={14} r={11} fill="#D9D9DE" stroke={O} strokeWidth={3} />
    <path d="M29 34 Q32 16 50 15 Q68 16 71 34 Q62 24 50 24 Q38 24 29 34 Z" fill="#E4E4EA" stroke={O} strokeWidth={3} />
    {[41, 59].map((x) => <circle key={x} cx={x} cy={37} r={7} fill="#ffffff55" stroke={O} strokeWidth={2.5} />)}
    <line x1={48} y1={37} x2={52} y2={37} stroke={O} strokeWidth={2.5} />
    {[41, 59].map((x) => <circle key={x} cx={x + Math.sin(t * 2) * 1.5} cy={38} r={2.2} fill={O} />)}
    <path d="M43 50 Q50 55 57 50" fill="none" stroke={O} strokeWidth={2.5} strokeLinecap="round" />
  </svg>
);

/** La fachada del kiosco de Rubén: toldo, ventana-mostrador con Rubén adentro, persiana donde se cuelgan los carteles. */
export const Fachada: React.FC<{ t: number; ruben: React.ReactNode; noche?: number; hollin?: number; cuaderno?: number; toldo?: string; pared?: string }> = ({ t, ruben, noche = 0, hollin = 0, cuaderno = 0, toldo = ROJO, pared = "#F3E6CF" }) => (
  <>
    <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "linear-gradient(#7FC8FF, #D6F0FF)" })} />
    <div style={S({ left: -300, top: 470, width: 960, height: 500, background: "#B9B2A6", borderTop: `5px solid ${O}` })} />
    <div style={S({ left: -300, top: 560, width: 960, height: 400, background: "#7d7a74" })} />
    <div style={S({ left: 14, top: 96, width: 332, height: 376, background: pared, border: `5px solid ${O}` })} />
    {/* ventana con Rubén */}
    <div style={S({ left: 30, top: 176, width: 160, height: 220, background: "#FFF6D8", border: `5px solid ${O}`, overflow: "hidden" })}>
      {[0, 1, 2].map((r) => <div key={r} style={S({ left: 0, right: 0, top: 30 + r * 46, height: 4, background: "#C9B08A" })} />)}
      {Array.from({ length: 12 }, (_, i) => <div key={i} style={S({ left: 6 + (i % 6) * 25, top: 14 + Math.floor(i / 6) * 46, width: 16, height: 16, borderRadius: 3, background: COLORES[i % 6], border: `2px solid ${O}` })} />)}
      <div style={S({ left: -30, top: 0 })}>{ruben}</div>
    </div>
    <div style={S({ left: 20, top: 380, width: 180, height: 92, background: "#C9773A", border: `5px solid ${O}` })} />
    {/* cuaderno de fiados sobre el mostrador */}
    <div style={S({ left: 62, top: 360, width: 96, height: 30, transform: `rotate(-4deg) scale(${1 + cuaderno * 0.25})`, transformOrigin: "50% 100%" })}>
      <div style={S({ left: 0, top: 0, width: 96, height: 30, background: "#FBF8EE", border: `3px solid ${O}`, borderRadius: 3 })} />
      <div style={S({ left: 46, top: 0, width: 3, height: 30, background: O })} />
      {Array.from({ length: 6 }, (_, i) => <div key={i} style={S({ left: 6 + (i % 2) * 48, top: 6 + Math.floor(i / 2) * 7, width: 34, height: 2, background: "#7aa7d9" })} />)}
      <div style={S({ left: 8 + ((t * 40) % 30), top: -10 + Math.sin(t * 20) * 2, width: 4, height: 22, background: "#2F6FD6", border: `1.5px solid ${O}`, transform: "rotate(30deg)" })} />
    </div>
    {/* persiana */}
    <div style={S({ left: 196, top: 176, width: 140, height: 296, background: "#9EA2AE", border: `5px solid ${O}` })}>
      {Array.from({ length: 16 }, (_, i) => <div key={i} style={S({ left: 0, right: 0, top: 10 + i * 18, height: 3, background: "#7C808C" })} />)}
    </div>
    {/* toldo */}
    <div style={S({ left: 0, top: 128, width: 360, height: 52, border: `5px solid ${O}`, background: `repeating-linear-gradient(90deg, ${toldo} 0 30px, #fff 30px 60px)`, borderRadius: "0 0 14px 14px", transform: `skewX(${Math.sin(t * 2) * 1.5}deg)` })} />
    {noche > 0 && <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "#0A0F2E", opacity: noche * 0.72 })} />}
    {hollin > 0 && <div style={S({ left: 30, top: 176, width: 160, height: 220, background: "radial-gradient(circle at 50% 45%, #000a, transparent 70%)", opacity: hollin })} />}
  </>
);

/** Los 5 casilleros fijos de arriba: 1-2-3-4 se tachan; el 5 queda tapado con "?" hasta el truco. */
const Casilleros: React.FC<{ t: number; tachados: number[]; activo: number; cinco: number }> = ({ t, tachados, activo, cinco }) => (
  <div style={S({ left: 0, right: 0, top: 118, height: 50 })}>
    {[1, 2, 3, 4, 5].map((n, i) => {
      const tx = tachados[i] ?? 999, on = n === activo;
      const x = 180 + (i - 2) * 58;
      const es5 = n === 5;
      return (
        <div key={n} style={S({ left: x - 22, top: 0, width: 44, height: 44, borderRadius: 10, background: es5 ? (cinco > 0 ? WA : AMARILLO) : on ? AMARILLO : BLANCO, border: `3px solid ${O}`, boxShadow: "0 4px 0 #0007", transform: `scale(${on ? 1.18 : es5 ? 1 + 0.08 * Math.sin(t * 6) : 1}) rotate(${es5 ? Math.sin(t * 4) * 5 : 0}deg)`, font: `900 26px/38px ${DISP}`, color: O, textAlign: "center" })}>
          {es5 ? (cinco > 0 ? "📱" : "?") : n}
          {t >= tx && <div style={S({ left: -6, top: -8, width: 56, font: `900 50px/56px ${DISP}`, color: ROJO, textAlign: "center", transform: `scale(${sp(t - tx, 1.25, 20, 0.4)})` })}>✕</div>}
        </div>
      );
    })}
  </div>
);

export const Globo: React.FC<{ t: number; desde: number; x: number; y: number; texto: string; color?: string; size?: number }> = ({ t, desde, x, y, texto, color = BLANCO, size = 22 }) =>
  t < desde ? null : (
    <div style={S({ left: x, top: y, transform: `scale(${sp(t - desde, 1.2, 18, 0.45)})`, transformOrigin: "30% 100%" })}>
      <div style={S({ left: 0, top: 0, padding: "6px 12px", borderRadius: 16, background: color, border: `4px solid ${O}`, font: `900 ${size}px ${DISP}`, color: O, whiteSpace: "nowrap", boxShadow: "0 5px 0 #0006" })}>{texto}</div>
      <div style={S({ left: 18, top: size + 18, width: 0, height: 0, borderLeft: "9px solid transparent", borderRight: "9px solid transparent", borderTop: `15px solid ${O}` })} />
    </div>
  );

export const Papelito: React.FC<{ rot: number }> = ({ rot }) => (
  <div style={S({ left: -20, top: -12, width: 40, height: 24, background: "#FFFBEA", border: `2px solid ${O}`, transform: `rotate(${rot}deg)`, font: `13px/20px ${MARKER}`, color: ROJO, textAlign: "center" })}>FIADO</div>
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

export const Carteles: React.FC<VideoProps> = () => {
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
  let subTop = 470;
  let casilleros = true;

  // tiempos de cada cartel (2..5 = carteles 1..4)
  const cart = [2, 3, 4, 5].map((n) => {
    const a = A[n - 1], dd = D(n);
    return { a, llega: a + 0.32, remate: a + dd * REMATE[n], tacha: a + dd + AIRE[`f${n}`] - 0.32 };
  });
  const tachados = cart.map((c) => c.tacha);
  const rubenEn = (expr: "feliz" | "llora" | "shock", rot = 0) => <Pj x={110} y={300} w={150} rot={rot}><Ruben expr={expr} t={t} /></Pj>;

  // ===== 1 · GANCHO: fila de vecinos, papelitos FIADO, cuaderno desbordado =====
  sonidos.push({ en: 0, sfx: "slam", vol: 0.8 }, { en: 0.03, sfx: "papel", vol: 0.5 }, ...[0.4, 0.8, 1.2, 1.6, 2.0].map((en) => ({ en, sfx: "birome", vol: 0.3 })), { en: a2 - 0.6, sfx: "whoosh", vol: 0.4 });
  golpes.push([0.01, 12]);
  const fila = (k: number, opts: { vuelta?: number; senala?: boolean } = {}) => (
    <>
      {Array.from({ length: 5 }, (_, i) => {
        const x = 240 + i * 46 - k * 60, vuelta = opts.vuelta ?? 0;
        return (
          <div key={i} style={S({ left: x + vuelta * 160 * (i + 1) * 0.3, top: 560, transform: `scale(${1.55 * (vuelta > 0.01 ? -1 : 1)}, 1.55)`, transformOrigin: "50% 100%" })}>
            <Vecino color={COLORES[i]} paso={t * 8 + i + (k < 1 || vuelta > 0 ? t * 6 : 0)} bolsa={i % 2 === 0} />
            {opts.senala && <div style={S({ left: -40, top: -70, width: 26, height: 6, borderRadius: 3, background: "#E6A57E", border: `2px solid ${O}`, transform: `rotate(${-30 + Math.sin(t * 12 + i) * 10}deg)` })} />}
          </div>
        );
      })}
    </>
  );
  if (escena === 1) {
    const c = camara(t, [{ t: -9, x: 180, y: 330, z: 1.45, r: -4 }, { t: 0.35, x: 180, y: 330, z: 1.0, r: 0, d: 0.5 }, { t: a2 - 0.4, x: 170, y: 340, z: 1.08, r: 0, d: 1.5 }]);
    capa = (
      <Mundo c={c}>
        <Fachada t={t} ruben={rubenEn("feliz", Math.sin(t * 5) * 3)} cuaderno={ip(t, 0, a2) * 0.6} />
        {fila(ip(t, 0, 1.2))}
        {Array.from({ length: 9 }, (_, i) => {
          const q = ((t * 0.7 + rnd(i) ) % 1);
          return <div key={i} style={S({ left: 110 + q * (60 + rnd(i + 2) * 220), top: 330 - Math.sin(q * Math.PI) * (120 + rnd(i + 5) * 120) + q * 160 })}><Papelito rot={q * 400 + i * 40} /></div>;
        })}
      </Mundo>
    );
    textos = <Golpe t={t} desde={-0.1} texto={<>5 CARTELES<br />PARA NO FIAR</>} top={20} size={40} color={AMARILLO} sombra={O} />;
  }

  // ===== 2..5 · los 4 carteles =====
  cart.forEach((c, i) => {
    sonidos.push({ en: c.a - 0.05, sfx: "whoosh", vol: 0.5 }, { en: c.llega, sfx: "slam", vol: 0.6 }, { en: c.llega + 0.03, sfx: "metal", vol: 0.35 }, { en: c.remate - 0.05, sfx: "whoosh", vol: 0.45 }, { en: c.tacha, sfx: "sello", vol: 0.6 });
    golpes.push([c.llega, 6], [c.tacha, 5]);
    if (i === 0) sonidos.push({ en: c.a + (c.remate - c.a) * 0.55, sfx: "reloj", vol: 0.35 }, { en: c.remate + 0.1, sfx: "papel", vol: 0.4 }, { en: c.remate + 0.2, sfx: "thump", vol: 0.45 });
    if (i === 1) sonidos.push({ en: c.remate + 0.15, sfx: "tic", vol: 0.4 }, { en: c.remate + 0.55, sfx: "sello", vol: 0.6 });
    if (i === 2) sonidos.push({ en: c.remate - 0.4, sfx: "viento", vol: 0.4 }, { en: c.remate, sfx: "glitch", vol: 0.6 }, { en: c.remate + 0.02, sfx: "slam", vol: 0.8 }, { en: c.remate + 0.5, sfx: "birome", vol: 0.45 });
    if (i === 3) sonidos.push({ en: c.llega + 0.25, sfx: "papel_arrancado", vol: 0.5 }, { en: c.remate + 0.1, sfx: "thump", vol: 0.4 }, { en: c.remate + 0.35, sfx: "thump", vol: 0.4 });
  });
  golpes.push([cart[1].remate + 0.55, 7], [cart[2].remate, 14]);
  if (escena >= 2 && escena <= 5) {
    const i = escena - 2, c = cart[i];
    const remate = t >= c.remate;
    const foco = [
      { x: 200, y: 400, z: 1.0 },
      { x: 220, y: 380, z: 1.08 },
      { x: 180, y: 300, z: 0.95 },
      { x: 220, y: 420, z: 0.92 },
    ][i];
    const cam = camara(t, [
      ...latigo(c.a, SX, SY, 1.75, i % 2 ? -1 : 1),
      { t: c.remate, x: foco.x, y: foco.y, z: foco.z, r: 0, d: 0.3 },
      { t: c.tacha - 0.05, x: SX - 10, y: SY + 10, z: 1.45, r: -3, d: 0.18 },
    ]);
    const cae = entra((t - c.a) / (c.llega - c.a));
    const tachado = t >= c.tacha ? (t - c.tacha) : 0;
    // remates
    let ruben = rubenEn("feliz", Math.sin(t * 4) * 2);
    let extra: React.ReactNode = null;
    let noche = 0, hollin = 0;
    if (i === 0) {
      const mitad = c.a + (c.remate - c.a) * 0.55;
      noche = t < mitad ? 0 : t < c.remate ? Math.sin(ip(t, mitad, c.remate) * Math.PI) : 0;
      if (remate) ruben = rubenEn("shock", Math.sin(t * 30) * 2);
      extra = (
        <>
          {noche > 0.05 && <div style={S({ left: 60 + ip(t, mitad, c.remate) * 240, top: 40 - Math.sin(ip(t, mitad, c.remate) * Math.PI) * 30, width: 40, height: 40, borderRadius: "50%", background: "#FFF3C4", boxShadow: "0 0 30px #fff7" })} />}
          {remate && fila(1 - entra((t - c.remate) / 0.35), { senala: true })}
          <Globo t={t} desde={c.remate + 0.15} x={150} y={300} texto="¡YA ES MAÑANA!" color={AMARILLO} size={24} />
        </>
      );
    }
    if (i === 1) {
      const llega = entra((t - c.remate) / 0.45), dni = c.remate + 0.55;
      if (t >= dni) ruben = rubenEn("feliz", Math.sin(t * 6) * 4);
      extra = remate ? (
        <>
          <div style={S({ left: lerp(420, 262, llega), top: 600 })}><Elba w={110} t={t} paso={llega < 1 ? t * 10 : 0} /></div>
          {t >= dni && (
            <div style={S({ left: 130, top: 300, width: 190, height: 118, borderRadius: 10, background: "#DDEBFF", border: `4px solid ${O}`, boxShadow: "0 8px 0 #0006", transform: `rotate(-8deg) scale(${sp(t - dni, 1.2, 20, 0.4) * (t - dni < 0.07 ? 1.8 : 1)})` })}>
              <div style={S({ left: 0, right: 0, top: 0, height: 22, background: "#4A78C2", borderRadius: "6px 6px 0 0", font: `900 14px/22px ${BODY}`, color: BLANCO, textAlign: "center" })}>DOCUMENTO</div>
              <div style={S({ left: 10, top: 32, width: 50, height: 62, borderRadius: 6, background: "#F2C3A6", border: `3px solid ${O}` })}>
                <div style={S({ left: 13, top: 4, width: 22, height: 14, borderRadius: "50%", background: "#D9D9DE" })} />
              </div>
              <div style={S({ left: 68, top: 32, font: `900 15px ${BODY}`, color: O })}>ELBA</div>
              <div style={S({ left: 68, top: 52, font: `900 34px ${DISP}`, color: ROJO })}>101</div>
              <div style={S({ left: 128, top: 66, font: `900 13px ${BODY}`, color: ROJO })}>AÑOS</div>
            </div>
          )}
        </>
      ) : null;
    }
    if (i === 2) {
      const pre = ip(t, c.remate - 0.5, c.remate);
      const rayo = t >= c.remate && t < c.remate + 0.3;
      hollin = t >= c.remate ? 1 : 0;
      ruben = (
        <div style={S({ left: 0, top: 0, filter: t >= c.remate ? "brightness(0.35) saturate(0.3)" : undefined })}>
          {rubenEn(t >= c.remate ? "shock" : "feliz", t >= c.remate ? Math.sin(t * 40) * (t < c.remate + 0.5 ? 6 : 1) : 0)}
        </div>
      );
      extra = (
        <>
          <div style={S({ left: 40, top: -60 + (1 - pre) * -120, width: 200, height: 90, borderRadius: 50, background: "#3B3F4E", boxShadow: "60px 10px 0 #3B3F4E, -40px 14px 0 #3B3F4E", opacity: pre })} />
          {rayo && Math.floor((t - c.remate) * 30) % 2 === 0 && (
            <svg width={360} height={640} viewBox="0 0 360 640" style={{ left: 0, top: 0, overflow: "visible" }}>
              <polyline points="140,-20 100,90 150,120 95,230 130,250 110,300" fill="none" stroke="#FFF59D" strokeWidth={16} strokeLinejoin="round" />
              <polyline points="140,-20 100,90 150,120 95,230 130,250 110,300" fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
            </svg>
          )}
          {t >= c.remate + 0.3 && [0, 1, 2].map((k) => {
            const q = ((t - c.remate) * 0.8 + k / 3) % 1;
            return <div key={k} style={S({ left: 92 + k * 16 + Math.sin(t * 5 + k) * 6, top: 200 - q * 80, width: 16, height: 16, borderRadius: "50%", background: "#555", opacity: (1 - q) * 0.8 })} />;
          })}
        </>
      );
    }
    if (i === 3) {
      const largo = lerp(20, 330, entra((t - c.llega) / 0.6));
      extra = (
        <>
          <div style={S({ left: SX - 50, top: SY + 30, width: 100, height: largo, background: "#FFFDF4", border: `3px solid ${O}`, borderTop: "none", transform: `rotate(${Math.sin(t * 2) * 1.5}deg)`, transformOrigin: "50% 0", overflow: "hidden" })}>
            {["Marta", "el Tano", "Juan", "Rosa", "Coqui", "Pocho", "Nelly", "Cacho", "Mirta", "Tito", "Lalo", "Beba"].map((n, k) => (
              <div key={k} style={S({ left: 8, top: 8 + k * 26, font: `16px ${MARKER}`, color: O })}>{n}</div>
            ))}
          </div>
          {fila(remate ? 0.6 : 1, { vuelta: remate ? entra((t - c.remate) / 0.4) : 0 })}
          <Globo t={t} desde={c.remate + 0.1} x={40} y={430} texto="¡HMPF!" color="#FFD6D6" />
          <Globo t={t} desde={c.remate + 0.35} x={210} y={410} texto="¡NO TE HABLO MÁS!" color="#FFD6D6" size={18} />
        </>
      );
      if (remate) ruben = rubenEn("llora");
    }
    capa = (
      <Mundo c={cam}>
        <Fachada t={t} ruben={ruben} noche={noche} hollin={hollin} cuaderno={0.6 + i * 0.1} />
        {i !== 3 ? null : extra}
        <div style={S({ left: SX, top: lerp(-260, SY, cae) })}>
          <Cartel texto={CARTELES[i]} rot={-4 + Math.sin(t * 3) * 1.5 + (1 - cae) * 20} tachado={tachado} w={i === 3 ? 120 : 150} />
        </div>
        {i === 3 ? null : extra}
      </Mundo>
    );
    if (i === 3 && remate) textos = <Chip t={t} desde={c.remate + 0.6} hasta={c.tacha + 0.3} texto="PAGARON: 0" top={190} fondo={ROJO} color={BLANCO} size={22} />;
  }

  // ===== 6 · el cuaderno ya suma $96.000 =====
  const n6 = a6 + D(6) * 0.38;
  sonidos.push({ en: a6 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a6 + 0.05, sfx: "thump", vol: 0.6 }, { en: a6 + 0.1, sfx: "glitch", vol: 0.4 }, ...Array.from({ length: 8 }, (_, k) => ({ en: n6 + k * 0.08, sfx: "tic", vol: 0.3 })), { en: n6 + 0.7, sfx: "slam", vol: 0.7 });
  golpes.push([a6 + 0.05, 8], [n6 + 0.7, 10]);
  if (escena === 6) {
    casilleros = false;
    const c = camara(t, [...latigo(a6, 180, 340, 1.0), { t: a6 + 0.4, x: 180, y: 330, z: 1.12, r: 0, d: D(6) }]);
    const boca = 0.4 + 0.5 * Math.abs(Math.sin(t * 5));
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "radial-gradient(circle at 50% 50%, #5a1018, #12030a)" })} />
        <div style={S({ left: 180, top: 430, transform: `scale(${1 + ip(t, a6, a6 + D(6)) * 0.3}) rotate(${Math.sin(t * 6) * 3}deg)` })}><CuadernoMonstruo w={230} boca={boca} t={t} /></div>
        {Array.from({ length: 10 }, (_, k) => {
          const q = ((t - a6) * 0.9 + rnd(k)) % 1;
          return <div key={k} style={S({ left: 180 + Math.cos(k * 2.1) * (240 - q * 230), top: 330 + Math.sin(k * 2.1) * (300 - q * 280) })}><Papelito rot={k * 50 + t * 200} /></div>;
        })}
        <Pj x={70} y={600} w={110} rot={Math.sin(t * 20) * 3}><Ruben expr="llora" t={t} /></Pj>
      </Mundo>
    );
    const n = t < n6 ? null : 96000 * entra((t - n6) / 0.7);
    textos = (
      <>
        <Golpe t={t} desde={a6 + 0.05} texto="TE DEBEN" top={90} size={34} color={BLANCO} sombra={O} />
        {n !== null && <Golpe t={t} desde={n6} texto={`$${fmtN(n)}`} top={130} size={64} color={ROJO} sombra={O} rot={-3} />}
      </>
    );
  }

  // ===== 7 · El 5: comparación 4 CARTELES vs 1 TOQUE, la app real y WhatsApp =====
  const parte7 = a7 + 0.1 + D(7) * 0.31, tap7 = a7 + D(7) * 0.66;
  sonidos.push({ en: a7 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a7 + 0.05, sfx: "slam", vol: 0.5 }, { en: a7 + 0.35, sfx: "sello", vol: 0.4 }, { en: parte7 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: parte7 + 0.1, sfx: "thump", vol: 0.4 }, { en: tap7, sfx: "click", vol: 0.6 }, { en: tap7 + 0.08, sfx: "ding", vol: 0.5 }, ...Array.from({ length: 5 }, (_, k) => ({ en: tap7 + 0.3 + k * 0.12, sfx: "whoosh", vol: 0.22 })), { en: tap7 + 0.9, sfx: "coins", vol: 0.4 });
  golpes.push([a7 + 0.05, 5], [tap7, 5]);
  if (escena === 7) {
    if (t < parte7) {
      const kk = entra((t - a7) / 0.3);
      casilleros = false;
      capa = (
        <>
          <div style={S({ inset: 0, background: O })} />
          <div style={S({ left: 8 - (1 - kk) * 200, top: 90, width: 168, height: 380, borderRadius: 16, overflow: "hidden", background: "linear-gradient(#3a0a10, #160407)", border: `4px solid ${ROJO}` })}>
            <div style={S({ left: 0, right: 0, top: 16, textAlign: "center", font: `900 26px ${DISP}`, color: ROJO })}>4 CARTELES</div>
            {CARTELES.map((x, k) => (
              <div key={k} style={S({ left: 50 + (k % 2) * 68, top: 120 + Math.floor(k / 2) * 110 })}><Cartel texto={x} w={70} rot={(k % 2 ? 6 : -6)} tachado={1} /></div>
            ))}
            <div style={S({ left: 0, right: 0, top: 320, textAlign: "center", font: `900 28px ${DISP}`, color: BLANCO })}>$0</div>
          </div>
          <div style={S({ left: 184 + (1 - kk) * 200, top: 90, width: 168, height: 380, borderRadius: 16, overflow: "hidden", background: "linear-gradient(#0d3a26, #041a10)", border: `4px solid ${VERDE}` })}>
            <div style={S({ left: 0, right: 0, top: 16, textAlign: "center", font: `900 26px ${DISP}`, color: VERDE })}>1 TOQUE</div>
            <div style={S({ left: 44, top: 120, width: 80, height: 150, borderRadius: 16, background: "#0b0d14", border: `4px solid #3a3f55`, transform: `rotate(${Math.sin(t * 5) * 5}deg)` })}>
              <div style={S({ left: 14, top: 44, width: 44, height: 44, borderRadius: "50%", background: WA, font: `900 26px/44px ${BODY}`, color: BLANCO, textAlign: "center" })}>✓</div>
            </div>
            <div style={S({ left: 0, right: 0, top: 320, textAlign: "center", font: `900 20px ${DISP}`, color: BLANCO })}>RECORDATORIO</div>
          </div>
        </>
      );
    } else {
      casilleros = false;
      const r = aGrabacion(t, [[parte7, 0], [tap7 - 0.25, 1.5], [tap7, 1.86], [tap7 + 0.4, 2.4]], 4.858);
      const c = camara(t, [{ t: -9, x: 180, y: 330, z: 1.25, r: 4 }, { t: parte7 + 0.05, x: 180, y: 320, z: 1.0, r: 0, d: 0.35 }, { t: tap7 - 0.3, x: 180, y: 380, z: 1.3, r: -2, d: 0.3 }, { t: tap7 + 0.3, x: 180, y: 320, z: 0.95, r: 0, d: 0.4 }]);
      capa = (
        <Mundo c={c}>
          <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "radial-gradient(circle at 50% 45%, #1d6b45, #06180f)" })} />
          {t >= tap7 + 0.25 && Array.from({ length: 6 }, (_, k) => {
            const q = entra((t - tap7 - 0.25 - k * 0.1) / 0.6);
            const ang = -Math.PI / 2 + (k - 2.5) * 0.55;
            return <div key={k} style={S({ left: 180 + Math.cos(ang) * q * 230 - 18, top: 330 + Math.sin(ang) * q * 300 - 18, width: 36, height: 36, borderRadius: "50%", background: WA, border: `3px solid ${BLANCO}`, font: `900 20px/30px ${BODY}`, color: BLANCO, textAlign: "center", opacity: q > 0 && q < 1 ? 1 : q >= 1 ? 0 : 0 })}>✓</div>;
          })}
          <div style={S({ left: 180, top: 330 })}><Tel src="tomas/p3/app.mp4" r={r} w={180} alto={780 / 360} /></div>
          {t >= tap7 + 0.9 && Array.from({ length: 8 }, (_, k) => {
            const q = ((t - tap7 - 0.9) * 1.2 + rnd(k)) % 1;
            return <div key={k} style={S({ left: 30 + rnd(k + 3) * 300, top: -20 + q * 700 })}><Moneda rot={t * 8 + k} /></div>;
          })}
        </Mundo>
      );
      textos = <Chip t={t} desde={tap7 + 0.15} hasta={a8} texto="RECORDATORIO POR WHATSAPP" top={64} fondo={WA} color={BLANCO} size={18} />;
      subTop = 520;
    }
  }

  // ===== 8 · Cierre: "¿Y tu cartel qué dice?" + comentá KIOSCO =====
  const cta = a8 + D(8) * 0.5;
  sonidos.push({ en: a8 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a8 + 0.05, sfx: "thump", vol: 0.4 }, { en: cta, sfx: "ding", vol: 0.5 }, ...Array.from({ length: 6 }, (_, k) => ({ en: cta + 0.62 + k * 0.07, sfx: "tic", vol: 0.25 })), { en: loop - 0.05, sfx: "whoosh", vol: 0.55 }, { en: loop, sfx: "slam", vol: 0.6 });
  golpes.push([a8 + 0.05, 4], [loop, 8]);
  if (escena === 8) {
    const c = camara(t, [...latigo(a8, 180, 330, 1.0), { t: a8 + 0.4, x: 190, y: 320, z: 1.08, r: 0, d: 3 }]);
    const tipeo = "KIOSCO".slice(0, Math.floor(clamp((t - cta - 0.6) / 0.42, 0, 1) * 6));
    capa = (
      <Mundo c={c}>
        <Fachada t={t} ruben={rubenEn("feliz", Math.sin(t * 6) * 4)} />
        <div style={S({ left: SX, top: SY })}><Cartel texto={"¿Y EL TUYO\nQUÉ DICE?"} rot={-3 + Math.sin(t * 3) * 2} /></div>
        {Array.from({ length: 4 }, (_, k) => (
          <div key={k} style={S({ left: 60 + k * 70, top: 560, transform: "scale(1.5)", transformOrigin: "50% 100%" })}><Vecino color={COLORES[k + 1]} paso={0} bolsa /></div>
        ))}
        <div style={S({ left: 262, top: 600 })}><Elba w={90} t={t} paso={0} /></div>
      </Mundo>
    );
    casilleros = false;
    textos = (
      <>
        {t >= cta && (
          <div style={S({ left: 30, right: 30, top: 40, height: 60, borderRadius: 30, background: BLANCO, border: `3px solid ${O}`, transform: `scale(${sp(t - cta, 1.1)})`, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", boxShadow: "0 8px 0 #0006" })}>
            <span style={{ position: "relative", font: `600 18px ${BODY}`, color: "#888" }}>Comentá:</span>
            <span style={{ position: "relative", font: `900 30px ${DISP}`, color: O }}>{tipeo}<span style={{ position: "relative", opacity: Math.sin(t * 12) > 0 ? 1 : 0, color: "#FE2C55" }}>|</span></span>
          </div>
        )}
        <Chip t={t} desde={a8 + D(8) + 0.1} hasta={999} texto="7 días gratis · $12.900 por mes" top={116} fondo={VERDE} color={BLANCO} size={17} />
      </>
    );
  }

  // ===== 9 · Loop: igual que el cuadro 0 =====
  if (escena === 9) {
    const c = camara(t, [{ t: -9, x: 180, y: 330, z: 1.45, r: -4 }]);
    capa = <Mundo c={c}><Fachada t={t} ruben={rubenEn("feliz")} />{fila(0)}</Mundo>;
    textos = <Golpe t={t} desde={loop} texto={<>5 CARTELES<br />PARA NO FIAR</>} top={20} size={40} color={AMARILLO} sombra={O} />;
  }

  const activo = escena >= 2 && escena <= 5 ? escena - 1 : escena === 7 ? 5 : 0;
  const tramo = tramoSub(t, T, d);
  const fondo = (
    <>
      {capa}
      {casilleros && <Casilleros t={t} tachados={escena === 9 ? [] : tachados} activo={activo} cinco={escena === 7 || escena === 8 ? 1 : 0} />}
      {textos}
      <Subtitulo t={t} tramo={tramo} top={subTop} />
      <div style={S({ inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, #0008 100%)" })} />
      {t >= cart[2].remate && t < cart[2].remate + 0.25 && <div style={S({ inset: 0, background: "#fff", opacity: 0.85 * (1 - (t - cart[2].remate) / 0.25) })} />}
      {[0.01, a2, a3, a4, a5, a6, a7, a8, loop].map((x, k) => (t >= x && t < x + 0.14 ? <div key={k} style={S({ inset: 0, background: "#fff", opacity: (k === 0 ? 0.7 : 0.4) * (1 - (t - x) / 0.14) })} /> : null))}
    </>
  );
  const hs = temblor(t, golpes);
  return (
    <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos.filter((s) => s.en >= 0 && s.en < total)} ocultos={[]} fondo={fondo} frente={null}
      sobre={<><Voces carpeta="tt-22" T={T} ids={IDS} fps={fps} /><Pulso fps={fps} fin={total} silencios={[[a6 - 0.4, a6]]} vol={0.1} /></>} />
  );
};
