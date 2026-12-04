import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, getStaticFiles, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../public/voces/tt-19/dialogo.json";
import app from "../../public/tomas/tt-19/app.json";
import { clamp } from "../lib/anim";
import { BODY, DISP } from "../lib/fuentes";
import type { VideoProps } from "../Video";
import { entra, sp } from "../v8/comun";
import { aGrabacion, aVideoDe } from "../fb/DemoFB";
import { Pulso } from "./motion";
import { Celular, Golpe } from "./SinEscribir";
import { CierreTT } from "./LlegasAl20";

// TT-19 "KIOSCO VS. KIOSCO · CAPÍTULO 1: EL FIADO" (04/12/2026). Estilo isométrico, pantalla dividida con dos kioscos iguales.
// PLANTILLA para los próximos capítulos: `EscenaIso` dibuja los dos kioscos (A y B) en diagonal con lugares para poner cosas
// encima de cada uno (`sobreA`, `sobreB`) y `KioscoIso` es el kiosco solo. Un capítulo nuevo copia `KioscoVsKiosco` y cambia
// textos, voces (guiones/dialogos/tt-NN.json) y lo que pasa arriba de cada kiosco.
// Cuentas: si fiás $5.000 por día y no cobrás la mitad → $5.000 × 30 ÷ 2 = $75.000 por mes que no vuelven (condición, no promesa).
// B usa la app real (demo tt-19): te deben $96.000 entre 5; Marta paga $32.000 → quedan $64.000.

const FR = dialogo.frases as Record<string, { dur: number }>;
const dur = (id: string) => FR[id]?.dur ?? 3;
const OBJ: [string, number][] = [["b1", 0.1], ["b2", 2.1], ["b3", 5.0], ["b4", 14.0], ["b5", 22.0], ["b6", 27.2]];
function linea() {
  const T: Record<string, number> = {};
  let fin = 0;
  for (const [id, a] of OBJ) { T[id] = Math.max(a, fin + 0.12); fin = T[id] + dur(id); }
  return { T, total: Math.max(30, fin + 1.1) };
}
export const durTT19 = () => linea().total;

export const CIELO = "#0E2A47", CIELO2 = "#061626", ROJO = "#FF3B4E", VERDE = "#19D27A", AMARILLO = "#FFD23F", BLANCO = "#FFFFFF", TINTA = "#0B1320";
const M = app.marcas as Record<string, number>;
type Ancla = [number, number];
const S = (x: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...x });
const ap = (t: number, a: number, d = 0.3) => entra((t - a) / d);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- plantilla isométrica ----------
/** Caja isométrica (CSS 3D): `x, y` en el piso, `z` altura de la base, `w × d × h` medidas. Caras con luz de arriba. */
export const Caja: React.FC<{ x: number; y: number; z?: number; w: number; d: number; h: number; color: string; techo?: React.ReactNode; frente?: React.ReactNode }> = ({ x, y, z = 0, w, d, h, color, techo, frente }) => (
  <div style={S({ left: x, top: y, width: w, height: d, transformStyle: "preserve-3d", transform: `translateZ(${z}px)` })}>
    <div style={S({ inset: 0, background: color, transform: `translateZ(${h}px)`, filter: "brightness(1.18)" })}>{techo}</div>
    {/* paredes: cuelgan del borde del techo hasta el piso */}
    <div style={S({ left: 0, top: d, width: w, height: h, background: color, transformOrigin: "top", transform: `translateZ(${h}px) rotateX(-90deg)`, filter: "brightness(0.92)" })}>{frente}</div>
    <div style={S({ left: w, top: 0, width: h, height: d, background: color, transformOrigin: "left", transform: `translateZ(${h}px) rotateY(90deg)`, filter: "brightness(0.68)" })} />
  </div>
);

/** Kiosco isométrico: local con toldo a rayas, vidriera, mostrador y cartel con la letra. */
export const KioscoIso: React.FC<{ letra: string; acento: string; luz?: number }> = ({ letra, acento, luz = 1 }) => (
  <div style={S({ left: 0, top: 0, transformStyle: "preserve-3d" })}>
    <Caja x={-60} y={-50} w={120} d={100} h={6} color="#5c6b7a" />
    <Caja x={-50} y={-40} z={6} w={100} d={70} h={84} color="#F2E8D5"
      frente={<>
        <div style={S({ left: 10, top: 14, width: 46, height: 40, background: `linear-gradient(160deg, #9fd3ff, #4a87b8)`, border: "3px solid #3b4652", opacity: luz })} />
        <div style={S({ left: 64, top: 20, width: 26, height: 64, background: "#3b4652" })} />
      </>} />
    {/* toldo */}
    <Caja x={-54} y={30} z={70} w={108} d={20} h={6} color={acento} techo={<div style={S({ inset: 0, background: `repeating-linear-gradient(90deg, ${acento} 0 12px, #fff 12px 24px)` })} />} />
    {/* cartel con la letra */}
    <Caja x={-30} y={-6} z={90} w={60} d={8} h={34} color={TINTA} frente={<div style={S({ inset: 0, textAlign: "center", font: `900 30px/34px ${DISP}`, color: acento })}>{letra}</div>} />
    {/* mostrador */}
    <Caja x={-40} y={34} z={6} w={80} d={16} h={26} color="#8a5a33" />
  </div>
);

/** Los dos kioscos en diagonal, uno al lado del otro, con un lugar arriba de cada uno (lo que cambia en cada capítulo). */
export const EscenaIso: React.FC<{ t: number; sobreA?: React.ReactNode; sobreB?: React.ReactNode; luzA?: number; luzB?: number }> = ({ t, sobreA, sobreB, luzA = 1, luzB = 1 }) => {
  const iso = "rotateX(58deg) rotateZ(-42deg)";
  return (
    <>
      {[["A", 90, ROJO, sobreA, luzA], ["B", 270, VERDE, sobreB, luzB]].map(([l, cx, col, sobre, luz]) => (
        <React.Fragment key={l as string}>
          <div style={S({ left: (cx as number) - 150, top: 330, width: 300, height: 0, perspective: 2000 })}>
            <div style={S({ left: 150, top: 0, transformStyle: "preserve-3d", transform: `${iso} scale(0.78)` })}>
              {/* vereda */}
              <div style={S({ left: -110, top: -100, width: 220, height: 200, background: "#22384f", border: "2px solid #2f4a66" })} />
              {Array.from({ length: 4 }, (_, k) => <div key={k} style={S({ left: -110 + k * 55, top: -100, width: 1, height: 200, background: "#2f4a66" })} />)}
              <KioscoIso letra={l as string} acento={col as string} luz={luz as number} />
            </div>
          </div>
          {/* letra grande A / B */}
          <div style={S({ left: (cx as number) - 26, top: 434, width: 52, height: 52, borderRadius: 14, background: col as string, textAlign: "center", font: `900 38px/52px ${DISP}`, color: BLANCO, boxShadow: "0 6px 0 #0007", transform: `scale(${1 + 0.05 * Math.sin(t * 6 + (l === "A" ? 0 : 1.5))})` })}>{l as string}</div>
          <div style={S({ left: (cx as number) - 90, top: 120, width: 180, height: 220 })}>{sobre as React.ReactNode}</div>
        </React.Fragment>
      ))}
      {/* clientes que caminan hacia cada kiosco (el barrio se mueve) */}
      {[0, 1, 2, 3].map((i) => {
        const u = ((t * 0.38 + i * 0.27) % 1);
        const cx = i % 2 ? 270 : 90, lado = i < 2 ? -1 : 1;
        const x = cx + lado * (95 - u * 70), y = 392 + (1 - u) * 26 * (i < 2 ? 1 : -0.4);
        return (
          <div key={i} style={S({ left: x - 6, top: y - 22, width: 12, height: 26, opacity: Math.min(1, u * 5, (1 - u) * 5) })}>
            <div style={S({ left: 2, top: 0, width: 8, height: 8, borderRadius: 4, background: "#e8dcc8" })} />
            <div style={S({ left: 0, top: 9, width: 12, height: 14, borderRadius: "6px 6px 3px 3px", background: ["#f2a541", "#8ec5ff", "#c792ea", "#7ee0b5"][i], transform: `translateY(${Math.abs(Math.sin(t * 9 + i)) * -2}px)` })} />
          </div>
        );
      })}
      {/* línea de la pantalla partida */}
      <div style={S({ left: 179, top: 90, width: 2, height: 420, background: "#ffffff55" })} />
    </>
  );
};

// ---------- utilería del capítulo 1 ----------
const Cuaderno: React.FC<{ t: number; a: number; pierde: number }> = ({ t, a, pierde }) => {
  if (t < a) return null;
  const k = sp(t - a, 1.06), p = clamp((t - pierde) / 0.9, 0, 1);
  return (
    <div style={S({ left: 50, top: 40 + p * 140, width: 80, height: 100, transform: `scale(${k * (1 - p * 0.5)}) rotate(${-6 + p * 70}deg)`, opacity: 1 - p })}>
      <div style={S({ inset: 0, borderRadius: 6, background: "#f4eedf", border: "3px solid #3b4652", backgroundImage: "repeating-linear-gradient(#0000 0 13px, #9bb 13px 14px)" })} />
      {["Juan 5.000", "Rosa ...", "¿Carlos?"].map((x, i) => <div key={i} style={S({ left: 8, top: 10 + i * 14, font: `400 11px "Permanent Marker", cursive`, color: "#333" })}>{x}</div>)}
      {/* hojas que se vuelan */}
      {Array.from({ length: 4 }, (_, i) => {
        const u = clamp((t - pierde - i * 0.12) / 0.8, 0, 1);
        if (u <= 0) return null;
        return <div key={i} style={S({ left: 20 + i * 10 + u * (i % 2 ? 90 : -80), top: 20 - u * 120, width: 30, height: 38, background: "#f4eedf", border: "2px solid #3b4652", transform: `rotate(${u * 300 * (i % 2 ? 1 : -1)}deg)`, opacity: 1 - u })} />;
      })}
    </div>
  );
};

const Contador: React.FC<{ t: number; a: number; texto: string; valor: string; color: string; top: number }> = ({ t, a, texto, valor, color, top }) => {
  if (t < a) return null;
  return (
    <div style={S({ left: 0, right: 0, top, textAlign: "center", transform: `scale(${sp(t - a, 1.1)})` })}>
      <span style={{ position: "relative", display: "inline-block", padding: "4px 10px 5px", borderRadius: 10, background: color, color: BLANCO, boxShadow: "0 5px 0 #0007" }}>
        <span style={{ position: "relative", display: "block", font: `900 10px ${BODY}`, letterSpacing: ".06em" }}>{texto}</span>
        <span style={{ position: "relative", display: "block", font: `900 22px ${DISP}` }}>{valor}</span>
      </span>
    </div>
  );
};

// ---------- video ----------
export const KioscoVsKiosco: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, total } = linea();
  const d = dur;

  const tMes = T.b2 - 0.05, tFian = T.b3 - 0.05, tRes = T.b4 - 0.05, tPreg = T.b5 - 0.05, tCierre = T.b6 - 0.05;
  const escena = t < tMes ? 0 : t < tFian ? 1 : t < tRes ? 2 : t < tPreg ? 3 : t < tCierre ? 4 : 5;
  const whip = (a: number) => (t >= a - 0.12 && t < a + 0.12 ? 1 - Math.abs(t - a) / 0.12 : 0);
  const w = Math.max(whip(tMes), whip(tFian), whip(tRes), whip(tPreg), whip(tCierre));

  // cámara: en "uno lo anota" se acerca a A, en "el otro sabe" a B, después abre
  const tUno = T.b3 + d("b3") * 0.22, tOtro = T.b3 + d("b3") * 0.55;
  const foco = escena === 2 ? (t < tOtro ? -1 : 1) : 0;
  const kz = escena === 2 ? ap(t, t < tOtro ? tUno - 0.2 : tOtro - 0.2, 0.35) : 0;
  const zoom = 1 + 0.18 * kz, dx = -foco * 60 * kz;
  const golpe = t < 0.35 ? 1 + 0.2 * (1 - sp(t, 1, 22, 0.55)) : 1;

  // app de B (grabación real)
  const anclas: Ancla[] = [[tOtro - 0.2, 0.3], [tOtro + 0.6, M.arriba - 0.3], [tOtro + 0.9, M.marta], [T.b3 + d("b3") + 0.2, M.marta + 1.4], [T.b3 + d("b3") + 0.9, M.cobro], [T.b4 + 1.5, M.cobro + 1]];
  const r = aGrabacion(t, anclas, M.fin);

  // contador rojo de A: fiados sin cobrar, de a $5.000
  const pasos = escena === 2 ? Math.max(0, Math.floor((t - tUno) / 0.32)) : 0;
  const sinCobrar = Math.min(15, pasos) * 5000;

  const sonidos: { en: number; sfx: string; vol?: number }[] = [
    { en: 0, sfx: "thump", vol: 0.7 }, { en: 0.03, sfx: "whoosh", vol: 0.45 }, { en: 0.6, sfx: "click", vol: 0.35 }, { en: 1.0, sfx: "click", vol: 0.35 },
    { en: tMes, sfx: "whoosh", vol: 0.5 }, ...Array.from({ length: 10 }, (_, k) => ({ en: tMes + 0.3 + k * 0.28, sfx: "hoja", vol: 0.25 })),
    { en: tMes + d("b2") * 0.5, sfx: "coins", vol: 0.4 }, { en: tMes + d("b2") * 0.75, sfx: "slam", vol: 0.5 },
    { en: tFian, sfx: "whoosh", vol: 0.5 }, { en: tUno - 0.2, sfx: "whoosh", vol: 0.4 }, { en: tUno, sfx: "birome", vol: 0.4 },
    ...Array.from({ length: 8 }, (_, k) => ({ en: tUno + 0.3 + k * 0.32, sfx: "tic", vol: 0.2 })), { en: tUno + 0.9, sfx: "papel_arrancado", vol: 0.5 },
    { en: tOtro - 0.2, sfx: "whoosh", vol: 0.45 }, { en: aVideoDe(M.marta - 0.05, anclas), sfx: "click", vol: 0.45 }, { en: aVideoDe(M.cobro - 0.2, anclas), sfx: "click", vol: 0.45 },
    { en: aVideoDe(M.cobro, anclas), sfx: "caja", vol: 0.55 },
    { en: tRes, sfx: "whoosh", vol: 0.5 }, { en: T.b4 + d("b4") * 0.12, sfx: "thump", vol: 0.5 }, { en: T.b4 + d("b4") * 0.3, sfx: "click", vol: 0.4 }, { en: T.b4 + d("b4") * 0.5, sfx: "slam", vol: 0.55 },
    ...Array.from({ length: 6 }, (_, k) => ({ en: T.b4 + d("b4") * 0.8 + k * 0.12, sfx: "coins", vol: 0.25 })),
    { en: tPreg, sfx: "whoosh", vol: 0.5 }, { en: tPreg + 0.1, sfx: "thump", vol: 0.6 }, { en: T.b5 + d("b5") * 0.55, sfx: "ding", vol: 0.45 },
    { en: tCierre, sfx: "thump", vol: 0.6 }, { en: tCierre + 0.7, sfx: "ding", vol: 0.45 },
  ];
  const archivos = getStaticFiles().map((f) => f.name);

  // lo que pasa arriba de cada kiosco
  let sobreA: React.ReactNode = null, sobreB: React.ReactNode = null;
  if (escena === 0) {
    const barra = (c: string) => (
      <div style={S({ left: 30, top: 382, width: 120 })}>
        <div style={{ position: "relative", font: `900 10px ${BODY}`, color: BLANCO, letterSpacing: ".08em", textAlign: "center" }}>VENTAS</div>
        <div style={{ position: "relative", marginTop: 4, height: 14, borderRadius: 7, background: "#ffffff22" }}><div style={S({ left: 0, top: 0, height: 14, borderRadius: 7, width: `${ap(t, 0.4, 0.8) * 100}%`, background: c })} /></div>
      </div>
    );
    sobreA = barra(AMARILLO); sobreB = barra(AMARILLO);
  } else if (escena === 1) {
    const k = clamp((t - tMes) / Math.max(1, d("b2")), 0, 1);
    const pila = (n: number, c: string) => Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => <div key={i} style={S({ left: 66, top: 170 - i * 7, width: 48, height: 9, borderRadius: "50%", background: c, border: "2px solid #7a5d00" })} />);
    sobreA = <>{pila(8 * (1 - k), AMARILLO)}{k > 0.6 ? <div style={S({ left: 70, top: 60, font: `900 54px ${DISP}`, color: ROJO, transform: `scale(${sp(t - tMes - d("b2") * 0.6, 1.2)})` })}>?</div> : null}</>;
    sobreB = <>{pila(4 + 10 * k, AMARILLO)}</>;
  } else if (escena === 2) {
    sobreA = (
      <>
        <Cuaderno t={t} a={tUno - 0.1} pierde={tUno + 0.9} />
        <Contador t={t} a={tUno + 0.3} texto="SIN COBRAR" valor={`$${sinCobrar.toLocaleString("es-AR")}`} color={ROJO} top={4} />
      </>
    );
    sobreB = t >= tOtro - 0.25 ? (
      <div style={S({ left: 90, top: 168, transform: `scale(${0.55 * sp(t - tOtro + 0.25, 1.05)})` })}>
        <Celular r={r} demo="tt-19" />
      </div>
    ) : null;
  } else if (escena === 3) {
    const kA = ap(t, T.b4 + d("b4") * 0.12, 0.8), kB = ap(t, T.b4 + d("b4") * 0.5, 0.8);
    sobreA = (
      <>
        <div style={S({ left: 50, top: 190 - 150 * kA, width: 80, height: 150 * kA, borderRadius: 8, background: ROJO })} />
        <Contador t={t} a={T.b4 + d("b4") * 0.12} texto="NO VOLVIERON" valor="$75.000" color={ROJO} top={0} />
      </>
    );
    sobreB = (
      <>
        <div style={S({ left: 50, top: 190 - 150 * kB, width: 80, height: 150 * kB, borderRadius: 8, background: VERDE })} />
        <Contador t={t} a={T.b4 + d("b4") * 0.5} texto="COBRÓ" valor="✓ SE LA QUEDA" color={VERDE} top={0} />
        {/* monedas que van a B */}
        {Array.from({ length: 6 }, (_, i) => {
          const u = clamp((t - T.b4 - d("b4") * 0.8 - i * 0.12) / 0.5, 0, 1);
          if (u <= 0 || u >= 1) return null;
          return <div key={i} style={S({ left: lerp(-120, 80, u), top: 120 - Math.sin(u * Math.PI) * 70, width: 14, height: 14, borderRadius: 7, background: AMARILLO, border: "2px solid #7a5d00" })} />;
        })}
      </>
    );
  }

  const cuerpo = escena < 4 ? (
    <div style={S({ inset: 0, transformOrigin: "180px 330px", transform: `translate(${dx + Math.sin(t * 1.1) * 7}px, ${Math.cos(t * 0.8) * 6}px) scale(${zoom * golpe * (1 + 0.035 * Math.sin(t * 0.9))}) rotate(${Math.sin(t * 0.7) * 1.2}deg)` })}>
      <EscenaIso t={t} sobreA={sobreA} sobreB={sobreB} luzA={escena === 3 ? 0.5 : 1} />
    </div>
  ) : escena === 4 ? (
    <>
      <div style={S({ inset: 0, opacity: 0.35 })}><EscenaIso t={t} /></div>
      {["A", "B"].map((l, i) => {
        const late = 1 + 0.07 * Math.sin(t * 7 + i * 2);
        return <div key={l} style={S({ left: i ? 196 : 34, top: 250, width: 130, height: 130, borderRadius: 30, background: i ? VERDE : ROJO, textAlign: "center", font: `900 96px/130px ${DISP}`, color: BLANCO, boxShadow: "0 10px 0 #0008", transform: `scale(${sp(t - tPreg - i * 0.15, 1.1) * late})` })}>{l}</div>;
      })}
    </>
  ) : (
    <>
      <div style={S({ inset: 0, opacity: 0.3 })}><EscenaIso t={t} /></div>
      <CierreTT t={t} a={tCierre} acento={AMARILLO} extra={<Golpe t={t} a={tCierre + 1.1} top={230} size={22} fondo={BLANCO} color={TINTA}>PRÓXIMO CAPÍTULO: LOS VENCIDOS</Golpe>} />
    </>
  );

  // textos grandes (máximo 2 a la vez)
  const textos = (
    <>
      {escena === 0 ? <>
        <Golpe t={t} a={-0.2} top={22} size={18} fondo={AMARILLO} color={TINTA}>KIOSCO VS. KIOSCO</Golpe>
        <Golpe t={t} a={-0.1} top={54} size={34} color={BLANCO}>DOS KIOSCOS<br /><span style={{ position: "static", color: AMARILLO }}>MISMAS VENTAS</span></Golpe>
      </> : null}
      {escena === 1 ? <>
        <Golpe t={t} a={tMes} top={24} size={30} color={BLANCO}>A FIN DE MES<br />UNO TIENE PLATA…</Golpe>
        <Golpe t={t} a={tMes + d("b2") * 0.62} top={520} size={26} fondo={AMARILLO} color={TINTA}>CAPÍTULO 1: EL FIADO</Golpe>
      </> : null}
      {escena === 2 ? <Golpe t={t} a={tFian} top={24} size={36} color={BLANCO}>LOS DOS <span style={{ position: "static", color: AMARILLO }}>FÍAN</span></Golpe> : null}
      {escena === 2 && t >= tUno ? <Golpe t={t} a={tUno} hasta={tOtro - 0.05} top={520} size={22} fondo={ROJO} color={BLANCO}>A: CUADERNO</Golpe> : null}
      {escena === 2 && t >= tOtro ? <Golpe t={t} a={tOtro} top={520} size={20} fondo={VERDE} color={BLANCO}>B: SABE QUIÉN LE DEBE Y CUÁNTO</Golpe> : null}
      {escena === 3 ? <>
        <Golpe t={t} a={tRes} top={24} size={24} color={BLANCO}>SI FIÁS $5.000 POR DÍA<br /><span style={{ position: "static", color: AMARILLO }}>Y NO COBRÁS LA MITAD</span></Golpe>
        <Golpe t={t} a={T.b4 + d("b4") * 0.3} top={520} size={20} fondo={BLANCO} color={TINTA}>$5.000 × 30 DÍAS ÷ 2 = $75.000</Golpe>
      </> : null}
      {escena === 4 ? <>
        <Golpe t={t} a={tPreg} top={60} size={44} color={BLANCO}>¿CUÁL<br /><span style={{ position: "static", color: AMARILLO }}>SOS VOS?</span></Golpe>
        <Golpe t={t} a={T.b5 + d("b5") * 0.5} top={430} size={30} fondo={AMARILLO} color={TINTA}>COMENTÁ A o B</Golpe>
      </> : null}
    </>
  );

  return (
    <AbsoluteFill style={{ background: CIELO2 }}>
      <style>{`.st *{box-sizing:border-box} .st{font-family:${BODY}}`}</style>
      <div className="st" style={{ position: "absolute", left: 0, top: 0, width: 360, height: 640, transform: "scale(3)", transformOrigin: "0 0", overflow: "hidden" }}>
        <div style={S({ inset: 0, background: `radial-gradient(90% 70% at 50% 40%, ${CIELO}, ${CIELO2})` })} />
        <div style={S({ left: 0, top: 0, width: 180, height: 640, background: `${ROJO}14` })} />
        <div style={S({ left: 180, top: 0, width: 180, height: 640, background: `${VERDE}14` })} />
        <div style={S({ inset: 0, transform: `translateX(${w * 40}px)`, filter: w > 0.05 ? `blur(${w * 7}px)` : undefined })}>{cuerpo}</div>
        {textos}
      </div>
      {OBJ.map(([id]) => archivos.includes(`voces/tt-19/${id}.mp3`) ? (
        <Sequence key={id} from={Math.round(T[id] * fps)} durationInFrames={Math.round(9 * fps)} layout="none"><Html5Audio src={staticFile(`voces/tt-19/${id}.mp3`)} /></Sequence>
      ) : null)}
      <Pulso fps={fps} fin={total} silencios={[]} vol={0.09} />
      {sonidos.filter((s) => s.en >= 0).map((s, k) => (
        <Sequence key={k} from={Math.max(0, Math.round(s.en * fps))} durationInFrames={Math.round(3 * fps)} layout="none"><Html5Audio src={staticFile(`sfx/${s.sfx}.wav`)} volume={s.vol ?? 0.4} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
