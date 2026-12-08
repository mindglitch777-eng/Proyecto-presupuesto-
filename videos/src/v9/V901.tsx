import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, getStaticFiles, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import app from "../../public/tomas/v901/app.json";
import { clamp } from "../lib/anim";
import { BODY, DISP } from "../lib/fuentes";
import type { VideoProps } from "../Video";
import { entra, sp } from "../v8/comun";
import { aGrabacion, aVideoDe } from "../fb/DemoFB";
import { Pulso } from "../tt/motion";
import { Celular, Golpe } from "../tt/SinEscribir";
import { CierreTT } from "../tt/LlegasAl20";
import { dur, tiempos } from "./v901tiempos";

// V9-01 "VENDIÓ $120.000. MIRÁ CUÁNTO LE QUEDÓ" (07/12/2026). Formato número revelado; tipografía cinética, fondo casi negro,
// números gigantes y un solo acento (lima = ganar; rojo solo en los dos golpes). 3 versiones: cambian solo los primeros segundos.
// Cuentas: 12% de $120.000 = $14.400 − $5.000 (fiado al vecino) − $2.000 (vencido) = $7.400; cobrando el fiado: $12.400.
// App real (demo v901, margen 12%, sin fijos): "Vendí 120 mil, le fié 5 mil al vecino y se me vencieron 2 mil" → ganancia $12.400
// (el fiado es venta que se cobra después) y el Vecino en Fiados con $5.000.

export const durV901 = (g: number) => tiempos(g).total;

const NEGRO = "#0A0A0C", LIMA = "#B8FF3C", ROJO = "#FF3347", BLANCO = "#FFFFFF";
const M = app.marcas as Record<string, number>;
type Ancla = [number, number];
const S = (x: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...x });
const ap = (t: number, a: number, d = 0.3) => entra((t - a) / d);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const pesos = (n: number) => "$" + Math.round(n).toLocaleString("es-AR");

/** Número gigante (el protagonista). `tiembla` en px. */
const Numero: React.FC<{ valor: number; top: number; size?: number; color?: string; tiembla?: number; t: number; escala?: number; blur?: number }> = ({ valor, top, size: pedido = 96, color = BLANCO, tiembla = 0, t, escala = 1, blur = 0 }) => {
  // que nunca se corte: con 8 caracteres ("$120.000") entra hasta ~70 px de alto en los 360 de ancho
  const size = Math.min(pedido, 330 / (pesos(valor).length * 0.6));
  return (
  <div style={S({ left: -40, right: -40, top, textAlign: "center", transform: `translate(${Math.sin(t * 63) * tiembla}px, ${Math.cos(t * 57) * tiembla}px) scale(${escala})`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined })}>
    <span style={{ position: "relative", font: `900 ${size}px/1 ${DISP}`, color, letterSpacing: "-0.05em", textShadow: "0 8px 0 #0009", whiteSpace: "nowrap" }}>{pesos(valor)}</span>
  </div>
  );
};

/** Bloque rojo que entra volando y choca contra el número ("−$5.000 FIADO AL VECINO"). */
const Resta: React.FC<{ t: number; a: number; monto: string; texto: string; lado: number; top: number }> = ({ t, a, monto, texto, lado, top }) => {
  if (t < a - 0.35) return null;
  const k = ap(t, a - 0.35, 0.35);
  return (
    <div style={S({ left: 0, right: 0, top, display: "flex", justifyContent: "center", transform: `translateX(${(1 - k) * 420 * lado}px) rotate(${lado * (1 - k) * 25 - lado * 4}deg)` })}>
      <div style={{ position: "relative", padding: "6px 14px 8px", borderRadius: 12, background: ROJO, color: BLANCO, textAlign: "center", boxShadow: "0 7px 0 #0008" }}>
        <div style={{ position: "relative", font: `900 40px/1 ${DISP}` }}>{monto}</div>
        <div style={{ position: "relative", font: `900 15px ${BODY}`, letterSpacing: ".06em" }}>{texto}</div>
      </div>
    </div>
  );
};

const V901: React.FC<{ gancho: number }> = ({ gancho }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { ids, T, total } = tiempos(gancho);
  const d = dur;

  const tPreg = T.p1 - 0.08, tMarg = T.p2 - 0.08, tGolpes = T.p3a - 0.08, tQueda = T.p4a - 0.08, tApp = T.p5a - 0.08, tCierre = T.c1 - 0.08;
  const escena = t < tPreg ? 0 : t < tMarg ? 1 : t < tGolpes ? 2 : t < tQueda ? 3 : t < tApp ? 4 : t < tCierre ? 5 : 6;
  const whip = (a: number) => (t >= a - 0.1 && t < a + 0.1 ? 1 - Math.abs(t - a) / 0.1 : 0);
  const w = Math.max(whip(tPreg), whip(tMarg), whip(tApp), whip(tCierre));
  const golpeT = (a: number, f = 6) => (t >= a && t < a + 0.3 ? Math.sin((t - a) * 75) * f * (1 - (t - a) / 0.3) : 0);

  // golpes de la resta (cuando la voz dice cada uno)
  const g1 = T.p3a + 0.15, g2 = T.p3b + 0.15;
  const tSube = T.p5b + 0.1;
  const shake = golpeT(0.12, 8) + golpeT(g1, 7) + golpeT(g2, 7) + golpeT(tQueda + 0.05, 4);

  // app real
  const nW = Object.keys(M).filter((k) => /^w\d+$/.test(k)).length;
  const dict0 = T.p5a + 0.25, dict1 = Math.min(T.p5b - 0.35, dict0 + 2.2);
  const anclas: Ancla[] = [
    [tApp, M.cierre + 0.4], [dict0 - 0.2, M.mic - 0.45], [dict0, M.mic],
    ...Array.from({ length: nW }, (_, k) => [dict0 + 0.3 + ((dict1 - dict0 - 0.4) * k) / nW, M[`w${k}`] - 0.1] as Ancla),
    [dict1, M.listo - 0.05], [T.p5b - 0.15, M.guardar], [T.p5b, M.resultado + 0.1],
    [T.p5c + d("p5c") * 0.45, M.resultado + 1.6], [T.p5c + d("p5c") * 0.6, M.fiados], [T.p5c + d("p5c") * 0.85, M.vecino], [tCierre, M.vecino + 1.2],
  ];
  const r = aGrabacion(t, anclas, M.fin);

  const sonidos: { en: number; sfx: string; vol?: number }[] = [
    { en: 0, sfx: "whoosh", vol: 0.5 }, { en: 0.12, sfx: "slam", vol: 0.8 }, { en: 0.14, sfx: "thump", vol: 0.7 },
    { en: tPreg, sfx: "whoosh", vol: 0.5 }, { en: tPreg + 0.1, sfx: "thump", vol: 0.5 },
    ...Array.from({ length: 10 }, (_, k) => ({ en: tPreg + 0.3 + k * Math.max(0.2, (d("p1") - 0.4) / 10), sfx: "tic", vol: 0.2 })),
    { en: tMarg, sfx: "whoosh", vol: 0.5 }, { en: tMarg + 0.15, sfx: "rebobinado", vol: 0.35 }, { en: tMarg + d("p2") * 0.85, sfx: "ding", vol: 0.5 },
    { en: g1, sfx: "slam", vol: 0.7 }, { en: g1 + 0.03, sfx: "rebobinado", vol: 0.3 }, { en: g2, sfx: "slam", vol: 0.7 }, { en: g2 + 0.03, sfx: "rebobinado", vol: 0.3 },
    { en: tQueda, sfx: "heart", vol: 0.55 }, { en: tQueda + 0.6, sfx: "heart", vol: 0.5 }, { en: T.p4b, sfx: "thump", vol: 0.5 },
    { en: tApp - 0.05, sfx: "whoosh", vol: 0.6 }, { en: aVideoDe(M.mic - 0.05, anclas), sfx: "click", vol: 0.45 }, { en: aVideoDe(M.listo - 0.05, anclas), sfx: "click", vol: 0.45 },
    { en: tSube, sfx: "caja", vol: 0.6 }, { en: tSube + 0.1, sfx: "coins", vol: 0.45 }, { en: T.p5c + d("p5c") * 0.6, sfx: "click", vol: 0.4 },
    { en: tCierre, sfx: "thump", vol: 0.6 }, { en: tCierre + 0.7, sfx: "ding", vol: 0.45 },
  ];
  if (gancho === 1) sonidos.push({ en: T.ha + d("ha") * 0.55, sfx: "slam", vol: 0.6 });
  if (gancho === 2) sonidos.push({ en: T.hb2, sfx: "thump", vol: 0.5 }, { en: T.hb3, sfx: "slam", vol: 0.6 });
  const archivos = getStaticFiles().map((f) => f.name);

  // ---------- escenas ----------
  let cuerpo: React.ReactNode = null;
  if (escena === 0) {
    const caida = clamp((t + 0.2) / 0.32, 0, 1);
    const toldo = (
      <div style={S({ left: 0, right: 0, top: -6, height: 20, display: "flex" })}>{Array.from({ length: 12 }, (_, k) => <div key={k} style={{ position: "relative", flex: 1, height: 20, borderRadius: "0 0 14px 14px", background: k % 2 ? BLANCO : "#1e7a4c" }} />)}</div>
    );
    if (gancho === 0) {
      cuerpo = (<>{toldo}
        <Golpe t={t} a={-0.2} top={26} size={20} fondo={LIMA} color={NEGRO}>KIOSQUERO VENDIÓ</Golpe>
        <Numero t={t} valor={120000} top={lerp(110, 240, caida * caida)} size={100} />
        <Golpe t={t} a={T.h0b} top={380} size={38} color={BLANCO}>MIRÁ CUÁNTO<br /><span style={{ position: "static", color: LIMA }}>LE QUEDÓ</span></Golpe>
      </>);
    } else if (gancho === 1) {
      const rev = T.ha + d("ha") * 0.55;
      cuerpo = (<>{toldo}
        <Golpe t={t} a={-0.2} top={26} size={20} fondo={LIMA} color={NEGRO}>ESTE KIOSCO VENDIÓ</Golpe>
        <Numero t={t} valor={120000} top={lerp(70, 150, caida * caida)} size={80} color={t >= rev ? "#666" : BLANCO} />
        {t >= rev ? <div style={S({ left: 50, top: 190, width: 260 * ap(t, rev, 0.15), height: 9, background: ROJO, transform: "rotate(-7deg)" })} /> : null}
        <Golpe t={t} a={rev} top={300} size={30} color={BLANCO}>SOLO FUERON SUYOS</Golpe>
        {t >= rev + 0.1 ? <Numero t={t} valor={7400} top={350} size={110} color={LIMA} escala={sp(t - rev - 0.1, 1.1)} /> : null}
      </>);
    } else {
      cuerpo = (<>{toldo}
        <Golpe t={t} a={-0.15} top={120} size={46} color={BLANCO}>¿CUÁNTO GANA<br /><span style={{ position: "static", color: LIMA }}>UN KIOSCO?</span></Golpe>
        <Golpe t={t} a={T.hb2} top={300} size={30} fondo={BLANCO} color={NEGRO}>TODOS PREGUNTAN: ¿CUÁNTO VENDE?</Golpe>
        {t >= T.hb3 ? <div style={S({ left: 50, top: 318, width: 260 * ap(t, T.hb3, 0.15), height: 8, background: ROJO, transform: "rotate(-5deg)" })} /> : null}
        <Golpe t={t} a={T.hb3 + 0.1} top={400} size={34} color={LIMA}>LA PREGUNTA ES OTRA</Golpe>
      </>);
    }
  } else if (escena === 1) {
    // ¿cuánto le quedó? (slot de dígitos que corre)
    const corre = Math.floor(t * 18);
    const falso = 1000 + ((corre * 7919) % 99000);
    cuerpo = (<>
      <Numero t={t} valor={120000} top={70} size={52} color="#777" />
      <Golpe t={t} a={tPreg} top={170} size={50} color={BLANCO}>¿CUÁNTO<br /><span style={{ position: "static", color: LIMA }}>LE QUEDÓ?</span></Golpe>
      <div style={S({ left: 0, right: 0, top: 330, textAlign: "center", filter: "blur(1.2px)" })}><span style={{ position: "relative", font: `900 80px ${DISP}`, color: "#ffffff55", letterSpacing: "-0.05em" }}>{pesos(Math.round(falso / 100) * 100)}</span></div>
      <Golpe t={t} a={tPreg + d("p1") * 0.35} top={470} size={26} fondo={LIMA} color={NEGRO}>COMENTÁ TU NÚMERO</Golpe>
    </>);
  } else if (escena === 2) {
    const k = ap(t, tMarg + 0.3, Math.max(0.8, d("p2") * 0.75));
    const v = lerp(120000, 14400, k);
    cuerpo = (<>
      <Golpe t={t} a={tMarg} top={60} size={34} fondo={LIMA} color={NEGRO}>12% DE MARGEN</Golpe>
      <Numero t={t} valor={Math.round(v / 100) * 100} top={210} size={lerp(96, 110, k)} color={k > 0.95 ? LIMA : BLANCO} blur={k > 0.02 && k < 0.95 ? 1.2 : 0} />
      {/* barra: 100% → 12% */}
      <div style={S({ left: 30, right: 30, top: 380, height: 26, borderRadius: 13, background: "#222" })}>
        <div style={S({ left: 0, top: 0, height: 26, borderRadius: 13, width: `${lerp(100, 12, k)}%`, background: k > 0.95 ? LIMA : BLANCO })} />
      </div>
      {k > 0.95 ? <Golpe t={t} a={tMarg + 0.3 + Math.max(0.8, d("p2") * 0.75)} top={430} size={28} color={BLANCO}>ES GANANCIA</Golpe> : null}
    </>);
  } else if (escena === 3) {
    const v = t < g1 ? 14400 : t < g2 ? 9400 : 7400;
    cuerpo = (<>
      <Numero t={t} valor={v} top={250} size={112} color={t < g1 ? LIMA : BLANCO} escala={1 + (t >= g1 && t < g1 + 0.2 ? 0.1 : 0) + (t >= g2 && t < g2 + 0.2 ? 0.1 : 0)} />
      <Resta t={t} a={g1} monto="−$5.000" texto="FIADO AL VECINO" lado={-1} top={90} />
      <Resta t={t} a={g2} monto="−$2.000" texto="SE VENCIÓ" lado={1} top={420} />
    </>);
  } else if (escena === 4) {
    cuerpo = (<>
      <Golpe t={t} a={tQueda} top={120} size={30} color={BLANCO}>LE QUEDARON</Golpe>
      <Numero t={t} valor={7400} top={200} size={128} color={BLANCO} tiembla={2.2} escala={sp(t - tQueda, 1.08)} />
      <Golpe t={t} a={T.p4b} top={380} size={34} fondo={BLANCO} color={NEGRO}>DE $120.000</Golpe>
    </>);
  } else if (escena === 5) {
    const ent = sp(t - tApp, 1, 14, 0.7);
    const subio = ap(t, tSube, 0.6);
    cuerpo = (<>
      <div style={S({ left: 180, top: 418, transform: `translateX(${(1 - ent) * 320}px) rotate(${(1 - ent) * 16 + Math.sin(t * 1.2) * 1.2}deg) scale(0.86)` })}>
        <Celular r={r} demo="v901" />
      </div>
      <Golpe t={t} a={tApp} hasta={tSube - 0.05} top={22} size={28} color={BLANCO}>¿Y SI COBRARA<br /><span style={{ position: "static", color: LIMA }}>ESE FIADO?</span></Golpe>
      {t >= tApp ? <Numero t={t} valor={lerp(7400, 12400, subio)} top={t < tSube ? 100 : 30} size={t < tSube ? 60 : 76} color={subio > 0.95 ? LIMA : BLANCO} blur={subio > 0.02 && subio < 0.95 ? 1 : 0} /> : null}
      {t >= tSube ? <Golpe t={t} a={tSube} top={110} size={22} fondo={LIMA} color={NEGRO}>+$5.000 COBRADO</Golpe> : null}
    </>);
  } else {
    cuerpo = (<>
      <div style={S({ left: 180, top: 430, transform: "scale(0.8) rotate(-4deg)" })}><Celular r={M.resultado + 1} demo="v901" /></div>
      <CierreTT t={t} a={tCierre} acento={LIMA} />
    </>);
  }

  return (
    <AbsoluteFill style={{ background: NEGRO }}>
      <style>{`.st *{box-sizing:border-box} .st{font-family:${BODY}}`}</style>
      <div className="st" style={{ position: "absolute", left: 0, top: 0, width: 360, height: 640, transform: "scale(3)", transformOrigin: "0 0", overflow: "hidden" }}>
        <div style={S({ inset: 0, background: NEGRO })} />
        <div style={S({ inset: -80, background: "repeating-linear-gradient(-35deg, #ffffff00 0 30px, #ffffff06 30px 60px)", transform: `translateX(${(t * 30) % 73}px)` })} />
        <div style={S({ inset: 0, background: `radial-gradient(60% 40% at 50% 45%, ${LIMA}14, transparent)` })} />
        <div style={S({ inset: 0, transform: `translate(${shake + w * 40}px, ${shake * 0.5}px) scale(${1 + 0.02 * Math.sin(t * 1.3)})`, filter: w > 0.05 ? `blur(${w * 7}px)` : undefined })}>{cuerpo}</div>
        {t >= 0.12 && t < 0.3 ? <div style={S({ inset: 0, background: BLANCO, opacity: 0.6 * (1 - (t - 0.12) / 0.18) })} /> : null}
      </div>
      {ids.map((id) => archivos.includes(`voces/v901/${id}.mp3`) ? (
        <Sequence key={id} from={Math.round(T[id] * fps)} durationInFrames={Math.round(8 * fps)} layout="none"><Html5Audio src={staticFile(`voces/v901/${id}.mp3`)} /></Sequence>
      ) : null)}
      <Pulso fps={fps} fin={total} silencios={[[tQueda - 0.1, tQueda + 0.35]]} vol={0.09} />
      {sonidos.filter((s) => s.en >= 0).map((s, k) => (
        <Sequence key={k} from={Math.max(0, Math.round(s.en * fps))} durationInFrames={Math.round(3 * fps)} layout="none"><Html5Audio src={staticFile(`sfx/${s.sfx}.wav`)} volume={s.vol ?? 0.4} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const V901Principal: React.FC<VideoProps> = () => <V901 gancho={0} />;
export const V901GanchoA: React.FC<VideoProps> = () => <V901 gancho={1} />;
export const V901GanchoB: React.FC<VideoProps> = () => <V901 gancho={2} />;
