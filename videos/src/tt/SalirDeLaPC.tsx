import React from "react";
import { Audio, Img, OffthreadVideo, Sequence, getStaticFiles, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../public/voces/tt-13/dialogo.json";
import { clamp, eIO } from "../lib/anim";
import { BODY, DISP } from "../lib/fuentes";
import { guionSchema } from "../lib/guion";
import type { VideoProps } from "../Video";
import { Marco, temblor } from "../v6/comun";
import { entra, sp } from "../v8/comun";
import { Pulso } from "./motion";

// TT-13 "KIOSQUERO: ¿seguís cerrando la caja en la computadora?" — primer video de la fórmula de publicidad (02/12/2026).
// Motion de producto: acto 1 oscuro (PC, formulario eterno, reloj que llega a las 00:00), la pantalla de la PC se transforma
// en el celular, revelado circular a la luz (crema/verde), entramos al celular y las respuestas salen como tarjetas flotantes.

const FR = dialogo.frases as Record<string, { dur: number }>;
const dur = (id: string) => FR[id]?.dur ?? 2;
const IDS = ["k1", "k2", "k3", "k4", "k5", "k6", "k7"];
const AIRE: Record<string, number> = { k1: 0.3, k2: 0.25, k3: 0.35, k4: 0.15, k5: 0.2, k6: 0.35 };
const TXT: Record<string, string> = {
  k1: "Kiosquero: ¿seguís cerrando la caja en la computadora?", k2: "Cargar cada venta, cada producto, cada precio. Y ya son las 12 de la noche.",
  k3: "Y al final, igual no sabés cuánto ganaste.", k4: "Mirá esto.", k5: "Le hablás 20 segundos al celular.",
  k6: "Y te dice tu ganancia real, quién te debe, y qué te aumentó el proveedor.", k7: "Probala 7 días gratis. Comentá KIOSCO y te la paso.",
};
function linea() {
  const T: Record<string, number> = {};
  let c = 0.06;
  for (const id of IDS) { T[id] = c; c += dur(id) + (AIRE[id] ?? 0.2); }
  return { T, total: c + 0.7 };
}
export const durTT13 = () => linea().total;
const g = guionSchema.parse({ id: "tt-13", titulo: "Salir de la PC", duracionSeg: 25, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const NOCHE = "#0D1322", NOCHE2 = "#18213A", ROJO = "#FF4D3D", AMBAR = "#FFC531", CREMA = "#F5EFE4", TINTA = "#151C2C", VERDE = "#22A06B", VERDE2 = "#E3F5EC";
const ap = (t: number, a: number, d = 0.35) => entra((t - a) / d);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Palabras que caen con peso, una por una. */
const Cinetico: React.FC<{ t: number; desde: number; palabras: [string, string][]; top: number; size: number; cada?: number; centro?: boolean; sombra?: string }> = ({ t, desde, palabras, top, size, cada = 0.09, centro = true, sombra = "0 6px 0 rgba(0,0,0,.25)" }) => (
  <div style={{ left: 18, right: 18, top, display: "flex", flexWrap: "wrap", justifyContent: centro ? "center" : "flex-start", gap: `0 ${size * 0.28}px` }}>
    {palabras.map(([w, c], i) => {
      const a = desde + i * cada;
      const k = clamp((t - a) / 0.22, 0, 1);
      const s = t < a ? 0 : sp(t - a, 1.0, 22, 0.55);
      return (
        <span key={i} style={{ position: "relative", display: "inline-block", font: `800 ${size}px/1.02 ${DISP}`, letterSpacing: -1, color: c, opacity: k, transform: `translateY(${(1 - s) * -size * 0.9}px) scale(${1.6 - 0.6 * s})`, filter: k < 1 ? `blur(${(1 - k) * 6}px)` : undefined, textShadow: sombra }}>{w}</span>
      );
    })}
  </div>
);

const Grano: React.FC<{ frame: number; op: number }> = ({ frame, op }) => (
  <svg width={360} height={640} style={{ left: 0, top: 0, opacity: op, mixBlendMode: "overlay", pointerEvents: "none" }}>
    <filter id="grano"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 17} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width="360" height="640" filter="url(#grano)" />
  </svg>
);

/** El formulario eterno dentro del monitor. */
const Formulario: React.FC<{ t: number; desde: number; w: number; h: number; alarma: number }> = ({ t, desde, w, h, alarma }) => {
  const tt = Math.max(0, t - desde);
  const n = 1 + Math.floor(tt * 11);
  const campos = ["Código de barras", "Descripción", "Rubro", "Costo", "Precio de venta", "Stock mínimo"];
  const scroll = (tt * 46) % 34;
  return (
    <div style={{ left: 0, top: 0, width: w, height: h, background: "#DCE3EE", overflow: "hidden", fontFamily: "Tahoma, Verdana, sans-serif" }}>
      <div style={{ left: 0, right: 0, top: 0, height: 18, background: "linear-gradient(#2f5fb8,#1d3f86)", color: "#fff", font: "700 9px Tahoma, sans-serif", lineHeight: "18px", paddingLeft: 6 }}>Sistema Comercial v3.2 — Alta de artículos ({n} de ???)</div>
      <div style={{ left: 0, right: 0, top: 18, bottom: 0, transform: `translateY(${-scroll}px)` }}>
        {Array.from({ length: 9 }, (_, i) => {
          const c = campos[(i + Math.floor(tt * 11)) % campos.length];
          const lleno = ((tt * 11 + i * 3) % 7) / 7;
          return (
            <div key={i} style={{ left: 8, right: 8, top: 6 + i * 34, height: 30 }}>
              <div style={{ position: "absolute", left: 0, top: 0, font: "700 8.5px Tahoma, sans-serif", color: "#33415c" }}>{c}</div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 12, height: 15, background: "#fff", border: "1px solid #8a9ab8" }}>
                <div style={{ position: "absolute", left: 3, top: 4, height: 6, width: `${lleno * 80}%`, background: "#b9c4d8" }} />
                {i === 2 && Math.floor(t * 3) % 2 === 0 ? <div style={{ position: "absolute", left: `${lleno * 80 + 2}%`, top: 2, width: 1.5, height: 10, background: "#222" }} /> : null}
              </div>
            </div>
          );
        })}
      </div>
      {alarma > 0 ? (
        <div style={{ left: 14, right: 14, top: h / 2 - 34, height: 68, background: "#ECE9D8", border: "2px solid #1d3f86", boxShadow: "3px 3px 0 rgba(0,0,0,.35)", transform: `scale(${sp(alarma, 1.05, 18, 0.6)})` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 14, background: "#1d3f86", font: "700 8px/14px Tahoma, sans-serif", color: "#fff", paddingLeft: 5 }}>Ganancia del día</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 22, textAlign: "center", font: `800 24px ${DISP}`, color: ROJO }}>$ ¿? ¿? ¿?</div>
        </div>
      ) : null}
    </div>
  );
};

const RelojPared: React.FC<{ t: number; min: number; left: number; top: number }> = ({ t, min, left, top }) => {
  const h = Math.floor(min / 60) % 24, m = Math.floor(min % 60);
  const rojo = h === 0;
  return (
    <div style={{ left, top, padding: "4px 9px", borderRadius: 8, background: "#06080f", border: `2px solid ${rojo ? ROJO : "#2a3550"}`, boxShadow: rojo ? `0 0 ${14 + 6 * Math.sin(t * 9)}px ${ROJO}` : "none", font: `700 20px ${DISP}`, color: rojo ? ROJO : "#8CF0FF", letterSpacing: 1 }}>
      {String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}
    </div>
  );
};

const Tarjeta: React.FC<{ t: number; desde: number; x: number; y: number; icono: string; titulo: string; valor: string; color: string; sub?: string; rot?: number }> = ({ t, desde, x, y, icono, titulo, valor, color, sub, rot = 0 }) => {
  if (t < desde) return null;
  const s = sp(t - desde, 1.04, 13, 0.55);
  const flota = Math.sin((t - desde) * 2.2 + x) * 3;
  return (
    <div style={{ left: x, top: y + flota, width: 214, padding: "10px 12px", borderRadius: 16, background: "#fff", boxShadow: "0 18px 36px rgba(21,28,44,.22), 0 2px 6px rgba(21,28,44,.1)", transform: `translate(${(1 - s) * (180 - x - 107)}px, ${(1 - s) * 120}px) scale(${0.35 + 0.65 * s}) rotate(${rot * s}deg)`, opacity: clamp(s * 1.5, 0, 1) }}>
      <div style={{ position: "static", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ position: "static", width: 34, height: 34, borderRadius: 10, background: color + "22", display: "flex", alignItems: "center", justifyContent: "center", font: `800 19px ${DISP}`, color }}>{icono}</span>
        <div style={{ position: "static" }}>
          <div style={{ position: "static", font: `700 10px ${BODY}`, letterSpacing: 0.8, color: "#6b7385", textTransform: "uppercase" }}>{titulo}</div>
          <div style={{ position: "static", font: `800 22px/1.1 ${DISP}`, color }}>{valor}</div>
          {sub ? <div style={{ position: "static", font: `600 10.5px ${BODY}`, color: "#4b5468" }}>{sub}</div> : null}
        </div>
      </div>
    </div>
  );
};

export const SalirDeLaPC: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, total } = linea();
  const d = dur;

  // ---------- tiempos clave ----------
  const morph0 = T.k4 - 0.05, morph1 = morph0 + 0.75;
  const luz0 = morph0 + 0.35;
  const kMorph = eIO(clamp((t - morph0) / (morph1 - morph0), 0, 1));
  const luz = clamp((t - luz0) / 0.75, 0, 1);
  const enLuz = t >= luz0;
  const alarma = t >= T.k3 + 0.2 ? t - T.k3 - 0.2 : 0;
  const c1 = T.k6 + 0.15, c2 = T.k6 + d("k6") * 0.36, c3 = T.k6 + d("k6") * 0.66;
  const cierre = T.k7 - 0.1;

  // reloj: 23:40 → 00:00 durante k2
  const min = 23 * 60 + 40 + clamp((t - T.k2) / (d("k2") * 0.9), 0, 1) * 20;

  // ---------- cámara (acto 1) ----------
  const camK = clamp(t / Math.max(1, T.k3 + 0.3), 0, 1);
  const camZ1 = t < T.k2 ? 1 + 0.04 * (t / Math.max(0.5, T.k2)) : t < T.k3 ? lerp(1.04, 1.32, eIO(clamp((t - T.k2) / d("k2"), 0, 1))) : lerp(1.32, 1.08, eIO(clamp((t - T.k3) / 0.6, 0, 1)));
  void camK;

  // monitor → celular (rectángulo de la pantalla)
  const MON = { x: 58, y: 236, w: 244, h: 170, r: 4 };
  const CEL = { x: 62, y: 120, w: 236, h: 420, r: 26 };
  const sx = lerp(MON.x, CEL.x, kMorph), sy = lerp(MON.y, CEL.y, kMorph), sw = lerp(MON.w, CEL.w, kMorph), sh = lerp(MON.h, CEL.h, kMorph), sr = lerp(MON.r, CEL.r, kMorph);
  const bisel = kMorph < 1 ? lerp(12, 9, kMorph) : 9;

  // acto 2: zoom "adentro" del celular en k6
  const kIn = t >= T.k6 - 0.1 ? eIO(clamp((t - T.k6 + 0.1) / 0.6, 0, 1)) : 0;
  const kCierre = t >= cierre ? eIO(clamp((t - cierre) / 0.6, 0, 1)) : 0;
  const celZ = 1 + 0.12 * kIn - 0.57 * kCierre, celY = -40 * kIn + 40 * kCierre;

  const pantalla = (() => {
    if (!enLuz || t < morph0 + 0.4) return <Formulario t={t} desde={T.k2 - 0.3} w={sw} h={sh} alarma={alarma} />;
    if (t < T.k6) {
      return (
        <Sequence from={Math.round((morph0 + 0.4) * fps)} layout="none">
          <OffthreadVideo src={staticFile("tomas/fb-01/app.mp4")} startFrom={Math.round(3.6 * 30)} playbackRate={2.1} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0" }} />
        </Sequence>
      );
    }
    const src = t >= cierre || t < c2 ? "tomas/fb-01/resultado.jpg" : t < c3 ? "tomas/p3/app-final.jpg" : "tomas/v8-04/app-final.jpg";
    const pos = t >= cierre || t < c2 ? "50% 8%" : t < c3 ? "50% 86%" : "50% 0%";
    return <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />;
  })();

  // ---------- capas ----------
  const actoOscuro = (
    <div style={{ inset: 0, transformOrigin: "180px 320px", transform: `scale(${camZ1})` }}>
      <div style={{ inset: 0, background: `radial-gradient(120% 80% at 50% 30%, ${NOCHE2}, ${NOCHE})` }} />
      {/* tubo fluorescente */}
      <div style={{ left: 70, right: 70, top: 6, height: 7, borderRadius: 4, background: "#dff6ff", boxShadow: `0 0 ${30 + 10 * Math.sin(t * 40)}px #9be7ff`, opacity: (Math.floor(t * 13) % 11 === 0 ? 0.25 : 0.9) * (1 - luz) }} />
      {/* estantes de fondo */}
      {[0, 1].map((r) => (
        <div key={r} style={{ left: -10, right: -10, top: 150 + r * 56, height: 50, opacity: 0.35 }}>
          {Array.from({ length: 14 }, (_, i) => <div key={i} style={{ left: i * 28, top: 50 - 28 - (i % 3) * 7, width: 20, height: 28 + (i % 3) * 7, borderRadius: 3, background: ["#3c4a72", "#57406b", "#2f5a5a", "#6b4a3a"][(i + r) % 4] }} />)}
          <div style={{ left: 0, right: 0, top: 50, height: 4, background: "#2a3350" }} />
        </div>
      ))}
      {/* monitor */}
      <div style={{ left: MON.x - 14, top: MON.y - 14, width: MON.w + 28, height: MON.h + 28, borderRadius: 10, background: "linear-gradient(#d9d2bd,#bdb49a)", boxShadow: `0 0 60px rgba(120,170,255,${0.25 + 0.1 * Math.sin(t * 5)}), 0 20px 40px rgba(0,0,0,.5)`, opacity: 1 - kMorph }} />
      <div style={{ left: 150, top: MON.y + MON.h + 14, width: 60, height: 36, background: "linear-gradient(#bdb49a,#9e967e)", opacity: 1 - kMorph }} />
      <div style={{ left: 110, top: MON.y + MON.h + 48, width: 140, height: 12, borderRadius: 4, background: "#9e967e", opacity: 1 - kMorph }} />
      {/* mostrador */}
      <div style={{ left: -20, right: -20, top: 482, height: 200, background: "linear-gradient(#3a2a1e,#22180f)", borderTop: "3px solid #5a4330" }} />
      <RelojPared t={t} min={min} left={136} top={530} />
    </div>
  );

  const actoLuz = (
    <div style={{ inset: 0, background: `radial-gradient(130% 90% at 50% 35%, #FFFFFF, ${CREMA})` }}>
      <div style={{ inset: 0, backgroundImage: `radial-gradient(${TINTA}14 1.2px, transparent 1.3px)`, backgroundSize: "22px 22px" }} />
      <div style={{ left: 40, top: 150, width: 280, height: 280, borderRadius: 140, background: `radial-gradient(${VERDE}33, transparent 70%)`, transform: `scale(${1 + 0.06 * Math.sin(t * 2)})` }} />
    </div>
  );

  const radio = Math.round(lerp(0, 760, eIO(luz)));
  const cx = CEL.x + CEL.w / 2, cy = CEL.y + CEL.h / 2;

  const celular = (
    <div style={{ inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: `translateY(${celY}px) scale(${celZ})` }}>
      <div style={{ left: sx - bisel, top: sy - bisel, width: sw + bisel * 2, height: sh + bisel * 2, borderRadius: sr + bisel, background: kMorph > 0.02 ? `linear-gradient(145deg, #2a3140, #0b0e14)` : "transparent", boxShadow: kMorph > 0.02 ? `0 30px 60px rgba(13,19,34,${0.25 + 0.2 * kMorph}), inset 0 0 0 1.5px #3a4252` : "none" }} />
      <div style={{ left: sx, top: sy, width: sw, height: sh, borderRadius: sr, overflow: "hidden", background: "#fff", transform: t < morph0 ? `translateX(${Math.sin(t * 50) * (alarma > 0 && alarma < 0.3 ? 2 : 0)}px)` : undefined }}>{pantalla}</div>
      {kMorph > 0.9 ? <div style={{ left: cx - 28, top: CEL.y - 2, width: 56, height: 6, borderRadius: 3, background: "#0b0e14" }} /> : null}
    </div>
  );

  // onda de audio + cronómetro (k5)
  const audio = t >= T.k5 - 0.1 && t < T.k6 ? (
    <>
      <div style={{ left: 30, right: 30, top: 556, height: 44, display: "flex", alignItems: "center", justifyContent: "center", gap: 3, opacity: ap(t, T.k5 - 0.1) }}>
        {Array.from({ length: 34 }, (_, i) => { const hh = 6 + Math.abs(Math.sin(t * 9 + i * 0.7) * Math.sin(t * 3.3 + i * 0.31)) * 34; return <span key={i} style={{ position: "relative", width: 4, height: hh, borderRadius: 2, background: VERDE }} />; })}
      </div>
      <div style={{ left: 0, right: 0, top: 70, textAlign: "center", transform: `scale(${sp(t - T.k5 + 0.1, 1.06)})` }}>
        <span style={{ position: "relative", display: "inline-block", padding: "6px 14px", borderRadius: 999, background: TINTA, color: "#fff", font: `800 18px ${DISP}` }}><span style={{ color: ROJO }}>●</span> 00:{String(Math.min(20, Math.floor(clamp((t - T.k5) / Math.max(0.5, d("k5")), 0, 1) * 20))).padStart(2, "0")}</span>
      </div>
    </>
  ) : null;

  const tarjetas = t >= T.k6 && t < cierre + 0.4 ? (
    <div style={{ inset: 0, opacity: 1 - clamp((t - cierre) / 0.3, 0, 1) }}>
      <Tarjeta t={t} desde={c1} x={-6} y={170} icono="$" titulo="Ganancia de hoy" valor="$19.000" sub="vendiste $120.000" color={VERDE} rot={-3} />
      <Tarjeta t={t} desde={c2} x={150} y={300} icono="!" titulo="Te debe Marta" valor="$32.000" sub="recordale por WhatsApp" color="#D9483B" rot={3} />
      <Tarjeta t={t} desde={c3} x={-2} y={430} icono="%" titulo="Yerba 1 kg aumentó" valor="+21%" sub="vendela a $4.950" color="#C98A06" rot={-2} />
    </div>
  ) : null;

  const final = t >= cierre ? (
    <>
      <div style={{ left: 0, right: 0, top: 40, textAlign: "center", opacity: ap(t, cierre + 0.2) }}>
        <div style={{ position: "static", font: `800 40px ${DISP}`, color: TINTA, letterSpacing: -1 }}>En Claro</div>
        <div style={{ position: "static", font: `600 15px ${BODY}`, color: VERDE }}>Tené claro tu negocio</div>
      </div>
      <div style={{ left: 0, right: 0, top: 452, textAlign: "center", transform: `scale(${t > cierre + 0.5 ? sp(t - cierre - 0.5, 1.1) : 0})` }}>
        <span style={{ position: "relative", display: "inline-block", padding: "9px 20px", borderRadius: 999, background: AMBAR, color: TINTA, font: `800 20px ${DISP}`, boxShadow: "0 8px 20px rgba(0,0,0,.15)" }}>7 DÍAS GRATIS</span>
      </div>
      <div style={{ left: 30, right: 30, top: 506, height: 62, borderRadius: 31, background: TINTA, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${t > cierre + 0.9 ? sp(t - cierre - 0.9, 1.08) * (1 + 0.025 * Math.sin(t * 7)) : 0})`, boxShadow: "0 10px 24px rgba(0,0,0,.2)" }}>
        <span style={{ position: "relative", font: `800 22px ${DISP}`, color: "#fff" }}>{"Comentá\u00a0"}<span style={{ color: AMBAR }}>KIOSCO</span></span>
      </div>
    </>
  ) : null;

  // textos del acto 1
  const textos = !enLuz ? (
    <>
      <div style={{ left: 0, right: 0, top: 22, textAlign: "center", transform: `scale(${t < 0.02 ? 1.25 : sp(t + 0.12, 1.0, 22, 0.5)}) rotate(-2deg)` }}>
        <span style={{ position: "relative", display: "inline-block", padding: "4px 16px 8px", background: AMBAR, borderRadius: 10, font: `800 46px ${DISP}`, color: NOCHE, letterSpacing: -1, boxShadow: "0 8px 0 rgba(0,0,0,.35)" }}>KIOSQUERO:</span>
      </div>
      {t < T.k2 + 0.1 ? <Cinetico t={t} desde={-0.4} cada={0.05} top={96} size={27} palabras={[["¿seguís", "#fff"], ["cerrando", "#fff"], ["la", "#fff"], ["caja", "#fff"], ["en", "#fff"], ["la", "#fff"], ["COMPUTADORA?", ROJO]]} /> : null}
      {t >= T.k2 && t < T.k3 ? (
        <Cinetico t={t} desde={T.k2 + 0.1} cada={d("k2") * 0.16} top={102} size={26} palabras={[["CADA", "#fff"], ["VENTA.", AMBAR], ["CADA", "#fff"], ["PRODUCTO.", AMBAR], ["CADA", "#fff"], ["PRECIO.", AMBAR]]} />
      ) : null}
      {t >= T.k3 ? <Cinetico t={t} desde={T.k3 + 0.15} cada={0.08} top={104} size={34} palabras={[["Y", "#fff"], ["IGUAL", "#fff"], ["NO", ROJO], ["SABÉS", ROJO]]} /> : null}
      {t >= T.k3 + 0.6 ? <Cinetico t={t} desde={T.k3 + 0.6} cada={0.08} top={146} size={30} palabras={[["cuánto", "#fff"], ["ganaste.", "#fff"]]} /> : null}
    </>
  ) : t < T.k5 ? (
    <Cinetico t={t} desde={T.k4} cada={0.1} top={46} size={42} palabras={[["Mirá", TINTA], ["esto.", VERDE]]} sombra="none" />
  ) : null;

  const hablando = IDS.find((id) => t >= T[id] && t < T[id] + d(id) + 0.1);
  const sub = hablando && hablando !== "k7" && hablando !== "k4" ? (
    <div style={{ left: 14, right: 14, top: 600, textAlign: "center" }}>
      <span style={{ position: "relative", display: "inline-block", padding: "5px 12px", borderRadius: 10, background: enLuz ? "rgba(21,28,44,.9)" : "rgba(255,255,255,.12)", backdropFilter: "blur(6px)", font: `600 12.5px/1.3 ${BODY}`, color: "#fff" }}>{TXT[hablando]}</span>
    </div>
  ) : null;

  const fondo = (
    <>
      {actoOscuro}
      {t >= luz0 ? <div style={{ inset: 0, clipPath: `circle(${radio}px at ${cx}px ${cy}px)` }}>{actoLuz}</div> : null}
      {t >= luz0 && luz < 1 ? <div style={{ left: cx - radio, top: cy - radio, width: radio * 2, height: radio * 2, borderRadius: radio, border: `3px solid ${AMBAR}`, boxShadow: `0 0 40px ${AMBAR}`, opacity: 1 - luz }} /> : null}
      <div style={{ inset: 0, transformOrigin: "180px 320px", transform: `scale(${lerp(camZ1, 1, kMorph)})` }}>{celular}</div>
      {audio}
      {tarjetas}
      {final}
      {textos}
      {sub}
      <div style={{ inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,${enLuz ? 0.1 : 0.55}) 100%)` }} />
      <Grano frame={frame} op={enLuz ? 0.05 : 0.12} />
      {t >= morph0 + 0.3 && t < morph0 + 0.5 ? <div style={{ inset: 0, background: "#fff", opacity: 1 - (t - morph0 - 0.3) / 0.2 }} /> : null}
    </>
  );

  const sonidos: { en: number; sfx: string; vol?: number }[] = [
    { en: 0, sfx: "slam", vol: 0.6 }, { en: 0.02, sfx: "thump", vol: 0.5 },
    ...Array.from({ length: 6 }, (_, i) => ({ en: T.k2 + 0.1 + i * d("k2") * 0.16, sfx: i % 2 ? "thump" : "click", vol: 0.35 })),
    ...Array.from({ length: 8 }, (_, i) => ({ en: T.k2 + 0.3 + i * 0.45, sfx: "tic", vol: 0.18 })),
    { en: T.k2 + d("k2") * 0.9, sfx: "reloj", vol: 0.45 }, { en: T.k3 + 0.2, sfx: "buzz", vol: 0.45 },
    { en: morph0 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: morph0 + 0.3, sfx: "ding", vol: 0.4 }, { en: luz0 + 0.1, sfx: "whoosh", vol: 0.3 },
    { en: T.k5, sfx: "click", vol: 0.4 }, { en: T.k6 - 0.1, sfx: "whoosh", vol: 0.4 },
    { en: c1, sfx: "ding", vol: 0.4 }, { en: c2, sfx: "ding", vol: 0.38 }, { en: c3, sfx: "ding", vol: 0.38 },
    { en: cierre, sfx: "whoosh", vol: 0.4 }, { en: cierre + 0.5, sfx: "thump", vol: 0.4 }, { en: cierre + 0.9, sfx: "coins", vol: 0.35 },
  ];
  const archivos = getStaticFiles().map((f) => f.name);
  const voces = IDS.filter((id) => archivos.includes(`voces/tt-13/${id}.mp3`)).map((id) => (
    <Sequence key={id} from={Math.round(T[id] * fps)} durationInFrames={Math.round((d(id) + 0.6) * fps)} layout="none"><Audio src={staticFile(`voces/tt-13/${id}.mp3`)} /></Sequence>
  ));
  const hs = temblor(t, [[0.02, 9], [T.k3 + 0.2, 6], [morph0 + 0.3, 5]]);
  return <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos} ocultos={[]} fondo={fondo} frente={null} sobre={<>{voces}<Pulso fps={fps} fin={total} silencios={[[T.k3 + 0.3, T.k4]]} vol={0.1} /></>} />;
};
