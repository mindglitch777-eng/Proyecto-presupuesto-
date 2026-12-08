import React from "react";
import { AbsoluteFill, Freeze, Html5Audio, OffthreadVideo, Sequence, getStaticFiles, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import app from "../../public/tomas/v901/app.json";
import alerta from "../../assets/lottie/alertTriangle.json";
import tilde from "../../assets/lottie/checkCircle.json";
import micro from "../../assets/lottie/microphone.json";
import flechaAbajo from "../../assets/lottie/arrowDown.json";
import type { VideoProps } from "../Video";
import { COLOR, CURVA, RESORTE, TEXTO, TITULO, pesos } from "../marca";
import { aGrabacion, aVideoDe } from "../fb/DemoFB";
import { Pulso } from "../tt/motion";
import { Balanza, Billete, Caja, Calle, Embudo, Icono, Kiosquero, KioscoNoche, Logo, LottieTenida, Pila, Ticket, Vecino, Yogur } from "./ilustra";
import { dur, tiempos } from "./v1001tiempos";

// V10-01 "Vendió $120.000. Mirá cuánto le quedó" con la fórmula nueva (referencia/FORMULA-VIRAL.md, lista de tomas en
// guiones/V10-01-TOMAS.md): cada toma es una imagen que explica; el texto (≤ 6 palabras) siempre pegado a una imagen.
// Cuentas = demo v901 de la app: 12% de $120.000 = $14.400 − $5.000 fiado − $2.000 vencido = $7.400; cobrando el fiado → $12.400.

export const durV1001 = () => tiempos().total;

const M = app.marcas as Record<string, number>;
type Ancla = [number, number];
const S = (x: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...x });
const ip = (t: number, a: number, b: number, de = 0, a2 = 1, curva = CURVA.entra) => interpolate(t, [a, b], [de, a2], { easing: curva, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
type Cam = { x: number; y: number; z: number; r: number };
/** Cámara 2D por cuadros clave (punto que mira, zoom, giro); entre claves, curva de latigazo. */
function camara(t: number, claves: [number, Cam, number?][]): Cam & { vel: number } {
  let i = 0;
  while (i + 1 < claves.length && claves[i + 1][0] <= t) i++;
  const [, a] = claves[Math.max(0, i - 1)], [tb, b, d = 0.6] = claves[i];
  const k = i === 0 ? 1 : ip(t, tb, tb + d, 0, 1, CURVA.latigazo);
  const vel = i === 0 ? 0 : Math.sin(Math.PI * Math.min(1, (t - tb) / d)) * Math.min(1.5, Math.abs(b.z - a.z) * 2 + Math.hypot(b.x - a.x, b.y - a.y) / 150);
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k, r: a.r + (b.r - a.r) * k, vel };
}

/** Rótulo corto (≤ 6 palabras) pegado a una imagen: entra con escala + subida + opacidad, sale más rápido. */
const Rotulo: React.FC<{ t: number; a: number; b: number; x: number; y: number; children: React.ReactNode; fondo?: string; color?: string; size?: number; rot?: number }> = ({ t, a, b, x, y, children, fondo = COLOR.papel, color = COLOR.tinta, size = 22, rot = 0 }) => {
  if (t < a || t > b) return null;
  const e = ip(t, a, a + 0.4), s = ip(t, b - 0.2, b, 1, 0, CURVA.sale);
  return (
    <div style={S({ left: x, top: y, transform: `translate(-50%, ${(1 - e) * 14}px) scale(${(0.8 + 0.2 * e) * s}) rotate(${rot}deg)`, opacity: Math.min(e * 1.5, s) })}>
      <span style={{ position: "relative", display: "inline-block", whiteSpace: "nowrap", padding: "6px 14px 8px", borderRadius: 14, background: fondo, color, font: `800 ${size}px/1.05 ${TITULO}`, letterSpacing: "-0.02em", boxShadow: "0 8px 20px #0006" }}>{children}</span>
    </div>
  );
};

/** Número grande que cuenta (cifras tabulares, desenfoque mientras corre). */
const Cuenta: React.FC<{ t: number; a: number; d: number; de: number; a2: number; x: number; y: number; size?: number; color?: string }> = ({ t, a, d, de, a2, x, y, size = 64, color = COLOR.papel }) => {
  const k = ip(t, a, a + d, 0, 1, CURVA.suave);
  const v = Math.round((de + (a2 - de) * k) / 100) * 100;
  return (
    <div style={S({ left: x, top: y, transform: "translate(-50%, -50%)", filter: k > 0.02 && k < 0.98 ? "blur(0.8px)" : undefined })}>
      <span style={{ position: "relative", whiteSpace: "nowrap", font: `800 ${size}px/1 ${TITULO}`, color, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", textShadow: "0 6px 0 #0007" }}>{pesos(v)}</span>
    </div>
  );
};

const Grano: React.FC<{ f: number }> = ({ f }) => (
  <svg width={360} height={640} style={S({ left: 0, top: 0, opacity: 0.08, mixBlendMode: "overlay" })}>
    <filter id={`g${f % 6}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 6} /></filter>
    <rect width={360} height={640} filter={`url(#g${f % 6})`} />
  </svg>
);

export const V1001: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { ids, T, total } = tiempos();
  const d = dur;

  // ---------- tiempos de cada toma ----------
  const tImprime = 0.35, tVuela = 1.05, tB = 2.3; // toma 1: imprime el ticket, vuela a cámara, toma 1b
  const t2 = T.v2 - 0.1, t3 = T.v3 - 0.1, t4 = T.v4 - 0.1, t5 = T.v5 - 0.1, t6 = T.v6 - 0.1, t7 = T.v7 - 0.1, t8 = T.v8 - 0.1;
  const toma = t < tB ? 1 : t < t2 ? 1.5 : t < t3 ? 2 : t < t4 ? 3 : t < t5 ? 4 : t < t6 ? 5 : t < t7 ? 6 : t < t8 ? 7 : 8;
  const latigo = (a: number) => (t >= a - 0.12 && t < a + 0.12 ? 1 - Math.abs(t - a) / 0.12 : 0);
  const w = Math.max(latigo(tB), latigo(t2), latigo(t3), latigo(t4), latigo(t6), latigo(t7), latigo(t8));
  const agujero1 = T.v4 + 0.15, agujero2 = T.v4 + d("v4") * 0.5;

  // ---------- app real (demo v901) ----------
  const nW = Object.keys(M).filter((k) => /^w\d+$/.test(k)).length;
  const dict0 = t6 + 0.5, dict1 = t6 + d("v6") * 0.42;
  const tRes = t6 + d("v6") * 0.55, tFiados = t6 + d("v6") * 0.78;
  const anclas: Ancla[] = [
    [t6, M.cierre + 0.3], [dict0 - 0.2, M.mic - 0.45], [dict0, M.mic],
    ...Array.from({ length: nW }, (_, k) => [dict0 + 0.25 + ((dict1 - dict0 - 0.35) * k) / nW, M[`w${k}`] - 0.1] as Ancla),
    [dict1, M.listo - 0.05], [tRes - 0.15, M.guardar], [tRes, M.resultado + 0.1], [tFiados - 0.35, M.resultado + 1.2], [tFiados - 0.04, M.fiados - 0.02], [tFiados, M.vecino - 0.15], [t7, M.vecino + 1.0], // salta directo a "Vecino $5.000"
  ];
  const r = aGrabacion(t, anclas, M.fin);

  // ---------- cámara de cada toma ----------
  const C = (x: number, y: number, z: number, r = 0): Cam => ({ x, y, z, r });
  const cam = camara(t, [
    [0, C(180, 400, 1.0)], [0.05, C(195, 450, 1.45, -2), 1.0], [tVuela, C(180, 330, 1.0, 0), 0.4], // empuje al mostrador, el ticket vuela a cámara
    [tB, C(180, 330, 1.0, 0), 0.35], [t2, C(180, 320, 1.08, -3), 0.4], [t2 + 0.9, C(180, 330, 0.96, 2), 0.9],
    [t3, C(180, 170, 1.15, 0), 0.4], [t3 + d("v3") * 0.45, C(180, 420, 1.0, 0), 0.8], // tilt de la boca del embudo a la pila
    [t4, C(160, 360, 1.0, -2), 0.4], [agujero2 - 0.2, C(200, 360, 1.0, 2), 0.6], // paneo izquierda → derecha
    [t5, C(180, 430, 1.6, 0), 0.25], [t5 + 1.6, C(180, 420, 1.45, -1), 1.2], // golpe de zoom a la pila chiquita
    [t6, C(180, 330, 1.0, 0), 0.35], [tRes - 0.3, C(180, 300, 1.12, 0), 0.5], [tFiados, C(180, 350, 1.1, 1), 0.5],
    [t7, C(180, 340, 1.1, 0), 0.35], [t7 + 1.2, C(180, 330, 1.0, 0), 1.6],
    [t8, C(180, 320, 1.06, 0), 0.4], [t8 + 1.5, C(180, 320, 1.0, 0), 2.0],
  ]);
  const temblor = toma === 5 ? Math.sin(t * 61) * 1.2 : 0;

  // ---------- sonidos (uno por animación) ----------
  const sonidos: { en: number; sfx: string; vol?: number }[] = [
    { en: 0, sfx: "calle", vol: 0.25 }, { en: 0.05, sfx: "whoosh", vol: 0.4 }, { en: tImprime - 0.05, sfx: "caja", vol: 0.6 }, { en: tImprime + 0.05, sfx: "papel", vol: 0.45 },
    { en: tVuela, sfx: "whoosh", vol: 0.55 }, { en: tVuela + 0.38, sfx: "thump", vol: 0.7 },
    { en: tB - 0.05, sfx: "whoosh", vol: 0.45 }, { en: tB + 0.5, sfx: "click", vol: 0.35 },
    { en: t2 - 0.05, sfx: "whoosh", vol: 0.5 }, ...[0.2, 0.6, 1.0, 1.4].map((k) => ({ en: t2 + k, sfx: "tic", vol: 0.25 })), { en: t2 + 1.5, sfx: "thump", vol: 0.45 },
    { en: t3 - 0.05, sfx: "whoosh", vol: 0.5 }, ...Array.from({ length: 6 }, (_, k) => ({ en: t3 + 0.2 + k * 0.35, sfx: "papel", vol: 0.22 })),
    ...Array.from({ length: 10 }, (_, k) => ({ en: t3 + d("v3") * 0.45 + k * 0.17, sfx: "tic", vol: 0.18 })), { en: t3 + d("v3") * 0.92, sfx: "ding", vol: 0.5 },
    { en: t4 - 0.05, sfx: "whoosh", vol: 0.45 }, { en: agujero1, sfx: "slam", vol: 0.6 }, { en: agujero1 + 0.1, sfx: "coins", vol: 0.35 }, { en: agujero2, sfx: "slam", vol: 0.6 }, { en: agujero2 + 0.1, sfx: "glitch", vol: 0.25 },
    { en: t5, sfx: "thump", vol: 0.75 }, { en: t5 + 0.1, sfx: "heart", vol: 0.5 }, { en: t5 + 0.9, sfx: "heart", vol: 0.5 },
    { en: t6 - 0.08, sfx: "whoosh", vol: 0.6 }, { en: aVideoDe(M.mic - 0.05, anclas), sfx: "click", vol: 0.45 }, { en: aVideoDe(M.listo - 0.05, anclas), sfx: "click", vol: 0.45 },
    { en: tRes, sfx: "ding", vol: 0.45 }, { en: tFiados, sfx: "click", vol: 0.4 }, { en: tFiados + 0.9, sfx: "whoosh", vol: 0.4 },
    { en: t7 - 0.05, sfx: "whoosh", vol: 0.5 }, ...Array.from({ length: 10 }, (_, k) => ({ en: t7 + 0.3 + k * 0.21, sfx: "coins", vol: 0.18 })), { en: t7 + 2.5, sfx: "caja", vol: 0.55 },
    { en: t8 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: t8 + 0.15, sfx: "thump", vol: 0.5 }, { en: t8 + 1.0, sfx: "ding", vol: 0.45 },
  ];
  const archivos = getStaticFiles().map((f) => f.name);
  const hayTorre = archivos.includes("tomas/v1001/torre.webm");

  // ---------- tomas ----------
  let escena: React.ReactNode = null;
  if (toma === 1) {
    const sale = ip(t, tImprime, tImprime + 0.6);
    const vuela = ip(t, tVuela, tVuela + 0.4, 0, 1, CURVA.latigazo);
    escena = (
      <>
        <Calle t={t} />
        <div style={S({ left: 180, top: 560 })}>
          <KioscoNoche t={t} persiana={0.45}>
            <div style={S({ left: 100, top: 240 })}><Kiosquero t={t} s={0.6} /></div>
            <div style={S({ left: 168, top: 240 })}><Caja t={t} ticket={sale * (1 - vuela)} visor="$120.000" escala={0.42} /></div>
          </KioscoNoche>
        </div>
        {vuela > 0 ? (
          <div style={S({ left: lerpN(223, 180, vuela), top: lerpN(440, 330, vuela), transform: `scale(${0.25 + vuela * 1.45}) rotate(${(1 - vuela) * -25}deg)` })}><Ticket monto={120000} w={170} /></div>
        ) : null}
      </>
    );
  } else if (toma === 1.5) {
    const g = spring({ frame: Math.round((t - tB) * fps), fps, config: RESORTE.suave });
    escena = (
      <>
        <Fondo t={t} a={COLOR.noche2} b={COLOR.noche} />
        <div style={S({ left: 120, top: 560 })}><Kiosquero t={t} s={1.5} mira={1} /></div>
        <div style={S({ left: 0, right: 0, top: 520, height: 120, background: "#7a4a26" })} />
        <div style={S({ left: 236, top: 270, transform: `rotate(${8 - 8 * g}deg) scale(${0.85 + 0.15 * g})` })}><Ticket monto={120000} w={160} /></div>
        <Rotulo t={t} a={tB + 0.25} b={t2} x={180} y={70} fondo={COLOR.ambar} color={COLOR.tinta} size={26}>¿Cuánto le quedó?</Rotulo>
      </>
    );
  } else if (toma === 2) {
    const u = t - t2;
    const ang = 14 * Math.cos(u * 4.2) * Math.exp(-u * 0.9) + 4;
    escena = (
      <>
        <Fondo t={t} a="#1b2f45" b={COLOR.noche} />
        <div style={S({ left: 180, top: 590 })}>
          <Balanza ang={ang}
            izq={<div style={S({ left: 0, top: -44 })}><Ticket monto={120000} w={96} /></div>}
            der={<div style={S({ left: -40, top: -110, width: 80, textAlign: "center", font: `800 96px/1 ${TITULO}`, color: COLOR.ambar, transform: `rotate(${Math.sin(u * 6) * 10}deg)`, textShadow: "0 6px 0 #0008" })}>?</div>} />
        </div>
        <Rotulo t={t} a={t2 + 0.2} b={t3} x={180} y={70} fondo={COLOR.papel} color={COLOR.tinta} size={26}>Comentá cuánto creés</Rotulo>
      </>
    );
  } else if (toma === 3) {
    const u = t - t3, k = ip(t, t3 + d("v3") * 0.45, t3 + d("v3") * 0.92, 0, 1, CURVA.suave);
    escena = (
      <>
        <Fondo t={t} a="#12304a" b={COLOR.noche} />
        {/* billetes que caen en la boca del embudo */}
        {Array.from({ length: 14 }, (_, i) => {
          const c = ((u * 1.1 + i / 14) % 1);
          return <div key={i} style={S({ left: 80 + ((i * 53) % 200), top: -40 + c * 220, opacity: c < 0.85 ? 1 : (1 - c) / 0.15 })}><Billete w={52} rot={(i * 47 + u * 120) % 360} /></div>;
        })}
        <div style={S({ left: 180, top: 150 })}><Embudo etiqueta="MARGEN 12%" /></div>
        {/* pocos billetes salen por abajo */}
        {Array.from({ length: 4 }, (_, i) => {
          const c = ((u * 0.7 + i / 4) % 1);
          return <div key={i} style={S({ left: 180, top: 395 + c * 120, opacity: k < 1 ? 1 - c * 0.6 : 0 })}><Billete w={44} rot={c * 90} /></div>;
        })}
        <div style={S({ left: 180, top: 600 })}><Pila n={2 + 12 * k} w={130} t={t} /></div>
        {t >= t3 + d("v3") * 0.45 ? <Cuenta t={t} a={t3 + d("v3") * 0.45} d={d("v3") * 0.47} de={0} a2={14400} x={180} y={430 - (2 + 12 * k) * 7} size={46} color={k > 0.98 ? COLOR.ambar : COLOR.papel} /> : null}
        <Rotulo t={t} a={t3 + d("v3") * 0.92} b={t4} x={180} y={612} fondo={COLOR.hoja} color={COLOR.papel} size={20}>$14.400 de ganancia</Rotulo>
      </>
    );
  } else if (toma === 4) {
    const a1 = ip(t, agujero1, agujero1 + 0.3), a2 = ip(t, agujero2, agujero2 + 0.3);
    const capas = 14 - 5 * ip(t, agujero1 + 0.2, agujero1 + 1.2) - 2 * ip(t, agujero2 + 0.2, agujero2 + 1.0);
    const valor = 14400 - 5000 * ip(t, agujero1 + 0.2, agujero1 + 1.2, 0, 1, CURVA.suave) - 2000 * ip(t, agujero2 + 0.2, agujero2 + 1.0, 0, 1, CURVA.suave);
    const chorro = (a: number, x0: number, x1: number, y1: number) => Array.from({ length: 6 }, (_, i) => {
      const c = ((t - a) * 1.4 + i / 6) % 1;
      if (t < a || t > a + 1.6) return null;
      return <div key={i} style={S({ left: x0 + (x1 - x0) * c, top: 480 - Math.sin(c * Math.PI) * 90 + (y1 - 480) * c })}><Billete w={36} rot={c * 300} /></div>;
    });
    escena = (
      <>
        <Fondo t={t} a="#173048" b={COLOR.noche} />
        <div style={S({ left: 0, right: 0, top: 560, height: 80, background: "#1a2433" })} />
        <div style={S({ left: 180, top: 560 })}><Pila n={capas} w={130} t={t} /></div>
        {[[agujero1, 128, a1], [agujero2, 232, a2]].map(([a, x, k], i) => (k as number) > 0 ? <div key={i} style={S({ left: (x as number) - 14 * (k as number), top: 490 - 9 * (k as number), width: 28 * (k as number), height: 18 * (k as number), borderRadius: "50%", background: "#05090f", border: `2px solid ${COLOR.rojo}` })} /> : null)}
        {chorro(agujero1, 128, 40, 470)}{chorro(agujero2, 232, 320, 520)}
        <div style={S({ left: 50 - ip(t, agujero1, t5, 0, 40), top: 565, opacity: a1 })}><Vecino t={t} s={0.62} /></div>
        <div style={S({ left: 315, top: 565, transform: `scale(${a2})` })}><Yogur t={t} s={0.8} /></div>
        {t >= agujero2 ? <LottieTenida data={alerta} color={COLOR.rojo} size={46} style={{ left: 292, top: 390 }} /> : null}
        <Cuenta t={t} a={0} d={0.01} de={valor} a2={valor} x={180} y={150} size={60} color={COLOR.papel} />
        <Rotulo t={t} a={agujero1 + 0.25} b={t5} x={110} y={232} fondo={COLOR.rojo} color={COLOR.papel} size={20} rot={-4}>−$5.000 fiado</Rotulo>
        <Rotulo t={t} a={agujero2 + 0.25} b={t5} x={250} y={292} fondo={COLOR.rojo} color={COLOR.papel} size={20} rot={4}>−$2.000 vencido</Rotulo>
      </>
    );
  } else if (toma === 5) {
    escena = (
      <>
        <Fondo t={t} a="#2a1b25" b="#0d0910" />
        <div style={S({ left: 0, right: 0, top: 560, height: 80, background: "#1c1218" })} />
        <div style={S({ left: 180, top: 560 })}><Pila n={7} w={130} t={t} tiembla={1.6} /></div>
        <div style={S({ left: 250, top: 330, opacity: 0.6, transform: "rotate(8deg)" })}><Ticket monto={120000} w={70} tachado={ip(t, T.v5 + d("v5") * 0.55, T.v5 + d("v5") * 0.75)} /></div>
        <div style={S({ left: 170, top: 400, transform: `translate(-50%,-50%) scale(${spring({ frame: Math.round((t - t5) * fps), fps, config: RESORTE.golpe })})` })}>
          <span style={{ position: "relative", font: `800 58px/1 ${TITULO}`, color: COLOR.papel, letterSpacing: "-0.04em", textShadow: "0 8px 0 #0008", whiteSpace: "nowrap" }}>$7.400</span>
        </div>
        <Rotulo t={t} a={T.v5 + d("v5") * 0.55} b={t6} x={180} y={436} fondo={COLOR.papel} color={COLOR.tinta} size={16}>de $120.000</Rotulo>
      </>
    );
  } else if (toma === 6) {
    const ent = spring({ frame: Math.round((t - t6) * fps), fps, config: RESORTE.suave });
    const vuelaB = ip(t, tFiados + 0.9, tFiados + 1.6, 0, 1, CURVA.latigazo);
    escena = (
      <>
        <Fondo t={t} a="#123a2b" b={COLOR.verde} />
        <div style={S({ left: 180, top: 330, transform: `translateY(${(1 - ent) * 400}px) rotate(${(1 - ent) * 10}deg)` })}>
          <Telefono r={r} />
        </div>
        {t < tRes ? <LottieTenida data={micro} color={COLOR.ambar} size={64} style={{ left: 30, top: 470 }} /> : null}
        {t < tRes ? <OndaVoz t={t} x={110} y={502} /> : null}
        {vuelaB > 0 && vuelaB < 1 ? <div style={S({ left: 200 + vuelaB * 200, top: 400 - Math.sin(vuelaB * Math.PI) * 140 })}><Billete w={56} rot={vuelaB * 360} /></div> : null}
        <Rotulo t={t} a={t6 + 0.2} b={tFiados} x={180} y={44} fondo={COLOR.ambar} color={COLOR.tinta} size={22}>Cerrás la caja hablando</Rotulo>
        <Rotulo t={t} a={tFiados + 0.05} b={t7} x={180} y={64} fondo={COLOR.papel} color={COLOR.tinta} size={22}>Y quién te debe</Rotulo>
      </>
    );
  } else if (toma === 7) {
    const k = ip(t, t7 + 0.3, t7 + 2.4, 0, 1, CURVA.suave);
    escena = (
      <>
        <Fondo t={t} a="#123a2b" b={COLOR.verde} />
        {hayTorre ? (
          <div style={S({ left: 60, top: 222, width: 240, height: 427 })}>
            <Sequence from={Math.round(t7 * fps)} layout="none"><OffthreadVideo src={staticFile("tomas/v1001/torre.webm")} transparent muted style={{ width: 240, height: 427 }} /></Sequence>
          </div>
        ) : (
          <div style={S({ left: 180, top: 600 })}><Pila n={7 + 5 * k} w={140} t={t} /></div>
        )}
        <Cuenta t={t} a={t7 + 0.3} d={2.1} de={7400} a2={12400} x={180} y={110} size={64} color={k > 0.98 ? COLOR.ambar : COLOR.papel} />
        <Rotulo t={t} a={t7 + 0.4} b={t8} x={180} y={150} fondo={COLOR.hoja} color={COLOR.papel} size={20}>+$5.000 cobrado</Rotulo>
        {t >= t7 + 2.4 ? <LottieTenida data={tilde} color={COLOR.ambar} size={56} style={{ left: 152, top: 186 }} /> : null}
      </>
    );
  } else {
    escena = (
      <>
        <Calle t={t} />
        <div style={S({ left: 180, top: 640, transform: "scale(0.82)", opacity: 0.55 })}><KioscoNoche t={t} persiana={0.45 * (1 - ip(t, t8, t8 + 1.2))} /></div>
        <div style={S({ left: 180, top: 130, transform: `translateX(-50%) scale(${spring({ frame: Math.round((t - t8) * fps), fps, config: RESORTE.golpe })})` })}><Logo s={1} /></div>
        <Rotulo t={t} a={t8 + 0.3} b={999} x={180} y={236} fondo={COLOR.ambar} color={COLOR.tinta} size={26}>7 días gratis</Rotulo>
        <Rotulo t={t} a={t8 + 0.7} b={999} x={180} y={286} fondo={COLOR.papel} color={COLOR.tinta} size={18}>Link en la bio</Rotulo>
        {t >= t8 + 1.0 ? <LottieTenida data={flechaAbajo} color={COLOR.ambar} size={40} style={{ left: 160, top: 320 }} /> : null}
        {t >= t8 + 0.9 ? (
          <div style={S({ left: 24, right: 24, top: 374, padding: "10px 12px", borderRadius: 14, background: "#000c", border: `2px solid ${COLOR.ambar}`, textAlign: "center", opacity: ip(t, t8 + 0.9, t8 + 1.3) })}>
            <div style={{ position: "relative", font: `800 17px/1.2 ${TITULO}`, color: COLOR.papel }}>$12.900 por mes para los primeros 100 socios</div>
            <div style={{ position: "relative", marginTop: 3, font: `700 14px ${TEXTO}`, color: "#d6dcd8" }}>después $19.900 por mes</div>
          </div>
        ) : null}
      </>
    );
  }

  return (
    <AbsoluteFill style={{ background: COLOR.noche }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 360, height: 640, transform: "scale(3)", transformOrigin: "0 0", overflow: "hidden" }}>
        {/* capa 1-3: escena con cámara (fondo, ilustración, textos pegados a la imagen) */}
        <div style={S({ inset: 0, transformOrigin: "0 0", transform: `translate(180px, 320px) rotate(${cam.r}deg) scale(${cam.z}) translate(${-cam.x + temblor}px, ${-cam.y}px) translateX(${w * 50}px)`, filter: Math.max(0, cam.vel - 0.55) + w > 0.1 ? `blur(${(Math.max(0, cam.vel - 0.55) + w) * 3}px)` : undefined })}>
          <div style={S({ left: 0, top: 0, width: 360, height: 640 })}>{escena}</div>
        </div>
        {/* capa 4: gradación cálida suave · capa 5: grano y viñeta */}
        <div style={S({ inset: 0, background: "linear-gradient(180deg, #ffb34711, #0000 40%, #0b162233)" })} />
        <Grano f={frame} />
        <div style={S({ inset: 0, background: "radial-gradient(circle at 50% 45%, #0000 55%, #000a 100%)" })} />
        {t >= t5 && t < t5 + 0.15 ? <div style={S({ inset: 0, background: "#fff", opacity: 0.55 * (1 - (t - t5) / 0.15) })} /> : null}
      </div>
      {ids.map((id) => archivos.includes(`voces/v1001/${id}.mp3`) ? (
        <Sequence key={id} from={Math.round(T[id] * fps)} durationInFrames={Math.round(8 * fps)} layout="none"><Html5Audio src={staticFile(`voces/v1001/${id}.mp3`)} /></Sequence>
      ) : null)}
      <Pulso fps={fps} fin={total} silencios={[[t5 - 0.05, t5 + 0.5]]} vol={0.08} />
      {sonidos.filter((s) => s.en >= 0).map((s, k) => (
        <Sequence key={k} from={Math.max(0, Math.round(s.en * fps))} durationInFrames={Math.round(3 * fps)} layout="none"><Html5Audio src={staticFile(`sfx/${s.sfx}.wav`)} volume={s.vol ?? 0.4} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

const lerpN = (a: number, b: number, k: number) => a + (b - a) * k;

/** Fondo de malla (dos manchas de color que respiran), nunca un color plano. */
const Fondo: React.FC<{ t: number; a: string; b: string }> = ({ t, a, b }) => (
  <div style={S({ inset: 0, background: `radial-gradient(70% 50% at ${50 + 12 * Math.sin(t * 0.6)}% ${35 + 8 * Math.cos(t * 0.5)}%, ${a}, ${b})` })}>
    <div style={S({ inset: -60, background: "repeating-linear-gradient(-35deg, #ffffff00 0 26px, #ffffff07 26px 52px)", transform: `translateX(${(t * 22) % 63.5}px)` })} />
  </div>
);

/** Celular con la grabación real de la app (demo v901). */
const Telefono: React.FC<{ r: number }> = ({ r }) => {
  const sw = 214, sh = (sw * 616) / 360, barra = (sw * 24) / 360;
  return (
    <div style={S({ left: -sw / 2 - 9, top: -(sh + barra) / 2 - 9, width: sw + 18, height: sh + barra + 18, borderRadius: 30, background: "#0b0b0f", boxShadow: "0 30px 60px #0009, inset 0 0 0 2px #2a2a33" })}>
      <div style={S({ left: 9, top: 9, width: sw, height: sh + barra, borderRadius: 22, overflow: "hidden", background: COLOR.papel })}>
        <div style={S({ left: 0, top: 0, width: sw, height: barra, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px", font: `700 ${barra * 0.5}px ${TEXTO}`, color: COLOR.tinta })}>
          <span style={{ position: "static" }}>21:47</span><span style={{ position: "static" }}>78%</span>
        </div>
        <div style={S({ left: 0, top: barra, width: sw, height: sh })}>
          <Freeze frame={Math.max(0, Math.round(r * 30))}>
            <OffthreadVideo src={staticFile("tomas/v901/app.mp4")} muted style={{ position: "absolute", left: 0, top: 0, width: sw, height: sh }} />
          </Freeze>
        </div>
      </div>
      <div style={S({ left: (sw + 18) / 2 - 32, top: 14, width: 64, height: 15, borderRadius: 8, background: "#0b0b0f" })} />
    </div>
  );
};

/** Onda de voz (barras que laten). */
const OndaVoz: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => (
  <div style={S({ left: x, top: y - 18, display: "flex", gap: 3, alignItems: "center", height: 36 })}>
    {Array.from({ length: 16 }, (_, i) => <div key={i} style={{ position: "relative", width: 5, borderRadius: 3, background: COLOR.ambar, height: 6 + Math.abs(Math.sin(t * 11 + i * 1.3)) * 28 }} />)}
  </div>
);

// referencia para tsc (Icono queda disponible para próximas tomas)
void Icono;
