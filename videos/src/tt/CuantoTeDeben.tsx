import React from "react";
import { Audio, Img, Sequence, getStaticFiles, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../public/voces/tt-14/dialogo.json";
import { clamp, eIO } from "../lib/anim";
import { BODY, DISP, MARKER } from "../lib/fuentes";
import { guionSchema } from "../lib/guion";
import type { VideoProps } from "../Video";
import { Marco, temblor } from "../v6/comun";
import { entra, sp } from "../v8/comun";
import { Pulso } from "./motion";

// TT-14 "KIOSQUERO: ¿cuánto te deben?" (03/12/2026). Colores fuertes (carmesí + amarillo eléctrico → verde menta),
// cámara virtual sobre un mundo (latigazos, giros, zoom) en el acto 1 y sobre la pantalla real de Fiados en el acto 2.
// Montos = demo de la app: te deben $96.000 (Marta $32.000, deuda más vieja hace 34 días).

const FR = dialogo.frases as Record<string, { dur: number }>;
const dur = (id: string) => FR[id]?.dur ?? 2;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7"];
const AIRE: Record<string, number> = { f1: 0.25, f2: 0.25, f3: 0.3, f4: 0.15, f5: 0.2, f6: 0.35 };
const TXT: Record<string, string> = {
  f1: "Kiosquero: ¿cuánto te deben?", f2: "Después te lo dejo. Mañana te pago. Anotámelo, ¿sí?", f3: "Y el cuaderno se llena, y la plata no vuelve.",
  f4: "Ahora mirá.", f5: "Abrís la app y ves quién te debe, cuánto, y desde cuándo.", f6: "Y le mandás el recordatorio por WhatsApp en un toque. Sin vergüenza.",
  f7: "Probala 7 días gratis. Comentá KIOSCO y te la paso.",
};
function linea() {
  const T: Record<string, number> = {};
  let c = 0.06;
  for (const id of IDS) { T[id] = c; c += dur(id) + (AIRE[id] ?? 0.2); }
  return { T, total: c + 0.7 };
}
export const durTT14 = () => linea().total;
const g = guionSchema.parse({ id: "tt-14", titulo: "Cuánto te deben", duracionSeg: 25, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const CARMESI = "#5C0A1F", CARMESI2 = "#2A0410", ROJO = "#FF2E4D", AMARILLO = "#FFE21A", BLANCO = "#FFFFFF", MENTA = "#00C67A", MENTA2 = "#E6FFF3", NOCHE = "#0F1628";
const ap = (t: number, a: number, d = 0.35) => entra((t - a) / d);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const pesos = (n: number) => "$" + Math.round(n).toLocaleString("es-AR");

type K = { t: number; x: number; y: number; z: number; r: number; d?: number };
function camara(t: number, ks: K[]) {
  let i = 0;
  while (i + 1 < ks.length && ks[i + 1].t <= t) i++;
  const a = ks[Math.max(0, i - 1)], b = ks[i];
  const p = i === 0 ? 1 : clamp((t - b.t) / (b.d ?? 0.4), 0, 1);
  const e = p < 0.5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2; // expo in-out: latigazo
  const vel = i === 0 ? 0 : Math.sin(Math.PI * p) * Math.min(1, Math.hypot(b.x - a.x, b.y - a.y) / 150 + Math.abs(b.z - a.z));
  return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), z: lerp(a.z, b.z, e), r: lerp(a.r, b.r, e), blur: vel * 5 };
}
const mundo = (c: { x: number; y: number; z: number; r: number }) => `translate(180px, 320px) rotate(${c.r}deg) scale(${c.z}) translate(${-c.x}px, ${-c.y}px)`;

const Burbuja: React.FC<{ t: number; desde: number; x: number; y: number; texto: string; rot: number; color?: string }> = ({ t, desde, x, y, texto, rot, color = BLANCO }) => {
  if (t < desde) return null;
  const s = sp(t - desde, 1.15, 18, 0.45);
  return (
    <div style={{ left: x - 160, width: 320, top: y - 40, textAlign: "center", transform: `scale(${s}) rotate(${rot}deg)` }}>
      <span style={{ position: "relative", display: "inline-block", padding: "12px 20px", borderRadius: 24, background: color, color: CARMESI2, font: `800 24px/1.05 ${DISP}`, letterSpacing: -0.5, boxShadow: `0 8px 0 ${ROJO}, 0 20px 40px rgba(0,0,0,.45)` }}>{texto}</span>
    </div>
  );
};

const RENGLONES: [string, number][] = [["Marta", 32000], ["Carlos", 21000], ["Beto", 18000], ["Juan", 15000], ["Rosa", 10000]];

const Cuaderno: React.FC<{ t: number; tiempos: number[]; cierre: number; temblor: number }> = ({ t, tiempos, cierre, temblor: tm }) => {
  const k = clamp(cierre, 0, 1);
  return (
    <div style={{ left: 30, top: 250, width: 300, height: 230, transform: `rotate(${-3 + Math.sin(t * 30) * tm}deg)` }}>
      <div style={{ left: 6, top: 10, width: 300, height: 230, borderRadius: 8, background: "rgba(0,0,0,.45)", filter: "blur(10px)" }} />
      <div style={{ left: 0, top: 0, width: 300, height: 230, borderRadius: 8, background: "#FFFBEA", boxShadow: "inset 0 0 0 2px #e8dcb0" }}>
        <div style={{ left: 148, top: 0, bottom: 0, width: 4, background: "linear-gradient(90deg,#d9cc9c,#fff6d0,#d9cc9c)" }} />
        {Array.from({ length: 8 }, (_, i) => <div key={i} style={{ left: 10, right: 10, top: 40 + i * 24, height: 1.5, background: "#9cc3d5" }} />)}
        <div style={{ left: 14, top: 8, font: `20px ${MARKER}`, color: ROJO }}>FIADOS</div>
        {RENGLONES.map(([n, m], i) => {
          const kk = clamp((t - tiempos[i]) / 0.3, 0, 1);
          if (kk <= 0) return null;
          return (
            <div key={n} style={{ left: 14, right: 14, top: 22 + i * 24 + 16, height: 22, clipPath: `inset(0 ${(1 - kk) * 100}% 0 0)` }}>
              <span style={{ position: "absolute", left: 0, font: `17px ${MARKER}`, color: NOCHE }}>{n}</span>
              <span style={{ position: "absolute", left: 156, font: `17px ${MARKER}`, color: ROJO }}>{pesos(m)}</span>
            </div>
          );
        })}
      </div>
      {/* tapa que se cierra */}
      {k > 0 ? (
        <div style={{ left: 0, top: 0, width: 300, height: 230, borderRadius: 8, background: `linear-gradient(135deg, ${ROJO}, #B3122E)`, transformOrigin: "50% 50%", transform: `scaleX(${k})`, boxShadow: "inset 0 0 0 3px rgba(255,255,255,.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ position: "relative", font: `34px ${MARKER}`, color: "#fff", opacity: k > 0.8 ? 1 : 0 }}>FIADOS</span>
        </div>
      ) : null}
    </div>
  );
};

const Billete: React.FC<{ t: number; desde: number; ang: number; i: number }> = ({ t, desde, ang, i }) => {
  const k = clamp((t - desde) / 1.4, 0, 1);
  if (k <= 0 || k >= 1) return null;
  const r = 40 + k * 520;
  return (
    <div style={{ left: 180 + Math.cos(ang) * r - 30, top: 365 + Math.sin(ang) * r - 15, width: 60, height: 30, borderRadius: 4, background: "#9BE3B0", border: "2px solid #2E8B57", transform: `rotate(${k * 540 + i * 40}deg) scale(${1 - k * 0.3})`, opacity: 1 - k * 0.6, font: `800 14px/26px ${DISP}`, color: "#2E8B57", textAlign: "center" }}>$</div>
  );
};

export const CuantoTeDeben: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, total } = linea();
  const d = dur;

  const e1 = T.f2 + 0.15, e2 = T.f2 + d("f2") * 0.38, e3 = T.f2 + d("f2") * 0.72, e4 = T.f3 + 0.3, e5 = T.f3 + 0.8;
  const tiempos = [e1, e2, e3, e4, e5];
  const debe = RENGLONES.reduce((s, [, m], i) => s + m * clamp((t - tiempos[i]) / 0.4, 0, 1), 0);
  const cierreCuaderno = ap(t, T.f4 - 0.05, 0.3);
  const m0 = T.f4 + 0.25, m1 = m0 + 0.6;
  const km = eIO(clamp((t - m0) / (m1 - m0), 0, 1));
  const enLuz = t >= m0 + 0.2;
  const luz = clamp((t - m0 - 0.2) / 0.6, 0, 1);
  const tap = T.f6 + d("f6") * 0.42, cobro = tap + 0.9;
  const cierre = T.f7 - 0.1;

  // ---------- acto 1: cámara sobre el mundo ----------
  const ks: K[] = [
    { t: -1, x: 180, y: 360, z: 1.0, r: 0 },
    { t: e1 - 0.2, x: 150, y: 170, z: 1.3, r: -6, d: 0.35 },
    { t: e2 - 0.2, x: 250, y: 235, z: 1.3, r: 6, d: 0.35 },
    { t: e3 - 0.2, x: 170, y: 560, z: 1.3, r: -5, d: 0.35 },
    { t: T.f3 - 0.05, x: 180, y: 400, z: 0.82, r: 0, d: 0.5 },
    { t: T.f3 + d("f3") * 0.6, x: 180, y: 380, z: 1.05, r: 2, d: 1.2 },
    { t: T.f4 - 0.15, x: 180, y: 365, z: 1.3, r: 0, d: 0.35 },
  ];
  const c = camara(t, ks);
  const golpe = t < 0.35 ? 1 + 0.25 * (1 - sp(t + 0.02, 1, 22, 0.55)) : 1;

  const acto1 = (
    <div style={{ inset: 0, overflow: "hidden" }}>
      <div style={{ inset: 0, background: `radial-gradient(90% 70% at 50% 45%, ${CARMESI}, ${CARMESI2})` }} />
      <div style={{ inset: 0, background: `repeating-linear-gradient(115deg, rgba(255,255,255,.035) 0 22px, transparent 22px 44px)`, transform: `translateX(${(t * 30) % 44}px)` }} />
      <div style={{ inset: 0, transformOrigin: "0 0", transform: `${mundo({ ...c, z: c.z * golpe })}`, filter: c.blur > 0.4 ? `blur(${c.blur}px)` : undefined }}>
        <div style={{ left: -400, top: 470, width: 1200, height: 600, background: "linear-gradient(#3a1410,#1c0806)", borderTop: "4px solid #6b2a1c" }} />
        <Cuaderno t={t} tiempos={tiempos} cierre={cierreCuaderno} temblor={t < 0.4 ? 0.6 : 0} />
        <Burbuja t={t} desde={e1 - 0.1} x={120} y={150} texto="¡Después te lo dejo!" rot={-6} />
        <Burbuja t={t} desde={e2 - 0.1} x={300} y={225} texto="Mañana te pago" rot={6} color={AMARILLO} />
        <Burbuja t={t} desde={e3 - 0.1} x={150} y={600} texto="Anotámelo, ¿sí?" rot={-5} />
        {Array.from({ length: 10 }, (_, i) => <Billete key={i} t={t} desde={T.f3 + 0.4 + i * 0.12} ang={(i / 10) * Math.PI * 2 + 0.3} i={i} />)}
      </div>
    </div>
  );

  // ---------- acto 2: cámara sobre el celular ----------
  const SW = 236, SH = 511, PX = 180, PY = 330;
  const sy = (f: number) => PY - SH / 2 + f * SH;
  const ks2: K[] = [
    { t: -1, x: PX, y: PY, z: 1, r: 0 },
    { t: T.f5 + 0.35, x: PX, y: sy(0.21), z: 1.85, r: -3, d: 0.45 },
    { t: T.f5 + d("f5") * 0.55, x: PX, y: sy(0.5), z: 1.85, r: 3, d: 0.4 },
    { t: T.f6 + 0.1, x: PX, y: sy(0.88), z: 1.7, r: 0, d: 0.4 },
    { t: tap + 0.45, x: PX, y: PY + 20, z: 0.78, r: -2, d: 0.55 },
    { t: cierre, x: PX, y: PY + 60, z: 0.62, r: 0, d: 0.5 },
  ];
  const c2 = camara(t, ks2);
  // rectángulo del cuaderno cerrado (en pantalla) → celular
  const nb = { x: 180 - 195, y: 320 - 150, w: 390, h: 300, r: 10 };
  const ph = { x: PX - SW / 2, y: PY - SH / 2, w: SW, h: SH, r: 28 };
  const rx = lerp(nb.x, ph.x, km), ry = lerp(nb.y, ph.y, km), rw = lerp(nb.w, ph.w, km), rh = lerp(nb.h, ph.h, km), rr = lerp(nb.r, ph.r, km);
  const camFase2 = t >= T.f5 ? c2 : { x: PX, y: PY, z: 1, r: 0, blur: 0 };

  const acto2 = enLuz ? (
    <div style={{ inset: 0, clipPath: `circle(${lerp(0, 760, eIO(luz))}px at 180px 330px)` }}>
      <div style={{ inset: 0, background: `radial-gradient(110% 80% at 50% 40%, ${MENTA2}, #B9F5D8)` }} />
      <div style={{ inset: 0, background: `repeating-radial-gradient(circle at 180px 330px, rgba(0,198,122,.08) 0 2px, transparent 2px 40px)`, transform: `scale(${1 + (t % 2) * 0.05})` }} />
    </div>
  ) : null;

  const celular = t >= m0 ? (
    <div style={{ inset: 0, transformOrigin: "0 0", transform: mundo(camFase2), filter: camFase2.blur > 1 ? `blur(${camFase2.blur * 0.25}px)` : undefined }}>
      <div style={{ left: rx - 10, top: ry - 10, width: rw + 20, height: rh + 20, borderRadius: rr + 10, background: km < 1 ? `linear-gradient(135deg, ${lerp(0, 1, km) > 0.5 ? "#1b2233" : ROJO}, ${km > 0.5 ? "#06080d" : "#B3122E"})` : "linear-gradient(145deg,#232b3c,#06080d)", boxShadow: "0 40px 80px rgba(0,60,35,.35)" }} />
      <div style={{ left: rx, top: ry, width: rw, height: rh, borderRadius: rr, overflow: "hidden", background: "#fff", opacity: clamp(km * 1.6, 0, 1) }}>
        <Img src={staticFile("tomas/p3/app-final.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0" }} />
        {t >= tap && t < tap + 0.6 ? <div style={{ left: SW / 2 - 60, top: 0.88 * SH - 60, width: 120, height: 120, borderRadius: 60, background: "rgba(255,255,255,.6)", transform: `scale(${(t - tap) / 0.6 * 1.6})`, opacity: 1 - (t - tap) / 0.6 }} /> : null}
      </div>
      {/* mensaje que sale volando del celular */}
      {t >= tap + 0.25 && t < cierre ? (
        <div style={{ left: PX - 40, top: lerp(sy(0.86), PY - 300, eIO(clamp((t - tap - 0.25) / 0.6, 0, 1))), width: 280, transform: `translateX(${-100 * eIO(clamp((t - tap - 0.25) / 0.6, 0, 1))}px) scale(${sp(t - tap - 0.25, 1.05, 14, 0.6) * 1.25})` }}>
          <div style={{ position: "relative", padding: "10px 12px", borderRadius: 14, background: "#DCF8C6", boxShadow: "0 14px 30px rgba(0,0,0,.2)", font: `500 13px/1.35 ${BODY}`, color: "#111" }}>Hola Marta, te recuerdo el saldo pendiente de $32.000. Cuando puedas, avisame. Gracias. <span style={{ color: "#34B7F1" }}>✓✓</span></div>
        </div>
      ) : null}
      {t >= cobro && t < cierre ? (
        <div style={{ left: PX - 130, top: PY + 280, width: 260, textAlign: "center", transform: `scale(${sp(t - cobro, 1.12, 16, 0.5) * 1.3})` }}>
          <span style={{ position: "relative", display: "inline-block", padding: "10px 18px", borderRadius: 16, background: MENTA, color: "#fff", font: `800 24px ${DISP}`, boxShadow: "0 10px 0 #009a5e" }}>Marta pagó +$32.000</span>
        </div>
      ) : null}
    </div>
  ) : null;

  // ---------- textos en pantalla ----------
  const hook = t < T.f2 + 0.05 ? (
    <>
      <div style={{ left: 0, right: 0, top: 40, textAlign: "center", transform: `scale(${t < 0.03 ? 1.3 : sp(t + 0.1, 1.0, 24, 0.45)}) rotate(-3deg)` }}>
        <span style={{ position: "relative", display: "inline-block", padding: "4px 16px 8px", background: AMARILLO, borderRadius: 10, font: `800 50px ${DISP}`, color: CARMESI2, letterSpacing: -1, boxShadow: `0 8px 0 ${ROJO}` }}>KIOSQUERO:</span>
      </div>
      <div style={{ left: 0, right: 0, top: 112, textAlign: "center", transform: `scale(${sp(t + 0.05, 1.0, 20, 0.5)})` }}>
        <div style={{ position: "relative", font: `800 50px/1 ${DISP}`, color: BLANCO, letterSpacing: -1.5, textShadow: `0 6px 0 ${ROJO}` }}>¿cuánto</div>
        <div style={{ position: "relative", font: `800 50px/1.05 ${DISP}`, color: BLANCO, letterSpacing: -1.5, textShadow: `0 6px 0 ${ROJO}` }}>te deben?</div>
      </div>
    </>
  ) : null;
  const contador = t >= e1 && t < m0 ? (
    <div style={{ left: 0, right: 0, top: 22, textAlign: "center", transform: `scale(${1 + 0.08 * Math.max(0, 1 - Math.min(...tiempos.map((x) => (t >= x ? t - x : 9))) * 4)})` }}>
      <span style={{ position: "relative", display: "inline-block", padding: "6px 16px", borderRadius: 14, background: "rgba(0,0,0,.55)", border: `2px solid ${ROJO}`, font: `800 13px ${BODY}`, letterSpacing: 2, color: "#ffb3be" }}>TE DEBEN <span style={{ font: `800 30px ${DISP}`, color: AMARILLO, letterSpacing: 0, marginLeft: 8 }}>{pesos(debe)}</span></span>
    </div>
  ) : null;
  const f3txt = t >= T.f3 + 0.3 && t < T.f4 ? (
    <div style={{ left: 0, right: 0, top: 520, textAlign: "center", transform: `scale(${sp(t - T.f3 - 0.3, 1.1, 18, 0.5)}) rotate(-2deg)` }}>
      <span style={{ position: "relative", display: "inline-block", padding: "8px 16px", borderRadius: 12, background: ROJO, color: "#fff", font: `800 30px ${DISP}`, boxShadow: "0 8px 0 rgba(0,0,0,.35)" }}>Y LA PLATA NO VUELVE</span>
    </div>
  ) : null;
  const etiqueta = (txt: string, a: number, b: number) => (t >= a && t < b ? (
    <div key={txt} style={{ left: 0, right: 0, top: 30, textAlign: "center", transform: `scale(${sp(t - a, 1.1, 18, 0.5)})` }}>
      <span style={{ position: "relative", display: "inline-block", padding: "8px 18px", borderRadius: 999, background: NOCHE, color: AMARILLO, font: `800 22px ${DISP}`, boxShadow: "0 8px 20px rgba(0,0,0,.25)" }}>{txt}</span>
    </div>
  ) : null);
  const etiquetas = t >= T.f5 && t < cierre ? (
    <>
      {t < T.f5 + 0.35 ? <div style={{ left: 0, right: 0, top: 40, textAlign: "center", font: `800 44px ${DISP}`, color: NOCHE, transform: `scale(${sp(t - T.f4 - 0.1, 1.1)})` }}>Ahora mirá.</div> : null}
      {etiqueta("CUÁNTO TE DEBEN", T.f5 + 0.45, T.f5 + d("f5") * 0.55)}
      {etiqueta("QUIÉN Y DESDE CUÁNDO", T.f5 + d("f5") * 0.55 + 0.1, T.f6 + 0.1)}
      {etiqueta("1 TOQUE · WHATSAPP", T.f6 + 0.2, tap + 0.5)}
      {etiqueta("SIN VERGÜENZA ✓", tap + 0.5, cierre)}
    </>
  ) : t >= m0 && t < T.f5 ? (
    <div style={{ left: 0, right: 0, top: 22, textAlign: "center", font: `800 40px ${DISP}`, color: NOCHE, transform: `scale(${sp(t - m0, 1.1)})` }}>Ahora <span style={{ color: MENTA }}>mirá.</span></div>
  ) : null;
  const final = t >= cierre ? (
    <>
      <div style={{ left: 0, right: 0, top: 30, textAlign: "center", opacity: ap(t, cierre + 0.2) }}>
        <div style={{ position: "relative", font: `800 42px ${DISP}`, color: NOCHE, letterSpacing: -1 }}>En Claro</div>
        <div style={{ position: "relative", font: `700 15px ${BODY}`, color: "#00995c" }}>Tené claro tu negocio</div>
      </div>
      <div style={{ left: 0, right: 0, top: 470, textAlign: "center", transform: `scale(${t > cierre + 0.5 ? sp(t - cierre - 0.5, 1.1) : 0}) rotate(-2deg)` }}>
        <span style={{ position: "relative", display: "inline-block", padding: "9px 20px", borderRadius: 999, background: AMARILLO, color: NOCHE, font: `800 22px ${DISP}`, boxShadow: `0 6px 0 ${ROJO}` }}>7 DÍAS GRATIS</span>
      </div>
      <div style={{ left: 28, right: 28, top: 526, height: 62, borderRadius: 31, background: NOCHE, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${t > cierre + 0.9 ? sp(t - cierre - 0.9, 1.08) * (1 + 0.03 * Math.sin(t * 7)) : 0})` }}>
        <span style={{ position: "relative", font: `800 23px ${DISP}`, color: "#fff" }}>{"Comentá "}<span style={{ color: AMARILLO }}>KIOSCO</span></span>
      </div>
    </>
  ) : null;

  const hablando = IDS.find((id) => t >= T[id] && t < T[id] + d(id) + 0.1);
  const sub = hablando && !["f1", "f4", "f7"].includes(hablando) ? (
    <div style={{ left: 14, right: 14, top: 600, textAlign: "center" }}>
      <span style={{ position: "relative", display: "inline-block", padding: "5px 12px", borderRadius: 10, background: enLuz ? "rgba(15,22,40,.9)" : "rgba(0,0,0,.55)", font: `600 12.5px/1.3 ${BODY}`, color: "#fff" }}>{TXT[hablando]}</span>
    </div>
  ) : null;

  const fondo = (
    <>
      {acto1}
      {acto2}
      {celular}
      {hook}
      {contador}
      {f3txt}
      {etiquetas}
      {final}
      {sub}
      <div style={{ inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(0,0,0,${enLuz ? 0.12 : 0.6}) 100%)` }} />
      {t < 0.12 ? <div style={{ inset: 0, background: ROJO, opacity: 0.55 * (1 - t / 0.12), mixBlendMode: "screen" }} /> : null}
      {t >= m0 && t < m0 + 0.18 ? <div style={{ inset: 0, background: "#fff", opacity: 1 - (t - m0) / 0.18 }} /> : null}
    </>
  );

  const sonidos: { en: number; sfx: string; vol?: number }[] = [
    { en: 0, sfx: "slam", vol: 0.65 }, { en: 0.02, sfx: "thump", vol: 0.55 },
    ...tiempos.flatMap((x, i) => [{ en: x - 0.25, sfx: "whoosh", vol: i < 3 ? 0.45 : 0.25 }, { en: x, sfx: "birome", vol: 0.4 }, { en: x + 0.05, sfx: "tic", vol: 0.3 }]),
    { en: T.f3 + 0.4, sfx: "coins", vol: 0.45 }, { en: T.f3 + 0.3, sfx: "buzz", vol: 0.35 },
    { en: T.f4 - 0.05, sfx: "slam", vol: 0.55 }, { en: m0, sfx: "whoosh", vol: 0.5 }, { en: m0 + 0.1, sfx: "ding", vol: 0.45 },
    ...ks2.slice(1, 5).map((k) => ({ en: k.t - 0.05, sfx: "whoosh", vol: 0.35 })),
    { en: tap, sfx: "click", vol: 0.5 }, { en: tap + 0.3, sfx: "ding", vol: 0.45 }, { en: cobro, sfx: "coins", vol: 0.5 },
    { en: cierre, sfx: "whoosh", vol: 0.4 }, { en: cierre + 0.5, sfx: "thump", vol: 0.45 }, { en: cierre + 0.9, sfx: "ding", vol: 0.4 },
  ];
  const archivos = getStaticFiles().map((f) => f.name);
  const voces = IDS.filter((id) => archivos.includes(`voces/tt-14/${id}.mp3`)).map((id) => (
    <Sequence key={id} from={Math.round(T[id] * fps)} durationInFrames={Math.round((d(id) + 0.6) * fps)} layout="none"><Audio src={staticFile(`voces/tt-14/${id}.mp3`)} /></Sequence>
  ));
  const hs = temblor(t, [[0.02, 11], [e1, 4], [e2, 4], [e3, 4], [T.f4 - 0.05, 8], [cobro, 5]]);
  return <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos.filter((s) => s.en >= 0)} ocultos={[]} fondo={fondo} frente={null} sobre={<>{voces}<Pulso fps={fps} fin={total} silencios={[[T.f4 - 0.1, m0]]} vol={0.11} /></>} />;
};
