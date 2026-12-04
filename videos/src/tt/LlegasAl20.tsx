import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, getStaticFiles, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../public/voces/tt-18/dialogo.json";
import app from "../../public/tomas/tt-18/app.json";
import { clamp } from "../lib/anim";
import { BODY, DISP } from "../lib/fuentes";
import type { VideoProps } from "../Video";
import { entra, sp } from "../v8/comun";
import { aGrabacion, aVideoDe } from "../fb/DemoFB";
import { Pulso } from "./motion";
import { Celular, Golpe, Pildora } from "./SinEscribir";

// TT-18 "¿LLEGÁS AL 20?" (04/12/2026). Tipografía cinética: números gigantes que golpean, fondo casi negro y un solo acento amarillo.
// Almanaque que cae en el 20 → barra de plata que se vacía día a día → tres agujeros (FIADOS, PROVEEDOR, VENCIDOS) →
// latigazo al celular con la app real (demo tt-18: "Vendí 120 mil, le pagué 40 al proveedor" → ganancia de hoy $24.000;
// en Fiados te deben $39.700) → la barra llega llena al 30. Mensaje en positivo; la promesa, como pregunta.

const FR = dialogo.frases as Record<string, { dur: number }>;
const dur = (id: string) => FR[id]?.dur ?? 3;
const OBJ: [string, number][] = [["a1", 0.1], ["a2", 2.1], ["a3", 8.0], ["a4", 14.0], ["a5", 22.0], ["a6", 27.2]];
function linea() {
  const T: Record<string, number> = {};
  let fin = 0;
  for (const [id, a] of OBJ) { T[id] = Math.max(a, fin + 0.12); fin = T[id] + dur(id); }
  return { T, total: Math.max(30, fin + 1.1) };
}
export const durTT18 = () => linea().total;

export const NEGRO = "#0A0A0C", AMARILLO = "#FFD400", BLANCO = "#FFFFFF", ROJO = "#FF3347", GRIS = "#1C1C22";
const M = app.marcas as Record<string, number>;
type Ancla = [number, number];
const S = (x: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...x });
const ap = (t: number, a: number, d = 0.3) => entra((t - a) / d);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Cierre común de la tanda: "Probalo 7 días gratis · Link en la bio" + precio fijo. */
export const CierreTT: React.FC<{ t: number; a: number; acento: string; tinta?: string; extra?: React.ReactNode }> = ({ t, a, acento, tinta = "#111", extra }) => (
  <>
    <Golpe t={t} a={a} top={46} size={44} color={BLANCO}>PROBALO<br /><span style={{ position: "static", color: acento }}>7 DÍAS GRATIS</span></Golpe>
    <Golpe t={t} a={a + 0.7} top={164} size={24} fondo={acento} color={tinta}>LINK EN LA BIO</Golpe>
    {t >= a + 0.45 ? (
      <div style={S({ left: 18, right: 18, top: 540, padding: "10px 12px", borderRadius: 14, background: "#000c", border: `2px solid ${acento}`, textAlign: "center", transform: `scale(${sp(t - a - 0.45, 1.05)})` })}>
        <div style={{ position: "relative", font: `900 19px/1.15 ${DISP}`, color: BLANCO }}>$12.900 por mes para los primeros 100 socios</div>
        <div style={{ position: "relative", marginTop: 3, font: `800 15px ${BODY}`, color: "#ddd" }}>después $19.900 por mes</div>
      </div>
    ) : null}
    {extra}
  </>
);

/** Hoja de almanaque gigante. */
const Hoja: React.FC<{ n: number; x: number; y: number; s?: number; rot?: number; color?: string }> = ({ n, x, y, s = 1, rot = 0, color = AMARILLO }) => (
  <div style={S({ left: x - 90 * s, top: y - 110 * s, width: 180 * s, height: 220 * s, borderRadius: 14 * s, background: BLANCO, transform: `rotate(${rot}deg)`, boxShadow: "0 18px 0 #0008", overflow: "hidden" })}>
    <div style={S({ left: 0, right: 0, top: 0, height: 46 * s, background: color, font: `900 ${20 * s}px/${46 * s}px ${DISP}`, color: NEGRO, textAlign: "center", letterSpacing: ".12em" })}>DICIEMBRE</div>
    {[0.25, 0.75].map((k) => <div key={k} style={S({ left: 180 * s * k - 6 * s, top: -8 * s, width: 12 * s, height: 26 * s, borderRadius: 6 * s, background: "#555" })} />)}
    <div style={S({ left: 0, right: 0, top: 52 * s, textAlign: "center", font: `900 ${132 * s}px/1 ${DISP}`, color: NEGRO, letterSpacing: "-0.05em" })}>{n}</div>
  </div>
);

export const LlegasAl20: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, total } = linea();
  const d = dur;

  // ---------- escenas ----------
  const tGolpe = 0.3; // el almanaque toca el 20
  const tBarra = T.a2 - 0.05, tAguj = T.a3 - 0.05, tApp = T.a4 - 0.1, tLleno = T.a5 - 0.05, tCierre = T.a6 - 0.05;
  const escena = t < tBarra ? 0 : t < tAguj ? 1 : t < tApp ? 2 : t < tLleno ? 3 : t < tCierre ? 4 : 5;
  const whip = (a: number) => (t >= a - 0.12 && t < a + 0.12 ? 1 - Math.abs(t - a) / 0.12 : 0);
  const w = Math.max(whip(tBarra), whip(tAguj), whip(tApp), whip(tLleno), whip(tCierre));
  const dir = t < tApp ? 1 : -1;
  const temblor = (a: number, f = 6) => (t >= a && t < a + 0.35 ? Math.sin((t - a) * 70) * f * (1 - (t - a) / 0.35) : 0);
  const shake = temblor(tGolpe, 7) + temblor(tAguj + 0.3, 4) + temblor(tLleno + 0.45, 6);

  // barra de plata: se llena el día 1 y se va vaciando con cada golpe (fiado, proveedor, vencido)
  const g2 = [0.36, 0.6, 0.82].map((f) => T.a2 + d("a2") * f);
  const llenoIni = ap(t, T.a2 + 0.25, 0.5);
  const vaciado = g2.reduce((s, a, i) => s + ap(t, a, 0.35) * [0.22, 0.3, 0.16][i], 0) + clamp((t - T.a2 - 0.8) / Math.max(1, d("a2")), 0, 1) * 0.12;
  const nivel1 = Math.max(0.12, llenoIni - vaciado);
  const dia = escena === 1 ? Math.min(20, 1 + Math.floor(clamp((t - tBarra) / Math.max(1, d("a2")), 0, 1) * 19)) : 20;

  // agujeros
  const ag = [0.05, 0.25, 0.45].map((f) => T.a3 + d("a3") * f);
  const nivel2 = Math.max(0.08, 0.85 * ap(t, tAguj, 0.35) - clamp((t - ag[0]) / Math.max(1.5, d("a3") + 0.5), 0, 1) * 0.7);

  // app (grabación real)
  const nW = Object.keys(M).filter((k) => /^w\d+$/.test(k)).length;
  const dict0 = T.a4 + d("a4") * 0.18, dict1 = dict0 + 1.8;
  const tRes = T.a4 + d("a4") * 0.55, tFiados = T.a4 + d("a4") * 0.85;
  const anclas: Ancla[] = [
    [tApp, M.cierre + 0.4], [dict0 - 0.25, M.mic - 0.45], [dict0, M.mic],
    ...Array.from({ length: nW }, (_, k) => [dict0 + 0.45 + (1.3 * k) / nW, M[`w${k}`] - 0.1] as Ancla),
    [dict1 + 0.1, M.listo - 0.45], [dict1 + 0.35, M.listo], [tRes - 0.4, M.guardar - 0.45], [tRes - 0.15, M.guardar], [tRes + 0.05, M.resultado + 0.1],
    [tFiados - 0.4, M.resultado + 1.3], [tFiados - 0.1, M.fiados - 0.1], [tFiados + 1.2, M.fiados + 1.2],
  ];
  const r = aGrabacion(t, anclas, M.fin);

  // barra final llena hasta el 30
  const llenoFin = ap(t, T.a5 + 0.2, Math.max(0.8, d("a5") * 0.7));
  const dia30 = escena === 4 ? Math.round(lerp(1, 30, llenoFin)) : 30;

  const sonidos: { en: number; sfx: string; vol?: number }[] = [
    { en: 0, sfx: "whoosh", vol: 0.5 }, { en: tGolpe, sfx: "slam", vol: 0.8 }, { en: tGolpe + 0.02, sfx: "thump", vol: 0.7 },
    { en: tBarra, sfx: "whoosh", vol: 0.45 }, { en: T.a2 + 0.25, sfx: "coins", vol: 0.5 },
    ...g2.map((a) => ({ en: a, sfx: "thump", vol: 0.55 })), ...g2.map((a) => ({ en: a + 0.05, sfx: "coins", vol: 0.3 })),
    ...Array.from({ length: 12 }, (_, k) => ({ en: tBarra + 0.4 + k * (d("a2") / 12), sfx: "tic", vol: 0.18 })),
    { en: tAguj, sfx: "whoosh", vol: 0.5 }, ...ag.map((a) => ({ en: a, sfx: "metal", vol: 0.5 })), { en: ag[0] + 0.2, sfx: "agua", vol: 0.35 },
    { en: ag[2] + 0.4, sfx: "coins", vol: 0.3 }, { en: T.a3 + d("a3") * 0.6, sfx: "slam", vol: 0.5 },
    { en: tApp - 0.08, sfx: "whoosh", vol: 0.6 }, { en: aVideoDe(M.mic - 0.05, anclas), sfx: "click", vol: 0.5 }, { en: aVideoDe(M.listo - 0.05, anclas), sfx: "click", vol: 0.5 },
    { en: aVideoDe(M.guardar - 0.05, anclas), sfx: "click", vol: 0.5 }, { en: tRes + 0.05, sfx: "caja", vol: 0.55 }, { en: tFiados, sfx: "ding", vol: 0.5 },
    { en: tLleno, sfx: "whoosh", vol: 0.5 }, { en: T.a5 + 0.3, sfx: "riser", vol: 0.35 }, { en: tLleno + 0.45, sfx: "slam", vol: 0.6 },
    ...Array.from({ length: 8 }, (_, k) => ({ en: T.a5 + 0.3 + k * 0.22, sfx: "coins", vol: 0.15 })),
    { en: tCierre, sfx: "thump", vol: 0.6 }, { en: tCierre + 0.7, sfx: "ding", vol: 0.45 },
  ];
  const archivos = getStaticFiles().map((f) => f.name);

  // ---------- capas ----------
  const Barra: React.FC<{ nivel: number; top: number; agujeros?: boolean }> = ({ nivel, top, agujeros }) => (
    <div style={S({ left: 40, top, width: 280, height: 300 })}>
      <div style={S({ left: 0, top: 0, width: 280, height: 300, borderRadius: 22, border: `5px solid ${BLANCO}`, background: GRIS, overflow: "hidden" })}>
        <div style={S({ left: 0, right: 0, bottom: 0, height: `${nivel * 100}%`, background: `linear-gradient(180deg, ${AMARILLO}, #E0A800)` })}>
          <div style={S({ left: -40, right: -40, top: -8, height: 16, borderRadius: "50%", background: "#FFE97A", transform: `translateX(${Math.sin(t * 5) * 12}px)` })} />
          <div style={S({ left: 0, right: 0, top: "40%", textAlign: "center", font: `900 30px ${DISP}`, color: NEGRO, opacity: nivel > 0.25 ? 0.85 : 0 })}>$ $ $</div>
        </div>
      </div>
      {agujeros ? ["FIADOS", "PROVEEDOR", "VENCIDOS"].map((et, i) => {
        const k = sp(t - ag[i], 1.1, 20, 0.6);
        if (t < ag[i]) return null;
        const y = 70 + i * 80, lado = i % 2 ? 1 : -1;
        const x = lado < 0 ? -12 : 268;
        return (
          <div key={i}>
            <div style={S({ left: x - 12, top: y - 12, width: 26 * k, height: 26 * k, borderRadius: "50%", background: NEGRO, border: `3px solid ${ROJO}` })} />
            {/* chorro de plata que se escapa */}
            {Array.from({ length: 7 }, (_, j) => {
              const u = ((t - ag[i]) * 1.6 + j / 7) % 1;
              return <div key={j} style={S({ left: x + lado * (8 + u * 70), top: y + u * u * 160, width: 9, height: 9, borderRadius: "50%", background: AMARILLO, opacity: 1 - u })} />;
            })}
            <div style={S({ left: lado < 0 ? x + 22 : x - 132, top: y - 12, width: 110, textAlign: lado < 0 ? "left" : "right", transform: `scale(${k}) rotate(${lado * -4}deg)` })}>
              <span style={{ position: "relative", display: "inline-block", padding: "3px 9px", borderRadius: 8, background: ROJO, font: `900 15px ${DISP}`, color: BLANCO, letterSpacing: ".04em" }}>{et}</span>
            </div>
          </div>
        );
      }) : null}
    </div>
  );

  const fila = (n: number, hoy: number) => (
    <div style={S({ left: 14, right: 14, top: 470, height: 40, display: "flex", gap: 2 })}>
      {Array.from({ length: 30 }, (_, i) => (
        <div key={i} style={{ position: "relative", flex: 1, borderRadius: 3, background: i + 1 <= hoy ? (i + 1 === hoy ? AMARILLO : "#3a3a44") : "#1a1a20", font: `800 7px/40px ${BODY}`, color: i + 1 === hoy ? NEGRO : "#888", textAlign: "center" }}>{(i + 1) % 5 === 0 || i === 0 ? i + 1 : ""}</div>
      ))}
      <div style={S({ left: `${Math.min(88, Math.max(10, ((Math.min(30, n) - 0.5) / 30) * 100))}%`, top: 44, transform: "translateX(-50%)", whiteSpace: "nowrap", font: `900 20px ${DISP}`, color: AMARILLO })}>DÍA {n}</div>
    </div>
  );

  const fondo = (
    <>
      <div style={S({ inset: 0, background: NEGRO })} />
      <div style={S({ inset: -80, background: "repeating-linear-gradient(-35deg, #ffffff00 0 30px, #ffffff06 30px 60px)", transform: `translateX(${(t * 30) % 73}px)` })} />
    </>
  );

  let cuerpo: React.ReactNode = null;
  if (escena === 0) {
    const caida = clamp((t + 0.25) / (tGolpe + 0.25), 0, 1);
    const y = lerp(-200, 330, caida * caida);
    cuerpo = (
      <>
        {/* toldo de kiosco: se reconoce que es para kioscos en el primer segundo */}
        <div style={S({ left: 0, right: 0, top: -6, height: 20, display: "flex" })}>{Array.from({ length: 12 }, (_, k) => <div key={k} style={{ position: "relative", flex: 1, height: 20, borderRadius: "0 0 14px 14px", background: k % 2 ? BLANCO : AMARILLO }} />)}</div>
        <Hoja n={19} x={182} y={336} s={1.25} rot={-4} color="#888" />
        <Hoja n={20} x={180} y={y} s={1.3} rot={lerp(-20, 3, caida)} />
        {t >= tGolpe ? Array.from({ length: 10 }, (_, k) => {
          const u = clamp((t - tGolpe) / 0.5, 0, 1), a = (k / 10) * Math.PI * 2;
          return <div key={k} style={S({ left: 180 + Math.cos(a) * 150 * u, top: 330 + Math.sin(a) * 160 * u, width: 8, height: 8, borderRadius: 4, background: AMARILLO, opacity: 1 - u })} />;
        }) : null}
        <Golpe t={t} a={-0.2} top={24} size={20} fondo={AMARILLO} color={NEGRO}>KIOSQUERO:</Golpe>
        <Golpe t={t} a={-0.12} top={506} size={46} color={t >= tGolpe ? AMARILLO : BLANCO}>¿LLEGÁS AL 20?</Golpe>
      </>
    );
  } else if (escena === 1) {
    cuerpo = (
      <>
        <Barra nivel={nivel1} top={150} />
        {fila(dia, dia)}
        <Golpe t={t} a={tBarra} hasta={g2[0] - 0.05} top={40} size={38} color={BLANCO}>VENDÉS<br /><span style={{ position: "static", color: AMARILLO }}>TODOS LOS DÍAS</span></Golpe>
        <Golpe t={t} a={g2[0]} hasta={g2[1] - 0.03} top={56} size={40} fondo={ROJO} color={BLANCO}>UN FIADO ACÁ</Golpe>
        <Golpe t={t} a={g2[1]} hasta={g2[2] - 0.03} top={56} size={40} fondo={ROJO} color={BLANCO}>EL PROVEEDOR ALLÁ</Golpe>
        <Golpe t={t} a={g2[2]} hasta={tAguj} top={56} size={36} fondo={ROJO} color={BLANCO}>ALGO VENCIDO</Golpe>
      </>
    );
  } else if (escena === 2) {
    cuerpo = (
      <>
        <Barra nivel={nivel2} top={170} agujeros />
        <Golpe t={t} a={tAguj} hasta={T.a3 + d("a3") * 0.5} top={40} size={32} color={BLANCO}>EL PROBLEMA NO ES<br /><span style={{ position: "static", color: AMARILLO }}>CUÁNTO VENDÉS</span></Golpe>
        <Golpe t={t} a={T.a3 + d("a3") * 0.5} hasta={tApp} top={40} size={36} color={BLANCO}>¿POR DÓNDE<br /><span style={{ position: "static", color: AMARILLO }}>SE TE ESCAPA?</span></Golpe>
      </>
    );
  } else if (escena === 3) {
    const z = 1 + 0.06 * Math.max(0, 1 - Math.abs(t - tRes - 0.1) / 0.25);
    const ent = sp(t - tApp, 1, 14, 0.7);
    cuerpo = (
      <>
        <div style={S({ left: 180, top: 380, transform: `translateX(${(1 - ent) * 320}px) rotate(${(1 - ent) * 18 + Math.sin(t * 1.3) * 1.5}deg) scale(${0.98 * z})` })}>
          <Celular r={r} demo="tt-18" />
        </div>
        <Golpe t={t} a={tApp + 0.1} hasta={dict0 + 0.28} top={26} size={30} color={BLANCO}>CERRÁS LA CAJA<br /><span style={{ position: "static", color: AMARILLO }}>HABLANDO 30 SEGUNDOS</span></Golpe>
        <Golpe t={t} a={dict0 + 0.3} hasta={tRes - 0.05} top={26} size={28} fondo={AMARILLO} color={NEGRO}>30 SEGUNDOS</Golpe>
        {t >= dict0 + 0.3 && t < dict1 + 0.4 ? (
          <div style={S({ left: 22, right: 22, top: 84, padding: "8px 12px", borderRadius: "18px 18px 18px 4px", background: BLANCO, font: `800 18px/1.2 ${DISP}`, color: NEGRO, transform: `scale(${sp(t - dict0 - 0.3, 1.05)})`, transformOrigin: "10% 100%" })}>«Vendí 120 mil, le pagué 40 al proveedor»</div>
        ) : null}
        <Pildora t={t} a={tRes + 0.05} hasta={tFiados - 0.05} top={40} etiqueta="GANASTE HOY" monto="$24.000" color={AMARILLO} />
        <Pildora t={t} a={tFiados} hasta={tLleno} top={40} etiqueta="TE DEBEN" monto="$39.700" color={BLANCO} />
      </>
    );
  } else if (escena === 4) {
    cuerpo = (
      <>
        <Barra nivel={0.12 + 0.88 * llenoFin} top={150} />
        {fila(dia30, dia30)}
        {t >= tLleno + 0.45 ? <div style={S({ left: 292, top: 404, transform: `scale(${sp(t - tLleno - 0.45, 1.1)}) rotate(8deg)` })}><Hoja n={30} x={0} y={0} s={0.55} /></div> : null}
        <Golpe t={t} a={tLleno} top={36} size={30} color={BLANCO}>¿Y SI LLEGARAS AL 30<br /><span style={{ position: "static", color: AMARILLO }}>SABIENDO CUÁNTO<br />TE QUEDA?</span></Golpe>
      </>
    );
  } else {
    cuerpo = (
      <>
        <div style={S({ left: 180, top: 430, transform: `scale(0.8) rotate(-4deg)` })}><Celular r={M.resultado + 1} demo="tt-18" /></div>
        <CierreTT t={t} a={tCierre} acento={AMARILLO} />
      </>
    );
  }

  return (
    <AbsoluteFill style={{ background: NEGRO }}>
      <style>{`.st *{box-sizing:border-box} .st{font-family:${BODY}}`}</style>
      <div className="st" style={{ position: "absolute", left: 0, top: 0, width: 360, height: 640, transform: "scale(3)", transformOrigin: "0 0", overflow: "hidden" }}>
        {fondo}
        <div style={S({ inset: 0, transform: `translate(${shake + w * 40 * dir}px, ${shake * 0.6}px)`, filter: w > 0.05 ? `blur(${w * 7}px)` : undefined })}>{cuerpo}</div>
        {t >= tGolpe && t < tGolpe + 0.2 ? <div style={S({ inset: 0, background: BLANCO, opacity: 0.7 * (1 - (t - tGolpe) / 0.2) })} /> : null}
      </div>
      {OBJ.map(([id]) => archivos.includes(`voces/tt-18/${id}.mp3`) ? (
        <Sequence key={id} from={Math.round(T[id] * fps)} durationInFrames={Math.round(9 * fps)} layout="none"><Html5Audio src={staticFile(`voces/tt-18/${id}.mp3`)} /></Sequence>
      ) : null)}
      <Pulso fps={fps} fin={total} silencios={[]} vol={0.09} />
      {sonidos.filter((s) => s.en >= 0).map((s, k) => (
        <Sequence key={k} from={Math.max(0, Math.round(s.en * fps))} durationInFrames={Math.round(3 * fps)} layout="none"><Html5Audio src={staticFile(`sfx/${s.sfx}.wav`)} volume={s.vol ?? 0.4} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
