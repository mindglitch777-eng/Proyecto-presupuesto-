import React from "react";
import { AbsoluteFill, Freeze, Html5Audio, OffthreadVideo, Sequence, getStaticFiles, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../public/voces/tt-17/dialogo.json";
import app from "../../public/tomas/tt-17/app.json";
import { clamp } from "../lib/anim";
import { BODY, DISP } from "../lib/fuentes";
import type { VideoProps } from "../Video";
import { entra, sp } from "../v8/comun";
import { aGrabacion, aVideoDe } from "../fb/DemoFB";
import { Pulso } from "./motion";

// TT-17 "SIN ESCRIBIR UN SOLO NÚMERO" (04/12/2026). La historia pasa en la pantalla de un celular: el micrófono late,
// flashback en blanco y negro (cuaderno tachado, calculadora, reloj que corre), burbuja de voz del kiosquero y la app REAL
// (demo tt-17) que se completa renglón por renglón: vendiste $120.000 · proveedor $40.000 · fiado al Tano $15.000 →
// ganancia de hoy $24.000 ($120.000 × 35% − fijos del día $18.000). Mensaje en positivo; las promesas, como pregunta.

const FR = dialogo.frases as Record<string, { dur: number }>;
const dur = (id: string) => FR[id]?.dur ?? 3;
// Cada frase empieza en su tramo del guion (o apenas termine la anterior, si viene larga).
const OBJ: [string, number][] = [["n1", 0.1], ["n2", 2.1], ["k1", 6.4], ["n3", 17.8], ["n4", 22.0], ["n5", 27.3]];
function linea() {
  const T: Record<string, number> = {};
  let fin = 0;
  for (const [id, a] of OBJ) { T[id] = Math.max(a, fin + 0.15); fin = T[id] + dur(id); }
  return { T, total: Math.min(32, Math.max(30, fin + 1.2)) };
}
export const durTT17 = () => linea().total;

const VIOLETA = "#1B0B4A", VIOLETA2 = "#09031F", LIMA = "#C6FF3D", AMBAR = "#FFB800", VERDE = "#14C46B", ROJO = "#FF3B4E", BLANCO = "#FFFFFF", PAPEL = "#F1EDE4";
type Ancla = [number, number];
const M = app.marcas as Record<string, number>;
const ap = (t: number, a: number, d = 0.3) => entra((t - a) / d);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const S = (x: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...x });
const FRASE = "Vendí 120 mil, le pagué 40 al proveedor y le fié 15 al Tano.";

// ---------- piezas ----------
/** Celular con la grabación real de la app (1080 × 1848 + barra de estado). `r` = segundo de la grabación. */
export const Celular: React.FC<{ r: number; w?: number; gris?: number; demo?: string }> = ({ r, w = 236, gris = 0, demo = "tt-17" }) => {
  const sw = w, sh = (w * 616) / 360, barra = (w * 24) / 360;
  return (
    <div style={S({ left: -sw / 2 - 9, top: -(sh + barra) / 2 - 9, width: sw + 18, height: sh + barra + 18, borderRadius: 30, background: "#0b0b0f", boxShadow: "0 30px 60px #0009, inset 0 0 0 2px #2a2a33", filter: gris ? `grayscale(${gris})` : undefined })}>
      <div style={S({ left: 9, top: 9, width: sw, height: sh + barra, borderRadius: 22, overflow: "hidden", background: "#f5f6f4" })}>
        <div style={S({ left: 0, top: 0, width: sw, height: barra, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px", font: `700 ${barra * 0.5}px ${BODY}`, color: "#15201a" })}>
          <span style={{ position: "static" }}>21:47</span><span style={{ position: "static" }}>78%</span>
        </div>
        <div style={S({ left: 0, top: barra, width: sw, height: sh })}>
          <Freeze frame={Math.max(0, Math.round(r * 30))}>
            <OffthreadVideo src={staticFile(`tomas/${demo}/app.mp4`)} muted style={{ position: "absolute", left: 0, top: 0, width: sw, height: sh }} />
          </Freeze>
        </div>
      </div>
      <div style={S({ left: (sw + 18) / 2 - 34, top: 14, width: 68, height: 16, borderRadius: 8, background: "#0b0b0f" })} />
    </div>
  );
};

/** Texto que cae de golpe (escala + desenfoque + rebote). */
export const Golpe: React.FC<{ t: number; a: number; children: React.ReactNode; top: number; size?: number; color?: string; fondo?: string; rot?: number; hasta?: number }> = ({ t, a, children, top, size = 40, color = BLANCO, fondo, rot = 0, hasta = 999 }) => {
  const d = t - a;
  if (d < 0 || t > hasta) return null;
  const s = d < 0.1 ? 2.2 - d * 12 : 1 + Math.exp(-10 * (d - 0.1)) * Math.sin((d - 0.1) * 40) * 0.06;
  const sale = t > hasta - 0.15 ? (hasta - t) / 0.15 : 1;
  return (
    <div style={S({ left: 10, right: 10, top, textAlign: "center", transform: `scale(${s * sale}) rotate(${rot}deg)`, filter: d < 0.09 ? `blur(${(0.09 - d) * 90}px)` : undefined, opacity: Math.min(1, d * 14) })}>
      <span style={{ position: "relative", display: "inline-block", padding: fondo ? "4px 12px 6px" : 0, borderRadius: 10, background: fondo, font: `900 ${size}px/1.02 ${DISP}`, color, letterSpacing: "-0.02em", textTransform: "uppercase", textShadow: fondo ? undefined : "0 5px 0 #0008" }}>{children}</span>
    </div>
  );
};

/** Píldora de renglón ("VENDISTE $120.000") que entra de costado. */
export const Pildora: React.FC<{ t: number; a: number; hasta: number; top: number; etiqueta: string; monto: string; color: string; tinta?: string }> = ({ t, a, hasta, top, etiqueta, monto, color, tinta = "#0b0b0f" }) => {
  if (t < a || t > hasta) return null;
  const k = sp(t - a, 1.06, 18, 0.6);
  return (
    <div style={S({ left: 0, right: 0, top, display: "flex", justifyContent: "center", transform: `translateX(${(1 - Math.min(1, k)) * 260}px) scale(${k})` })}>
      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 10, padding: "8px 16px", borderRadius: 16, background: color, color: tinta, boxShadow: "0 8px 0 #0006" }}>
        <span style={{ position: "relative", font: `900 16px ${BODY}`, letterSpacing: ".06em" }}>{etiqueta}</span>
        <span style={{ position: "relative", font: `900 34px ${DISP}`, letterSpacing: "-0.02em" }}>{monto}</span>
      </div>
    </div>
  );
};

/** Burbuja de voz del kiosquero: onda que late + la frase que se escribe mientras la dice. */
const Burbuja: React.FC<{ t: number; a: number; b: number; hasta: number }> = ({ t, a, b, hasta }) => {
  if (t < a - 0.2 || t > hasta) return null;
  const k = sp(t - a + 0.2, 1.05, 16, 0.6);
  const pal = FRASE.split(" ");
  const n = clamp(Math.ceil(((t - a) / Math.max(0.5, b - a)) * pal.length), 0, pal.length);
  return (
    <div style={S({ left: 16, right: 16, top: 30, transform: `scale(${k})`, transformOrigin: "20% 100%" })}>
      <div style={{ position: "relative", padding: "10px 14px 12px", borderRadius: "20px 20px 20px 4px", background: BLANCO, boxShadow: "0 10px 0 #0006" }}>
        <div style={{ position: "relative", display: "flex", gap: 3, alignItems: "center", height: 22 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={VIOLETA} strokeWidth="2.4" strokeLinecap="round" style={{ position: "static" }}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>
          {Array.from({ length: 22 }, (_, i) => <div key={i} style={{ position: "relative", width: 4, borderRadius: 2, background: t < b ? VIOLETA : "#b9b3cc", height: 4 + (t < b ? Math.abs(Math.sin(t * 13 + i * 1.7)) * 16 : 3) }} />)}
        </div>
        <div style={{ position: "relative", marginTop: 6, font: `800 21px/1.18 ${DISP}`, color: "#120a2e", minHeight: 50 }}>
          «{pal.slice(0, n).join(" ")}{n < pal.length ? <span style={{ position: "static", color: "#c9c3da" }}> {pal.slice(n).join(" ")}</span> : null}»
        </div>
      </div>
    </div>
  );
};

// ---------- flashback "ANTES" (blanco y negro) ----------
const Antes: React.FC<{ t: number; a: number; d: number }> = ({ t, a, d }) => {
  const u = t - a;
  const filas = ["120.500", "−38.200", "−41.900", "+15.000?", "= ¿¿83.400??"];
  return (
    <div style={S({ inset: 0, background: "#1a1a1a", filter: "grayscale(1) contrast(1.15)" })}>
      <div style={S({ inset: 0, background: "repeating-radial-gradient(circle at 30% 40%, #ffffff06 0 1px, transparent 1px 3px)" })} />
      {/* cuaderno */}
      <div style={S({ left: 24, top: 190, width: 210, height: 250, background: PAPEL, borderRadius: 6, transform: `rotate(${-6 + Math.sin(u * 3) * 0.8}deg) translateY(${(1 - ap(t, a, 0.3)) * 400}px)`, boxShadow: "0 18px 30px #000a", backgroundImage: "repeating-linear-gradient(#0000 0 27px, #8aa 27px 28px)" })}>
        {filas.map((f, i) => {
          const ki = ap(t, a + 0.25 + i * (d * 0.12), 0.2);
          const tacha = ap(t, a + 0.5 + i * (d * 0.12), 0.15);
          return (
            <div key={i} style={S({ left: 22, top: 22 + i * 28 * 1.5, font: `400 26px "Permanent Marker", cursive`, color: "#222", opacity: ki })}>
              {f}
              {i < 4 ? <div style={S({ left: -4, top: 16, width: 140 * tacha, height: 4, background: "#555", transform: "rotate(-4deg)" })} /> : null}
            </div>
          );
        })}
      </div>
      {/* calculadora */}
      <div style={S({ left: 214, top: 300, width: 120, height: 170, borderRadius: 14, background: "#2b2b2b", border: "3px solid #444", transform: `rotate(8deg) translateX(${(1 - ap(t, a + 0.3, 0.3)) * 300}px)`, boxShadow: "0 18px 30px #000a" })}>
        <div style={S({ left: 10, right: 10, top: 10, height: 32, borderRadius: 6, background: "#9aa58f", font: `700 18px ${BODY}`, color: "#222", textAlign: "right", padding: "4px 8px" })}>{Math.round(83400 + Math.sin(u * 9) * 9000).toLocaleString("es-AR")}</div>
        {Array.from({ length: 12 }, (_, i) => {
          const on = Math.floor(u * 7) % 12 === i;
          return <div key={i} style={S({ left: 10 + (i % 3) * 34, top: 52 + Math.floor(i / 3) * 28, width: 28, height: 22, borderRadius: 5, background: on ? "#eee" : "#555", transform: on ? "scale(.9)" : undefined })} />;
        })}
      </div>
      {/* reloj que corre rápido */}
      <div style={S({ left: 220, top: 120, width: 110, height: 110, borderRadius: 55, background: "#ddd", border: "6px solid #444", transform: `scale(${ap(t, a + 0.15, 0.3)})` })}>
        {[0, 1].map((h) => {
          const ang = h ? u * 1400 : u * 120;
          return <div key={h} style={S({ left: 52, top: h ? 10 : 24, width: h ? 4 : 6, height: h ? 45 : 31, borderRadius: 3, background: h ? ROJO : "#222", transformOrigin: `50% ${h ? 45 : 31}px`, transform: `rotate(${ang}deg)` })} />;
        })}
      </div>
      <Golpe t={t} a={a + 0.05} top={56} size={50} color={BLANCO}>ANTES:</Golpe>
      <Golpe t={t} a={a + d * 0.55} top={488} size={30} fondo={BLANCO} color="#111">½ HORA DE CUENTAS</Golpe>
      <Golpe t={t} a={a + d * 0.75} top={540} size={30} color={BLANCO}>CADA NOCHE</Golpe>
      {/* tira de película */}
      {[0, 1].map((i) => <div key={i} style={S({ left: 0, right: 0, top: i ? 620 : 0, height: 20, background: "repeating-linear-gradient(90deg,#000 0 14px,#3a3a3a 14px 22px)" })} />)}
    </div>
  );
};

// ---------- video ----------
export const SinEscribir: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, total } = linea();
  const d = dur;

  const tAntes = T.n2 - 0.05, tAhora = T.k1 - 0.35;
  const finK = T.k1 + d("k1");
  // Renglones de la app: lo que entendió (vendiste) → proveedor → fiado del Tano → guardar → ganancia
  const tVend = finK + 0.3, tProv = tVend + 0.8, tFiado = tProv + 0.8, tGuardar = Math.max(tFiado + 0.7, T.n3 - 0.85), tRes = tGuardar + 0.3;
  const nW = Object.keys(M).filter((k) => /^w\d+$/.test(k)).length;
  const anclas: Ancla[] = [
    [0, 0.25], [tAhora + 0.15, M.mic - 0.45], [T.k1 - 0.05, M.mic],
    ...Array.from({ length: nW }, (_, k) => [T.k1 + (d("k1") * k) / nW, M[`w${k}`] - 0.1] as Ancla),
    [finK + 0.05, M.listo - 0.45], [finK + 0.3, M.listo], [tVend + 0.3, M.entendio + 1.3], [tProv, M.gastos], [tFiado, M.fiados],
    [tGuardar - 0.3, M.guardar - 0.45], [tGuardar, M.guardar], [tRes, M.resultado + 0.1],
    [T.n3 + d("n3") * 0.45, M.resultado + 1.6], [T.n3 + d("n3") * 0.8, M.fiadoRes], [T.n4, M.fiadoRes + 0.4],
  ];
  const r = aGrabacion(t, anclas, M.fin);

  // ---------- cámara: latigazos entre escenas y golpes de zoom ----------
  // celular: posición (centro en px lógicos), escala y giro según la escena
  type C = { x: number; y: number; s: number; r: number };
  const claves: [number, C, number][] = [
    [0, { x: 180, y: 418, s: 1.0, r: -4 }, 0.01],
    [tAhora, { x: 180, y: 400, s: 1.0, r: 0 }, 0.35],
    [finK + 0.2, { x: 180, y: 360, s: 1.12, r: 0 }, 0.4],
    [T.n3, { x: 300, y: 520, s: 2.15, r: -2 }, 0.45], // zoom al número
    [T.n3 + d("n3") * 0.75, { x: 180, y: 450, s: 1.55, r: 2 }, 0.4], // baja a "Fiaste hoy"
    [T.n4, { x: 180, y: 470, s: 0.78, r: 6 }, 0.4],
    [T.n5, { x: 180, y: 470, s: 0.86, r: -3 }, 0.4],
  ];
  let i = 0;
  while (i + 1 < claves.length && claves[i + 1][0] <= t) i++;
  const [ta, ca] = claves[Math.max(0, i - 1)], [tb, cb, db] = claves[i];
  const p = i === 0 ? 1 : clamp((t - tb) / db, 0, 1);
  const e = p < 0.5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2;
  const cam: C = { x: lerp(ca.x, cb.x, e), y: lerp(ca.y, cb.y, e), s: lerp(ca.s, cb.s, e), r: lerp(ca.r, cb.r, e) };
  const vel = i === 0 ? 0 : Math.sin(Math.PI * p) * (Math.abs(cb.s - ca.s) * 2 + Math.abs(cb.y - ca.y) / 120);
  void ta;
  const golpeIni = t < 0.4 ? 1 + 0.25 * (1 - sp(t, 1, 22, 0.55)) : 1;
  const punch = [tVend, tProv, tFiado, tRes].reduce((s, a) => s + (t >= a && t < a + 0.25 ? 0.05 * (1 - (t - a) / 0.25) : 0), 0);
  const enAntes = t >= tAntes && t < tAhora;
  // latigazo de pantalla entera al entrar y salir del flashback
  const whip = (a: number) => (t >= a - 0.12 && t < a + 0.12 ? 1 - Math.abs(t - a) / 0.12 : 0);
  const w = Math.max(whip(tAntes), whip(tAhora), whip(T.n4), whip(T.n5));

  // fondo: violeta con rayas que corren; en el número final, destello verde
  const verde = t >= tRes && t < T.n4 ? Math.max(0, 1 - (t - tRes) / 0.6) : 0;

  const sonidos: { en: number; sfx: string; vol?: number }[] = [
    { en: 0, sfx: "thump", vol: 0.75 }, { en: 0.02, sfx: "whoosh", vol: 0.45 }, { en: 0.5, sfx: "heart", vol: 0.35 }, { en: 1.2, sfx: "heart", vol: 0.35 },
    { en: tAntes - 0.1, sfx: "rebobinado", vol: 0.4 }, { en: tAntes + 0.05, sfx: "thump", vol: 0.5 },
    ...[0, 1, 2, 3, 4].map((k) => ({ en: tAntes + 0.25 + k * d("n2") * 0.12, sfx: "birome", vol: 0.3 })),
    ...Array.from({ length: 10 }, (_, k) => ({ en: tAntes + 0.3 + k * 0.33, sfx: "tic", vol: 0.22 })),
    ...Array.from({ length: 6 }, (_, k) => ({ en: tAntes + 0.4 + k * 0.42, sfx: "click", vol: 0.18 })),
    { en: tAntes + d("n2") * 0.55, sfx: "slam", vol: 0.45 },
    { en: tAhora - 0.1, sfx: "whoosh", vol: 0.55 }, { en: aVideoDe(M.mic - 0.05, anclas), sfx: "click", vol: 0.5 },
    { en: aVideoDe(M.listo - 0.05, anclas), sfx: "click", vol: 0.5 },
    { en: tVend, sfx: "ding", vol: 0.5 }, { en: tProv, sfx: "ding", vol: 0.5 }, { en: tFiado, sfx: "ding", vol: 0.5 },
    { en: tGuardar - 0.05, sfx: "click", vol: 0.5 }, { en: tRes, sfx: "caja", vol: 0.6 }, { en: tRes + 0.15, sfx: "coins", vol: 0.45 },
    { en: T.n3 - 0.05, sfx: "whoosh", vol: 0.45 },
    ...[0.12, 0.4, 0.62, 0.8].map((f) => ({ en: T.n3 + d("n3") * f, sfx: "thump", vol: 0.4 })),
    { en: T.n4 - 0.08, sfx: "whoosh", vol: 0.5 }, { en: T.n4 + 0.05, sfx: "slam", vol: 0.5 }, { en: T.n4 + d("n4") * 0.5, sfx: "slam", vol: 0.5 },
    ...Array.from({ length: 8 }, (_, k) => ({ en: T.n4 + 0.2 + k * 0.3, sfx: "tic", vol: 0.2 })),
    { en: T.n5 - 0.3, sfx: "riser", vol: 0.35 }, { en: T.n5, sfx: "thump", vol: 0.6 }, { en: T.n5 + 0.9, sfx: "ding", vol: 0.45 },
  ];
  const archivos = getStaticFiles().map((f) => f.name);

  // ---------- textos grandes que acompañan la voz (máximo 2 a la vez) ----------
  const textos = (
    <>
      {/* 0–2 s */}
      <Golpe t={t} a={-0.2} hasta={tAntes - 0.05} top={22} size={18} fondo={AMBAR} color="#120a2e">KIOSQUERO:</Golpe>
      <Golpe t={t} a={-0.15} hasta={tAntes - 0.05} top={54} size={40} color={BLANCO}>SIN ESCRIBIR<br /><span style={{ position: "static", color: LIMA }}>UN SOLO NÚMERO</span></Golpe>
      {/* renglones de la app */}
      <Pildora t={t} a={tVend} hasta={tProv - 0.05} top={588} etiqueta="VENDISTE" monto="$120.000" color={LIMA} />
      <Pildora t={t} a={tProv} hasta={tFiado - 0.05} top={588} etiqueta="PROVEEDOR" monto="$40.000" color={BLANCO} />
      <Pildora t={t} a={tFiado} hasta={tRes - 0.05} top={588} etiqueta="FIADO AL TANO" monto="$15.000" color={AMBAR} />
      <Golpe t={t} a={tRes} hasta={T.n3 - 0.05} top={26} size={26} fondo={VERDE} color={BLANCO}>TE QUEDÓ HOY</Golpe>
      <Golpe t={t} a={tRes + 0.1} hasta={T.n3 - 0.05} top={70} size={64} color={LIMA}>$24.000</Golpe>
      {/* "30 segundos… todo solo" */}
      <Golpe t={t} a={T.n3 + 0.05} hasta={T.n4 - 0.05} top={24} size={40} fondo={LIMA} color="#120a2e">30 SEGUNDOS</Golpe>
      <Golpe t={t} a={T.n3 + d("n3") * 0.4} hasta={T.n4 - 0.05} top={576} size={24} fondo="#120a2e" color={LIMA}>
        GANANCIA · {t >= T.n3 + d("n3") * 0.62 ? "FIADOS" : ""}{t >= T.n3 + d("n3") * 0.8 ? " · STOCK" : ""}
      </Golpe>
      {/* preguntas */}
      <Golpe t={t} a={T.n4 + 0.05} hasta={T.n4 + d("n4") * 0.5 - 0.05} top={70} size={38} color={BLANCO}>¿CUÁNTAS HORAS<br />TE AHORRÁS<br /><span style={{ position: "static", color: LIMA }}>EN UN MES?</span></Golpe>
      <Golpe t={t} a={T.n4 + d("n4") * 0.22} hasta={T.n4 + d("n4") * 0.5 - 0.05} top={236} size={22} fondo={AMBAR} color="#120a2e">½ HORA × 30 NOCHES = ¿15 HORAS?</Golpe>
      <Golpe t={t} a={T.n4 + d("n4") * 0.5} hasta={T.n5 - 0.05} top={70} size={36} color={BLANCO}>¿Y CUÁNTA PLATA<br /><span style={{ position: "static", color: LIMA }}>DEJÁS DE PERDER</span><br />POR NO SABER?</Golpe>
      {/* cierre */}
      <Golpe t={t} a={T.n5} top={46} size={44} color={BLANCO}>PROBALO<br /><span style={{ position: "static", color: LIMA }}>7 DÍAS GRATIS</span></Golpe>
      <Golpe t={t} a={T.n5 + 0.8} top={164} size={24} fondo={AMBAR} color="#120a2e">LINK EN LA BIO</Golpe>
      {t >= T.n5 + 0.5 ? (
        <div style={S({ left: 18, right: 18, top: 540, padding: "10px 12px", borderRadius: 14, background: "#000b", border: `2px solid ${LIMA}`, textAlign: "center", transform: `scale(${sp(t - T.n5 - 0.5, 1.05)})` })}>
          <div style={{ position: "relative", font: `900 19px/1.15 ${DISP}`, color: BLANCO }}>$12.900 por mes para los primeros 100 socios</div>
          <div style={{ position: "relative", marginTop: 3, font: `800 15px ${BODY}`, color: "#d9d2ff" }}>después $19.900 por mes</div>
        </div>
      ) : null}
    </>
  );

  // reloj de las preguntas y monedas
  const preguntas = t >= T.n4 && t < T.n5 ? (
    <div style={S({ left: 20, top: 300, width: 90, height: 90, borderRadius: 45, background: BLANCO, border: `5px solid ${LIMA}`, transform: `scale(${sp(t - T.n4 - 0.15, 1.1)})` })}>
      <div style={S({ left: 41, top: 12, width: 5, height: 33, borderRadius: 3, background: VIOLETA, transformOrigin: "50% 33px", transform: `rotate(${(t - T.n4) * 300}deg)` })} />
      <div style={S({ left: 40, top: 40, width: 8, height: 8, borderRadius: 4, background: VIOLETA })} />
    </div>
  ) : null;

  return (
    <AbsoluteFill style={{ background: VIOLETA2 }}>
      <style>{`.st *{box-sizing:border-box} .st{font-family:${BODY}}`}</style>
      <div className="st" style={{ position: "absolute", left: 0, top: 0, width: 360, height: 640, transform: "scale(3)", transformOrigin: "0 0", overflow: "hidden", filter: w > 0.05 ? `blur(${w * 6}px)` : undefined }}>
        {/* fondo */}
        <div style={S({ inset: 0, background: `radial-gradient(80% 60% at 50% 45%, ${VIOLETA}, ${VIOLETA2})` })} />
        <div style={S({ inset: -60, background: "repeating-linear-gradient(-40deg, #ffffff00 0 22px, #ffffff08 22px 44px)", transform: `translateX(${(t * 34) % 57.4}px)` })} />
        <div style={S({ inset: 0, background: VERDE, opacity: verde * 0.55 })} />
        {/* toldo del kiosco arriba (se reconoce que es para kioscos desde el cuadro 0) */}
        {t < tAntes ? (
          <div style={S({ left: 0, right: 0, top: -6, height: 20, display: "flex" })}>
            {Array.from({ length: 12 }, (_, k) => <div key={k} style={{ position: "relative", flex: 1, height: 20, borderRadius: "0 0 14px 14px", background: k % 2 ? BLANCO : "#1e7a4c" }} />)}
          </div>
        ) : null}
        {/* celular */}
        {!enAntes ? (
          <div style={S({ left: cam.x, top: cam.y, transform: `rotate(${cam.r}deg) scale(${cam.s * golpeIni * (1 + punch)})`, filter: vel > 0.15 ? `blur(${vel * 3}px)` : undefined })}>
            <Celular r={r} />
            {/* micrófono que late (0–2 s y mientras dicta) */}
            {(t < tAntes || (t >= tAhora && t < finK + 0.25)) ? (
              <div style={S({ left: -40 - ((t * 1.6) % 1) * 22, top: -68 - ((t * 1.6) % 1) * 22, width: 80 + ((t * 1.6) % 1) * 44, height: 80 + ((t * 1.6) % 1) * 44, borderRadius: "50%", border: `3px solid ${AMBAR}`, opacity: 1 - ((t * 1.6) % 1) })} />
            ) : null}
          </div>
        ) : null}
        {enAntes ? <Antes t={t} a={tAntes} d={d("n2")} /> : null}
        <Burbuja t={t} a={T.k1} b={finK} hasta={tVend - 0.05} />
        {preguntas}
        {textos}
      </div>
      {/* voces, música y efectos */}
      {OBJ.map(([id]) => archivos.includes(`voces/tt-17/${id}.mp3`) ? (
        <Sequence key={id} from={Math.round(T[id] * fps)} durationInFrames={Math.round(8 * fps)} layout="none"><Html5Audio src={staticFile(`voces/tt-17/${id}.mp3`)} /></Sequence>
      ) : null)}
      <Pulso fps={fps} fin={total} silencios={[[tAntes, tAhora]]} vol={0.09} />
      {sonidos.filter((s) => s.en >= 0).map((s, k) => (
        <Sequence key={k} from={Math.max(0, Math.round(s.en * fps))} durationInFrames={Math.round(3 * fps)} layout="none"><Html5Audio src={staticFile(`sfx/${s.sfx}.wav`)} volume={s.vol ?? 0.4} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
