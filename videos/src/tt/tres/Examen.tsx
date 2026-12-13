import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../../public/voces/tt-30/dialogo.json";
import { clamp } from "../../lib/anim";
import { BODY, DISP } from "../../lib/fuentes";
import { guionSchema } from "../../lib/guion";
import type { VideoProps } from "../../Video";
import { Marco, temblor } from "../../v6/comun";
import { entra, sp } from "../../v8/comun";
import { Billete } from "../../v8/iconos";
import { Pulso, Voces, lineaDeVoz } from "../motion";
import { Chip, Golpe, Mundo, S, Subtitulo, Tel, camara, ip, latigo, lerp, rnd } from "../MiBarrio";
import { Nora, O, Ruben } from "./personajes";
import { CuadernoMonstruo, Pj } from "./TresKiosqueros";
import { Globo } from "./Carteles";
import { Impacto, Rayas, SOMBRA, rebote } from "./Alquiler";
import { BarraWA, tramoGenerico } from "./Carrera";

// TT-30 "Test: 3 preguntas" (12/12/2026). V2 de guiones/TT-IDEAS-VENTA.md: autodiagnóstico para vender.
// Programa de preguntas: Nora le toma examen a Rubén, que le erra a las 3 (la caja no es la ganancia, "todos me dejan", "poquito").
// Nora las contesta con el celular: ganancia $24.000 de $80.000 que entraron (tt-18), la yerba deja 13% (v8-12), te deben $39.700 (tt-18).
// Guion: guiones/TT-30-TEST-3-PREGUNTAS.md. Voces: guiones/dialogos/tt-30.json.

const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9"];
const AIRE: Record<string, number> = { f1: 0.1, f2: 0.25, f3: 0.12, f4: 0.45, f5: 0.12, f6: 0.45, f7: 0.12, f8: 1.1, f9: 0.2 };
const linea = () => lineaDeVoz(FR, IDS, AIRE, 0.2);
export const durTT30 = () => linea().fin + 1.2;
const g = guionSchema.parse({ id: "tt-30", titulo: "Test: 3 preguntas", duracionSeg: 35, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const TXT: Record<string, string> = {
  f1: "Tres preguntas: si no sabés contestar la segunda, tu kiosco pierde plata.",
  f2: "Uno: ¿cuánto te quedó ayer, después de pagar todo?",
  f3: "¡Lo que hay en la caja: ochenta mil!",
  f4: "Dos: ¿qué producto te deja menos ganancia?",
  f5: "¡Ninguno, todos me dejan!",
  f6: "Tres: ¿cuánto te deben de fiado?",
  f7: "Y… poquito.",
  f8: "Yo las contesto en tres segundos: está todo en el celular.",
  f9: "¿Cuántas sacaste vos? Escribime por WhatsApp y probala gratis.",
};
const PREG = ["¿CUÁNTO TE QUEDÓ AYER?", "¿QUÉ PRODUCTO TE DEJA MENOS?", "¿CUÁNTO TE DEBEN DE FIADO?"];
const RESP = ["$24.000", "YERBA 13%", "$39.700"];

const ROJO = "#E5262F", VERDE = "#16C172", AMARILLO = "#FFE21A", BLANCO = "#fff";

/** Escenario de programa de la tele: luces, piso brillante, cartel. */
const Estudio: React.FC<{ t: number; alarma?: number; children?: React.ReactNode }> = ({ t, alarma = 0, children }) => (
  <>
    <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: `radial-gradient(circle at 50% 38%, ${alarma > 0 && Math.sin(t * 14) > 0 ? "#B0182A" : "#5B2BC9"}, #170A3D 72%)` })} />
    <Rayas t={t * 0.4} x={180} y={300} color="#ffffff" op={0.1} />
    {Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2;
      const on = Math.sin(t * 9 + i * 0.9) > 0;
      return <div key={i} style={S({ left: 180 + Math.cos(a) * 200 - 7, top: 290 + Math.sin(a) * 250 - 7, width: 14, height: 14, borderRadius: 7, background: on ? "#FFE9A0" : "#8a6d2a", boxShadow: on ? "0 0 14px #FFD23F" : undefined })} />;
    })}
    <div style={S({ left: -300, top: 520, width: 960, height: 500, background: "linear-gradient(#2C1670, #0D0626)", borderTop: `5px solid ${O}` })} />
    <div style={S({ left: 40, top: 530, width: 280, height: 30, borderRadius: "50%", background: "#ffffff14" })} />
    {children}
  </>
);

/** Atril de concursante con pulsador. */
const Atril: React.FC<{ t: number; pulsa: number; nombre: string; color: string }> = ({ t, pulsa, nombre, color }) => {
  const baja = pulsa >= 0 && t >= pulsa && t < pulsa + 0.25 ? 6 : 0;
  return (
    <div style={S({ left: -62, top: -10, width: 124, height: 140 })}>
      <div style={S({ left: 37, top: -18 + baja, width: 50, height: 26, borderRadius: "25px 25px 6px 6px", background: ROJO, border: `4px solid ${O}` })} />
      <div style={S({ left: 0, top: 6, width: 124, height: 134, borderRadius: "10px 10px 4px 4px", background: `linear-gradient(${color}, #1d1d3a)`, border: `5px solid ${O}`, textAlign: "center", font: `900 20px/56px ${DISP}`, color: BLANCO, letterSpacing: "0.04em" })}>{nombre}</div>
    </div>
  );
};

export const Examen: React.FC<VideoProps> = () => {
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
  let subTop = 565;
  const tl = t >= loop ? 0 : t;

  // ---- momentos: Rubén le erra (buzzer) y Nora acierta (ding) ----
  const errA = [a3 + D(3) + 0.05, a5 + D(5) + 0.05, a7 + D(7) + 0.05];
  const bien = [0, 1, 2].map((i) => T.f8 + 1.9 + i * 0.85); // una respuesta por pantalla, después de "tres segundos"
  const pulsa = [a3 + 0.02, a5 + 0.02, a7 + 0.02];

  // ===== tablero fijo de 3 casilleros =====
  const casilleros = (
    <div style={S({ left: 14, right: 14, top: 14, height: 78 })}>
      {[0, 1, 2].map((i) => {
        const mal = tl >= errA[i], ok = tl >= bien[i] && escena < 10;
        const dos = i === 1 && escena <= 5 && tl > 0.9;
        const s = ok ? sp(tl - bien[i], 1.25) : mal ? sp(tl - errA[i], 1.25) : dos ? 1 + Math.abs(Math.sin(tl * 6)) * 0.08 : 1;
        return (
          <div key={i} style={S({ left: i * 113, top: 0, width: 104, height: 78, borderRadius: 14, background: ok ? VERDE : mal ? ROJO : "#1b1240", border: `4px solid ${dos ? AMARILLO : O}`, boxShadow: dos ? "0 0 18px #FFE21A" : "0 6px 0 #0008", transform: `scale(${s})`, textAlign: "center" })}>
            <div style={S({ left: 0, right: 0, top: 4, font: `800 12px ${BODY}`, color: "#ffffffb0", letterSpacing: "0.1em" })}>PREGUNTA {i + 1}</div>
            <div style={S({ left: 0, right: 0, top: 22, font: `900 ${ok ? (RESP[i].length > 7 ? 17 : 24) : 38}px/44px ${DISP}`, color: BLANCO, whiteSpace: "nowrap" })}>{ok ? RESP[i] : mal ? "✗" : "?"}</div>
          </div>
        );
      })}
    </div>
  );

  // Rubén y Nora en el estudio
  const est = (alarma = 0, extra?: React.ReactNode, rexpr: "feliz" | "llora" | "shock" = "feliz", rsx = 1, rsy = 1) => (
    <Estudio t={tl} alarma={alarma}>
      {extra}
      <Pj x={110} y={548} w={185} sx={rsx} sy={rsy}><Ruben expr={rexpr} t={tl} /></Pj>
      <div style={S({ left: 110, top: 462 })}><Atril t={tl} pulsa={pulsa.find((p) => tl >= p && tl < p + 0.3) ?? -1} nombre="RUBÉN" color="#2F6FD6" /></div>
      <Pj x={272} y={590} w={172}><Nora expr={escena >= 8 ? "gana" : "sospecha"} t={tl} /></Pj>
    </Estudio>
  );

  // ===== 1 · Gancho: 3 preguntas, la 2 es la que duele =====
  const dosLlega = T.f1 + 2.85; // "…la segunda" (medido en public/voces/tt-30/f1)
  sonidos.push({ en: 0, sfx: "slam", vol: 0.7 }, { en: 0.02, sfx: "riser", vol: 0.35 }, { en: dosLlega, sfx: "beep", vol: 0.6 }, { en: dosLlega + 0.3, sfx: "beep", vol: 0.6 }, { en: T.f1 + D(1) * 0.8, sfx: "piano_grave", vol: 0.45 });
  golpes.push([0.01, 8], [dosLlega, 6]);
  const pregunta = (i: number, desde: number) => (
    <div style={S({ left: 26, right: 26, top: 112, height: 86, borderRadius: 16, background: BLANCO, border: `5px solid ${O}`, boxShadow: "0 8px 0 #0008", transform: `scale(${sp(t - desde, 1.15)}) rotate(${-2 + Math.sin(t * 2) * 1}deg)`, textAlign: "center" })}>
      <div style={S({ left: 0, right: 0, top: 6, font: `900 14px ${BODY}`, color: ROJO, letterSpacing: "0.12em" })}>PREGUNTA {i + 1}{i === 1 ? " · LA QUE DUELE" : ""}</div>
      <div style={S({ left: 8, right: 8, top: 26, font: `900 24px/1.1 ${DISP}`, color: O })}>{PREG[i]}</div>
    </div>
  );

  if (escena === 1 || escena === 10) {
    const c = camara(tl, [{ t: -9, x: 180, y: 330, z: 1.15, r: -2 }, { t: dosLlega, x: 180, y: 340, z: 1.05, r: 0, d: dosLlega }, { t: dosLlega + 0.2, x: 180, y: 330, z: 1.12, r: 2, d: 0.2 }]);
    capa = <Mundo c={c}>{est(tl >= dosLlega ? 1 : 0, undefined, "feliz")}</Mundo>;
    textos = (
      <>
        <Golpe t={tl} desde={-0.1} texto="3 PREGUNTAS" top={118} size={50} color={AMARILLO} sombra={O} rot={-3} />
        <Golpe t={tl} desde={dosLlega} texto={<>SI NO SABÉS LA 2,<br />TU KIOSCO PIERDE PLATA</>} top={190} size={24} color={BLANCO} sombra={ROJO} rot={2} />
      </>
    );
    subTop = 590;
  }

  // ===== 2/4/6 · Nora pregunta =====
  [a2, a4, a6].forEach((a, i) => {
    sonidos.push({ en: a - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a + 0.1, sfx: "ding", vol: 0.4 }, ...Array.from({ length: Math.floor(D(2 + i * 2) / 0.5) }, (_, k) => ({ en: a + 0.6 + k * 0.5, sfx: "tic", vol: 0.2 })));
    golpes.push([a + 0.1, 4]);
  });
  const pide = escena === 2 ? 0 : escena === 4 ? 1 : escena === 6 ? 2 : -1;
  if (pide >= 0) {
    const a = [a2, a4, a6][pide];
    const c = camara(t, [...latigo(a, 230, 400, 1.15, pide % 2 ? -1 : 1), { t: a + D(2 + pide * 2), x: 220, y: 390, z: 1.22, r: 0, d: D(2 + pide * 2) }]);
    capa = <Mundo c={c}>{est(pide === 1 ? 1 : 0, undefined, "feliz")}</Mundo>;
    textos = (
      <>
        {pregunta(pide, a + 0.1)}
        {pide === 1 && <Chip t={t} desde={a + 0.4} hasta={a5} texto="🚨 LA IMPORTANTE" top={212} fondo={ROJO} color={BLANCO} size={17} />}
      </>
    );
  }

  // ===== 3/5/7 · Rubén contesta y le erra =====
  [0, 1, 2].forEach((i) => {
    sonidos.push({ en: pulsa[i], sfx: "beep", vol: 0.55 }, { en: errA[i], sfx: "buzz", vol: 0.7 }, { en: errA[i] + 0.02, sfx: "slam", vol: 0.45 });
    golpes.push([pulsa[i], 4], [errA[i], 8]);
  });
  sonidos.push({ en: errA[2] + 0.2, sfx: "piano_grave", vol: 0.55 });
  const contesta = escena === 3 ? 0 : escena === 5 ? 1 : escena === 7 ? 2 : -1;
  if (contesta >= 0) {
    const a = [a3, a5, a7][contesta];
    const err = errA[contesta];
    const c = camara(t, [...latigo(a, 120, 380, 1.25), { t: err, x: 120, y: 390, z: 1.32, r: 0, d: err - a - 0.3 }, { t: err + 0.25, x: 150, y: 370, z: 1.15, r: -3, d: 0.25 }]);
    const [sx, sy] = rebote(t, err, 0.45);
    const extra = contesta === 0 ? (
      <div style={S({ left: 230, top: 330 })}>
        <div style={S({ left: -60, top: -40, width: 120, height: 80, borderRadius: 10, background: "#8B5A32", border: `5px solid ${O}`, filter: SOMBRA })} />
        {Array.from({ length: 5 }, (_, k) => <div key={k} style={S({ left: -46 + k * 12, top: -30 - k * 4 - ip(t, a, a + 0.4) * 20 })}><Billete w={56} /></div>)}
      </div>
    ) : contesta === 1 ? (
      <>
        {["#E5383B", "#F5A524", "#2F6FD6", "#16794A", "#B15C8A", "#FFD23F", "#7ad"].map((col, k) => (
          <div key={k} style={S({ left: 20 + k * 30, top: 330 + Math.sin(t * 8 + k) * 6, width: 26, height: 44, borderRadius: 6, background: col, border: `3px solid ${O}`, transform: `rotate(${(k - 3) * 6}deg)` })} />
        ))}
        {Array.from({ length: 4 }, (_, k) => { const q = ((t - a) * 0.8 + k / 4) % 1; return <div key={`h${k}`} style={S({ left: 60 + k * 40, top: 320 - q * 120, font: `900 22px ${DISP}`, color: "#ff6b9a", opacity: 1 - q })}>♥</div>; })}
      </>
    ) : (
      <div style={S({ left: 105, top: lerp(470, 300, ip(t, a, err)), transform: `scale(${lerp(0.4, 1.4, ip(t, a, err))})` })}><CuadernoMonstruo w={150} boca={0.3 + Math.abs(Math.sin(t * 5)) * 0.5} t={t} /></div>
    );
    const gl = contesta === 0 ? "¡$80.000!" : contesta === 1 ? "¡Todos me dejan!" : "Poquito…";
    capa = <Mundo c={c}>{est(0, contesta === 2 ? undefined : extra, t >= err ? "shock" : "feliz", sx, sy)}{contesta === 2 && extra}</Mundo>;
    textos = (
      <>
        <Globo t={t} desde={a + 0.2} x={contesta === 2 ? 150 : 150} y={contesta === 2 ? 200 : 240} texto={gl} size={contesta === 2 ? 18 : 22} />
        {t >= err && (
          <div style={S({ left: 50, top: 170, width: 260, height: 260, transform: `scale(${sp(t - err, 1.25)}) rotate(-6deg)` })}>
            <svg viewBox="0 0 100 100" width={260} height={260}><path d="M14 14 L86 86 M86 14 L14 86" stroke={O} strokeWidth={20} strokeLinecap="round" /><path d="M14 14 L86 86 M86 14 L14 86" stroke={ROJO} strokeWidth={13} strokeLinecap="round" /></svg>
          </div>
        )}
        {t >= err && contesta === 0 && <Golpe t={t} desde={err + 0.15} texto="LA CAJA NO ES LA GANANCIA" top={440} size={22} color={BLANCO} fondo={ROJO} sombra={O} />}
        {t >= err && contesta === 1 && <Golpe t={t} desde={err + 0.15} texto="ALGUNOS TE DEJAN CASI NADA" top={440} size={21} color={BLANCO} fondo={ROJO} sombra={O} />}
        {t >= err && contesta === 2 && <Golpe t={t} desde={err + 0.15} texto="0 DE 3" top={440} size={44} color={AMARILLO} sombra={ROJO} />}
      </>
    );
    subTop = 575;
  }

  // ===== 8 · Nora las contesta con el celular =====
  sonidos.push({ en: a8 - 0.05, sfx: "whoosh", vol: 0.55 }, ...bien.flatMap((b) => [{ en: b, sfx: "ding", vol: 0.6 }, { en: b + 0.03, sfx: "click", vol: 0.4 }]), { en: bien[2] + 0.2, sfx: "coins", vol: 0.45 });
  golpes.push(...bien.map((b) => [b, 4] as [number, number]));
  if (escena === 8) {
    const c = camara(t, [...latigo(a8, 200, 360, 1.0, -1), { t: a8 + D(8), x: 200, y: 350, z: 1.05, r: 0, d: D(8) }]);
    const cual = t < bien[0] - 0.15 ? 0 : t < bien[1] - 0.15 ? 0 : t < bien[2] - 0.15 ? 1 : 2;
    const src = cual === 1 ? "tomas/v8-12/app.mp4" : "tomas/tt-18/app.mp4";
    const r = cual === 0 ? 6.5 : cual === 1 ? 2.7 : 9.8;
    const alto = cual === 1 ? 780 / 360 : 616 / 360;
    const cambio = [a8, bien[1] - 0.15, bien[2] - 0.15][cual];
    capa = (
      <Mundo c={c}>
        <Estudio t={t}>
          <Rayas t={t} x={250} y={340} color="#FFE21A" op={0.25} />
          <Pj x={95} y={600} w={170}><Nora expr="gana" t={t} /></Pj>
          <div style={S({ left: 245, top: 345, transform: `rotate(${3 + Math.sin(t * 3) * 1.5 + (1 - entra((t - cambio) / 0.18)) * 25}deg) scale(${lerp(0.7, 1, entra((t - cambio) / 0.18))})` })}>
            <Tel src={src} r={r} w={cual === 1 ? 140 : 160} alto={alto} barra={cual !== 1} />
          </div>
          {bien.map((b, i) => t >= b && <Impacto key={i} t={t} en={b} x={245} y={200} texto="¡BIEN!" r={40} />)}
        </Estudio>
      </Mundo>
    );
    textos = <Chip t={t} desde={a8 + 0.3} hasta={a9} texto="3 RESPUESTAS · 3 SEGUNDOS" top={102} fondo={VERDE} color={BLANCO} size={17} />;
    subTop = 590;
  }

  // ===== 9 · CTA =====
  sonidos.push({ en: a9 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a9 + D(9) * 0.45, sfx: "ding", vol: 0.5 }, { en: loop - 0.05, sfx: "whoosh", vol: 0.5 });
  if (escena === 9) {
    const c = camara(t, [...latigo(a9, 180, 340, 1.0), { t: a9 + D(9), x: 180, y: 345, z: 1.04, r: 0, d: D(9) }]);
    const n = Math.floor(clamp((t - a9) / 0.45, 0, 3.99));
    capa = <Mundo c={c}>{est(0, undefined, "llora")}</Mundo>;
    textos = (
      <>
        <Golpe t={t} desde={a9 + 0.05} texto="¿CUÁNTAS SACASTE?" top={112} size={34} color={AMARILLO} sombra={O} rot={-3} />
        <div style={S({ left: 0, right: 0, top: 168, textAlign: "center" })}>
          {[0, 1, 2, 3].map((k) => (
            <span key={k} style={{ position: "relative", display: "inline-block", margin: "0 5px", padding: "5px 12px", borderRadius: 12, background: k === n ? AMARILLO : "#ffffff22", color: k === n ? O : BLANCO, font: `900 22px ${DISP}`, transform: `scale(${k === n ? 1.15 : 1})` }}>{k}/3</span>
          ))}
        </div>
        <BarraWA t={t} desde={a9 + D(9) * 0.45} top={232} />
        <Chip t={t} desde={a9 + D(9) * 0.6} hasta={999} texto="7 días gratis · $12.900 por mes" top={600} fondo={VERDE} color={BLANCO} size={17} />
      </>
    );
    subTop = 300;
  }

  const tramo = escena === 10 ? null : tramoGenerico(t, T, d, IDS, TXT);
  const grano = (
    <svg width={360} height={640} style={{ position: "absolute", left: 0, top: 0, opacity: 0.07, mixBlendMode: "multiply" }}>
      <filter id="grano30"><feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={frame % 7} /></filter>
      <rect width={360} height={640} filter="url(#grano30)" />
    </svg>
  );
  const fondo = (
    <>
      {capa}
      {casilleros}
      {textos}
      <Subtitulo t={t} tramo={tramo} top={subTop} />
      <div style={S({ inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 58%, #0007 100%)" })} />
      {grano}
      {[...errA, ...bien].map((x, k) => (t >= x && t < x + 0.12 ? <div key={k} style={S({ inset: 0, background: k < 3 ? ROJO : "#fff", opacity: 0.4 * (1 - (t - x) / 0.12) })} /> : null))}
      {Array.from({ length: 0 }, (_, i) => rnd(i))}
    </>
  );
  const hs = temblor(t, golpes);
  return (
    <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos.filter((x) => x.en >= 0 && x.en < total)} ocultos={[]} fondo={fondo} frente={null}
      sobre={<><Voces carpeta="tt-30" T={T} ids={IDS} fps={fps} /><Pulso fps={fps} fin={total} silencios={[[errA[2], a8]]} vol={0.12} /></>} />
  );
};
