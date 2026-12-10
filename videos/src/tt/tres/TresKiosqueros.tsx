import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../../public/voces/tt-20/dialogo.json";
import { clamp } from "../../lib/anim";
import { BODY, DISP } from "../../lib/fuentes";
import { guionSchema } from "../../lib/guion";
import type { VideoProps } from "../../Video";
import { Marco, temblor } from "../../v6/comun";
import { entra, sp } from "../../v8/comun";
import { aGrabacion } from "../../fb/DemoFB";
import { Pulso, Voces, lineaDeVoz } from "../motion";
import { Chip, FondoColor, Golpe, Mundo, S, Subtitulo, Tel, camara, ip, latigo, lerp, rnd } from "../MiBarrio";
import { Gota, Nora, O, Ruben, Tito, estrella } from "./personajes";

// TT-20 "Los 3 kiosqueros" (10/12/2026). Humor de kiosquero en 2D: Rubén (fía a todos), Tito (le compra todo al
// preventista) y Nora (la "tacaña" que de noche le habla al celular). Personajes de la lámina aprobada (personajes.tsx).
// Física de dibujo animado, latigazos de cámara, pantalla partida y visión nocturna. Pantallas reales: tt-18 y v8-12.
// Voz Orus frase por frase (guiones/dialogos/tt-20.json); la línea de tiempo sale de lo que dura cada voz.

const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8"];
const AIRE: Record<string, number> = { f1: 0.18, f2: 0.1, f3: 0.2, f4: 0.1, f5: 0.2, f6: 0.12, f7: 0.15, f8: 0.1 };
const linea = () => lineaDeVoz(FR, IDS, AIRE, 0.2);
export const durTT20 = () => linea().fin + 1.0;
const g = guionSchema.parse({ id: "tt-20", titulo: "Los 3 kiosqueros", duracionSeg: 32, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const TXT: Record<string, string> = {
  f1: "¡Tres kiosqueros, misma cuadra! Uno solo llega a fin de mes, ¿cuál?",
  f2: "Rubén, el buenazo: le fía a todo el barrio.",
  f3: "El cuaderno creció tanto… que se lo comió.",
  f4: "Tito: le compra todo al preventista.",
  f5: "Depósito lleno… y la caja vacía.",
  f6: "Y Nora… dicen que es tacaña, pero de noche hace algo raro.",
  f7: "Le habla al celular, y sabe cuánto ganó, a quién cobrarle y qué le deja plata.",
  f8: "¿Vos sos Rubén, Tito o Nora? Comentá KIOSCO y probala siete días gratis.",
};

const ROJO = "#D63A2F", AZUL = "#2F6FD6", VERDE = "#2E7D55", AMARILLO = "#FFE21A", ORO = "#FFC400", BLANCO = "#fff";
const MARKER = `"Permanent Marker", ${BODY}`;

// ---------- piezas ----------
/** Personaje parado con los pies en (x, y) y ancho w. */
export const Pj: React.FC<{ x: number; y: number; w: number; rot?: number; sx?: number; sy?: number; children: React.ReactElement<{ style?: React.CSSProperties }> }> = ({ x, y, w, rot = 0, sx = 1, sy = 1, children }) => (
  <div style={S({ left: x - w / 2, top: y - w * 1.55, width: w, height: w * 1.6, transformOrigin: "50% 97%", transform: `rotate(${rot}deg) scale(${sx}, ${sy})` })}>
    {React.cloneElement(children, { style: { width: w, height: w * 1.6 } })}
  </div>
);

export const KioscoFrente: React.FC<{ color: string; letra: string; w: number; luz?: number }> = ({ color, letra, w, luz = 0 }) => (
  <svg viewBox="0 0 120 160" width={w} height={(w * 160) / 120} style={{ overflow: "visible" }}>
    <rect x={6} y={30} width={108} height={126} fill="#F3E6CF" stroke={O} strokeWidth={4} />
    <rect x={20} y={62} width={80} height={56} fill={luz > 0 ? `rgba(124,255,178,${0.35 + luz * 0.6})` : "#BFE3F2"} stroke={O} strokeWidth={4} />
    {[78, 96].map((y) => <line key={y} x1={20} y1={y} x2={100} y2={y} stroke={O} strokeWidth={3} />)}
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={26 + i * 15} y={66 + (i % 2) * 2} width={9} height={11} fill={["#E5383B", "#F5A524", "#16794A", "#2F6FD6", "#B15C8A"][i]} opacity={luz > 0 ? 0.4 : 1} />)}
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={24 + i * 15} y={84} width={10} height={11} fill={["#F5A524", "#2F6FD6", "#E5383B", "#16794A", "#F5A524"][i]} opacity={luz > 0 ? 0.4 : 1} />)}
    <rect x={10} y={122} width={100} height={34} fill="#C9B08A" stroke={O} strokeWidth={4} />
    <path d={`M0 30 L120 30 L114 48 ${Array.from({ length: 6 }, (_, i) => `Q${104 - i * 19} 58 ${95 - i * 19} 48`).join(" ")} L6 48 Z`} fill={color} stroke={O} strokeWidth={4} />
    {[1, 3, 5].map((i) => <rect key={i} x={i * 19 - 5} y={30} width={10} height={18} fill="#fff" opacity={0.5} />)}
    <rect x={30} y={4} width={60} height={26} rx={4} fill="#fff" stroke={O} strokeWidth={4} />
    <text x={60} y={25} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={22} fill={color}>{letra}</text>
  </svg>
);

export const Vecino: React.FC<{ color: string; paso: number; bolsa?: boolean }> = ({ color, paso, bolsa }) => (
  <svg viewBox="0 0 60 120" width={42} height={84} style={{ overflow: "visible", left: -21, top: -84 }}>
    <rect x={20} y={70} width={8} height={40} rx={4} fill="#3B3B4A" transform={`rotate(${Math.sin(paso) * 18} 24 72)`} />
    <rect x={32} y={70} width={8} height={40} rx={4} fill="#3B3B4A" transform={`rotate(${-Math.sin(paso) * 18} 36 72)`} />
    <rect x={14} y={34} width={32} height={42} rx={12} fill={color} stroke={O} strokeWidth={3} />
    <circle cx={30} cy={20} r={15} fill="#E6A57E" stroke={O} strokeWidth={3} />
    <circle cx={35} cy={18} r={2.5} fill={O} />
    {bolsa && <path d="M44 60 h14 l-2 20 h-10 Z" fill="#fff" stroke={O} strokeWidth={2.5} />}
  </svg>
);

const CajaD: React.FC<{ w?: number; rot?: number; txt?: string }> = ({ w = 46, rot = 0, txt = "PROMO" }) => (
  <div style={S({ left: -w / 2, top: -w * 0.34, width: w, height: w * 0.68, background: "#C99457", border: `3px solid ${O}`, borderRadius: 3, transform: `rotate(${rot}deg)`, boxShadow: "inset 0 7px 0 #B07C42" })}>
    <div style={S({ left: w / 2 - 6, top: 0, width: 8, height: "100%", background: "#E9CF9C" })} />
    <div style={S({ left: 0, right: 0, top: w * 0.3, textAlign: "center", font: `900 ${w * 0.17}px ${BODY}`, color: "#5C3A12" })}>{txt}</div>
  </div>
);

const Camion: React.FC<{ w: number; rueda: number }> = ({ w, rueda }) => (
  <svg viewBox="0 0 220 120" width={w} height={(w * 120) / 220} style={{ overflow: "visible" }}>
    <rect x={4} y={10} width={150} height={82} rx={6} fill="#F7F7F7" stroke={O} strokeWidth={5} />
    <text x={79} y={58} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={19} fill={AZUL}>PREVENTISTA</text>
    <path d="M154 38 H190 L214 64 V92 H154 Z" fill={AZUL} stroke={O} strokeWidth={5} />
    <path d="M164 46 H186 L202 64 H164 Z" fill="#BFE3F2" stroke={O} strokeWidth={4} />
    {[46, 180].map((x) => (
      <g key={x} transform={`rotate(${rueda} ${x} 96)`}>
        <circle cx={x} cy={96} r={19} fill="#222" stroke={O} strokeWidth={4} />
        <circle cx={x} cy={96} r={8} fill="#aaa" />
        <rect x={x - 2} y={80} width={4} height={10} fill="#777" />
      </g>
    ))}
  </svg>
);

/** El cuaderno de fiados monstruo: tapa de arriba con ojos, mandíbula abierta con dientes de hoja. */
export const CuadernoMonstruo: React.FC<{ w: number; boca: number; t: number }> = ({ w, boca, t }) => {
  const h = w * 1.2, gap = boca * h * 0.45;
  const mitad = (arriba: boolean) => (
    <div style={S({ left: -w / 2, top: arriba ? -h / 2 - gap / 2 : gap / 2, width: w, height: h / 2, background: "#1F1F1F", border: `4px solid ${O}`, borderRadius: arriba ? "10px 10px 2px 2px" : "2px 2px 10px 10px", overflow: "hidden" })}>
      <div style={S({ left: w * 0.06, top: 0, width: w * 0.06, height: "100%", background: "#C62828" })} />
      {arriba ? (
        <>
          {[0.36, 0.68].map((x, i) => (
            <div key={i} style={S({ left: w * x - w * 0.09, top: h * 0.12, width: w * 0.18, height: w * 0.18, borderRadius: "50%", background: "#fff", border: `3px solid ${O}` })}>
              <div style={S({ left: w * 0.05 + Math.sin(t * 9) * 3, top: w * 0.05, width: w * 0.07, height: w * 0.07, borderRadius: "50%", background: O })} />
            </div>
          ))}
          <div style={S({ left: w * 0.24, top: h * 0.07, width: w * 0.22, height: 6, background: "#C62828", transform: "rotate(18deg)" })} />
          <div style={S({ left: w * 0.58, top: h * 0.07, width: w * 0.22, height: 6, background: "#C62828", transform: "rotate(-18deg)" })} />
        </>
      ) : (
        <div style={S({ left: w * 0.18, right: w * 0.06, top: h * 0.14, height: h * 0.16, background: "#FBF8EE", border: `3px solid ${O}`, textAlign: "center", font: `${h * 0.1}px/${h * 0.16}px ${MARKER}`, color: "#C62828" })}>FIADOS</div>
      )}
    </div>
  );
  return (
    <div style={S({ left: 0, top: 0 })}>
      <div style={S({ left: -w * 0.46, top: -gap / 2 - 4, width: w * 0.92, height: gap + 8, background: "#5A0E14" })} />
      {Array.from({ length: 9 }, (_, i) => (
        <React.Fragment key={i}>
          <div style={S({ left: -w * 0.44 + i * w * 0.1, top: -gap / 2 - 2, width: 0, height: 0, borderLeft: `${w * 0.045}px solid transparent`, borderRight: `${w * 0.045}px solid transparent`, borderTop: `${w * 0.08}px solid #FBF8EE` })} />
          <div style={S({ left: -w * 0.44 + i * w * 0.1, top: gap / 2 - w * 0.08 + 2, width: 0, height: 0, borderLeft: `${w * 0.045}px solid transparent`, borderRight: `${w * 0.045}px solid transparent`, borderBottom: `${w * 0.08}px solid #FBF8EE` })} />
        </React.Fragment>
      ))}
      {mitad(true)}
      {mitad(false)}
    </div>
  );
};

const Registradora: React.FC<{ abre: number; t: number }> = ({ abre, t }) => (
  <div style={S({ left: -80, top: -70, width: 160, height: 140 })}>
    <div style={S({ left: 20, top: 0, width: 120, height: 34, background: "#2B2B33", border: `4px solid ${O}`, borderRadius: 6 })}>
      <div style={S({ left: 10, top: 6, width: 92, height: 18, background: "#9CFFB0", font: `900 15px/18px ${BODY}`, color: "#0E3B2A", textAlign: "right", paddingRight: 4 })}>$ 0</div>
    </div>
    <div style={S({ left: 0, top: 34, width: 160, height: 66, background: "#D9D3C6", border: `4px solid ${O}`, borderRadius: 8 })}>
      {Array.from({ length: 8 }, (_, i) => <div key={i} style={S({ left: 14 + (i % 4) * 34, top: 8 + Math.floor(i / 4) * 26, width: 26, height: 18, borderRadius: 4, background: "#fff", border: `2px solid ${O}` })} />)}
    </div>
    <div style={S({ left: 6, top: 98 + abre * 26, width: 148, height: 34, background: "#BDB6A8", border: `4px solid ${O}`, borderRadius: 4 })}>
      <div style={S({ left: 8, top: 4, width: 128, height: 18, background: "#3a352d", borderRadius: 2 })} />
    </div>
    {abre > 0.5 && (
      <div style={S({ left: 74 + Math.sin(t * 5) * 30 + (t % 3) * 10, top: 110 - (abre - 0.5) * 120 + Math.sin(t * 13) * 6, font: "22px sans-serif", transform: `scaleX(${Math.sin(t * 30) > 0 ? 1 : -1})` })}>
        <svg width={30} height={22} viewBox="0 0 30 22" style={{ left: -15, top: -11 }}>
          <ellipse cx={15} cy={11} rx={3} ry={7} fill="#5C4A3A" />
          <path d={`M15 11 Q2 ${Math.sin(t * 40) * 8} 2 14 Z M15 11 Q28 ${Math.sin(t * 40) * 8} 28 14 Z`} fill="#A8957F" stroke={O} strokeWidth={1.5} />
        </svg>
      </div>
    )}
  </div>
);

export const Moneda: React.FC<{ rot: number }> = ({ rot }) => (
  <div style={S({ left: -11, top: -11, width: 22, height: 22, borderRadius: "50%", background: `radial-gradient(circle at 35% 35%, #FFE98A, ${ORO} 60%, #B26B00)`, border: `2px solid #8A5200`, transform: `scaleX(${Math.cos(rot)})`, font: `900 12px/18px ${BODY}`, color: "#8A5200", textAlign: "center" })}>$</div>
);

export const Polvo: React.FC<{ t: number; en: number; x: number; y: number; ancho?: number }> = ({ t, en, x, y, ancho = 90 }) => {
  const k = ip(t, en, en + 0.6);
  if (t < en || k >= 1) return null;
  return (
    <>
      {Array.from({ length: 7 }, (_, i) => {
        const dx = (i - 3) / 3;
        return <div key={i} style={S({ left: x + dx * ancho * (0.4 + k) - 14, top: y - 14 - k * 18 * (1 - Math.abs(dx)), width: 28, height: 28, borderRadius: "50%", background: "#E8DCC8", opacity: (1 - k) * 0.9, transform: `scale(${0.6 + k * 1.2})` })} />;
      })}
    </>
  );
};

/** Visión nocturna: verde, líneas, REC y el paso de zoom. */
const VisionNocturna: React.FC<{ t: number; k: number; paso: string }> = ({ t, k, paso }) => (
  <div style={S({ inset: 0, opacity: k, pointerEvents: "none" })}>
    <div style={S({ inset: 0, background: "#16ff6a", mixBlendMode: "multiply" })} />
    <div style={S({ inset: 0, background: "repeating-linear-gradient(0deg, #00000033 0 2px, transparent 2px 4px)", transform: `translateY(${(t * 40) % 4}px)` })} />
    <div style={S({ inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 45%, #000c 100%)" })} />
    <div style={S({ left: 18, top: 16, font: `800 18px ${BODY}`, color: "#b8ffcf" })}><span style={{ position: "static", color: "#ff4040", opacity: Math.sin(t * 8) > 0 ? 1 : 0.2 }}>●</span> REC 23:47</div>
    <div style={S({ right: 18, top: 16, font: `800 18px ${BODY}`, color: "#b8ffcf" })}>{paso}</div>
    {[[30, 60], [330, 60], [30, 400], [330, 400]].map(([x, y], i) => (
      <div key={i} style={S({ left: x - 14, top: y - 14, width: 28, height: 28, borderLeft: i % 2 ? undefined : "3px solid #b8ffcf", borderRight: i % 2 ? "3px solid #b8ffcf" : undefined, borderTop: i < 2 ? "3px solid #b8ffcf" : undefined, borderBottom: i >= 2 ? "3px solid #b8ffcf" : undefined })} />
    ))}
  </div>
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

export const TresKiosqueros: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, fin, d } = linea();
  const total = fin + 1.0;
  const A = IDS.map((id) => T[id] - 0.1);
  const [, a2, a3, a4, a5, a6, a7, a8] = A;
  const D = (n: number) => d(`f${n}`);
  const escena = t < a2 ? 1 : t < a3 ? 2 : t < a4 ? 3 : t < a5 ? 4 : t < a6 ? 5 : t < a7 ? 6 : t < a8 ? 7 : 8;
  const sonidos: { en: number; sfx: string; vol?: number }[] = [];
  const golpes: [number, number][] = [];
  let capa: React.ReactNode = null;
  let textos: React.ReactNode = null;
  let subTop = 446;

  // ===== 1 · GANCHO: tres kioscos caen del cielo, salen los tres, "¿CUÁL?" =====
  const caida = [-0.15, 0.14, 0.4];
  const q1 = T.f1 + D(1) * 0.42, q2 = T.f1 + D(1) * 0.8;
  caida.forEach((c, i) => sonidos.push({ en: Math.max(0, c + 0.17), sfx: "slam", vol: 0.75 - i * 0.1 }, { en: Math.max(0, c + 0.17), sfx: "metal", vol: 0.4 }));
  sonidos.push(...[0.85, 1.0, 1.15].map((en) => ({ en, sfx: "click", vol: 0.5 })), { en: q1 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: q1, sfx: "thump", vol: 0.55 }, { en: q2 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: q2 + 0.02, sfx: "slam", vol: 0.5 });
  caida.forEach((c, i) => golpes.push([Math.max(0.01, c + 0.17), 12 - i * 2]));
  golpes.push([q1, 4], [q2, 7]);
  if (escena === 1) {
    const c = camara(t, [
      { t: -9, x: 110, y: 300, z: 1.3, r: -3 },
      { t: 0.55, x: 180, y: 320, z: 1.0, r: 0, d: 0.4 },
      { t: q1, x: 180, y: 360, z: 1.3, r: -2, d: 0.3 },
      { t: q2, x: 180, y: 330, z: 1.05, r: 2, d: 0.28 },
    ]);
    const datos = [
      { x: 66, col: ROJO, l: "A", pj: <Ruben expr="feliz" t={t} /> },
      { x: 180, col: AZUL, l: "B", pj: <Tito expr="manija" t={t} /> },
      { x: 294, col: VERDE, l: "C", pj: <Nora expr="sospecha" t={t} /> },
    ];
    capa = (
      <>
        <div style={S({ inset: 0, background: "linear-gradient(#6EC8FF, #CDEFFF 60%, #FFE9B0)" })} />
        <Mundo c={c}>
          <div style={S({ left: -200, top: 392, width: 760, height: 400, background: "#B9B2A6", borderTop: `5px solid ${O}` })} />
          <div style={S({ left: -200, top: 470, width: 760, height: 300, background: "#8E877C" })} />
          {[0, 1, 2, 3].map((i) => <div key={i} style={S({ left: -60 + i * 150 + ((t * 8) % 150) * 0, top: 120 + (i % 2) * 30, width: 70, height: 24, borderRadius: 12, background: "#fff", opacity: 0.8 })} />)}
          {datos.map((k, i) => {
            const p = clamp((t - caida[i]) / 0.17, 0, 1);
            const y = lerp(-520, 0, p * p);
            const aplasta = t > caida[i] + 0.17 ? 1 - Math.exp(-14 * (t - caida[i] - 0.17)) * Math.cos((t - caida[i] - 0.17) * 30) * 0.18 : 1;
            const salta = sp(t - 0.85 - i * 0.15, 1.15, 16, 0.45);
            const hop = escena === 1 && t > q2 ? Math.abs(Math.sin((t - q2) * 9 + i)) * 10 : 0;
            return (
              <React.Fragment key={i}>
                <div style={S({ left: k.x - 54, top: 252 + y, transformOrigin: "50% 100%", transform: `scale(${2 - aplasta}, ${aplasta})` })}>
                  <KioscoFrente color={k.col} letra={k.l} w={108} />
                </div>
                <Polvo t={t} en={caida[i] + 0.17} x={k.x} y={392} />
                {salta > 0 && <Pj x={k.x} y={468 - hop} w={90} sx={salta} sy={salta}>{k.pj}</Pj>}
                {t > q2 && (
                  <div style={S({ left: k.x - 20, top: 200 - Math.abs(Math.sin((t - q2) * 6 + i * 2)) * 8, transform: `scale(${sp(t - q2 - i * 0.08, 1.2)}) rotate(${Math.sin(t * 5 + i) * 10}deg)`, font: `900 40px ${DISP}`, color: AMARILLO, textShadow: `0 4px 0 ${O}`, width: 40, textAlign: "center" })}>?</div>
                )}
              </React.Fragment>
            );
          })}
        </Mundo>
      </>
    );
    textos = (
      <>
        <Golpe t={t} desde={-0.1} hasta={q2} texto="3 KIOSQUEROS" top={52} size={50} color={AMARILLO} sombra={O} />
        <Golpe t={t} desde={q2} texto="¿CUÁL?" top={44} size={84} color={AMARILLO} sombra={O} rot={-4} />
        <Chip t={t} desde={q1} hasta={q2} texto="UNO SOLO LLEGA A FIN DE MES" top={118} fondo={O} />
      </>
    );
  }

  // ===== 2 · RUBÉN: fila de vecinos, sello FIADO cada vez =====
  const pasos2 = Array.from({ length: 6 }, (_, i) => a2 + 0.35 + i * ((D(2) - 0.2) / 6));
  sonidos.push({ en: a2 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a2 + 0.05, sfx: "thump", vol: 0.4 }, ...pasos2.map((en) => ({ en, sfx: "sello", vol: 0.45 })));
  golpes.push([a2 + 0.05, 5]);
  if (escena === 2) {
    const c = camara(t, [...latigo(a2, 180, 330, 1.1), { t: a2 + 0.4, x: 180, y: 300, z: 1.32, r: 0, d: D(2) }]);
    capa = (
      <>
        <FondoColor t={t} a="#FF9AAE" b="#7A1030" />
        <Mundo c={c}>
          <div style={S({ left: -200, top: 470, width: 760, height: 300, background: "#5a0f22" })} />
          {Array.from({ length: 7 }, (_, i) => {
            const k = (t - a2) / 0.42 - i;
            const x = lerp(-40, 400, clamp(k / 3.2, 0, 1));
            return <div key={i} style={S({ left: x, top: 476, transform: "scale(1.7)", transformOrigin: "0 0" })}><Vecino color={["#F5A524", "#7FC79A", "#9B6BFF", "#4BA3E3", "#FF7A59", "#E0C341", "#5CC3B0"][i]} paso={t * 12 + i} bolsa={x > 180} /></div>;
          })}
          <Pj x={180} y={470} w={176} rot={Math.sin(t * 6) * 2}><Ruben expr="feliz" t={t} /></Pj>
          {pasos2.map((en, i) => t >= en ? (
            <div key={i} style={S({ left: (i % 2 ? 236 : 6) + rnd(i + 3) * 60, top: 150 + i * 46, transform: `rotate(${(rnd(i) - 0.5) * 40}deg) scale(${sp(t - en, 1.3, 20, 0.4) * (t - en < 0.08 ? 1.8 - (t - en) * 10 : 1)})`, padding: "2px 10px", border: "4px solid #C62828", borderRadius: 8, font: `24px ${MARKER}`, color: "#C62828", background: "#ffffffcc" })}>FIADO</div>
          ) : null)}
        </Mundo>
      </>
    );
    textos = <Chip t={t} desde={a2 + 0.1} hasta={a3} texto="A · RUBÉN, EL BUENAZO" top={44} fondo={ROJO} color={BLANCO} />;
  }

  // ===== 3 · El cuaderno crece, abre la boca y se lo come =====
  const morde = a3 + D(3) * 0.66;
  sonidos.push({ en: a3 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a3 + 0.1, sfx: "riser", vol: 0.4 }, { en: a3 + 0.4, sfx: "hoja", vol: 0.4 }, { en: a3 + 0.9, sfx: "hoja", vol: 0.4 }, { en: morde - 0.08, sfx: "whoosh", vol: 0.6 }, { en: morde, sfx: "slam", vol: 0.9 }, { en: morde + 0.5, sfx: "papel", vol: 0.5 });
  golpes.push([morde, 14]);
  if (escena === 3) {
    const c = camara(t, [...latigo(a3, 180, 320, 1.0, -1), { t: a3 + 0.3, x: 180, y: 320, z: 0.92, r: 0, d: D(3) * 0.5 }, { t: morde, x: 180, y: 330, z: 1.25, r: -4, d: 0.18 }, { t: morde + 0.3, x: 180, y: 330, z: 1.12, r: 2, d: 0.6 }]);
    const crece = entra((t - a3) / (D(3) * 0.6));
    const antes = t < morde;
    const k = ip(t, morde - 0.16, morde);
    const w = antes ? lerp(70, 210, crece) + Math.sin(t * 20) * 3 : 250;
    const boca = antes ? (k > 0 ? 0.9 * (1 - k * 0) : 0.25 + 0.35 * crece + Math.abs(Math.sin(t * 9)) * 0.25) : Math.max(0, 0.9 - (t - morde) * 14) * 1;
    const cx = antes ? lerp(lerp(110, 120, crece), 180, k) : 180, cy = antes ? lerp(400, 300, crece) : 300;
    const succion = ip(t, morde - 0.16, morde);
    const rubX = lerp(255, 180, succion), rubY = lerp(470, 360, succion), rubS = lerp(1, 0.5, succion);
    capa = (
      <>
        <FondoColor t={t} a="#FF7B5C" b="#5A0E14" />
        <Mundo c={c}>
          <div style={S({ left: -200, top: 470, width: 760, height: 300, background: "#3a0910" })} />
          {antes && <Pj x={rubX} y={rubY} w={140 * rubS} rot={succion * 40 + Math.sin(t * 30) * 3 * crece}><Ruben expr="shock" t={t} /></Pj>}
          <div style={S({ left: cx, top: cy, transform: `rotate(${antes ? Math.sin(t * 7) * 6 : Math.sin((t - morde) * 25) * 8 * Math.exp(-(t - morde) * 3)}deg) scale(${antes ? 1 : 1 + Math.sin((t - morde) * 6) * 0.04})` })}>
            <CuadernoMonstruo w={w} boca={boca} t={t} />
            {!antes && (
              <>
                {[-1, 1].map((s) => <div key={s} style={S({ left: s * 22 - 8, top: 10, width: 16, height: 70, background: "#5B4636", border: `3px solid ${O}`, borderRadius: 6, transformOrigin: "50% 0", transform: `rotate(${s * 8 + Math.sin(t * 22 + s) * 22}deg)` })}>
                  <div style={S({ left: -10, top: 60, width: 32, height: 16, borderRadius: 8, background: "#3A2A20", border: `3px solid ${O}` })} />
                </div>)}
                {Array.from({ length: 10 }, (_, i) => {
                  const ph = ((t - morde) * 2.2 + i / 10) % 1;
                  const s = i % 2 ? 1 : -1;
                  return <div key={i} style={S({ left: s * (130 + ph * 90), top: -20 - Math.sin(ph * Math.PI) * 70 + ph * 60 })}><svg width={30} height={34} style={{ left: -15, top: -17 }} viewBox="-15 -17 30 34"><Gota x={0} y={0} s={1.1} rot={s * 40} /></svg></div>;
                })}
              </>
            )}
          </div>
        </Mundo>
      </>
    );
    textos = !antes ? <Golpe t={t} desde={morde} texto="¡ÑAM!" top={64} size={92} color={AMARILLO} sombra={O} rot={-6} /> : null;
  }

  // ===== 4 · TITO: el camión del preventista le tira cajas =====
  const llega4 = a4 + 0.45;
  const nCajas = 9;
  const tiros = Array.from({ length: nCajas }, (_, i) => llega4 + 0.1 + i * ((D(4) + 0.2 - 0.5) / nCajas));
  sonidos.push({ en: a4 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a4 + 0.05, sfx: "rattle", vol: 0.5 }, { en: llega4, sfx: "buzz", vol: 0.45 }, { en: llega4 + 0.02, sfx: "thump", vol: 0.5 }, ...tiros.map((en) => ({ en: en + 0.32, sfx: "thump", vol: 0.35 })));
  golpes.push([llega4, 6], ...tiros.map((en) => [en + 0.32, 2] as [number, number]));
  if (escena === 4) {
    const c = camara(t, [...latigo(a4, 190, 320, 1.0), { t: a4 + 0.4, x: 200, y: 330, z: 1.06, r: 0, d: D(4) }]);
    const xc = lerp(560, 285, entra((t - a4) / 0.45));
    capa = (
      <>
        <FondoColor t={t} a="#7FC0FF" b="#0B2A6B" />
        <Mundo c={c}>
          <div style={S({ left: -200, top: 470, width: 760, height: 300, background: "#0a1f4d" })} />
          <div style={S({ left: xc - 80, top: 386 + Math.sin(t * 40) * 1.5 })}><Camion w={180} rueda={-(xc - 285) * 2} /></div>
          {tiros.map((en, i) => {
            const k = clamp((t - en) / 0.32, 0, 1);
            if (t < en) return null;
            const fx = 260, fy = 400, tx = 160 + (i % 3) * 22 - 10, ty = 462 - Math.floor(i / 2) * 26 - (i % 2) * 6;
            const x = lerp(fx, tx, k), y = lerp(fy, ty, k) - Math.sin(k * Math.PI) * 140;
            const wob = k >= 1 ? Math.sin(t * 5 + i) * (2 + i * 0.5) : k * 540;
            return <div key={i} style={S({ left: x, top: y })}><CajaD w={50} rot={wob} txt={["PROMO", "OFERTA", "x 48", "LLEVÁ 3", "PROMO"][i % 5]} /></div>;
          })}
          <Pj x={96} y={470} w={150} rot={Math.sin(t * 9) * 3}><Tito expr="manija" t={t} /></Pj>
          {tiros.map((en, i) => (t >= en + 0.3 && t < en + 0.8 ? <div key={i} style={S({ left: 210 + (i % 3) * 30, top: 250 - (t - en - 0.3) * 90, font: `900 22px ${DISP}`, color: AMARILLO, textShadow: `0 3px 0 ${O}`, opacity: 1 - (t - en - 0.3) / 0.5 })}>+1</div> : null))}
        </Mundo>
      </>
    );
    textos = <Chip t={t} desde={a4 + 0.1} hasta={a5} texto="B · TITO, EL COMPULSIVO" top={44} fondo={AZUL} color={BLANCO} />;
  }

  // ===== 5 · Pantalla partida: depósito lleno (Tito aplastado) / caja vacía (polilla) =====
  const b5 = a5 + D(5) * 0.5;
  sonidos.push({ en: a5 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a5 + 0.05, sfx: "rattle", vol: 0.6 }, { en: a5 + 0.25, sfx: "slam", vol: 0.7 }, { en: b5 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: b5 + 0.1, sfx: "cajon", vol: 0.6 }, { en: b5 + 0.4, sfx: "viento", vol: 0.35 });
  golpes.push([a5 + 0.25, 10], [b5 + 0.1, 4]);
  if (escena === 5) {
    const ent1 = entra((t - a5) / 0.25), ent2 = entra((t - b5) / 0.25);
    const caen = clamp((t - a5) / 0.25, 0, 1);
    capa = (
      <>
        <div style={S({ inset: 0, background: O })} />
        <div style={S({ left: 10, top: 20 - (1 - ent1) * 300, width: 340, height: 222, borderRadius: 18, overflow: "hidden", border: `4px solid ${AMARILLO}`, background: "linear-gradient(#26375e, #0B2A6B)" })}>
          {Array.from({ length: 24 }, (_, i) => {
            const col = i % 6, fila = Math.floor(i / 6);
            const yObj = 200 - fila * 34 - 17;
            const y = lerp(-80 - rnd(i) * 200, yObj, caen * caen);
            return <div key={i} style={S({ left: 34 + col * 56, top: y - 30 })}><CajaD w={54} rot={(rnd(i + 5) - 0.5) * 14} txt={["PROMO", "OFERTA", "x 48", "LLEVÁ 3"][i % 4]} /></div>;
          })}
          <div style={S({ left: 0, top: 0, transform: `scale(${sp(t - a5 - 0.3, 1.15)})`, transformOrigin: "170px 210px" })}>
            <Pj x={170} y={222} w={150} sy={0.42} sx={1.5}><Tito expr="aplastado" t={t} /></Pj>
          </div>
          <div style={S({ left: 14, top: 12, padding: "3px 12px", borderRadius: 999, background: "#16794A", font: `900 20px ${DISP}`, color: BLANCO, transform: `scale(${sp(t - a5 - 0.3, 1.2)})` })}>DEPÓSITO LLENO</div>
        </div>
        <div style={S({ left: 10, top: 252 + (1 - ent2) * 420, width: 340, height: 170, borderRadius: 18, overflow: "hidden", border: `4px solid ${AMARILLO}`, background: "linear-gradient(#5a1a1a, #2a0909)" })}>
          <div style={S({ left: 170, top: 82 })}><Registradora abre={entra((t - b5 - 0.1) / 0.2)} t={t} /></div>
          <div style={S({ left: 14, top: 12, padding: "3px 12px", borderRadius: 999, background: "#E5383B", font: `900 20px ${DISP}`, color: BLANCO, transform: `scale(${sp(t - b5 - 0.25, 1.2)})` })}>CAJA VACÍA</div>
        </div>
      </>
    );
  }

  // ===== 6 · NORA: "tacaña"… y se hace de noche → visión nocturna =====
  const noche = a6 + D(6) * 0.45, vn = a6 + D(6) * 0.74;
  sonidos.push({ en: a6 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a6 + 0.05, sfx: "thump", vol: 0.4 }, { en: a6 + 0.6, sfx: "tic", vol: 0.3 }, { en: noche, sfx: "viento", vol: 0.45 }, { en: noche + 0.2, sfx: "heart", vol: 0.5 }, { en: vn, sfx: "glitch", vol: 0.5 }, { en: vn + 0.05, sfx: "beep", vol: 0.45 }, { en: vn + 0.45, sfx: "beep", vol: 0.45 });
  golpes.push([vn, 3]);
  if (escena === 6) {
    const n = ip(t, noche, noche + 0.35);
    const c = camara(t, [...latigo(a6, 180, 320, 1.08, -1), { t: noche, x: 250, y: 300, z: 1.25, r: 0, d: 0.5 }, { t: vn, x: 250, y: 290, z: 2.0, r: 0, d: 0.15 }, { t: vn + 0.42, x: 250, y: 290, z: 3.0, r: 0, d: 0.15 }]);
    const nVis = ip(t, vn, vn + 0.08);
    capa = (
      <>
        <div style={S({ inset: 0, background: `linear-gradient(${n > 0.5 ? "#0B1630" : "#8FE3BE"}, ${n > 0.5 ? "#1d2c55" : "#E8FFF3"})` })} />
        <div style={S({ inset: 0, background: "linear-gradient(#0B1630, #1d2c55)", opacity: n })} />
        <Mundo c={c}>
          <div style={S({ left: 260 - 30, top: lerp(-40, 70, n), width: 60, height: 60, borderRadius: "50%", background: n > 0 ? "#FFF3C4" : "#FFD34D", boxShadow: `0 0 40px ${n > 0 ? "#fff3c4" : "#ffd34d"}` })} />
          {n > 0.3 && Array.from({ length: 14 }, (_, i) => <div key={i} style={S({ left: rnd(i) * 360, top: rnd(i + 20) * 200, width: 3, height: 3, borderRadius: 2, background: "#fff", opacity: (0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i))) * n })} />)}
          <div style={S({ left: -200, top: 392, width: 760, height: 400, background: n > 0.5 ? "#2a2f45" : "#B9B2A6", borderTop: `5px solid ${O}` })} />
          <div style={S({ left: 250 - 68, top: 211 })}><KioscoFrente color={VERDE} letra="C" w={136} luz={n} /></div>
          {n > 0.5 && <div style={S({ left: 250 - 70, top: 250, width: 140, height: 110, background: "radial-gradient(circle, #7CFFB266, transparent 70%)" })} />}
          {n > 0.5 && (
            <div style={S({ left: 242, top: 300 })}>
              <div style={S({ left: -14, top: -22, width: 28, height: 28, borderRadius: "50%", background: "#0d1a12" })} />
              <div style={S({ left: -20, top: 2, width: 40, height: 34, borderRadius: "12px 12px 0 0", background: "#0d1a12" })} />
              <div style={S({ left: -26, top: -8, width: 10, height: 16, borderRadius: 2, background: "#7CFFB2", boxShadow: "0 0 14px #7CFFB2" })} />
            </div>
          )}
          {n < 0.5 && <Pj x={110} y={470} w={142} rot={Math.sin(t * 3) * 2}><Nora expr="sospecha" t={t} /></Pj>}
          {n < 0.5 && [0, 1].map((i) => (
            <div key={i} style={S({ left: 320 + i * 40, top: 476 })}><Vecino color={["#F5A524", "#9B6BFF"][i]} paso={0} /></div>
          ))}
          {n < 0.5 && t > a6 + 0.5 && (
            <div style={S({ left: 248, top: 330, padding: "4px 10px", borderRadius: 14, background: BLANCO, border: `3px solid ${O}`, font: `20px ${MARKER}`, color: O, transform: `scale(${sp(t - a6 - 0.5, 1.2)}) rotate(-4deg)` })}>tacaña…</div>
          )}
        </Mundo>
        <VisionNocturna t={t} k={nVis} paso={t < vn + 0.42 ? "ZOOM ×2" : "ZOOM ×4"} />
      </>
    );
    textos = n < 0.5 ? <Chip t={t} desde={a6 + 0.1} hasta={noche} texto="C · NORA, ¿LA TACAÑA?" top={44} fondo={VERDE} color={BLANCO} /> : null;
  }

  // ===== 7 · Le habla al celular: pantalla real de la app, Nora gana =====
  const tel7 = a7 + 0.55;
  const plata7 = a7 + D(7) * 0.7;
  sonidos.push({ en: a7, sfx: "beep", vol: 0.45 }, { en: tel7 - 0.06, sfx: "whoosh", vol: 0.6 }, { en: tel7, sfx: "thump", vol: 0.5 }, { en: a7 + D(7) * 0.36, sfx: "ding", vol: 0.5 }, { en: a7 + D(7) * 0.52, sfx: "click", vol: 0.5 }, { en: plata7, sfx: "click", vol: 0.5 }, ...[0, 0.3, 0.6, 0.9].map((k) => ({ en: a7 + D(7) * 0.36 + k, sfx: "coins", vol: 0.3 })));
  golpes.push([tel7, 6]);
  if (escena === 7) {
    const antes = t < tel7;
    const c = camara(t, antes ? [{ t: -9, x: 180, y: 310, z: 1.5, r: 0 }, { t: a7, x: 180, y: 300, z: 1.9, r: 0, d: 0.5 }] : [...latigo(tel7, 180, 300, 1.0), { t: tel7 + 0.4, x: 180, y: 290, z: 1.06, r: 0, d: D(7) }]);
    const anclas: [number, number][] = [[tel7, 1.2], [a7 + D(7) * 0.3, 4.1], [a7 + D(7) * 0.36, 6.4], [a7 + D(7) * 0.52, 6.9], [a7 + D(7) * 0.56, 9.7]];
    const r = aGrabacion(t, anclas, 12.1);
    const precios = t >= plata7;
    capa = antes ? (
      <>
        <div style={S({ inset: 0, background: "#0a1a10" })} />
        <Mundo c={c}>
          <div style={S({ left: 180 - 90, top: 230, width: 180, height: 140, background: "radial-gradient(circle, #7CFFB255, transparent 70%)" })} />
          <div style={S({ left: 180 - 34, top: 230, width: 68, height: 68, borderRadius: "50%", background: "#0d1a12" })} />
          <div style={S({ left: 180 - 50, top: 296, width: 100, height: 90, borderRadius: "30px 30px 0 0", background: "#0d1a12" })} />
          <div style={S({ left: 180 - 62, top: 262, width: 22, height: 38, borderRadius: 4, background: "#7CFFB2", boxShadow: "0 0 24px #7CFFB2" })} />
          {[0, 1, 2].map((i) => { const q = ((t - a7) * 2.4 + i / 3) % 1; return <div key={i} style={S({ left: 180 - 95 - q * 40, top: 262 - q * 40, width: 40 + q * 80, height: 40 + q * 80, borderRadius: "50%", border: "3px solid #b8ffcf", borderRightColor: "transparent", borderBottomColor: "transparent", opacity: 1 - q })} />; })}
        </Mundo>
        <VisionNocturna t={t} k={1} paso="ZOOM ×8" />
      </>
    ) : (
      <>
        <FondoColor t={t} a="#FFE27A" b="#B26B00" rayas="#ffffff22" />
        <Mundo c={c}>
          <div style={S({ left: 180 - 300, top: 270 - 300, width: 600, height: 600, background: `repeating-conic-gradient(from ${t * 20}deg, #ffffff30 0 10deg, transparent 10deg 20deg)`, borderRadius: "50%" })} />
          {Array.from({ length: 16 }, (_, i) => {
            const y = ((t - tel7) * (120 + rnd(i) * 80) + rnd(i + 7) * 640) % 700 - 60;
            return <div key={i} style={S({ left: rnd(i + 2) * 360, top: y })}><Moneda rot={t * 6 + i} /></div>;
          })}
          <div style={S({ left: 180, top: 250, transform: `scale(${sp(t - tel7, 1.08)}) rotate(${Math.sin((t - tel7) * 3) * 1.5}deg)` })}>
            {precios ? <Tel src="tomas/v8-12/app.mp4" r={Math.min(2.2, (t - plata7) * 0.8)} w={180} alto={780 / 360} /> : <Tel src="tomas/tt-18/app.mp4" r={r} w={180} alto={616 / 360} barra />}
          </div>
          <Pj x={64} y={478} w={118} rot={Math.sin(t * 7) * 4}><Nora expr="gana" t={t} /></Pj>
        </Mundo>
      </>
    );
    subTop = 486;
  }

  // ===== 8 · CTA: los tres en fila, "¿VOS CUÁL SOS?" → comentá KIOSCO =====
  const cta = a8 + D(8) * 0.42;
  sonidos.push({ en: a8 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a8 + 0.05, sfx: "slam", vol: 0.5 }, ...[0.2, 0.35, 0.5].map((k) => ({ en: a8 + k, sfx: "click", vol: 0.45 })), { en: cta, sfx: "ding", vol: 0.5 }, ...Array.from({ length: 6 }, (_, i) => ({ en: cta + 0.15 + i * 0.07, sfx: "tic", vol: 0.25 })));
  golpes.push([a8 + 0.05, 6]);
  if (escena === 8) {
    const c = camara(t, [...latigo(a8, 180, 320, 1.0), { t: a8 + 0.5, x: 180, y: 320, z: 1.06, r: 0, d: 3 }]);
    const tipeo = "KIOSCO".slice(0, Math.floor(clamp((t - cta - 0.15) / 0.42, 0, 1) * 6));
    capa = (
      <>
        <FondoColor t={t} a="#2A2350" b="#0B0820" />
        <Mundo c={c}>
          <div style={S({ left: 180 - 62, top: 360, width: 124, height: 110, background: ORO, border: `4px solid ${O}`, borderRadius: 8, font: `900 46px/100px ${DISP}`, color: O, textAlign: "center" })}>1</div>
          <div style={S({ left: -200, top: 470, width: 760, height: 300, background: "#05040f" })} />
          {[
            { x: 64, y: 470, w: 112, el: <Ruben expr="llora" t={t} />, l: "A", col: ROJO },
            { x: 180, y: 362, w: 112, el: <Nora expr="gana" t={t} />, l: "C", col: VERDE },
            { x: 296, y: 470, w: 112, el: <Tito expr="aplastado" t={t} />, l: "B", col: AZUL },
          ].map((p, i) => {
            const s = sp(t - a8 - 0.2 - i * 0.15, 1.15, 16, 0.45);
            return (
              <React.Fragment key={i}>
                <Pj x={p.x} y={p.y} w={p.w} sx={s} sy={s * (i === 2 ? 0.7 : 1)} rot={Math.sin(t * 4 + i) * 3}>{p.el}</Pj>
                <div style={S({ left: p.x - 20 + (i === 1 ? 46 : 0), top: p.y + (i === 1 ? 14 : 6), width: 40, height: 40, borderRadius: 20, background: p.col, border: `3px solid ${O}`, font: `900 24px/34px ${DISP}`, color: BLANCO, textAlign: "center", transform: `scale(${s})` })}>{p.l}</div>
              </React.Fragment>
            );
          })}
        </Mundo>
      </>
    );
    textos = (
      <>
        <Golpe t={t} desde={a8 + 0.05} hasta={cta} texto="¿VOS CUÁL SOS?" top={60} size={54} color={AMARILLO} sombra={O} />
        {t >= cta && (
          <div style={S({ left: 30, right: 30, top: 54, height: 60, borderRadius: 30, background: BLANCO, border: `3px solid ${O}`, transform: `scale(${sp(t - cta, 1.1)})`, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", boxShadow: "0 8px 0 #0006" })}>
            <span style={{ position: "relative", font: `600 18px ${BODY}`, color: "#888" }}>Comentá:</span>
            <span style={{ position: "relative", font: `900 30px ${DISP}`, color: O }}>{tipeo}<span style={{ position: "relative", opacity: Math.sin(t * 12) > 0 ? 1 : 0, color: "#FE2C55" }}>|</span></span>
          </div>
        )}
      </>
    );
    subTop = 520;
  }

  const tramo = tramoSub(t, T, d);
  const fondo = (
    <>
      {capa}
      {textos}
      <Subtitulo t={t} tramo={tramo} top={subTop} />
      <div style={S({ inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, #0008 100%)" })} />
      {[0.03, a2, a3, a4, a5, a6, a7, a8].map((x, i) => (t >= x && t < x + 0.14 ? <div key={i} style={S({ inset: 0, background: "#fff", opacity: (i === 0 ? 0.7 : 0.45) * (1 - (t - x) / 0.14) })} /> : null))}
    </>
  );
  const hs = temblor(t, golpes);
  return (
    <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos.filter((s) => s.en >= 0 && s.en < total)} ocultos={[]} fondo={fondo} frente={null}
      sobre={<><Voces carpeta="tt-20" T={T} ids={IDS} fps={fps} /><Pulso fps={fps} fin={total} silencios={[[a8 - 0.4, a8 - 0.05]]} vol={0.1} /></>} />
  );
};
