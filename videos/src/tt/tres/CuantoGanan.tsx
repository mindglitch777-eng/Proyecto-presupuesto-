import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../../public/voces/tt-23/dialogo.json";
import { clamp } from "../../lib/anim";
import { BODY, DISP } from "../../lib/fuentes";
import { guionSchema } from "../../lib/guion";
import type { VideoProps } from "../../Video";
import { Marco, temblor } from "../../v6/comun";
import { entra, sp } from "../../v8/comun";
import { aGrabacion } from "../../fb/DemoFB";
import { Pulso, Voces, lineaDeVoz } from "../motion";
import { Chip, Golpe, Mundo, S, Subtitulo, Tel, camara, ip, latigo, lerp, rnd } from "../MiBarrio";
import { Gota, Nora, O, Ruben, Tito } from "./personajes";
import { Pj } from "./TresKiosqueros";
import { Elba, Fachada, Papelito } from "./Carteles";

// TT-23 "Le preguntamos a 3 kiosqueros cuánto ganan… y no supieron" (10/12/2026). H3 de guiones/TT-HUMOR-10-VIRALES.md
// (referencia #3: entrevistas callejeras). Encuesta de TV: Rubén ("un montón… creo"), Tito (se le acaban los dedos y se desmaya),
// Nora ("hoy, veinticuatro mil": pantalla real tt-18). Guion: guiones/TT-23-CUANTO-GANAN.md. Voces: guiones/dialogos/tt-23.json.

const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9", "f10"];
const AIRE: Record<string, number> = { f1: 0.15, f2: 0.12, f3: 0.2, f4: 0.12, f5: 0.45, f6: 0.12, f7: 0.5, f8: 0.1, f9: 0.2, f10: 0.1 };
const linea = () => lineaDeVoz(FR, IDS, AIRE, 0.2);
export const durTT23 = () => linea().fin + 1.2;
const g = guionSchema.parse({ id: "tt-23", titulo: "Cuánto ganan 3 kiosqueros", duracionSeg: 40, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const TXT: Record<string, string> = {
  f1: "¡Salimos a la calle a preguntarle a tres kiosqueros cuánto ganan por día!",
  f2: "Primero Rubén: ¿cuánto ganás por día?",
  f3: "¡Un montón!… creo… ¿cuenta lo que me deben?",
  f4: "Segundo Tito: ¿cuánto ganás por día?",
  f5: "A ver… vendí ciento veinte, menos el preventista, menos la luz, menos… ¿me prestás los dedos?",
  f6: "Y la tercera nos dejó mudos… Nora, ¿cuánto ganaste hoy?",
  f7: "Hoy, veinticuatro mil.",
  f8: "¿Y cómo sabés?",
  f9: "Se lo digo al celular cuando cierro: veinte segundos.",
  f10: "Mandáselo al kiosquero que contesta un montón… ¿vos sabrías contestar?",
};

const ROJO = "#E5262F", VERDE = "#16C172", AMARILLO = "#FFE21A", BLANCO = "#fff", AZUL = "#2F6FD6";

// ---------- piezas ----------
/** Micrófono de notero con peluche. El extremo de abajo está en (0, 0); apunta hacia arriba-izquierda. */
const Microfono: React.FC<{ rot?: number; s?: number }> = ({ rot = -35, s = 1 }) => (
  <div style={S({ left: 0, top: 0, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: "0 0" })}>
    <div style={S({ left: -9, top: -150, width: 18, height: 150, borderRadius: 6, background: "linear-gradient(90deg,#1b1d26,#4a4f63,#1b1d26)", border: `3px solid ${O}` })} />
    <div style={S({ left: -22, top: -124, width: 44, height: 30, borderRadius: 4, background: ROJO, border: `3px solid ${O}`, font: `900 9px/24px ${BODY}`, color: BLANCO, textAlign: "center" })}>EN VIVO</div>
    <div style={S({ left: -34, top: -206, width: 68, height: 68, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #9aa0b4, #3c4050)", border: `3px solid ${O}` })} />
    {Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2;
      return <div key={i} style={S({ left: Math.cos(a) * 34 - 2, top: -172 + Math.sin(a) * 34 - 6, width: 4, height: 12, borderRadius: 2, background: "#5b6074", transform: `rotate(${(a * 180) / Math.PI + 90}deg)` })} />;
    })}
  </div>
);

/** Zócalo de TV con nombre y descripción. */
const Zocalo: React.FC<{ t: number; desde: number; nombre: string; sub: string; color?: string }> = ({ t, desde, nombre, sub, color = ROJO }) => {
  if (t < desde) return null;
  const k = entra((t - desde) / 0.3);
  return (
    <div style={S({ left: -260 + k * 272, top: 392, width: 250 })}>
      <div style={S({ left: 0, top: 0, padding: "4px 12px", background: color, border: `3px solid ${O}`, font: `900 22px ${DISP}`, color: BLANCO, whiteSpace: "nowrap" })}>{nombre}</div>
      <div style={S({ left: 8, top: 38, padding: "3px 10px", background: BLANCO, border: `3px solid ${O}`, font: `800 13px ${BODY}`, color: O, whiteSpace: "nowrap" })}>{sub}</div>
    </div>
  );
};

/** Los 3 casilleros de respuestas (el misterio de todo el video). */
const Respuestas: React.FC<{ t: number; r: { en: number; txt: string; color: string }[] }> = ({ t, r }) => (
  <div style={S({ left: 0, right: 0, top: 116, height: 56 })}>
    {["RUBÉN", "TITO", "NORA"].map((n, i) => {
      const x = 180 + (i - 1) * 112, lista = t >= r[i].en;
      return (
        <div key={n} style={S({ left: x - 52, top: 0, width: 104, height: 52 })}>
          <div style={S({ left: 0, right: 0, top: 0, height: 16, background: O, borderRadius: "8px 8px 0 0", font: `900 11px/16px ${BODY}`, color: BLANCO, textAlign: "center" })}>{n}</div>
          <div style={S({ left: 0, right: 0, top: 16, height: 34, background: lista ? r[i].color : BLANCO, border: `3px solid ${O}`, borderRadius: "0 0 8px 8px", boxShadow: "0 4px 0 #0007", font: `900 ${lista && r[i].txt.length > 7 ? 12.5 : 20}px/28px ${DISP}`, color: lista && r[i].color !== AMARILLO ? BLANCO : O, textAlign: "center", transform: `scale(${lista ? sp(t - r[i].en, 1.25, 20, 0.4) : 1 + 0.05 * Math.sin(t * 6 + i)})` })}>
            {lista ? r[i].txt : "?"}
          </div>
        </div>
      );
    })}
  </div>
);

function tramoSub(t: number, T: Record<string, number>, d: (id: string) => number) {
  for (const id of IDS) {
    const a = T[id], dd = d(id);
    if (t < a - 0.05 || t > a + dd + 0.15) continue;
    const pal = TXT[id].split(" ");
    const grupos: string[] = [];
    let cur: string[] = [];
    pal.forEach((p) => { cur.push(p); if (cur.length >= 4 || /[.?!…,:]$/.test(p)) { grupos.push(cur.join(" ")); cur = []; } });
    if (cur.length) grupos.push(cur.join(" "));
    const total = grupos.reduce((s, x) => s + x.length + 3, 0);
    let c = a;
    for (const gr of grupos) {
      const dg = (dd * (gr.length + 3)) / total;
      if (t < c + dg || gr === grupos[grupos.length - 1]) return { texto: gr, desde: c };
      c += dg;
    }
  }
  return null;
}

export const CuantoGanan: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, fin, d } = linea();
  const total = fin + 1.2;
  const A = IDS.map((id) => T[id] - 0.1);
  const [, a2, a3, a4, a5, a6, a7, a8, a9, a10] = A;
  const D = (n: number) => d(`f${n}`);
  const loop = total - 0.75;
  const escena = t >= loop ? 11 : A.reduce((e, a, i) => (t >= a ? i + 1 : e), 1);
  const sonidos: { en: number; sfx: string; vol?: number }[] = [];
  const golpes: [number, number][] = [];
  let capa: React.ReactNode = null;
  let textos: React.ReactNode = null;
  let subTop = 470;
  let tablero = true;

  const rRuben = a3 + D(3) * 0.22, rTito = a5 + D(5) + 0.15, rNora = a7 + 0.25;
  const resp = [
    { en: rRuben, txt: "¿UN MONTÓN?", color: AMARILLO },
    { en: rTito, txt: "ERROR", color: ROJO },
    { en: rNora, txt: "$24.000", color: VERDE },
  ];
  sonidos.push({ en: rRuben, sfx: "ding", vol: 0.35 }, { en: rTito, sfx: "glitch", vol: 0.5 }, { en: rNora, sfx: "ding", vol: 0.55 }, { en: rNora + 0.05, sfx: "coins", vol: 0.35 });

  const quien = (q: "ruben" | "tito" | "nora", expr: string, rot = 0) => (
    <Pj x={110} y={300} w={150} rot={rot}>
      {q === "ruben" ? <Ruben expr={expr as "feliz"} t={t} /> : q === "tito" ? <Tito expr={expr as "manija"} t={t} cajas={false} /> : <Nora expr={expr as "calma"} t={t} />}
    </Pj>
  );
  const kiosco = (q: "ruben" | "tito" | "nora", expr: string, rot = 0) => (
    <Fachada t={t} ruben={quien(q, expr, rot)} toldo={q === "ruben" ? ROJO : q === "tito" ? AZUL : "#16794A"} pared={q === "ruben" ? "#F3E6CF" : q === "tito" ? "#E2ECF6" : "#E6F2E4"} />
  );
  /** Micrófono que entra desde la derecha hasta la cara (cara ≈ (120, 300) del mundo). */
  const mic = (desde: number, cae = -1) => {
    const k = entra((t - desde) / 0.25);
    const caida = cae >= 0 && t >= cae ? clamp((t - cae) / 0.45, 0, 1) : 0;
    return (
      <div style={S({ left: lerp(560, 305, k) + caida * 40, top: lerp(600, 505, k) + caida * caida * 260 + Math.sin(t * 7) * 3 })}>
        <Microfono rot={-38 + caida * 120 + Math.sin(t * 5) * 2} />
      </div>
    );
  };
  const enVivo = (
    <div style={S({ left: 14, top: 186, padding: "3px 9px", borderRadius: 6, background: "#000a", font: `900 13px ${BODY}`, color: BLANCO })}>
      <span style={{ position: "static", color: ROJO, opacity: Math.sin(t * 8) > 0 ? 1 : 0.3 }}>●</span> EN VIVO
    </div>
  );

  // ===== 1 · GANCHO: micrófono en la cara de Rubén =====
  sonidos.push({ en: 0, sfx: "slam", vol: 0.8 }, { en: 0.02, sfx: "whoosh", vol: 0.6 }, { en: 0.15, sfx: "thump", vol: 0.5 }, { en: a2 - 0.35, sfx: "whoosh", vol: 0.4 });
  golpes.push([0.01, 12]);
  if (escena === 1) {
    const c = camara(t, [{ t: -9, x: 140, y: 330, z: 1.7, r: -5 }, { t: 0.3, x: 150, y: 340, z: 1.35, r: 0, d: 0.4 }, { t: a2 - 0.3, x: 175, y: 345, z: 1.0, r: 0, d: 0.5 }]);
    capa = (
      <Mundo c={c}>
        {kiosco("ruben", t < 0.6 ? "shock" : "feliz", Math.sin(t * 30) * (t < 0.6 ? 3 : 0))}
        {mic(-0.25)}
      </Mundo>
    );
    textos = <Golpe t={t} desde={-0.1} texto={<>¿CUÁNTO GANÁS<br />POR DÍA?</>} top={20} size={40} color={AMARILLO} sombra={O} />;
  }

  // ===== 2-3 · Rubén: "un montón… creo… ¿cuenta lo que me deben?" =====
  const abre3 = a3 + D(3) * 0.6;
  sonidos.push({ en: a3 + 0.3, sfx: "tic", vol: 0.3 }, { en: a3 + 0.6, sfx: "tic", vol: 0.3 }, { en: abre3, sfx: "papel_arrancado", vol: 0.5 }, ...Array.from({ length: 8 }, (_, i) => ({ en: abre3 + 0.1 + i * 0.12, sfx: "papel", vol: 0.3 })), { en: abre3 + 0.9, sfx: "thump", vol: 0.5 });
  golpes.push([abre3 + 0.9, 7]);
  if (escena === 2 || escena === 3) {
    const c = escena === 2
      ? camara(t, [{ t: -9, x: 175, y: 345, z: 1.0, r: 0 }, { t: a2 + D(2) * 0.6, x: 150, y: 330, z: 1.2, r: 0, d: D(2) * 0.5 }])
      : camara(t, [{ t: -9, x: 150, y: 330, z: 1.2, r: 0 }, { t: a3 + 0.3, x: 130, y: 300, z: 1.5, r: -3, d: 0.3 }, { t: abre3, x: 170, y: 340, z: 1.0, r: 2, d: 0.3 }]);
    const avalancha = escena === 3 ? ip(t, abre3, abre3 + 1.2) : 0;
    capa = (
      <Mundo c={c}>
        {kiosco("ruben", t >= abre3 ? "shock" : "feliz", Math.sin(t * 4) * 3)}
        {escena === 3 && t < abre3 && (
          <div style={S({ left: 150, top: 160, width: 120, height: 80, borderRadius: "50%", background: BLANCO, border: `4px solid ${O}`, transform: `scale(${sp(t - a3, 1.15)})`, font: `900 34px/72px ${DISP}`, color: VERDE, textAlign: "center" })}>
            <span style={{ position: "relative", display: "inline-block", transform: `rotate(${t * 400}deg)` }}>$</span> <span style={{ position: "relative", color: O }}>?</span> <span style={{ position: "relative", display: "inline-block", transform: `rotate(${-t * 300}deg)` }}>$</span>
            <div style={S({ left: 10, top: 84, width: 16, height: 16, borderRadius: "50%", background: BLANCO, border: `3px solid ${O}` })} />
          </div>
        )}
        {avalancha > 0 && Array.from({ length: 42 }, (_, i) => {
          const q = clamp(avalancha * 1.6 - rnd(i) * 0.6, 0, 1);
          const x = 30 + rnd(i + 7) * 180, piso = 400 - Math.floor(i / 7) * 22;
          return <div key={i} style={S({ left: x + (1 - q) * (rnd(i + 2) - 0.5) * 120, top: lerp(370 - rnd(i + 3) * 200, piso, q * q) })}><Papelito rot={rnd(i) * 360 + (1 - q) * 300} /></div>;
        })}
        {mic(escena === 2 ? a2 : -9)}
      </Mundo>
    );
    textos = <Zocalo t={t} desde={a2 + 0.2} nombre="RUBÉN" sub="30 AÑOS DE KIOSCO" />;
  }

  // ===== 4-5 · Tito: se le acaban los dedos y se desmaya =====
  const zap = a5 + D(5) * 0.5, elba = a5 + D(5) * 0.8, cae5 = a5 + D(5) + 0.05;
  sonidos.push({ en: a4 - 0.05, sfx: "whoosh", vol: 0.55 }, ...Array.from({ length: 6 }, (_, i) => ({ en: a5 + 0.4 + i * (D(5) * 0.08), sfx: "tic", vol: 0.3 })), { en: zap, sfx: "whoosh", vol: 0.4 }, { en: zap + 0.1, sfx: "thump", vol: 0.35 }, { en: elba, sfx: "click", vol: 0.4 }, { en: cae5, sfx: "slam", vol: 0.7 });
  golpes.push([a4 + 0.05, 5], [cae5 + 0.15, 10]);
  if (escena === 4 || escena === 5) {
    const desm = ip(t, cae5, cae5 + 0.35);
    const c = escena === 4
      ? camara(t, [...latigo(a4, 175, 345, 1.0), { t: a4 + D(4) * 0.7, x: 150, y: 330, z: 1.2, r: 0, d: 0.5 }])
      : camara(t, [{ t: -9, x: 150, y: 330, z: 1.2, r: 0 }, { t: a5 + D(5) * 0.45, x: 160, y: 330, z: 1.45, r: 3, d: D(5) * 0.4 }, { t: elba, x: 190, y: 380, z: 1.0, r: 0, d: 0.3 }, { t: cae5, x: 150, y: 350, z: 1.25, r: -6, d: 0.2 }]);
    const cuenta = ["120.000", "− PREVENTISTA", "− LUZ", "− ¿?", "− ¿¿??"];
    capa = (
      <Mundo c={c}>
        <Fachada t={t} toldo={AZUL} pared="#E2ECF6" ruben={
          <div style={S({ left: 0, top: 0, transform: `translateY(${desm * 200}px) rotate(${desm * -80}deg)`, transformOrigin: "110px 300px" })}>
            <Pj x={110} y={300} w={150} rot={escena === 5 ? Math.sin(t * 25) * 3 : 0}><Tito expr={escena === 5 ? "panico" : "manija"} t={t} cajas={false} /></Pj>
          </div>
        } />
        {escena === 5 && cuenta.map((x, i) => {
          const en = a5 + 0.3 + i * D(5) * 0.13;
          if (t < en) return null;
          return <div key={i} style={S({ left: 200 + (i % 2) * 20 - 40, top: 200 + i * 26, padding: "2px 8px", borderRadius: 6, background: i ? "#FFE0E0" : BLANCO, border: `3px solid ${O}`, font: `900 16px ${DISP}`, color: i ? ROJO : O, transform: `scale(${sp(t - en, 1.2)}) rotate(${Math.sin(t * 8 + i) * 4}deg)`, whiteSpace: "nowrap" })}>{x}</div>;
        })}
        {escena === 5 && t >= a5 + 0.3 && t < cae5 && [0, 1].map((i) => (
          <div key={i} style={S({ left: 60 + i * 80, top: 240 + Math.sin(t * 12 + i) * 6, font: "34px sans-serif", transform: `rotate(${Math.sin(t * 10 + i) * 20}deg)` })}>{["✋", "🖐"][i]}</div>
        ))}
        {escena === 5 && t >= zap && [0, 1].map((i) => {
          const q = clamp((t - zap - i * 0.1) / 0.8, 0, 1);
          return <div key={i} style={S({ left: 100 + i * 30 + q * (i ? 160 : -140), top: 380 - Math.sin(q * Math.PI) * 200 + q * 60, width: 40, height: 20, borderRadius: "50% 50% 30% 30%", background: "#5A3A22", border: `3px solid ${O}`, transform: `rotate(${q * 720}deg)` })} />;
        })}
        {escena === 5 && t >= elba && <div style={S({ left: lerp(420, 280, entra((t - elba) / 0.4)), top: 600 })}><Elba w={100} t={t} paso={t * 10} /></div>}
        {escena === 5 && t >= elba && <div style={S({ left: 230, top: 470, font: "30px sans-serif", transform: `rotate(${-20 + Math.sin(t * 9) * 10}deg)` })}>🖐</div>}
        {escena === 5 && t >= a5 + D(5) * 0.4 && <svg width={360} height={640} viewBox="0 0 360 640" style={{ left: 0, top: 0, overflow: "visible" }}>{[0, 1, 2].map((k) => <Gota key={k} x={60 + k * 50} y={250 + ((t * 80 + k * 30) % 60)} s={0.9} />)}</svg>}
        {escena === 5 && t >= a5 + D(5) * 0.7 && [0, 1, 2].map((k) => {
          const q = ((t * 0.9 + k / 3) % 1);
          return <div key={k} style={S({ left: 100 + k * 18 + Math.sin(t * 5 + k) * 6, top: 240 - q * 70, width: 18, height: 18, borderRadius: "50%", background: "#bbb", opacity: (1 - q) * 0.8 })} />;
        })}
        {mic(escena === 4 ? a4 + 0.25 : -9)}
      </Mundo>
    );
    textos = <Zocalo t={t} desde={a4 + 0.3} nombre="TITO" sub="LE COMPRA TODO AL PREVENTISTA" color={AZUL} />;
  }

  // ===== 6-8 · Nora: "Hoy, veinticuatro mil." (se cae el micrófono) =====
  const caeMic = a7 + D(7) * 0.85;
  sonidos.push({ en: a6 - 0.05, sfx: "whoosh", vol: 0.55 }, { en: a6 + 0.1, sfx: "riser", vol: 0.35 }, { en: caeMic + 0.4, sfx: "thump", vol: 0.7 }, { en: caeMic + 0.42, sfx: "metal", vol: 0.4 }, { en: a8, sfx: "whoosh", vol: 0.3 });
  golpes.push([a6 + 0.05, 4], [caeMic + 0.4, 6]);
  if (escena >= 6 && escena <= 8) {
    const c = escena === 6
      ? camara(t, [...latigo(a6, 175, 345, 1.0, -1), { t: a6 + D(6), x: 140, y: 320, z: 1.45, r: 0, d: D(6) * 0.8 }])
      : escena === 7
        ? camara(t, [{ t: -9, x: 140, y: 320, z: 1.45, r: 0 }, { t: a7 + 0.1, x: 130, y: 310, z: 1.7, r: 0, d: 0.15 }, { t: caeMic, x: 175, y: 360, z: 1.05, r: 0, d: 0.35 }])
        : camara(t, [{ t: -9, x: 175, y: 360, z: 1.05, r: 0 }, { t: a8 + 0.2, x: 160, y: 340, z: 1.2, r: 0, d: 0.5 }]);
    capa = (
      <Mundo c={c}>
        {kiosco("nora", escena >= 7 && t >= a7 + 0.2 ? "gana" : "calma")}
        {escena === 6 && mic(a6 + D(6) * 0.5)}
        {escena === 7 && mic(-9, caeMic)}
        {escena === 8 && (
          <div style={S({ left: 0, top: 0, transform: `translate(${Math.sin(t * 40) * 3}px, ${(1 - entra((t - a8) / 0.4)) * 200}px)` })}>{mic(-9)}</div>
        )}
      </Mundo>
    );
    textos = (
      <>
        {escena === 6 && (
          <div style={S({ left: 0, right: 0, top: 186, height: 30, background: ROJO, borderTop: `3px solid ${O}`, borderBottom: `3px solid ${O}`, overflow: "hidden" })}>
            <div style={S({ left: 360 - ((t - a6) * 140) % 720, top: 0, font: `900 18px/24px ${DISP}`, color: BLANCO, whiteSpace: "nowrap" })}>ÚLTIMO MOMENTO · ÚLTIMO MOMENTO · ÚLTIMO MOMENTO</div>
          </div>
        )}
        {escena === 6 && <Zocalo t={t} desde={a6 + D(6) * 0.5} nombre="NORA" sub="LA DEL KIOSCO DE LA ESQUINA" color={VERDE} />}
        {escena === 7 && <Golpe t={t} desde={a7 + 0.25} texto="$24.000" top={196} size={64} color={VERDE} sombra={O} rot={-3} />}
      </>
    );
  }

  // ===== 9 · "Se lo digo al celular cuando cierro": pantalla real =====
  const res9 = a9 + D(9) * 0.8;
  sonidos.push({ en: a9 - 0.05, sfx: "whoosh", vol: 0.55 }, { en: a9 + 0.1, sfx: "thump", vol: 0.4 }, { en: res9, sfx: "ding", vol: 0.55 });
  golpes.push([res9, 4]);
  if (escena === 9) {
    const r = aGrabacion(t, [[a9, 0.9], [a9 + D(9) * 0.3, 2.0], [res9, 6.35]], 12.1);
    const c = camara(t, [{ t: -9, x: 180, y: 380, z: 1.3, r: 5 }, { t: a9 + 0.3, x: 180, y: 360, z: 1.0, r: 0, d: 0.35 }, { t: res9, x: 180, y: 380, z: 1.12, r: 0, d: 0.3 }]);
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "radial-gradient(circle at 50% 55%, #1d6b45, #06180f)" })} />
        <div style={S({ left: 180, top: 370 })}><Tel src="tomas/tt-18/app.mp4" r={r} w={160} alto={616 / 360} barra /></div>
      </Mundo>
    );
    subTop = 530;
  }

  // ===== 10 · CTA: Rubén y Tito miran el celular de Nora · comentá KIOSCO =====
  const cta = a10 + D(10) * 0.55;
  sonidos.push({ en: a10 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: cta, sfx: "ding", vol: 0.5 }, ...Array.from({ length: 6 }, (_, i) => ({ en: cta + 0.12 + i * 0.07, sfx: "tic", vol: 0.25 })), { en: loop - 0.05, sfx: "whoosh", vol: 0.55 }, { en: loop, sfx: "slam", vol: 0.6 });
  golpes.push([loop, 8]);
  if (escena === 10) {
    const c = camara(t, [...latigo(a10, 180, 360, 1.0), { t: a10 + 0.4, x: 180, y: 370, z: 1.05, r: 0, d: 3 }]);
    const tipeo = "KIOSCO".slice(0, Math.floor(clamp((t - cta - 0.1) / 0.42, 0, 1) * 6));
    capa = (
      <Mundo c={c}>
        {kiosco("nora", "gana")}
        <Pj x={70} y={660} w={170} rot={Math.sin(t * 4) * 3}><Ruben expr="shock" t={t} /></Pj>
        <Pj x={290} y={660} w={170} rot={Math.sin(t * 4 + 1) * 3}><Tito expr="panico" t={t} cajas={false} /></Pj>
      </Mundo>
    );
    tablero = t < cta;
    textos = (
      <>
        {t >= cta && (
          <div style={S({ left: 30, right: 30, top: 40, height: 60, borderRadius: 30, background: BLANCO, border: `3px solid ${O}`, transform: `scale(${sp(t - cta, 1.1)})`, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", boxShadow: "0 8px 0 #0006" })}>
            <span style={{ position: "relative", font: `600 18px ${BODY}`, color: "#888" }}>Comentá:</span>
            <span style={{ position: "relative", font: `900 30px ${DISP}`, color: O }}>{tipeo}<span style={{ position: "relative", opacity: Math.sin(t * 12) > 0 ? 1 : 0, color: "#FE2C55" }}>|</span></span>
          </div>
        )}
        <Chip t={t} desde={a10 + D(10) + 0.1} hasta={999} texto="7 días gratis · $12.900 por mes" top={116} fondo={VERDE} color={BLANCO} size={17} />
      </>
    );
  }

  // ===== 11 · Loop: igual que el cuadro 0 =====
  if (escena === 11) {
    const c = camara(t, [{ t: -9, x: 140, y: 330, z: 1.7, r: -5 }]);
    capa = <Mundo c={c}>{kiosco("ruben", "shock")}{mic(-9)}</Mundo>;
    textos = <Golpe t={t} desde={loop} texto={<>¿CUÁNTO GANÁS<br />POR DÍA?</>} top={20} size={40} color={AMARILLO} sombra={O} />;
  }

  const tramo = tramoSub(t, T, d);
  const fondo = (
    <>
      {capa}
      {escena !== 9 && escena !== 11 && enVivo}
      {tablero && escena !== 11 && <Respuestas t={t} r={escena === 11 ? [{ en: 999, txt: "", color: "" }, { en: 999, txt: "", color: "" }, { en: 999, txt: "", color: "" }] : resp} />}
      {escena === 11 && <Respuestas t={t} r={[{ en: 999, txt: "", color: BLANCO }, { en: 999, txt: "", color: BLANCO }, { en: 999, txt: "", color: BLANCO }]} />}
      {textos}
      <Subtitulo t={t} tramo={tramo} top={subTop} />
      <div style={S({ inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, #0008 100%)" })} />
      {[0.01, a2, a4, a6, a9, a10, loop].map((x, k) => (t >= x && t < x + 0.14 ? <div key={k} style={S({ inset: 0, background: "#fff", opacity: (k === 0 ? 0.7 : 0.4) * (1 - (t - x) / 0.14) })} /> : null))}
    </>
  );
  const hs = temblor(t, golpes);
  return (
    <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos.filter((s) => s.en >= 0 && s.en < total)} ocultos={[]} fondo={fondo} frente={null}
      sobre={<><Voces carpeta="tt-23" T={T} ids={IDS} fps={fps} /><Pulso fps={fps} fin={total} silencios={[[a7 - 0.2, a7 + D(7) + 0.3]]} vol={0.1} /></>} />
  );
};
