import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../public/voces/an-05/dialogo.json";
import { clamp } from "../lib/anim";
import { BODY, DISP } from "../lib/fuentes";
import { guionSchema } from "../lib/guion";
import { Marco, temblor } from "../v6/comun";
import { entra, sp } from "../v8/comun";
import { Pulso, Voces, lineaDeVoz } from "../tt/motion";
import { IconoWA, Mundo, S, Toque, camara, ip, latigo, lerp, rnd } from "../tt/MiBarrio";
import { Nora, O, Ruben, estrella } from "../tt/tres/personajes";
import { BilleteAlas, Impacto, Rayas, SOMBRA, rebote } from "../tt/tres/Alquiler";
import { Papelito } from "../tt/tres/Carteles";

// AN-05 "43 por día" (FUNDADOR). Guion 5 del doc "En Claro — 5 guiones de anuncio para TikTok".
// 2D de dibujo animado exagerado (pedido del dueño 14/12): persianas que caen en dominó (dato UKRA: 16.000 kioscos en 12 meses,
// ~43 por día), Nora frena la suya con las manos, kioscos-auto de noche (Rubén con los ojos vendados "A OJO" se cae en el pozo,
// Nora con faros que iluminan su número), voz al celular con cronómetro, celular grande con pantallas reales (an-01, an-03, an-04),
// estadio de 100 lugares que brillan (nunca lugares restantes), entrada dorada que se congela "para siempre" mientras los precios
// se prenden fuego, el precio que despega a $19.900 y el chat de WhatsApp con FUNDADOR. Voz Orus una frase por toma.

const FR = (dialogo as { frases: Record<string, { dur: number }> }).frases;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8"];
const DEF: Record<string, number> = { f1: 3.3, f2: 2.0, f3: 4.6, f4: 2.8, f5: 4.0, f6: 5.2, f7: 3.0, f8: 2.7 };
const DUR = Object.fromEntries(IDS.map((id) => [id, { dur: FR[id]?.dur ?? DEF[id] }]));
const AIRE: Record<string, number> = { f1: 0.3, f2: 0.3, f3: 0.25, f4: 0.1, f5: 0.3, f6: 0.2, f7: 0.25, f8: 0.2 };
const linea = () => lineaDeVoz(DUR, IDS, AIRE, 0.2);
export const durAN05 = () => linea().fin + 1.0;
const g = guionSchema.parse({ id: "an-05", titulo: "43 por día", duracionSeg: 30, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const TXT: Record<string, string> = {
  f1: "¡Cada día cierran 43 kioscos en Argentina!",
  f2: "El tuyo no tiene por qué ser uno.",
  f3: "Los que siguen abiertos tienen algo en común: saben cuánto les queda cada noche.",
  f4: "En Claro te lo dice en un minuto, hablando:",
  f5: "cuánto ganaste, quién te debe, y qué producto te deja más.",
  f6: "Los primeros 100 kiosqueros la pagan $12.900 por mes, para siempre.",
  f7: "Después, pasa a $19.900 por mes.",
  f8: "Escribime FUNDADOR, y te guardo el lugar.",
};
// palabras de la voz (para repartir los tiempos: la toma dice los números con letras)
const HABLA: Record<string, string> = {
  ...TXT,
  f1: "¡Cada día cierran cuarenta y tres kioscos en Argentina!",
  f6: "Los primeros cien kiosqueros la pagan doce mil novecientos por mes, para siempre.",
  f7: "Después, pasa a diecinueve mil novecientos por mes.",
};
/** Segundo en que la voz dice la palabra `i` de HABLA (repartido por letras dentro de lo que dura la toma). */
function tPal(T: Record<string, number>, id: string, i: number) {
  const pal = HABLA[id].split(/\s+/);
  const pesos = pal.map((p) => p.replace(/[^\p{L}\p{N}]/gu, "").length + 1.5);
  const tot = pesos.reduce((a, b) => a + b, 0);
  const antes = pesos.slice(0, i).reduce((a, b) => a + b, 0);
  return T[id] + 0.05 + (antes / tot) * DUR[id].dur * 0.94;
}

const TT = "#FE2C55";
const ROJO = "#E5262F", VERDE = "#16C172", AMARILLO = "#FFE21A", BLANCO = "#fff", ORO = "#FFC400", HIELO = "#A8E8FF", WA = "#25D366", CELESTE = "#7FD3FF";
const ZONA = { izq: 18, der: 300 };
const TELEFONO = "3756 43-2246";

// ───────────────────────── piezas ─────────────────────────
/** Kiosco de frente (120 × 150 de dibujo) con persiana que baja (`baja` 0 abierta → 1 cerrada) y lo que hay adentro. */
const KioscoP: React.FC<{ w: number; baja: number; color?: string; letra?: string; luz?: number; gris?: number; manos?: boolean; faros?: number; ruedas?: boolean; t?: number; children?: React.ReactNode }> = ({ w, baja, color = ROJO, letra = "KIOSCO", luz = 1, gris = 0, manos, faros, ruedas, t = 0, children }) => {
  const k = w / 120, h = 150 * k;
  const b = clamp(baja, 0, 1);
  return (
    <div style={S({ left: -w / 2, top: -h / 2, width: w, height: h, filter: gris > 0 ? `grayscale(${gris * 0.8}) brightness(${1 - gris * 0.35})` : undefined })}>
      {ruedas && [16, 84].map((x) => <div key={x} style={S({ left: x * k, top: 136 * k, width: 22 * k, height: 22 * k, borderRadius: 5 * k, background: "#1d1d22", border: `${3 * k}px solid ${O}`, transform: `translateY(${Math.sin(t * 40 + x) * 0.6 * k}px)` })} />)}
      <svg viewBox="0 0 120 150" width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <rect x={4} y={26} width={112} height={122} rx={3} fill="#F3E6CF" stroke={O} strokeWidth={4} />
        <rect x={14} y={48} width={92} height={92} fill={`rgb(${lerp(58, 255, luz)},${lerp(52, 222, luz)},${lerp(80, 160, luz)})`} stroke={O} strokeWidth={4} />
        {[78, 108].map((y) => <rect key={y} x={14} y={y} width={92} height={4} fill="#A9824F" />)}
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={18 + (i % 5) * 18} y={i < 5 ? 62 : 92} width={12} height={15} rx={2} fill={["#E5383B", "#F5A524", "#2F6FD6", "#16794A", "#B15C8A"][(i + (i > 4 ? 2 : 0)) % 5]} stroke={O} strokeWidth={2} opacity={0.35 + luz * 0.65} />)}
      </svg>
      <div style={S({ left: 16 * k, top: 50 * k, width: 88 * k, height: 88 * k, overflow: "hidden" })}>{children}</div>
      {/* persiana */}
      {b > 0.001 && (
        <div style={S({ left: 14 * k, top: 48 * k, width: 92 * k, height: 92 * b * k, background: "#A3A7B3", border: `${4 * k}px solid ${O}`, overflow: "hidden" })}>
          {Array.from({ length: 12 }, (_, i) => <div key={i} style={S({ left: 0, right: 0, bottom: (6 + i * 8) * k, height: 2.4 * k, background: "#7C808C" })} />)}
          <div style={S({ left: 0, right: 0, bottom: 0, height: 6 * k, background: "#6d717d" })} />
        </div>
      )}
      {manos && [32, 74].map((x, i) => (
        <div key={x} style={S({ left: (x - 9) * k, top: (48 + 92 * b - 6) * k, width: 20 * k, height: 18 * k, borderRadius: `${9 * k}px ${9 * k}px ${6 * k}px ${6 * k}px`, background: "#E6A57E", border: `${3 * k}px solid ${O}`, transform: `rotate(${i ? 8 : -8}deg)` })}>
          {[0, 1, 2].map((f) => <div key={f} style={S({ left: (3 + f * 4.5) * k, top: -1 * k, width: 2 * k, height: 7 * k, background: O, borderRadius: k })} />)}
        </div>
      ))}
      <svg viewBox="0 0 120 150" width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d={`M0 26 L120 26 L114 42 ${Array.from({ length: 6 }, (_, i) => `Q${104 - i * 19} 51 ${95 - i * 19} 42`).join(" ")} L6 42 Z`} fill={color} stroke={O} strokeWidth={4} />
        {[1, 3, 5].map((i) => <rect key={i} x={i * 19 - 5} y={27} width={10} height={15} fill="#fff" opacity={0.55} />)}
        <rect x={24} y={2} width={72} height={24} rx={4} fill="#fff" stroke={O} strokeWidth={4} />
        <text x={60} y={20} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={letra.length > 6 ? 13 : 15} fill={color}>{letra}</text>
        {faros !== undefined && [18, 102].map((x) => (
          <g key={x}>
            {faros > 0 && <circle cx={x} cy={142} r={14} fill={AMARILLO} opacity={0.35 * faros} />}
            <circle cx={x} cy={142} r={8} fill={faros > 0 ? "#FFF8C4" : "#555a66"} stroke={O} strokeWidth={3} />
          </g>
        ))}
      </svg>
    </div>
  );
};

/** Celular con un cuadro de la grabación real (cuadros 720 × 1232) y un marco que resalta una zona (coordenadas 360 × 616). */
const cuadro = (dir: string, n: number, max: number) => `tomas/${dir}/cuadros/c${String(clamp(Math.round(n), 0, max)).padStart(3, "0")}.jpg`;
const TelImg: React.FC<{ src: string; h: number; caja?: [number, number, number, number]; cajaK?: number; t: number; children?: React.ReactNode }> = ({ src, h, caja, cajaK = 0, t, children }) => {
  const w = h * (720 / 1232), m = 7, e = w / 360;
  return (
    <div style={S({ left: -w / 2 - m, top: -h / 2 - m, width: w + 2 * m, height: h + 2 * m, borderRadius: 26, background: "linear-gradient(145deg,#2a2f45,#07080f)", boxShadow: "0 22px 40px #0007, inset 0 0 0 2px #3a3f55" })}>
      <div style={S({ left: m, top: m, width: w, height: h, borderRadius: 20, overflow: "hidden", background: "#F7F8F5" })}>
        <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: 0, width: w, height: h }} />
        {caja && cajaK > 0 && (
          <div style={S({ left: caja[0] * e - 4, top: caja[1] * e - 4, width: caja[2] * e + 8, height: caja[3] * e + 8, borderRadius: 12, border: `4px solid ${AMARILLO}`, boxShadow: `0 0 0 3px ${O}, 0 0 24px ${AMARILLO}`, transform: `scale(${(2 - entra(cajaK * 1.2)) * (1 + Math.sin(t * 9) * 0.025)})`, opacity: Math.min(1, cajaK * 4) })} />
        )}
        {children}
      </div>
      <div style={S({ left: (w + 2 * m) / 2 - 26, top: m + 4, width: 52, height: 11, borderRadius: 6, background: "#07080f" })} />
    </div>
  );
};

/** Título grande arriba, dentro de la zona segura. */
const Titulo: React.FC<{ t: number; desde: number; hasta?: number; top: number; children: React.ReactNode; rot?: number }> = ({ t, desde, hasta = 999, top, children, rot = -2 }) => {
  const d = t - desde;
  if (d < -0.0001 || t >= hasta) return null;
  const sal = hasta - t < 0.1 ? (hasta - t) / 0.1 : 1;
  const s = (desde <= 0 && t < 0.2 ? 1 : d < 0.09 ? 2 - d * 11 : 1 + Math.exp(-9 * (d - 0.09)) * Math.sin((d - 0.09) * 38) * 0.07) * sal;
  return <div style={S({ left: ZONA.izq, width: ZONA.der - ZONA.izq, top, textAlign: "center", transform: `scale(${s}) rotate(${rot}deg)` })}>{children}</div>;
};
const Gordo: React.FC<{ size: number; color?: string; children: React.ReactNode; fondo?: string }> = ({ size, color = BLANCO, children, fondo }) => (
  <div style={{ position: "relative", display: "inline-block", font: `900 ${size}px/1 ${DISP}`, color, letterSpacing: "-0.02em", textShadow: fondo ? undefined : `0 4px 0 ${O}, 3px 0 0 ${O}, -3px 0 0 ${O}, 0 -3px 0 ${O}`, background: fondo, padding: fondo ? "4px 12px 6px" : 0, borderRadius: 10, border: fondo ? `3px solid ${O}` : undefined, boxShadow: fondo ? `0 5px 0 ${O}` : undefined }}>{children}</div>
);

/** Subtítulo en franja fija arriba: tramos de hasta 4 palabras, la palabra que se dice resaltada. */
const SubTramo: React.FC<{ t: number; T: Record<string, number>; top: number }> = ({ t, T, top }) => {
  for (const id of IDS) {
    const d = DUR[id].dur;
    if (t < T[id] - 0.05 || t > T[id] + d + 0.15) continue;
    const pal = TXT[id].split(/\s+/);
    const habla = HABLA[id].split(/\s+/);
    // índice de palabra del texto mostrado ↔ palabra hablada (los números con letras ocupan varias)
    const mapa = pal.map((_, j) => Math.round((j / pal.length) * habla.length));
    let i = 0;
    for (let j = 0; j < pal.length; j++) if (t >= tPal(T, id, mapa[j]) - 0.04) i = j;
    const n = Math.ceil(pal.length / 4), tam = Math.ceil(pal.length / n);
    const desde = Math.floor(i / tam) * tam;
    const tramo = pal.slice(desde, desde + tam);
    const ent = entra(ip(t, tPal(T, id, mapa[desde]) - 0.06, tPal(T, id, mapa[desde]) + 0.1));
    return (
      <div style={S({ left: ZONA.izq, width: ZONA.der - ZONA.izq, top, textAlign: "center", opacity: ent, transform: `translateY(${(1 - ent) * 6}px)` })}>
        <span style={{ position: "relative", display: "inline-block", padding: "5px 11px 6px", borderRadius: 12, background: "#0B1430e0", boxShadow: "0 5px 14px #0004", font: `800 20px/1.15 ${DISP}`, letterSpacing: "-.01em" }}>
          {tramo.map((w, j) => (
            <span key={j} style={{ position: "relative", color: desde + j === i ? AMARILLO : BLANCO, opacity: desde + j <= i ? 1 : 0.45, marginRight: j < tramo.length - 1 ? 6 : 0 }}>{w.replace(/^[¡¿]+|[!?,.:]+$/g, "")}</span>
          ))}
        </span>
      </div>
    );
  }
  return null;
};

const Polvo: React.FC<{ t: number; en: number; x: number; y: number; ancho?: number }> = ({ t, en, x, y, ancho = 40 }) => {
  const d = t - en;
  if (d < 0 || d > 0.6) return null;
  return (
    <>
      {Array.from({ length: 6 }, (_, i) => {
        const lado = i % 2 ? 1 : -1, q = d / 0.6;
        return <div key={i} style={S({ left: x + lado * (ancho * 0.3 + q * (20 + i * 6)) - 8, top: y - q * (6 + i * 3) - 8, width: 16 + q * 14, height: 16 + q * 14, borderRadius: "50%", background: "#d9d4ca", border: `2px solid ${O}`, opacity: 1 - q })} />;
      })}
    </>
  );
};

const Llamas: React.FC<{ t: number; w: number; i?: number }> = ({ t, w, i = 0 }) => (
  <svg viewBox="-30 0 60 70" width={w} height={(w * 70) / 60} style={{ position: "absolute", left: -w / 2, top: 0, overflow: "visible" }}>
    {[0, 1, 2].map((j) => {
      const a = Math.sin(t * 30 + j * 2 + i) * 4, l = 40 + Math.sin(t * 22 + j + i) * 12;
      return <path key={j} d={`M${-16 + j * 16} 0 Q${-20 + j * 16 + a} ${l * 0.5} ${-8 + j * 8 + a} ${l} Q${4 + j * 6} ${l * 0.5} ${8 + j * 8} 0 Z`} fill={j === 1 ? AMARILLO : "#FF7A1A"} stroke={O} strokeWidth={2.5} />;
    })}
  </svg>
);

/** Asiento de estadio. */
const Asiento: React.FC<{ w: number; color?: string; brillo?: number }> = ({ w, color = ORO, brillo = 0 }) => (
  <div style={S({ left: -w / 2, top: -w * 0.5, width: w, height: w })}>
    <div style={S({ left: w * 0.1, top: 0, width: w * 0.8, height: w * 0.55, borderRadius: `${w * 0.2}px ${w * 0.2}px ${w * 0.05}px ${w * 0.05}px`, background: color, border: `${Math.max(1.5, w * 0.07)}px solid ${O}`, boxShadow: brillo > 0 ? `0 0 ${w * 0.6 * brillo}px ${AMARILLO}` : undefined })} />
    <div style={S({ left: 0, top: w * 0.5, width: w, height: w * 0.25, borderRadius: w * 0.08, background: color, border: `${Math.max(1.5, w * 0.07)}px solid ${O}`, filter: "brightness(.85)" })} />
  </div>
);

/** Entrada dorada de socio fundador. */
const Entrada: React.FC<{ w: number; t: number; hielo?: number; sello?: number }> = ({ w, t, hielo = 0, sello = 0 }) => {
  const h = w * 0.56, k = w / 280;
  return (
    <div style={S({ left: -w / 2, top: -h / 2, width: w, height: h })}>
      <div style={S({ inset: 0, borderRadius: 14 * k, background: "linear-gradient(135deg,#FFE37A,#FFC400 45%,#E29A00)", border: `${5 * k}px solid ${O}`, boxShadow: `0 ${8 * k}px 0 #0005`, overflow: "hidden" })}>
        <div style={S({ left: (-120 + ((t * 160) % 520)) * k, top: -40 * k, width: 40 * k, height: 260 * k, background: "#ffffff88", transform: "rotate(25deg)" })} />
        <div style={S({ left: 0, right: 0, top: 14 * k, textAlign: "center", font: `900 ${17 * k}px ${BODY}`, color: "#7A4A00", letterSpacing: "0.12em" })}>★ SOCIO FUNDADOR ★</div>
        <div style={S({ left: 0, right: 0, top: 38 * k, textAlign: "center", font: `900 ${62 * k}px/1 ${DISP}`, color: O, letterSpacing: "-0.03em" })}>$12.900</div>
        <div style={S({ left: 0, right: 0, top: 104 * k, textAlign: "center", font: `900 ${22 * k}px ${DISP}`, color: "#7A4A00" })}>POR MES</div>
        {[0.25, 0.75].map((y) => <div key={y} style={S({ left: -12 * k, top: h * y - 10 * k, width: 20 * k, height: 20 * k, borderRadius: "50%", background: "#0B1430", border: `${4 * k}px solid ${O}` })} />)}
      </div>
      {sello > 0 && (
        <div style={S({ left: w * 0.5 - 90 * k, top: h - 26 * k, width: 180 * k, height: 40 * k, borderRadius: 8 * k, background: "#1478D6", border: `${4 * k}px solid ${O}`, font: `900 ${21 * k}px/${32 * k}px ${DISP}`, color: BLANCO, textAlign: "center", transform: `rotate(-6deg) scale(${(2.2 - entra(sello * 1.4) * 1.2)})`, opacity: Math.min(1, sello * 5) })}>PARA SIEMPRE</div>
      )}
      {hielo > 0 && (
        <div style={S({ left: -16 * k, top: -16 * k, width: w + 32 * k, height: h + 32 * k, borderRadius: 18 * k, background: `linear-gradient(160deg, ${HIELO}aa, #e8fbffcc 40%, ${HIELO}99)`, border: `${4 * k}px solid #5BB8E0`, opacity: Math.min(1, hielo * 1.5), transform: `scale(${1.3 - entra(hielo) * 0.3})`, boxShadow: `inset 0 0 ${30 * k}px #ffffffaa, 0 0 ${30 * k}px ${HIELO}` })}>
          {[[0.1, 0.12, 60], [0.65, 0.2, 80], [0.3, 0.7, 50], [0.8, 0.75, 40]].map(([x, y, l], i) => (
            <div key={i} style={S({ left: w * x, top: h * y, width: l * k, height: 5 * k, borderRadius: 3, background: "#ffffffdd", transform: "rotate(-35deg)" })} />
          ))}
        </div>
      )}
      {sello > 0 && hielo > 0 && (
        <div style={S({ left: w * 0.5 - 90 * k, top: h - 26 * k, width: 180 * k, height: 40 * k, borderRadius: 8 * k, background: "#1478D6", border: `${4 * k}px solid ${O}`, font: `900 ${21 * k}px/${32 * k}px ${DISP}`, color: BLANCO, textAlign: "center", transform: `rotate(-6deg)` })}>PARA SIEMPRE</div>
      )}
    </div>
  );
};

/** Etiqueta de precio que se incendia (inflación). */
const Etiqueta: React.FC<{ t: number; i: number; w?: number }> = ({ t, i, w = 44 }) => (
  <div style={S({ left: -w / 2, top: -w * 0.35, width: w, height: w * 0.7 })}>
    <div style={S({ left: w * 0.05, top: w * 0.62, width: w * 0.9 })}><Llamas t={t} w={w * 0.9} i={i} /></div>
    <div style={S({ inset: 0, borderRadius: w * 0.12, background: BLANCO, border: `3px solid ${O}`, font: `900 ${w * 0.32}px/${w * 0.62}px ${DISP}`, color: ROJO, textAlign: "center", transform: `rotate(180deg)` })}>▼$</div>
  </div>
);

// ───────────────────────── la grilla de kioscos (gancho) ─────────────────────────
type Pos = { c: number; r: number; x: number; y: number; color: string };
const COLORES = [ROJO, "#2F6FD6", "#16794A", "#F5A524", "#B15C8A", "#E86B1A"];
const KIOSCOS: Pos[] = [];
for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) {
  if ((r === 0 || r === 7) && (c === 0 || c === 5)) continue;
  KIOSCOS.push({ c, r, x: 30 + c * 60, y: 44 + r * 76, color: COLORES[(c * 3 + r * 5) % 6] });
}
const ES_GANCHO = (p: Pos) => p.c === 3 && p.r === 1;
const ES_VOS = (p: Pos) => p.c === 2 && p.r === 6;
const GANCHO = KIOSCOS.find(ES_GANCHO)!, VOS = KIOSCOS.find(ES_VOS)!;
const ORDEN = KIOSCOS.filter((p) => !ES_GANCHO(p) && !ES_VOS(p)).sort((a, b) => Math.hypot(a.c - 3, (a.r - 1) * 0.9) + rnd(a.c * 9 + a.r) * 0.6 - (Math.hypot(b.c - 3, (b.r - 1) * 0.9) + rnd(b.c * 9 + b.r) * 0.6));
/** Momento en que cae cada persiana (la del gancho a los 0,12 s, el resto en ola hasta `finOla`). */
function caidas(finOla: number) {
  const m = new Map<Pos, number>();
  m.set(GANCHO, 0.12);
  ORDEN.forEach((p, k) => m.set(p, 0.62 + Math.pow(k / (ORDEN.length - 1), 0.85) * (finOla - 0.62)));
  return m;
}
const bajaDe = (tl: number, ft: number, gancho: boolean) => {
  if (gancho) return tl < 0 ? 0.45 * ip(tl, -0.5, 0) ** 2 : 0.45 + 0.55 * ip(tl, 0, 0.12) ** 2;
  return ip(tl, ft - 0.16, ft) ** 2;
};

// ───────────────────────── video ─────────────────────────
/** `dm`: versión para anuncios de mensajes de TikTok (sin WhatsApp ni teléfono: botón ENVIAR MENSAJE). */
export const Fundador: React.FC<{ dm?: boolean }> = ({ dm = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, fin } = linea();
  const total = fin + 1.0;
  const D = (n: number) => DUR[`f${n}`].dur;
  const A = IDS.map((id) => T[id] - 0.1);
  const [, a2, a3, a4, a5, a6, a7, a8] = A;
  const loop = total - 0.55;
  const escena = t >= loop ? 9 : A.reduce((e, a, i) => (t >= a ? i + 1 : e), 1);
  const sonidos: { en: number; sfx: string; vol?: number }[] = [];
  const golpes: [number, number][] = [];
  const flashes: number[] = [];
  let capa: React.ReactNode = null;
  let textos: React.ReactNode = null;
  const SUB = 104;

  // ===== 1 · GANCHO: 43 persianas en dominó =====
  const finOla = Math.max(1.6, T.f2 - 0.45);
  const CA = caidas(finOla);
  const grilla = (tl: number, extra?: { vos?: React.ReactNode; noche?: number }) => (
    <>
      <div style={S({ left: -400, top: -400, width: 1160, height: 1440, background: "linear-gradient(#8FD3FF, #E8F7FF 60%, #CFE8F5)" })} />
      {Array.from({ length: 8 }, (_, r) => <div key={r} style={S({ left: -400, top: 44 + r * 76 + 32, width: 1160, height: 8, background: "#B9B2A6", borderTop: `3px solid ${O}` })} />)}
      {KIOSCOS.map((p) => {
        if (ES_VOS(p) && extra?.vos) return null;
        const ft = CA.get(p) ?? 99;
        const gancho = ES_GANCHO(p);
        const baja = ES_VOS(p) ? 0 : bajaDe(tl, ft, gancho);
        const cerrado = tl >= ft + 0.02;
        const [sx, sy] = rebote(tl, ft, 0.3);
        const gris = cerrado ? ip(tl, ft, ft + 0.3) : 0;
        return (
          <React.Fragment key={`${p.c}-${p.r}`}>
            <div style={S({ left: p.x, top: p.y + 34, transform: `scale(${sx}, ${sy})`, transformOrigin: "50% 100%" })}>
              <div style={S({ left: 0, top: -34 })}><KioscoP w={54} baja={baja} color={p.color} luz={1 - gris * 0.8} gris={gris} t={tl} /></div>
            </div>
            {gancho && tl < ft && tl > -0.6 && <div style={S({ left: p.x - 30, top: p.y - 60, width: 60, height: 40 })}>{[0, 1, 2, 3].map((i) => <div key={i} style={S({ left: 10 + i * 12, top: 0, width: 3, height: 30, background: O, opacity: 0.6, transform: `translateY(${((tl * 300 + i * 9) % 20) - 10}px)` })} />)}</div>}
            <Polvo t={tl} en={ft} x={p.x} y={p.y + 30} ancho={54} />
          </React.Fragment>
        );
      })}
      {extra?.noche ? <div style={S({ left: -400, top: -400, width: 1160, height: 1440, background: "#0A0F2E", opacity: extra.noche * 0.55 })} /> : null}
      {extra?.vos}
      <Impacto t={tl} en={0.12} x={GANCHO.x} y={GANCHO.y + 24} texto="¡PUM!" r={30} />
    </>
  );
  const camGancho = (tl: number) => camara(tl, [{ t: -9, x: GANCHO.x, y: GANCHO.y + 6, z: 4.0, r: -3 }, { t: 0.12, x: GANCHO.x, y: GANCHO.y + 4, z: 4.3, r: 2, d: 0.12 }, { t: 0.5, x: 180, y: 330, z: 1.0, r: 0, d: 0.5 }, { t: 1.2, x: 180, y: 320, z: 0.93, r: -1, d: Math.max(0.5, finOla - 1.2) }]);
  const tituloGancho = (tt: number, desde: number) => (
    <Titulo t={tt} desde={desde} top={16}>
      <Gordo size={56} color={AMARILLO}>43 KIOSCOS</Gordo>
      <div style={{ position: "relative", height: 4 }} />
      <Gordo size={24} fondo={ROJO}>CIERRAN POR DÍA</Gordo>
    </Titulo>
  );
  sonidos.push({ en: 0, sfx: "whoosh", vol: 0.5 }, { en: 0.12, sfx: "metal", vol: 0.9 }, { en: 0.12, sfx: "slam", vol: 0.7 }, { en: 0.5, sfx: "whoosh", vol: 0.55 });
  golpes.push([0.13, 10]);
  ORDEN.forEach((p, k) => { const ft = CA.get(p)!; if (k % 2 === 0) sonidos.push({ en: ft, sfx: k % 4 === 0 ? "metal" : "slam", vol: 0.32 + (k / ORDEN.length) * 0.25 }); if (k % 6 === 5) golpes.push([ft, 3]); });
  if (escena === 1) {
    capa = <Mundo c={camGancho(t)}>{grilla(t)}</Mundo>;
    const n = [...CA.values()].filter((ft) => t >= ft).length;
    const ultimo = [...CA.values()].filter((ft) => t >= ft).reduce((a, b) => Math.max(a, b), 0);
    textos = t < 0.55 ? tituloGancho(t, -1) : (
      <div style={S({ left: ZONA.izq, width: ZONA.der - ZONA.izq, top: 10, textAlign: "center" })}>
        <div style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 10, padding: "4px 14px 6px", borderRadius: 14, background: "#0B1430", border: `3px solid ${O}`, boxShadow: `0 5px 0 ${O}` }}>
          <span style={{ position: "relative", font: `900 52px/1 ${DISP}`, color: n >= 43 ? AMARILLO : ROJO, display: "inline-block", width: 64, transform: `scale(${1 + Math.exp(-14 * (t - ultimo)) * 0.25})` }}>{n}</span>
          <span style={{ position: "relative", font: `900 17px/1.05 ${BODY}`, color: BLANCO, textAlign: "left" }}>KIOSCOS<br />CERRADOS HOY</span>
        </div>
      </div>
    );
  }

  // ===== 2 · El tuyo no: Nora frena la persiana con las manos =====
  const cae2 = a2 + 0.1, frena = tPal(T, "f2", 3) - 0.05, sube = tPal(T, "f2", 6) - 0.05;
  sonidos.push({ en: a2, sfx: "whoosh", vol: 0.5 }, { en: frena, sfx: "thump", vol: 0.8 }, { en: frena, sfx: "metal", vol: 0.5 }, { en: sube, sfx: "rattle", vol: 0.5 }, { en: sube + 0.15, sfx: "ding", vol: 0.55 });
  golpes.push([frena, 8], [sube + 0.1, 5]);
  flashes.push(sube + 0.12);
  if (escena === 2) {
    const c = camara(t, [{ t: -9, x: 180, y: 320, z: 0.93, r: -1 }, { t: a2 + 0.02, x: VOS.x, y: VOS.y - 6, z: 2.6, r: 0, d: 0.36 }, { t: frena, x: VOS.x, y: VOS.y + 6, z: 3.1, r: -3, d: 0.12 }, { t: sube, x: VOS.x, y: VOS.y - 4, z: 2.7, r: 2, d: 0.3 }]);
    const baja = t < frena ? 0.5 * ip(t, cae2, frena) ** 2 : t < sube ? 0.5 + Math.sin((t - frena) * 50) * 0.015 * Math.exp(-(t - frena) * 6) : Math.max(0, 0.5 * (1 - entra(ip(t, sube, sube + 0.35) * 1.1)));
    const [sx, sy] = rebote(t, t < sube ? frena : sube, 0.25);
    const luz = t >= sube ? ip(t, sube, sube + 0.2) : 0;
    const vos = (
      <div style={S({ left: VOS.x, top: VOS.y + 34, transform: `scale(${sx}, ${sy})`, transformOrigin: "50% 100%" })}>
        {luz > 0 && <div style={S({ left: -150, top: -184, width: 300, height: 300, borderRadius: "50%", background: `repeating-conic-gradient(from ${t * 40}deg, #FFE27A88 0 12deg, transparent 12deg 30deg)`, opacity: luz, WebkitMaskImage: "radial-gradient(circle, #000 30%, transparent 70%)" })} />}
        <div style={S({ left: 0, top: -34 })}>
          <KioscoP w={54} baja={baja} color={VOS.color} letra="EL TUYO" manos={t >= frena - 0.04} luz={1} t={t}>
            <div style={S({ left: 2, top: lerp(40, 4, entra(ip(t, sube + 0.05, sube + 0.4))), width: 40, height: 45 })}><Nora expr="gana" t={t} busto style={{ width: 40, height: 45 }} /></div>
          </KioscoP>
        </div>
      </div>
    );
    capa = (
      <Mundo c={c}>
        {grilla(t, { vos, noche: ip(t, a2, a2 + 0.3) })}
        <Impacto t={t} en={frena} x={VOS.x} y={VOS.y + 4} texto="¡NO!" r={22} />
      </Mundo>
    );
    textos = t >= sube ? (
      <Titulo t={t} desde={sube} top={18}><Gordo size={40} color={VERDE}>¡SIGUE ABIERTO!</Gordo></Titulo>
    ) : null;
  }

  // ===== 3 · Kioscos-auto de noche: A OJO vs. CON NÚMEROS =====
  const crash = tPal(T, "f3", 8) - 0.1; // "saben"
  const noche3 = tPal(T, "f3", 12); // "cada noche"
  sonidos.push({ en: a3, sfx: "whoosh", vol: 0.55 }, { en: a3 + 0.1, sfx: "viento", vol: 0.3 }, { en: crash - 0.15, sfx: "rayon", vol: 0.4 }, { en: crash, sfx: "vidrio", vol: 0.6 }, { en: crash, sfx: "slam", vol: 0.7 }, { en: crash + 0.35, sfx: "ding", vol: 0.5 }, { en: noche3, sfx: "riser", vol: 0.3 });
  golpes.push([crash, 9]);
  if (escena === 3) {
    const c = camara(t, [...latigo(a3, 180, 320, 1.0), { t: crash, x: 130, y: 330, z: 1.12, r: -3, d: 0.18 }, { t: crash + 0.5, x: 230, y: 330, z: 1.12, r: 1, d: 0.3 }, { t: noche3, x: 240, y: 360, z: 1.35, r: 0, d: 0.5 }]);
    const v = (t - a3) * 1.6;
    const H = 175;
    const yR = 300, yN = 300;
    const caida = ip(t, crash - 0.05, crash + 0.35);
    const xR = 108 + Math.sin(t * 5.3) * 14 * (1 - caida), rotR = Math.sin(t * 4.1) * 9 + caida * 35;
    const bache = ip(t, crash - 0.9, crash); // el pozo sube desde abajo hasta las ruedas
    const numero = ip(t, crash + 0.35, crash + 0.7);
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 300 + H, background: "linear-gradient(#060A24, #1B2A6B 80%, #3B4C9A)" })} />
        {Array.from({ length: 30 }, (_, i) => <div key={i} style={S({ left: rnd(i) * 420 - 30, top: rnd(i + 40) * 150 - 10, width: 3, height: 3, borderRadius: 2, background: "#fff", opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i)) })} />)}
        <div style={S({ left: 262, top: 22, width: 40, height: 40, borderRadius: "50%", background: "#FFF6C8", boxShadow: "0 0 30px #FFF6C8" })} />
        {/* edificios oscuros */}
        {Array.from({ length: 9 }, (_, i) => <div key={i} style={S({ left: -40 + i * 52, top: H - 40 - rnd(i + 3) * 50, width: 46, height: 50 + rnd(i + 3) * 50, background: "#0E1438", border: `3px solid ${O}` })} />)}
        <div style={S({ left: -300, top: H, width: 960, height: 700, background: "#20263F" })} />
        <svg width={360} height={640 - H} style={{ position: "absolute", left: 0, top: H, overflow: "visible" }}>
          <polygon points={`160,0 200,0 ${360 + 260},${640 - H} ${-260},${640 - H}`} fill="#3A3F52" stroke={O} strokeWidth={3} />
          {Array.from({ length: 9 }, (_, i) => {
            const p = ((i / 9 - v * 0.35) % 1 + 1) % 1; // las rayas van hacia el horizonte: los autos avanzan hacia la cámara
            const y = Math.pow(p, 2) * (640 - H), w2 = 2 + p * 9, l = 6 + p * 40;
            return <rect key={i} x={180 - w2 / 2} y={y} width={w2} height={l} fill="#F2E6A0" />;
          })}
        </svg>
        {/* faros de Nora y su número pintado en la calle */}
        <svg width={360} height={640} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs><linearGradient id="haz5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3A0" stopOpacity={0.85} /><stop offset="1" stopColor="#FFF3A0" stopOpacity={0.05} /></linearGradient></defs>
          <polygon points={`${252 - 44},${yN + 58} ${252 + 44},${yN + 58} ${252 + 150},${560} ${252 - 130},${560}`} fill="url(#haz5)" />
        </svg>
        {numero > 0 && (
          <div style={S({ left: 110, top: 420, width: 220, textAlign: "center", transform: `perspective(300px) rotateX(40deg) scale(${0.6 + entra(numero) * 0.4})`, opacity: numero, font: `900 40px/1 ${DISP}`, color: "#16C172", textShadow: `0 0 18px #7CFFB2, 0 3px 0 ${O}` })}>$45.000</div>
        )}
        {/* pozo "CIERRE" que llega a Rubén */}
        {bache > 0 && caida < 1 && <div style={S({ left: 108 - 60 * (0.4 + bache * 0.6), top: lerp(600, yR + 52, entra(bache)), width: 120 * (0.4 + bache * 0.6), height: 34 * (0.4 + bache * 0.6), borderRadius: "50%", background: "radial-gradient(#000, #111 60%, #2b2b2b)", border: `3px solid ${O}` })} />}
        {/* kiosco de Rubén: sin faros, con los ojos vendados */}
        <div style={S({ left: xR, top: yR + caida * 90, transform: `rotate(${rotR}deg) scale(${1 - caida * 0.55})`, opacity: 1 - ip(t, crash + 0.25, crash + 0.45) })}>
          <KioscoP w={112} baja={0} color={ROJO} letra="A OJO" faros={0} ruedas t={t}>
            <div style={S({ left: 0, top: 0, width: 88 * 112 / 120 * 0.95, height: 92 })}>
              <Ruben expr="shock" t={t} busto style={{ width: 92, height: 103 }} />
              <div style={S({ left: 8, top: 29, width: 76, height: 13, borderRadius: 5, background: "#1b1b1b", border: `2px solid ${O}` })} />
              <div style={S({ left: 80, top: 30, width: 12, height: 18, background: "#1b1b1b", transform: `rotate(${20 + Math.sin(t * 12) * 15}deg)`, borderRadius: 3 })} />
            </div>
          </KioscoP>
          {[0, 1, 2].map((i) => <div key={i} style={S({ left: -40 + i * 40, top: -110 - ((t * 1.5 + i * 0.33) % 1) * 30, font: `900 26px ${DISP}`, color: "#FF8A8A", opacity: 1 - ((t * 1.5 + i * 0.33) % 1), textShadow: `0 2px 0 ${O}` })}>?</div>)}
        </div>
        <Impacto t={t} en={crash} x={108} y={yR + 50} texto="¡CRASH!" r={36} />
        {/* kiosco de Nora: con faros */}
        <div style={S({ left: 252 + Math.sin(t * 2) * 2, top: yN + Math.sin(t * 30) * 0.8 })}>
          <KioscoP w={112} baja={0} color={VERDE} letra="NÚMEROS" faros={1} ruedas t={t}>
            <div style={S({ left: 6, top: 4 })}><Nora expr={t >= crash + 0.1 ? "gana" : "calma"} t={t} busto style={{ width: 92, height: 103 }} /></div>
          </KioscoP>
        </div>
      </Mundo>
    );
    textos = (
      <>
        <div style={S({ left: 40, top: 150, width: 120, textAlign: "center" })}><Gordo size={22} fondo={ROJO}>A OJO</Gordo></div>
        <div style={S({ left: 172, top: 150, width: 140, textAlign: "center" })}><Gordo size={18} fondo={VERDE}>CON NÚMEROS</Gordo></div>
      </>
    );
  }

  // ===== 4 · En un minuto, hablando =====
  const zoomTel = a5 - 0.28;
  sonidos.push({ en: a4, sfx: "whoosh", vol: 0.5 }, ...Array.from({ length: 8 }, (_, i) => ({ en: a4 + 0.3 + i * 0.28, sfx: "tic", vol: 0.22 })), { en: zoomTel, sfx: "whoosh", vol: 0.6 });
  if (escena === 4) {
    const c = camara(t, [...latigo(a4, 180, 320, 1.0, -1), { t: a4 + 0.5, x: 185, y: 318, z: 1.05, r: 0, d: 1.4 }, { t: zoomTel, x: 272, y: 330, z: 2.6, r: 0, d: 0.3 }]);
    const habla = 0.5 + 0.5 * Math.abs(Math.sin(t * 17));
    const vueltas = ip(t, a4 + 0.2, a5) * 1;
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "linear-gradient(#FFE7B5 0%, #F6C07D 55%, #E39B5B 100%)" })} />
        {[150, 222, 294].map((y, r) => (
          <React.Fragment key={r}>
            {Array.from({ length: 9 }, (_, i) => <div key={i} style={S({ left: 4 + i * 40, top: y - 34 - ((i + r) % 3) * 8, width: 30, height: 34 + ((i + r) % 3) * 8, borderRadius: 6, background: COLORES[(i + r * 2) % 6], border: `3px solid ${O}` })} />)}
            <div style={S({ left: -20, top: y, width: 400, height: 10, background: "#8B5A32", border: `3px solid ${O}` })} />
          </React.Fragment>
        ))}
        {/* cronómetro gigante */}
        <div style={S({ left: 200, top: 120, width: 120, height: 120, transform: `rotate(${Math.sin(t * 20) * 3}deg)`, filter: SOMBRA })}>
          <div style={S({ left: 48, top: -16, width: 24, height: 20, borderRadius: 4, background: "#ccd", border: `4px solid ${O}` })} />
          <div style={S({ inset: 0, borderRadius: "50%", background: BLANCO, border: `6px solid ${O}` })} />
          <div style={S({ left: 6, top: 6, width: 108, height: 108, borderRadius: "50%", background: `conic-gradient(${VERDE} ${vueltas * 360}deg, transparent 0)`, opacity: 0.45 })} />
          <div style={S({ left: 57, top: 14, width: 6, height: 48, borderRadius: 3, background: ROJO, transformOrigin: "3px 46px", transform: `rotate(${vueltas * 360}deg)` })} />
          <div style={S({ left: 0, right: 0, top: 70, textAlign: "center", font: `900 20px ${DISP}`, color: O })}>1 MIN</div>
        </div>
        {/* Nora habla y la voz entra al celular */}
        <div style={S({ left: 10, top: 210 - habla * 3, width: 190, height: 212 })}><Nora expr="calma" t={t} busto style={{ width: 190, height: 212 }} /></div>
        {Array.from({ length: 5 }, (_, i) => {
          const q = ((t - a4) * 1.6 + i / 5) % 1;
          return (
            <svg key={i} viewBox="-10 -30 20 60" width={20} height={60} style={{ position: "absolute", left: lerp(140, 250, q) - 10, top: lerp(352, 322, q) - 30, opacity: Math.sin(q * Math.PI), transform: `scale(${0.7 + q * 0.6})` }}>
              <path d="M-4 -22 Q10 0 -4 22" fill="none" stroke={ROJO} strokeWidth={5} strokeLinecap="round" />
            </svg>
          );
        })}
        <div style={S({ left: -300, top: 420, width: 960, height: 16, background: "#E6B27A", border: `4px solid ${O}` })} />
        <div style={S({ left: -300, top: 436, width: 960, height: 600, background: "linear-gradient(#8B5A32, #4f311b)" })} />
        <div style={S({ left: 272, top: 330, transform: `rotate(${-4 + Math.sin(t * 3) * 2}deg)` })}>
          <TelImg src={cuadro("an-01", 20 + (t - a4) * 22, 156)} h={190} t={t} />
        </div>
      </Mundo>
    );
    textos = <Titulo t={t} desde={tPal(T, "f4", 5)} top={18}><Gordo size={38} color={AMARILLO}>EN 1 MINUTO</Gordo></Titulo>;
  }

  // ===== 5 · Celular grande: ganaste · te deben · te deja más =====
  const ph2 = tPal(T, "f5", 2) - 0.12, ph3 = tPal(T, "f5", 5) - 0.05;
  sonidos.push({ en: a5 + 0.05, sfx: "coins", vol: 0.55 }, { en: ph2, sfx: "whoosh", vol: 0.55 }, { en: ph2 + 0.2, sfx: "papel", vol: 0.5 }, { en: ph3, sfx: "whoosh", vol: 0.55 }, { en: ph3 + 0.45, sfx: "sello", vol: 0.6 }, { en: ph3 + 0.5, sfx: "ding", vol: 0.5 });
  golpes.push([a5 + 0.05, 4], [ph2 + 0.05, 3], [ph3 + 0.45, 6]);
  if (escena === 5) {
    const fase = t < ph2 ? 0 : t < ph3 ? 1 : 2;
    const desde = [a5, ph2, ph3][fase];
    const flip = Math.abs(Math.cos(ip(t, desde - 0.09, desde + 0.09) * Math.PI)); // el celular gira al cambiar de pantalla
    const giro = fase > 0 && t < desde + 0.09 && t >= desde - 0.09 ? flip : 1;
    const c = camara(t, [{ t: -9, x: 180, y: 330, z: 1.3, r: 3 }, { t: a5 + 0.05, x: 172, y: 340, z: 1.0, r: 0, d: 0.3 }, { t: ph2, x: 168, y: 336, z: 1.04, r: -2, d: 0.3 }, { t: ph3, x: 172, y: 340, z: 1.02, r: 1.5, d: 0.3 }]);
    const src = fase === 0 ? cuadro("an-01", 102 + (t - a5) * 15, 156) : fase === 1 ? cuadro("an-03", (t - ph2) * 12, 151) : cuadro("an-04", (t - ph3) * 10, 103);
    const caja: [number, number, number, number] = fase === 0 ? [22, 132, 250, 72] : fase === 1 ? [22, 120, 240, 70] : [10, 362, 340, 68];
    const cajaK = ip(t, desde + 0.15, desde + 0.5);
    const corona = ip(t, ph3 + 0.25, ph3 + 0.45);
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: ["radial-gradient(circle at 50% 50%, #C9FFE0, #5AD69A)", "radial-gradient(circle at 50% 50%, #FFE0E0, #FF8F8F)", "radial-gradient(circle at 50% 50%, #FFF2C2, #FFC94D)"][fase] })} />
        <Rayas t={t} x={165} y={374} color={BLANCO} op={0.35} />
        {fase === 0 && Array.from({ length: 7 }, (_, i) => {
          const q = ip(t, a5 + 0.05 + i * 0.07, a5 + 1.1 + i * 0.07);
          if (q <= 0 || q >= 1) return null;
          const ang = -Math.PI / 2 + (i - 3) * 0.42;
          return <div key={i} style={S({ left: 165 + Math.cos(ang) * q * 210, top: 300 + Math.sin(ang) * q * 230 + q * q * 120, transform: `rotate(${(i - 3) * 14}deg) scale(${0.8 + q * 0.5})` })}><BilleteAlas t={t} i={i} /></div>;
        })}
        {fase === 1 && Array.from({ length: 9 }, (_, i) => {
          const q = ip(t, ph2 + i * 0.05, ph2 + 0.8 + i * 0.05); // papelitos de fiado que el celular se chupa
          if (q <= 0 || q >= 1) return null;
          const ang = (i / 9) * Math.PI * 2 + q * 4;
          const r = (1 - q) * 230;
          return <div key={i} style={S({ left: 165 + Math.cos(ang) * r, top: 374 + Math.sin(ang) * r, transform: `scale(${0.4 + (1 - q) * 0.9})` })}><Papelito rot={q * 300 + i * 40} /></div>;
        })}
        <div style={S({ left: 165, top: 384, transform: `scaleX(${giro}) rotate(${Math.sin(t * 2.2) * 1.2}deg)` })}>
          <TelImg src={src} h={452} caja={caja} cajaK={cajaK} t={t}>
            {fase === 2 && corona > 0 && (
              <div style={S({ left: 92 * (452 * 720 / 1232 / 360), top: lerp(-60, 336, entra(corona)) * (452 * 720 / 1232 / 360), transform: `rotate(${14 + Math.sin(t * 6) * 4}deg)` })}>
                <svg viewBox="0 0 60 44" width={52} height={38} style={{ overflow: "visible" }}>
                  <path d="M4 40 L2 8 L18 22 L30 2 L42 22 L58 8 L56 40 Z" fill={ORO} stroke={O} strokeWidth={4} />
                  {[16, 30, 44].map((x) => <circle key={x} cx={x} cy={32} r={4} fill={ROJO} stroke={O} strokeWidth={2} />)}
                </svg>
              </div>
            )}
          </TelImg>
        </div>
        {fase === 2 && <Impacto t={t} en={ph3 + 0.45} x={262} y={395} texto="¡TOP!" r={32} />}
      </Mundo>
    );
    const etiq = [["GANASTE", VERDE], ["TE DEBEN", ROJO], ["TE DEJA MÁS", "#F59E0B"]][fase];
    textos = <Titulo t={t} desde={desde} top={22} rot={fase === 1 ? 2 : -2}><Gordo size={36} fondo={etiq[1]}>{etiq[0]}</Gordo></Titulo>;
  }

  // ===== 6 · 100 lugares · entrada dorada que se congela "para siempre" =====
  const entrada = tPal(T, "f6", 6) - 0.12, siempre = tPal(T, "f6", 11) - 0.05;
  sonidos.push({ en: a6, sfx: "whoosh", vol: 0.55 }, { en: a6 + 0.2, sfx: "riser", vol: 0.35 }, { en: entrada, sfx: "slam", vol: 0.6 }, { en: entrada + 0.05, sfx: "coins", vol: 0.55 }, { en: siempre - 0.2, sfx: "aspiradora", vol: 0.25 }, { en: siempre, sfx: "escudo", vol: 0.6 }, { en: siempre + 0.1, sfx: "vidrio", vol: 0.35 });
  golpes.push([entrada, 7], [siempre, 6]);
  flashes.push(entrada);
  const estadio = (tt: number, brillo: number) => (
    <>
      <div style={S({ left: -400, top: -400, width: 1360, height: 1440, background: "linear-gradient(#5EB8FF, #CDEBFF 70%)" })} />
      <div style={S({ left: 30, top: 146, width: 300, height: 48, borderRadius: 10, background: "#0B1430", border: `4px solid ${O}`, boxShadow: `0 6px 0 ${O}`, textAlign: "center", font: `900 22px/40px ${DISP}`, color: AMARILLO, letterSpacing: "0.02em" })}>100 LUGARES FUNDADORES</div>
      <svg width={360} height={360} style={{ position: "absolute", left: 0, top: 200, overflow: "visible" }}>
        <polygon points="40,0 320,0 380,330 -20,330" fill="#2C3E66" stroke={O} strokeWidth={4} />
      </svg>
      {Array.from({ length: 100 }, (_, i) => {
        const r = Math.floor(i / 10), c = i % 10;
        const w = 20 + r * 2.4;
        const ancho = 280 + r * 40;
        const x = 180 - ancho / 2 + (c + 0.5) * (ancho / 10);
        const y = 218 + r * 30;
        const onda = Math.max(0, 1 - Math.abs(((tt * 1.3) % 1.6) * 18 - (c + r) ) / 3) * brillo;
        return <div key={i} style={S({ left: x, top: y, transform: `translateY(${-onda * 6}px)` })}><Asiento w={w} brillo={onda} color={onda > 0.5 ? "#FFE37A" : ORO} /></div>;
      })}
    </>
  );
  if (escena === 6) {
    const c = camara(t, [...latigo(a6, 180, 330, 1.0), { t: a6 + 0.4, x: 180, y: 320, z: 1.04, r: 0, d: entrada - a6 - 0.4 }, { t: entrada, x: 175, y: 360, z: 1.12, r: -2, d: 0.2 }, { t: siempre, x: 170, y: 380, z: 1.3, r: 1, d: 0.4 }]);
    const llega = ip(t, entrada - 0.15, entrada);
    const hielo = ip(t, siempre, siempre + 0.3);
    const [sx, sy] = rebote(t, entrada, 0.3);
    capa = (
      <Mundo c={c}>
        {estadio(t, 1)}
        {hielo > 0 && Array.from({ length: 10 }, (_, i) => {
          const q = ((t - siempre) * 0.55 + rnd(i)) % 1;
          return <div key={i} style={S({ left: 20 + rnd(i + 7) * 320, top: 560 - q * 520, transform: `rotate(${Math.sin(t * 3 + i) * 20}deg) scale(${0.8 + rnd(i + 3) * 0.6})`, opacity: Math.min(1, hielo * 3) * (1 - q * 0.6) })}><Etiqueta t={t} i={i} /></div>;
        })}
        {t >= entrada - 0.15 && (
          <div style={S({ left: 170, top: lerp(-200, 380, entra(llega)), transform: `rotate(${lerp(-25, -4, llega) + Math.sin(t * 2.5) * 1.5}deg) scale(${sx}, ${sy})` })}>
            <Entrada w={270} t={t} hielo={hielo} sello={ip(t, siempre + 0.05, siempre + 0.35)} />
          </div>
        )}
        {hielo > 0 && Array.from({ length: 8 }, (_, i) => {
          const q = ip(t, siempre, siempre + 0.6);
          const ang = (i / 8) * Math.PI * 2;
          return <div key={i} style={S({ left: 170 + Math.cos(ang) * (90 + q * 70) - 6, top: 380 + Math.sin(ang) * (60 + q * 50) - 6, width: 12, height: 12, background: BLANCO, transform: `rotate(45deg) scale(${1 - q})`, boxShadow: `0 0 8px ${HIELO}` })} />;
        })}
      </Mundo>
    );
  }

  // ===== 7 · Después: el precio despega a $19.900 =====
  const despega = tPal(T, "f7", 3) - 0.12;
  sonidos.push({ en: a7, sfx: "whoosh", vol: 0.55 }, { en: a7 + 0.25, sfx: "cajon", vol: 0.4 }, { en: despega, sfx: "glitch", vol: 0.45 }, { en: despega + 0.05, sfx: "riser", vol: 0.45 }, { en: despega + 0.1, sfx: "slam", vol: 0.5 });
  golpes.push([despega + 0.08, 6]);
  if (escena === 7) {
    const c = camara(t, [...latigo(a7, 190, 330, 1.0, -1), { t: a7 + 0.4, x: 195, y: 325, z: 1.05, r: 0, d: 2.5 }]);
    const cierra = entra(ip(t, a7 + 0.2, a8 - 0.1)) * 0.62;
    const sube = ip(t, despega, despega + 1.6);
    const roto = t >= despega;
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "linear-gradient(#5EB8FF, #CDEBFF 70%)" })} />
        <div style={S({ left: -300, top: 470, width: 960, height: 500, background: "#B9B2A6", borderTop: `5px solid ${O}` })} />
        {/* la puerta de los fundadores, con la entrada congelada adentro */}
        <div style={S({ left: 14, top: 170, width: 172, height: 300, background: "#F3E6CF", border: `5px solid ${O}` })} />
        <div style={S({ left: 24, top: 184, width: 152, height: 40, borderRadius: 8, background: "#0B1430", border: `3px solid ${O}`, font: `900 17px/34px ${DISP}`, color: AMARILLO, textAlign: "center" })}>FUNDADORES</div>
        <div style={S({ left: 30, top: 236, width: 140, height: 234, background: "#FFF3C4", border: `4px solid ${O}`, overflow: "hidden" })}>
          <div style={S({ left: 0, top: 0, width: 140, height: 234, background: "radial-gradient(circle at 50% 50%, #FFE27A, #FFF3C4 70%)" })} />
          <div style={S({ left: 70, top: 110, transform: `rotate(-6deg)` })}><Entrada w={124} t={t} hielo={1} sello={1} /></div>
          <div style={S({ left: 140 - cierra * 140, top: 0, width: 140, height: 234, background: "repeating-linear-gradient(#8A5A34 0 26px, #6E4526 26px 30px)", borderLeft: `4px solid ${O}` })}>
            <div style={S({ left: 12, top: 110, width: 10, height: 24, borderRadius: 5, background: ORO, border: `2px solid ${O}` })} />
          </div>
        </div>
        {/* el precio que despega */}
        <div style={S({ left: 272 + (roto ? Math.sin(t * 50) * 2 * (1 - sube) : 0), top: 330 - entra(sube) * 70, transform: `rotate(${roto ? -8 + Math.sin(t * 9) * 3 : Math.sin(t * 3) * 3}deg)` })}>
          {roto && <div style={S({ left: -40, top: 56, width: 80 })}><Llamas t={t} w={80} /></div>}
          {roto && <div style={S({ left: -48, top: 100 })}>{Array.from({ length: 5 }, (_, i) => { const q = ((t - despega) * 2 + i / 5) % 1; return <div key={i} style={S({ left: 30 + Math.sin(i * 3) * 18 * q, top: q * 120, width: 18 + q * 30, height: 18 + q * 30, borderRadius: "50%", background: "#c9c9c9", opacity: (1 - q) * 0.8 })} />; })}</div>}
          <div style={S({ left: -76, top: -50, width: 152, height: 108, borderRadius: 16, background: BLANCO, border: `5px solid ${O}`, boxShadow: `0 7px 0 ${O}`, textAlign: "center", filter: SOMBRA })}>
            <div style={S({ left: 0, right: 0, top: 10, font: `900 ${roto ? 40 : 38}px/1 ${DISP}`, color: roto ? ROJO : O, transform: `scale(${roto ? sp(t - despega, 1.2) : 1})` })}>{roto ? "$19.900" : "$12.900"}</div>
            <div style={S({ left: 0, right: 0, top: 60, font: `900 18px ${DISP}`, color: O })}>POR MES</div>
            {!roto && <div style={S({ left: 0, right: 0, top: 82, font: `800 12px ${BODY}`, color: "#888" })}>FUNDADOR</div>}
          </div>
          {roto && <div style={S({ left: -86, top: -76, font: `900 30px ${DISP}`, color: ROJO, textShadow: `0 2px 0 ${O}` })}>▲</div>}
        </div>
        <Impacto t={t} en={despega + 0.08} x={272} y={300} texto="¡ZAS!" r={30} />
      </Mundo>
    );
  }

  // ===== 8 · CTA: Escribime FUNDADOR =====
  const tipeo0 = a8 + 0.15, envia = tPal(T, "f8", 2) - 0.05, guardo = tPal(T, "f8", 4) - 0.1;
  sonidos.push({ en: a8, sfx: "whoosh", vol: 0.5 }, ...Array.from({ length: 8 }, (_, i) => ({ en: tipeo0 + i * ((envia - 0.25 - tipeo0) / 8), sfx: "click", vol: 0.35 })), { en: envia, sfx: "whoosh", vol: 0.6 }, { en: envia + 0.15, sfx: "ding", vol: 0.55 }, { en: guardo, sfx: "thump", vol: 0.8 }, { en: guardo + 0.1, sfx: "sello", vol: 0.5 });
  golpes.push([guardo, 7]);
  const cta = (tt: number) => {
    const boton = dm ? TT : WA;
    const letras = Math.floor(clamp((tt - tipeo0) / Math.max(0.3, envia - 0.25 - tipeo0), 0, 1) * 8);
    const enviado = tt >= envia;
    const vuela = ip(tt, envia, envia + 0.3);
    const cae = ip(tt, guardo - 0.25, guardo);
    const [sx, sy] = rebote(tt, guardo, 0.35);
    return (
      <>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "#ECE5DD" })} />
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "radial-gradient(#d8cfc4 2px, transparent 2.5px) 0 0/22px 22px", opacity: 0.7 })} />
        {/* lugar reservado: el asiento dorado cae con moño */}
        {cae > 0 && (
          <div style={S({ left: 165, top: lerp(-120, 330, cae ** 2), transform: `scale(${sx * 1.0}, ${sy})`, transformOrigin: "50% 100%" })}>
            <div style={S({ left: -110, top: -150, width: 220, height: 220, borderRadius: "50%", background: `repeating-conic-gradient(from ${tt * 50}deg, #FFE27A99 0 12deg, transparent 12deg 30deg)`, WebkitMaskImage: "radial-gradient(circle, #000 30%, transparent 70%)", opacity: ip(tt, guardo, guardo + 0.2) })} />
            <div style={S({ left: 0, top: -40 })}><Asiento w={110} brillo={1} /></div>
            <svg viewBox="-40 -20 80 40" width={90} height={45} style={{ position: "absolute", left: -45, top: -110, overflow: "visible" }}>
              <path d="M0 0 L-34 -16 L-30 16 Z M0 0 L34 -16 L30 16 Z" fill={ROJO} stroke={O} strokeWidth={3.5} />
              <circle r={8} fill={ROJO} stroke={O} strokeWidth={3.5} />
            </svg>
            {[0, 1, 2, 3, 4].map((i) => <div key={i} style={S({ left: Math.cos(i * 1.3 + tt * 2) * 70, top: -80 + Math.sin(i * 1.3 + tt * 2) * 40 })}><svg viewBox="-12 -12 24 24" width={22} height={22}><polygon points={estrella(0, 0, 11, 4.5, 5)} fill={AMARILLO} stroke={O} strokeWidth={2} /></svg></div>)}
          </div>
        )}
        {/* chat */}
        {!enviado && (
          <div style={S({ left: 22, top: 250, width: 280, height: 58, borderRadius: 29, background: BLANCO, border: `3px solid ${O}`, boxShadow: `0 5px 0 ${O}`, transform: `scale(${sp(tt - a8, 1.08)})` })}>
            <div style={S({ left: 18, top: 10, font: `900 30px/36px ${DISP}`, color: O })}>{"FUNDADOR".slice(0, letras)}<span style={{ position: "relative", color: boton, opacity: Math.sin(tt * 14) > 0 ? 1 : 0 }}>|</span></div>
            <div style={S({ left: 222, top: 2, width: 48, height: 48, borderRadius: "50%", background: boton, border: `3px solid ${O}`, font: `900 22px/42px ${DISP}`, color: BLANCO, textAlign: "center" })}>➤</div>
          </div>
        )}
        {enviado && vuela < 1 && (
          <div style={S({ left: lerp(90, 190, vuela), top: lerp(250, 180, entra(vuela)), transform: `scale(${1 + vuela * 0.1})`, opacity: 1 - ip(tt, guardo - 0.3, guardo) })}>
            <div style={S({ left: 0, top: 0, width: 190, height: 54, borderRadius: "18px 18px 4px 18px", background: "#D9FDD3", border: `3px solid ${O}`, font: `900 28px/48px ${DISP}`, color: O, textAlign: "center" })}>FUNDADOR</div>
          </div>
        )}
        {enviado && vuela >= 1 && (
          <div style={S({ left: 110, top: 180, opacity: 1 - ip(tt, guardo - 0.25, guardo - 0.05), transform: `scale(${1 + Math.sin(tt * 4) * 0.02})` })}>
            <div style={S({ left: 0, top: 0, width: 190, height: 54, borderRadius: "18px 18px 4px 18px", background: "#D9FDD3", border: `3px solid ${O}`, font: `900 28px/48px ${DISP}`, color: O, textAlign: "center" })}>FUNDADOR</div>
            <div style={S({ left: 142, top: 30, font: `900 14px ${BODY}`, color: "#34B7F1" })}>✓✓</div>
          </div>
        )}
        <Toque t={tt} en={envia - 0.12} x={268} y={279} />
      </>
    );
  };
  if (escena === 8) {
    const c = camara(t, [...latigo(a8, 165, 320, 1.0), { t: a8 + 0.4, x: 165, y: 318, z: 1.04, r: 0, d: 2.5 }]);
    capa = <Mundo c={c}>{cta(t)}</Mundo>;
    textos = (
      <>
        <Titulo t={t} desde={a8 + 0.05} top={20}><Gordo size={30} color={BLANCO} fondo={dm ? TT : WA}>ESCRIBIME</Gordo></Titulo>
        {t >= envia && dm && (
          <div style={S({ left: ZONA.izq + 6, width: ZONA.der - ZONA.izq - 12, top: 430, textAlign: "center", transform: `scale(${sp(t - envia, 1.12)})` })}>
            <div style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 8, height: 54, padding: "0 16px", whiteSpace: "nowrap", borderRadius: 27, background: TT, border: `3px solid ${O}`, boxShadow: "0 6px 0 #8a0f26", transform: `rotate(${Math.sin(t * 5) * 1.2}deg)` }}>
              <span style={{ position: "relative", font: `900 26px ${DISP}`, color: BLANCO }}>💬</span>
              <span style={{ position: "relative", font: `900 20px ${DISP}`, color: BLANCO, whiteSpace: "nowrap" }}>ENVIAR MENSAJE</span>
            </div>
            <div style={{ position: "relative", font: `900 30px/1 ${DISP}`, color: TT, textShadow: `0 3px 0 ${O}`, transform: `translateY(${Math.abs(Math.sin(t * 6)) * 10}px)` }}>▼</div>
          </div>
        )}
        {t >= envia && !dm && (
          <div style={S({ left: ZONA.izq + 6, width: ZONA.der - ZONA.izq - 12, top: 440, height: 54, borderRadius: 27, background: WA, border: `3px solid ${O}`, boxShadow: "0 6px 0 #0a6b32", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, transform: `scale(${sp(t - envia, 1.12)}) rotate(${Math.sin(t * 5) * 1.2}deg)` })}>
            <div style={{ position: "relative" }}><IconoWA size={30} /></div>
            <span style={{ position: "relative", font: `900 23px ${DISP}`, color: BLANCO }}>{TELEFONO}</span>
          </div>
        )}
      </>
    );
  }

  // ===== 9 · Loop: vuelve la persiana del cuadro 0 =====
  sonidos.push({ en: loop - 0.05, sfx: "whoosh", vol: 0.5 });
  if (escena === 9) {
    const tl = t - total;
    capa = <Mundo c={camGancho(tl)}>{grilla(tl)}</Mundo>;
    textos = tituloGancho(t, loop);
  }

  const grano = (
    <svg width={360} height={640} style={{ position: "absolute", left: 0, top: 0, opacity: 0.06, mixBlendMode: "multiply" }}>
      <filter id="grano05"><feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={frame % 7} /></filter>
      <rect width={360} height={640} filter="url(#grano05)" />
    </svg>
  );
  const fondo = (
    <>
      {capa}
      <div style={S({ inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 60%, #0006 100%)" })} />
      {textos}
      {escena !== 9 && <SubTramo t={t} T={T} top={escena === 1 && t >= 0.55 ? 98 : SUB} />}
      {grano}
      {[0.12, ...flashes].map((x, k) => (t >= x && t < x + 0.12 ? <div key={k} style={S({ inset: 0, background: "#fff", opacity: 0.55 * (1 - (t - x) / 0.12) })} /> : null))}
    </>
  );
  const hs = temblor(t, golpes);
  return (
    <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos.filter((x) => x.en >= 0 && x.en < total)} ocultos={[]} fondo={fondo} frente={null}
      sobre={<><Voces carpeta="an-05" T={T} ids={IDS} fps={fps} /><Pulso fps={fps} fin={total} silencios={[[a2 - 0.05, a2 + 0.25], [siempre - 0.1, siempre + 0.3]]} vol={0.12} /></>} />
  );
};
