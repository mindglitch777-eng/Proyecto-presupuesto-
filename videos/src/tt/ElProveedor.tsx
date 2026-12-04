import React from "react";
import { Audio, Img, Sequence, getStaticFiles, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../public/voces/tt-16/dialogo.json";
import { clamp, eIO } from "../lib/anim";
import { BODY, DISP } from "../lib/fuentes";
import { guionSchema } from "../lib/guion";
import type { VideoProps } from "../Video";
import { Marco, temblor } from "../v6/comun";
import { entra, sp } from "../v8/comun";
import { Pulso } from "./motion";

// TT-16 "KIOSQUERO: el proveedor te aumentó y no te enteraste" (03/12/2026). Petróleo + naranja fuego → crema/verde.
// Mundo con cámara de latigazos: etiqueta $3.900 en el estante, factura $4.300 con sello +21%, balanza que se vence,
// cinta de yerbas que te restan $400 cada una. La etiqueta gira y es el celular: foto de factura → "vendelo a $4.950".
// Montos = demo de la app (Precios: Yerba 1 kg te cuesta 4.300, vendelo a 4.950, antes lo vendías a 3.900).

const FR = dialogo.frases as Record<string, { dur: number }>;
const dur = (id: string) => FR[id]?.dur ?? 2;
const IDS = ["p1", "p2", "p3", "p4", "p5", "p6", "p7"];
const AIRE: Record<string, number> = { p1: 0.3, p2: 0.25, p3: 0.3, p4: 0.15, p5: 0.2, p6: 0.35 };
const TXT: Record<string, string> = {
  p1: "Kiosquero: ganá más de $1.000 extra en cada yerba que vendés.", p2: "Tu proveedor aumentó, y la seguís vendiendo a $3.900. Hoy la vendés perdiendo.",
  p3: "Ponela al precio justo y cada yerba te deja $1.050 más. Si vendés 30 por mes, son $31.500.", p4: "Ahora mirá.", p5: "Le sacás una foto a la factura, y En Claro te marca qué aumentó.",
  p6: "Y te dice a cuánto venderlo. Más plata, todos los días.", p7: "Probala 7 días gratis. Comentá KIOSCO y te la paso.",
};
function linea() {
  const T: Record<string, number> = {};
  let c = 0.06;
  for (const id of IDS) { T[id] = c; c += dur(id) + (AIRE[id] ?? 0.2); }
  return { T, total: c + 0.7 };
}
export const durTT16 = () => linea().total;
const g = guionSchema.parse({ id: "tt-16", titulo: "El proveedor", duracionSeg: 25, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const PETROLEO = "#05343A", PETROLEO2 = "#021619", FUEGO = "#FF5A1F", AMARILLO = "#FFE21A", BLANCO = "#FFFFFF", CREMA = "#FFF7EC", VERDE = "#00B36B", NOCHE = "#0F1628";
const ap = (t: number, a: number, d = 0.35) => entra((t - a) / d);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const pesos = (n: number) => "$" + Math.round(n).toLocaleString("es-AR");

type K = { t: number; x: number; y: number; z: number; r: number; d?: number };
function camara(t: number, ks: K[]) {
  let i = 0;
  while (i + 1 < ks.length && ks[i + 1].t <= t) i++;
  const a = ks[Math.max(0, i - 1)], b = ks[i];
  const p = i === 0 ? 1 : clamp((t - b.t) / (b.d ?? 0.4), 0, 1);
  const e = p < 0.5 ? 16 * p ** 5 : 1 - Math.pow(-2 * p + 2, 5) / 2;
  const vel = i === 0 ? 0 : Math.sin(Math.PI * p) * Math.min(1, Math.hypot(b.x - a.x, b.y - a.y) / 150 + Math.abs(b.z - a.z));
  return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), z: lerp(a.z, b.z, e), r: lerp(a.r, b.r, e), blur: vel * 5 };
}
const mundo = (c: { x: number; y: number; z: number; r: number }) => `translate(180px, 320px) rotate(${c.r}deg) scale(${c.z}) translate(${-c.x}px, ${-c.y}px)`;

const Yerba: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <div style={{ left: x - 32 * s, top: y - 50 * s, width: 64 * s, height: 100 * s, borderRadius: 8 * s, background: "linear-gradient(160deg,#2E9E4F,#16692F)", border: `${2 * s}px solid #0d3f1c`, transform: `rotate(${rot}deg)`, boxShadow: "0 8px 16px rgba(0,0,0,.4)" }}>
    <div style={{ left: 6 * s, right: 6 * s, top: 18 * s, height: 30 * s, borderRadius: 4 * s, background: AMARILLO, font: `800 ${11 * s}px/${30 * s}px ${DISP}`, color: "#0d3f1c", textAlign: "center" }}>YERBA</div>
    <div style={{ left: 0, right: 0, top: 58 * s, textAlign: "center", font: `800 ${10 * s}px ${BODY}`, color: "#fff" }}>1 KG</div>
  </div>
);

const Etiqueta: React.FC<{ x: number; y: number; texto: string; color: string; giro?: number; tachar?: number }> = ({ x, y, texto, color, giro = 0, tachar = 0 }) => (
  <div style={{ left: x - 90, top: y - 44, width: 180, height: 88, borderRadius: 12, background: color, border: `4px solid ${NOCHE}`, transform: `perspective(600px) rotateY(${giro}deg) rotate(-4deg)`, boxShadow: "0 14px 30px rgba(0,0,0,.45)", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <span style={{ position: "relative", font: `800 46px ${DISP}`, color: NOCHE, letterSpacing: -1 }}>{texto}</span>
    {tachar > 0 ? <div style={{ left: 10, top: 40, width: 160 * tachar, height: 7, borderRadius: 4, background: FUEGO, transform: "rotate(-8deg)" }} /> : null}
  </div>
);

export const ElProveedor: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, total } = linea();
  const d = dur;

  const fac = T.p2 + 0.1, sello = T.p2 + d("p2") * 0.3, balanza = T.p2 + d("p2") * 0.55;
  const cinta0 = T.p3 + 0.2;
  const m0 = T.p4 + 0.2, m1 = m0 + 0.6;
  const km = eIO(clamp((t - m0) / (m1 - m0), 0, 1));
  const enLuz = t >= m0 + 0.2;
  const luz = clamp((t - m0 - 0.2) / 0.6, 0, 1);
  const pant2 = T.p5 + d("p5") * 0.55;
  const cierre = T.p7 - 0.1;

  const ks: K[] = [
    { t: -1, x: 180, y: 360, z: 1.0, r: 0 },
    { t: fac - 0.1, x: 280, y: 120, z: 1.25, r: 5, d: 0.35 },
    { t: balanza - 0.15, x: 180, y: 760, z: 1.05, r: -3, d: 0.45 },
    { t: cinta0 - 0.15, x: 180, y: 1080, z: 1.0, r: 2, d: 0.45 },
    { t: T.p4 - 0.1, x: 180, y: 360, z: 1.25, r: 0, d: 0.45 },
  ];
  const c = camara(t, ks);
  const golpe = t < 0.35 ? 1 + 0.22 * (1 - sp(t + 0.02, 1, 22, 0.55)) : 1;
  const giro = t >= T.p4 - 0.05 ? clamp((t - T.p4 + 0.05) / 0.3, 0, 1) * 90 : 0;

  // balanza: se vence hacia el costo
  const kb = ap(t, balanza + 0.2, 0.6);
  const ang = -12 * kb + Math.sin(t * 6) * 1.2 * kb;
  // cinta: yerbas que pasan, cada una −$400
  const paso = 0.42;
  const nCinta = t >= cinta0 ? Math.floor((t - cinta0) / paso) : 0;
  const perdido = Math.min(nCinta, 30) * 1050;

  const acto1 = (
    <div style={{ inset: 0, overflow: "hidden" }}>
      <div style={{ inset: 0, background: `radial-gradient(90% 70% at 50% 45%, ${PETROLEO}, ${PETROLEO2})` }} />
      <div style={{ inset: 0, background: "repeating-linear-gradient(65deg, rgba(255,255,255,.03) 0 24px, transparent 24px 48px)", transform: `translateX(${(t * 26) % 48}px)` }} />
      <div style={{ inset: 0, transformOrigin: "0 0", transform: mundo({ ...c, z: c.z * golpe }), filter: c.blur > 0.4 ? `blur(${c.blur}px)` : undefined }}>
        {/* estante */}
        <div style={{ left: -200, top: 430, width: 760, height: 16, background: "#7A4A26", borderTop: "3px solid #A86B3A" }} />
        {[-40, 40, 120, 240, 320, 400].map((x, i) => <Yerba key={i} x={x} y={378} s={0.9} rot={((i * 7) % 5) - 2} />)}
        <Etiqueta x={180} y={380} texto="$3.900" color={AMARILLO} giro={giro} tachar={ap(t, balanza + 0.4, 0.4) * (t < T.p4 ? 1 : 0)} />
        {/* factura */}
        <div style={{ left: 190, top: 20, width: 190, height: 220, borderRadius: 6, background: "#fff", transform: `rotate(5deg) translateY(${(1 - ap(t, fac, 0.4)) * -300}px)`, boxShadow: "0 16px 34px rgba(0,0,0,.5)" }}>
          <div style={{ left: 14, top: 12, font: `800 11px ${BODY}`, letterSpacing: 1.5, color: NOCHE }}>FACTURA · PROVEEDOR</div>
          {[0, 1, 2].map((i) => <div key={i} style={{ left: 14, right: 30 + i * 18, top: 36 + i * 15, height: 6, borderRadius: 3, background: "#e4dfd4" }} />)}
          <div style={{ left: 14, top: 96, font: `700 16px ${BODY}`, color: NOCHE }}>Yerba 1 kg</div>
          <div style={{ left: 14, top: 120, font: `800 11px ${BODY}`, letterSpacing: 1, color: "#777" }}>TE CUESTA</div>
          <div style={{ left: 14, top: 134, font: `800 40px ${DISP}`, color: NOCHE }}>$4.300</div>
          {t >= sello ? <div style={{ left: 86, top: 40, padding: "2px 12px", border: `4px solid ${FUEGO}`, borderRadius: 10, color: FUEGO, font: `800 34px ${DISP}`, transform: `rotate(-14deg) scale(${2.2 - 1.2 * sp(t - sello, 1, 24, 0.7)})` }}>+21%</div> : null}
        </div>
        {/* balanza */}
        <div style={{ left: 176, top: 650, width: 8, height: 170, background: "#cbd5d8" }} />
        <div style={{ left: 120, top: 812, width: 120, height: 16, borderRadius: 8, background: "#cbd5d8" }} />
        <div style={{ left: 30, top: 640, width: 300, height: 10, borderRadius: 5, background: "#e8eef0", transformOrigin: "50% 50%", transform: `rotate(${ang}deg)` }}>
          {[[-1, "TE CUESTA", "$4.300", FUEGO], [1, "LA VENDÉS", "$3.900", AMARILLO]].map(([lado, a, b, col]) => (
            <div key={a as string} style={{ left: (lado as number) < 0 ? -20 : 220, top: 10, width: 100, transform: `rotate(${-ang}deg)`, transformOrigin: "50% 0" }}>
              <div style={{ left: 48, top: 0, width: 2, height: 40, background: "#e8eef0" }} />
              <div style={{ left: 0, top: 40, width: 100, height: 64, borderRadius: "0 0 50px 50px", background: col as string, textAlign: "center" }}>
                <div style={{ left: 0, right: 0, top: 8, font: `800 9px ${BODY}`, letterSpacing: 1, color: NOCHE }}>{a}</div>
                <div style={{ left: 0, right: 0, top: 20, font: `800 24px ${DISP}`, color: NOCHE }}>{b}</div>
              </div>
            </div>
          ))}
        </div>
        {/* cinta */}
        <div style={{ left: -100, top: 1110, width: 560, height: 22, borderRadius: 11, background: "repeating-linear-gradient(90deg,#1e2a2e 0 18px,#2c3b40 18px 36px)", backgroundPosition: `${-(t * 120) % 36}px 0` }} />
        {Array.from({ length: 8 }, (_, i) => {
          const tt = (t - cinta0) - i * paso;
          if (t < cinta0 || tt < 0) return null;
          const x = -60 + ((tt * 260) % 560);
          return <Yerba key={i} x={x} y={1060} s={0.85} />;
        })}
        {t >= cinta0 ? <div style={{ left: 190, top: 940, width: 120, textAlign: "center", font: `800 30px ${DISP}`, color: "#3DFF8F", transform: `scale(${1 + 0.15 * Math.max(0, 1 - ((t - cinta0) % paso) / paso * 3)})` }}>+$1.050</div> : null}
      </div>
    </div>
  );

  // ---------- acto 2 ----------
  const PX = 180, PY = 330, SW = 236, SH = 511;
  const sy = (f: number) => PY - SH / 2 + f * SH;
  const ks2: K[] = [
    { t: -1, x: PX, y: PY, z: 1, r: 0 },
    { t: T.p5 + 0.3, x: PX, y: sy(0.45), z: 1.45, r: -2, d: 0.45 },
    { t: pant2 + 0.15, x: PX, y: sy(0.13), z: 1.85, r: 2, d: 0.45 },
    { t: T.p6 + d("p6") * 0.55, x: PX, y: PY + 20, z: 0.8, r: 0, d: 0.5 },
    { t: cierre, x: PX, y: PY + 60, z: 0.62, r: 0, d: 0.5 },
  ];
  const c2 = t >= T.p5 ? camara(t, ks2) : { x: PX, y: PY, z: 1, r: 0, blur: 0 };
  const et = { x: 180 - 90 * 1.25, y: 320 - 44 * 1.25, w: 180 * 1.25, h: 88 * 1.25, r: 14 };
  const ph = { x: PX - SW / 2, y: PY - SH / 2, w: SW, h: SH, r: 28 };
  const rx = lerp(et.x, ph.x, km), ry = lerp(et.y, ph.y, km), rw = lerp(et.w, ph.w, km), rh = lerp(et.h, ph.h, km), rr = lerp(et.r, ph.r, km);

  const acto2 = enLuz ? (
    <div style={{ inset: 0, clipPath: `circle(${lerp(0, 760, eIO(luz))}px at 180px 330px)` }}>
      <div style={{ inset: 0, background: `radial-gradient(110% 80% at 50% 40%, #FFFFFF, ${CREMA})` }} />
      <div style={{ inset: 0, background: "repeating-radial-gradient(circle at 180px 330px, rgba(255,90,31,.07) 0 2px, transparent 2px 40px)" }} />
    </div>
  ) : null;
  const celular = t >= m0 ? (
    <div style={{ inset: 0, transformOrigin: "0 0", transform: mundo(c2), filter: c2.blur > 1 ? `blur(${c2.blur * 0.25}px)` : undefined }}>
      <div style={{ left: rx - 10, top: ry - 10, width: rw + 20, height: rh + 20, borderRadius: rr + 10, background: km > 0.5 ? "linear-gradient(145deg,#232b3c,#06080d)" : AMARILLO, boxShadow: "0 40px 80px rgba(60,30,0,.3)" }} />
      <div style={{ left: rx, top: ry, width: rw, height: rh, borderRadius: rr, overflow: "hidden", background: "#fff", opacity: clamp(km * 1.6, 0, 1) }}>
        <Img src={staticFile(t < pant2 ? "tomas/v8-04/app-inicio.jpg" : "tomas/v8-04/app-final.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0" }} />
        {t >= T.p5 + 0.9 && t < pant2 ? <div style={{ inset: 0, background: "#fff", opacity: Math.max(0, 1 - (t - T.p5 - 0.9) / 0.25) }} /> : null}
        {t >= pant2 + 0.6 && t < cierre ? <div style={{ left: 6, right: 6, top: 0.07 * SH, height: 0.15 * SH, borderRadius: 12, border: `3px solid ${FUEGO}`, boxShadow: `0 0 0 ${4 + 3 * Math.sin(t * 8)}px ${FUEGO}44` }} /> : null}
      </div>
    </div>
  ) : null;

  // ---------- textos ----------
  const hook = t < T.p2 + 0.05 ? (
    <>
      <div style={{ left: 0, right: 0, top: 34, textAlign: "center", transform: `scale(${t < 0.03 ? 1.3 : sp(t + 0.1, 1.0, 24, 0.45)}) rotate(-3deg)` }}>
        <span style={{ position: "relative", display: "inline-block", padding: "4px 16px 8px", background: AMARILLO, borderRadius: 10, font: `800 42px ${DISP}`, color: PETROLEO2, letterSpacing: -1, boxShadow: `0 8px 0 ${FUEGO}` }}>KIOSQUERO:</span>
      </div>
      <div style={{ left: 0, right: 0, top: 112, textAlign: "center", font: `800 26px/1.05 ${DISP}`, color: BLANCO, textShadow: `0 5px 0 ${FUEGO}`, whiteSpace: "nowrap" }}>ganá +$1.000 extra</div>
      <div style={{ left: 0, right: 0, top: 148, textAlign: "center", font: `800 30px/1.05 ${DISP}`, color: AMARILLO, textShadow: `0 5px 0 ${FUEGO}`, whiteSpace: "nowrap", transform: `scale(${t >= T.p1 + d("p1") * 0.55 ? sp(t - T.p1 - d("p1") * 0.55, 1.15, 18, 0.45) : 0.001})` }}>en cada yerba</div>
    </>
  ) : null;
  const balTxt = t >= balanza + 0.3 && t < T.p3 ? (
    <div style={{ left: 0, right: 0, top: 40, textAlign: "center", transform: `scale(${sp(t - balanza - 0.3, 1.1, 18, 0.5)})` }}>
      <span style={{ position: "relative", display: "inline-block", padding: "8px 16px", borderRadius: 12, background: FUEGO, color: "#fff", font: `800 26px ${DISP}`, boxShadow: "0 8px 0 rgba(0,0,0,.35)" }}>HOY LA VENDÉS PERDIENDO</span>
    </div>
  ) : null;
  const cintaTxt = t >= cinta0 && t < m0 ? (
    <>
      <div style={{ left: 0, right: 0, top: 40, textAlign: "center", transform: `scale(${sp(t - cinta0, 1.1, 18, 0.5)})` }}>
        <span style={{ position: "relative", display: "inline-block", padding: "8px 16px", borderRadius: 12, background: "rgba(0,0,0,.55)", border: "2px solid #3DFF8F", color: "#c9ffe0", font: `800 13px ${BODY}`, letterSpacing: 2 }}>GANÁS <span style={{ position: "relative", font: `800 30px ${DISP}`, color: AMARILLO, letterSpacing: 0, marginLeft: 6 }}>{"+" + pesos(perdido)}</span></span>
      </div>
      <div style={{ left: 0, right: 0, top: 110, textAlign: "center", font: `800 22px ${DISP}`, color: "#fff", opacity: ap(t, cinta0 + 0.5) }}>con {nCinta} {nCinta === 1 ? "yerba" : "yerbas"} al precio justo</div>
    </>
  ) : null;
  const etq = (txt: string, a: number, b: number) => (t >= a && t < b ? (
    <div key={txt} style={{ left: 0, right: 0, top: 30, textAlign: "center", transform: `scale(${sp(t - a, 1.1, 18, 0.5)})` }}>
      <span style={{ position: "relative", display: "inline-block", padding: "8px 18px", borderRadius: 999, background: NOCHE, color: AMARILLO, font: `800 22px ${DISP}` }}>{txt}</span>
    </div>
  ) : null);
  const act2txt = (
    <>
      {t >= m0 && t < T.p5 + 0.2 ? <div style={{ left: 0, right: 0, top: 14, textAlign: "center", font: `800 36px ${DISP}`, color: NOCHE, transform: `scale(${sp(t - m0, 1.1)})` }}>Ahora <span style={{ position: "relative", color: FUEGO }}>mirá.</span></div> : null}
      {etq("FOTO A LA FACTURA", T.p5 + 0.3, pant2)}
      {etq("TE MARCA QUÉ AUMENTÓ", pant2, T.p6 + 0.1)}
      {t >= T.p6 + 0.1 && t < cierre ? (
        <div style={{ left: 0, right: 0, top: 486, textAlign: "center", transform: `scale(${sp(t - T.p6 - 0.1, 1.12, 16, 0.5)}) rotate(-3deg)` }}>
          <span style={{ position: "relative", display: "inline-block", padding: "10px 20px", borderRadius: 16, background: VERDE, color: "#fff", font: `800 32px ${DISP}`, boxShadow: "0 8px 0 #007a49" }}>Vendela a $4.950: +$1.050</span>
        </div>
      ) : null}
    </>
  );
  const final = t >= cierre ? (
    <>
      <div style={{ left: 0, right: 0, top: 30, textAlign: "center", opacity: ap(t, cierre + 0.2) }}>
        <div style={{ position: "relative", font: `800 42px ${DISP}`, color: NOCHE, letterSpacing: -1 }}>En Claro</div>
        <div style={{ position: "relative", font: `700 15px ${BODY}`, color: VERDE }}>Tené claro tu negocio</div>
      </div>
      <div style={{ left: 0, right: 0, top: 470, textAlign: "center", transform: `scale(${t > cierre + 0.5 ? sp(t - cierre - 0.5, 1.1) : 0}) rotate(-2deg)` }}>
        <span style={{ position: "relative", display: "inline-block", padding: "9px 20px", borderRadius: 999, background: AMARILLO, color: NOCHE, font: `800 22px ${DISP}`, boxShadow: `0 6px 0 ${FUEGO}` }}>7 DÍAS GRATIS</span>
      </div>
      <div style={{ left: 28, right: 28, top: 526, height: 62, borderRadius: 31, background: NOCHE, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${t > cierre + 0.9 ? sp(t - cierre - 0.9, 1.08) * (1 + 0.03 * Math.sin(t * 7)) : 0})` }}>
        <span style={{ position: "relative", font: `800 23px ${DISP}`, color: "#fff" }}>{"Comentá "}<span style={{ position: "relative", color: AMARILLO }}>KIOSCO</span></span>
      </div>
    </>
  ) : null;

  const hablando = IDS.find((id) => t >= T[id] && t < T[id] + d(id) + 0.1);
  const sub = hablando && !["p1", "p4", "p7"].includes(hablando) ? (
    <div style={{ left: 14, right: 14, top: 600, textAlign: "center" }}>
      <span style={{ position: "relative", display: "inline-block", padding: "5px 12px", borderRadius: 10, background: enLuz ? "rgba(15,22,40,.9)" : "rgba(0,0,0,.55)", font: `600 12.5px/1.3 ${BODY}`, color: "#fff" }}>{TXT[hablando]}</span>
    </div>
  ) : null;

  const fondo = (
    <>
      {acto1}{acto2}{celular}{hook}{balTxt}{cintaTxt}{act2txt}{final}{sub}
      <div style={{ inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(0,0,0,${enLuz ? 0.12 : 0.55}) 100%)` }} />
      {t >= m0 && t < m0 + 0.18 ? <div style={{ inset: 0, background: "#fff", opacity: 1 - (t - m0) / 0.18 }} /> : null}
    </>
  );

  const sonidos: { en: number; sfx: string; vol?: number }[] = [
    { en: 0, sfx: "slam", vol: 0.6 }, { en: 0.02, sfx: "thump", vol: 0.5 }, { en: T.p1 + d("p1") * 0.55, sfx: "thump", vol: 0.45 },
    { en: fac - 0.15, sfx: "whoosh", vol: 0.45 }, { en: fac + 0.1, sfx: "papel", vol: 0.5 }, { en: sello, sfx: "sello", vol: 0.65 },
    { en: balanza - 0.2, sfx: "whoosh", vol: 0.45 }, { en: balanza + 0.3, sfx: "thump", vol: 0.5 }, { en: balanza + 0.45, sfx: "marcador", vol: 0.4 },
    { en: cinta0 - 0.2, sfx: "whoosh", vol: 0.45 },
    ...Array.from({ length: 9 }, (_, i) => ({ en: cinta0 + (i + 1) * paso, sfx: "coins", vol: 0.25 })),
    { en: T.p4 - 0.1, sfx: "whoosh", vol: 0.5 }, { en: m0, sfx: "ding", vol: 0.45 },
    { en: T.p5 + 0.9, sfx: "click", vol: 0.5 }, { en: pant2, sfx: "whoosh", vol: 0.4 }, { en: pant2 + 0.6, sfx: "ding", vol: 0.4 },
    { en: T.p6 + 0.1, sfx: "coins", vol: 0.45 }, { en: cierre, sfx: "whoosh", vol: 0.4 }, { en: cierre + 0.5, sfx: "thump", vol: 0.45 }, { en: cierre + 0.9, sfx: "ding", vol: 0.4 },
  ];
  const archivos = getStaticFiles().map((f) => f.name);
  const voces = IDS.filter((id) => archivos.includes(`voces/tt-16/${id}.mp3`)).map((id) => (
    <Sequence key={id} from={Math.round(T[id] * fps)} durationInFrames={Math.round((d(id) + 0.6) * fps)} layout="none"><Audio src={staticFile(`voces/tt-16/${id}.mp3`)} /></Sequence>
  ));
  const hs = temblor(t, [[0.02, 6], [sello, 7], [balanza + 0.3, 4], [T.p4 - 0.05, 5]]);
  return <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos} ocultos={[]} fondo={fondo} frente={null} sobre={<>{voces}<Pulso fps={fps} fin={total} silencios={[[T.p4 - 0.1, m0]]} vol={0.11} /></>} />;
};
