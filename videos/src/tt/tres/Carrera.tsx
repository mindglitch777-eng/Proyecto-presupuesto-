import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../../public/voces/tt-29/dialogo.json";
import { clamp } from "../../lib/anim";
import { BODY, DISP } from "../../lib/fuentes";
import { guionSchema } from "../../lib/guion";
import type { VideoProps } from "../../Video";
import { Marco, temblor } from "../../v6/comun";
import { entra, sp } from "../../v8/comun";
import { aGrabacion } from "../../fb/DemoFB";
import { Pulso, Voces, lineaDeVoz } from "../motion";
import { Chip, Golpe, IconoWA, Mundo, S, Subtitulo, Tel, camara, ip, latigo, lerp, rnd } from "../MiBarrio";
import { Gota, Nora, O, Ruben } from "./personajes";
import { Pj } from "./TresKiosqueros";
import { Impacto, Rayas, SOMBRA, rebote } from "./Alquiler";

// TT-29 "El cierre de caja más rápido del mundo" (12/12/2026). V3 de guiones/TT-IDEAS-VENTA.md: video para vender (rompe "no tengo tiempo").
// Carrera relatada como una final: Rubén con cuaderno y calculadora contra Nora que le dicta al celular (pantalla real tt-18: $24.000).
// Pantalla partida que se mueve hacia quien habla, con los dos cronómetros siempre a la vista en la franja del medio.
// Guion: guiones/TT-29-CIERRE-MAS-RAPIDO.md. Voces: guiones/dialogos/tt-29.json.

const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7"];
const AIRE: Record<string, number> = { f1: 0.1, f2: 0.15, f3: 0.2, f4: 0.15, f5: 0.15, f6: 0.2, f7: 0.15 };
const linea = () => lineaDeVoz(FR, IDS, AIRE, 0.2);
export const durTT29 = () => linea().fin + 1.2;
const g = guionSchema.parse({ id: "tt-29", titulo: "El cierre de caja más rápido del mundo", duracionSeg: 30, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const TXT: Record<string, string> = {
  f1: "¡Carrera de cierre de caja: Rubén con cuaderno y calculadora, contra Nora con el celular!",
  f2: "Ciento veinte… menos cuarenta… ¿y la luz? ¿Dónde anoté la luz?",
  f3: "Vendí 120 mil, le pagué 40 al proveedor.",
  f4: "¡Diez segundos y ya sabe cuánto ganó hoy: veinticuatro mil!",
  f5: "¡Pará, pará! ¡Se me terminó la birome!",
  f6: "Yo no anoto nada: le hablo, y la cuenta la hace la app.",
  f7: "¿Cuánto tardás vos en cerrar la caja? Escribime por WhatsApp y probala gratis.",
};

const ROJO = "#E5262F", VERDE = "#16C172", AMARILLO = "#FFE21A", BLANCO = "#fff", WA = "#25D366", TELEFONO = "3756 43-2246";

export function tramoGenerico(t: number, T: Record<string, number>, d: (id: string) => number, ids: string[], txt: Record<string, string>) {
  for (const id of ids) {
    const a = T[id], dd = d(id);
    if (t < a - 0.05 || t > a + dd + 0.15) continue;
    const pal = txt[id].split(" ");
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

/** Barra verde de WhatsApp con el número (anuncio). */
export const BarraWA: React.FC<{ t: number; desde: number; top?: number }> = ({ t, desde, top = 470 }) =>
  t < desde ? null : (
    <div style={S({ left: 30, right: 30, top, height: 54, borderRadius: 27, background: WA, border: `3px solid ${O}`, boxShadow: "0 6px 0 #0a6b32", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, transform: `scale(${sp(t - desde, 1.12)}) rotate(${Math.sin(t * 5) * 1.2}deg)` })}>
      <div style={{ position: "relative" }}><IconoWA size={32} /></div>
      <span style={{ position: "relative", font: `900 24px ${DISP}`, color: BLANCO, letterSpacing: "0.01em" }}>{TELEFONO}</span>
    </div>
  );

/** Calculadora vieja que echa humo. */
const Calculadora: React.FC<{ t: number; humo: number; pantalla: string }> = ({ t, humo, pantalla }) => (
  <div style={S({ left: -45, top: -62, width: 90, height: 124, transform: `rotate(${8 + Math.sin(t * 30) * humo * 4}deg)`, filter: SOMBRA })}>
    <div style={S({ inset: 0, borderRadius: 12, background: "#5b6070", border: `4px solid ${O}` })} />
    <div style={S({ left: 9, right: 9, top: 9, height: 30, borderRadius: 5, background: "#B9D7A8", border: `3px solid ${O}`, font: `700 15px/24px ui-monospace, monospace`, color: "#24341c", textAlign: "right", padding: "0 4px", overflow: "hidden", whiteSpace: "nowrap" })}>{pantalla}</div>
    {Array.from({ length: 12 }, (_, i) => (
      <div key={i} style={S({ left: 10 + (i % 3) * 25, top: 48 + Math.floor(i / 3) * 18, width: 19, height: 13, borderRadius: 4, background: i === 11 ? "#F5A524" : "#e9e9ef", border: `2px solid ${O}` })} />
    ))}
    {humo > 0 && Array.from({ length: 5 }, (_, i) => {
      const q = (t * 1.4 + i / 5) % 1;
      return <div key={i} style={S({ left: 30 + Math.sin(q * 6 + i) * 18, top: -10 - q * 90, width: 22 + q * 34, height: 22 + q * 34, borderRadius: "50%", background: "#9a9a9a", opacity: (1 - q) * 0.75 * humo })} />;
    })}
  </div>
);

/** Ticket de papel que vuela. */
const Ticket: React.FC<{ rot: number; w?: number }> = ({ rot, w = 34 }) => (
  <div style={S({ left: -w / 2, top: -w * 0.65, width: w, height: w * 1.3, background: "#fffdf3", border: `2px solid ${O}`, transform: `rotate(${rot}deg)`, borderRadius: 2 })}>
    {[0.2, 0.38, 0.56, 0.74].map((y) => <div key={y} style={S({ left: w * 0.15, top: w * 1.3 * y, width: w * (y > 0.7 ? 0.4 : 0.7), height: 2, background: "#b9b2a0" })} />)}
  </div>
);

const reloj = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.floor(s % 60);
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}` : `${m}:${String(x).padStart(2, "0")}`;
};

export const CierreMasRapido: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, fin, d } = linea();
  const total = fin + 1.2;
  const A = IDS.map((id) => T[id] - 0.1);
  const [, a2, a3, a4, a5, a6, a7] = A;
  const D = (n: number) => d(`f${n}`);
  const loop = total - 0.75;
  const escena = t >= loop ? 8 : A.reduce((e, a, i) => (t >= a ? i + 1 : e), 1);
  const sonidos: { en: number; sfx: string; vol?: number }[] = [];
  const golpes: [number, number][] = [];

  // ---- tiempos de la carrera ----
  const largada = a2 - 0.05; // "¡BANG!" al terminar el relator
  const llega = T.f4 + 0.1; // "¡Diez segundos…": Nora para el reloj (medido en public/voces/tt-29/f4)
  const veinticuatro = T.f4 + 3.8; // "…veinticuatro mil"
  const tl = t >= loop ? 0 : t;
  const e = Math.max(0, tl - largada);
  const segRuben = e * 3 + e * e * 13; // cámara rápida: a Rubén se le va la noche
  const segNora = Math.min(10, (e / Math.max(0.5, llega - largada)) * 10);
  const termino = tl >= llega;

  // ---- pantalla partida: la franja se mueve hacia el que habla ----
  const corte = (() => {
    const ks: [number, number][] = [[0, 320], [a2, 410], [a3, 230], [a4, 170], [a5, 430], [a6, 170], [a7, 640]];
    let y = 320;
    for (let i = 0; i < ks.length; i++) {
      const [ta, ya] = ks[i];
      const prev = i ? ks[i - 1][1] : 320;
      if (tl >= ta) y = lerp(prev, ya, entra((tl - ta) / 0.35));
    }
    return y;
  })();

  // ===== carril de Rubén (arriba): cuaderno, calculadora, papeles =====
  const papeles = clamp(e / 18, 0, 1); // la montaña de tickets crece
  const noche = ip(tl, a5, a5 + 1.2);
  const rubenExpr = tl >= a5 ? "llora" : tl >= largada ? "shock" : "feliz";
  const [rsx, rsy] = rebote(tl, a5 + 0.1, 0.4);
  const carrilRuben = (h: number) => {
    const k = clamp(h / 320, 0.8, 1.45);
    return (
      <div style={S({ left: 0, top: 0, width: 360, height: h, overflow: "hidden" })}>
        <div style={S({ inset: 0, background: `linear-gradient(${lerp(0, 1, noche) > 0.5 ? "#2B2458" : "#FFD59A"}, ${noche > 0.5 ? "#141033" : "#F0A85E"})` })} />
        <Rayas t={tl} x={180} y={h / 2} color={noche > 0.5 ? "#7B6FE0" : "#ffffff"} op={tl >= largada ? 0.3 : 0.12} />
        {/* ventana: se hace de noche */}
        <div style={S({ left: 262, top: 18, width: 80, height: 64, borderRadius: 6, background: noche > 0.4 ? "#0E1440" : "#9FE0FF", border: `4px solid ${O}` })}>
          {noche > 0.4 ? <div style={S({ left: 44, top: 10, width: 22, height: 22, borderRadius: "50%", background: "#FFF3B0", boxShadow: "inset -7px -3px 0 #0E1440" })} /> : <div style={S({ left: 10, top: 10, width: 20, height: 20, borderRadius: "50%", background: "#FFD23F" })} />}
          <div style={S({ left: 36, top: 0, width: 4, height: 64, background: O })} />
        </div>
        <div style={S({ left: 0, top: (h - 320) / 2, width: 360, height: 320, transform: `scale(${k})`, transformOrigin: "50% 50%" })}>
          <div style={S({ left: -40, top: 268, width: 440, height: 80, background: "linear-gradient(#C9935A, #8B5A32)", borderTop: `5px solid ${O}` })} />
          <Pj x={118} y={318} w={190} sx={rsx} sy={rsy} rot={tl >= largada && tl < a5 ? Math.sin(tl * 18) * 3 : 0}><Ruben expr={rubenExpr} t={tl} busto /></Pj>
          {tl >= largada && <svg width={360} height={320} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            {Array.from({ length: 4 }, (_, i) => { const q = (tl * 1.7 + i / 4) % 1; return <Gota key={i} x={118 + (i % 2 ? 1 : -1) * (70 + q * 50)} y={120 - q * 30 + q * q * 140} s={1} rot={(i % 2 ? 1 : -1) * 30} />; })}
          </svg>}
          {/* montaña de tickets que lo tapa */}
          {Array.from({ length: Math.floor(papeles * 34) }, (_, i) => (
            <div key={i} style={S({ left: 20 + rnd(i) * 200, top: 300 - (i / 34) * 150 * papeles - rnd(i * 5) * 20 })}><Ticket rot={rnd(i * 3) * 80 - 40} /></div>
          ))}
          {tl >= largada && Array.from({ length: 5 }, (_, i) => {
            const q = ((tl - largada) * 1.3 + i / 5) % 1;
            return <div key={`v${i}`} style={S({ left: 210 + q * 140 * (i % 2 ? 1 : 0.6), top: 220 - Math.sin(q * Math.PI) * 160, opacity: 1 - q })}><Ticket rot={q * 500 + i * 60} w={28} /></div>;
          })}
          <div style={S({ left: 282, top: 200 })}>
            <Calculadora t={tl} humo={ip(tl, a2 + 0.6, a3)} pantalla={tl < largada ? "0" : tl < a2 + D(2) * 0.35 ? "120" : tl < a2 + D(2) * 0.6 ? "120-40" : "Err"} />
          </div>
          {/* birome que no escribe */}
          {tl >= a5 && <div style={S({ left: 190, top: 120, transform: `rotate(${-30 + Math.sin(tl * 30) * 12}deg)` })}>
            <div style={S({ left: 0, top: 0, width: 12, height: 90, borderRadius: 4, background: "#2F6FD6", border: `3px solid ${O}` })} />
            <div style={S({ left: 2, top: 86, width: 8, height: 14, background: "#ddd", border: `2px solid ${O}`, borderRadius: "0 0 6px 6px" })} />
          </div>}
        </div>
      </div>
    );
  };

  // ===== carril de Nora (abajo): le dicta al celular (pantalla real tt-18) =====
  const r = aGrabacion(tl, [[a3 - 0.5, 1.0], [T.f3, 1.61], [T.f3 + 2.1, 2.6], [T.f3 + D(3) * 0.95, 4.02], [llega - 0.3, 6.2], [llega, 6.45]], 9.0);
  const carrilNora = (h: number) => {
    const k = clamp(h / 320, 0.75, 1.5);
    return (
      <div style={S({ left: 0, top: 0, width: 360, height: h, overflow: "hidden" })}>
        <div style={S({ inset: 0, background: termino ? "radial-gradient(circle at 60% 40%, #FFF6C4, #F7C948 75%)" : "radial-gradient(circle at 60% 40%, #E9FFF2, #8FE3B5 75%)" })} />
        <Rayas t={tl * 0.5} x={250} y={h / 2} color="#ffffff" op={termino ? 0.55 : 0.3} />
        <div style={S({ left: 0, top: (h - 320) / 2, width: 360, height: 320, transform: `scale(${k})`, transformOrigin: "50% 50%" })}>
          <div style={S({ left: -40, top: 268, width: 440, height: 80, background: "linear-gradient(#C9935A, #8B5A32)", borderTop: `5px solid ${O}` })} />
          <Pj x={96} y={244} w={185}><Nora expr={termino ? "gana" : "calma"} t={tl} busto /></Pj>
          <div style={S({ left: 262, top: 160, transform: `rotate(${termino ? Math.sin(tl * 4) * 2 : 3}deg) scale(${termino ? 1 + Math.exp(-(tl - llega) * 5) * 0.12 : 1})` })}>
            <Tel src="tomas/tt-18/app.mp4" r={r} w={118} alto={616 / 360} barra />
          </div>
          {/* ondas de voz hacia el celular */}
          {tl >= T.f3 && tl < T.f3 + D(3) && [0, 1, 2].map((i) => {
            const q = ((tl - T.f3) * 2 + i / 3) % 1;
            return <div key={i} style={S({ left: 165 + q * 40, top: 130 + i * 6, width: 26, height: 26 + q * 20, borderRadius: "50%", border: `3px solid ${O}`, borderLeftColor: "transparent", borderBottomColor: "transparent", transform: "rotate(45deg)", opacity: 1 - q })} />;
          })}
        </div>
        {termino && tl < a5 && Array.from({ length: 26 }, (_, i) => {
          const q = clamp((tl - llega) / 1.6, 0, 1);
          return <div key={i} style={S({ left: 180 + (rnd(i) - 0.5) * 360 * q, top: h * 0.3 - 80 * q + 340 * q * q * rnd(i * 2), width: 8, height: 12, background: [ROJO, AMARILLO, VERDE, "#2F6FD6"][i % 4], transform: `rotate(${q * 720 + i * 30}deg)`, opacity: 1 - q * 0.6 })} />;
        })}
      </div>
    );
  };

  // ===== franja del medio: los dos cronómetros =====
  const franja = (y: number) => (
    <div style={S({ left: 0, right: 0, top: y - 26, height: 52, background: "#111", borderTop: `3px solid ${AMARILLO}`, borderBottom: `3px solid ${AMARILLO}`, boxShadow: "0 6px 14px #0007" })}>
      <div style={S({ left: 10, top: 6, font: `800 11px ${BODY}`, color: "#ffb0b0", letterSpacing: "0.1em" })}>RUBÉN</div>
      <div style={S({ left: 10, top: 18, font: `900 24px/1 ui-monospace, monospace`, color: segRuben > 600 ? ROJO : BLANCO })}>⏱ {reloj(segRuben)}</div>
      <div style={S({ left: 180 - 22, top: 6, width: 44, height: 40, borderRadius: 10, background: AMARILLO, border: `3px solid ${O}`, font: `900 18px/34px ${DISP}`, color: O, textAlign: "center", transform: `rotate(${Math.sin(tl * 3) * 5}deg)` })}>VS</div>
      <div style={S({ right: 10, top: 6, font: `800 11px ${BODY}`, color: "#b0ffd0", letterSpacing: "0.1em", textAlign: "right" })}>NORA</div>
      <div style={S({ right: 10, top: 18, font: `900 24px/1 ui-monospace, monospace`, color: termino ? AMARILLO : BLANCO, transform: `scale(${termino ? sp(tl - llega, 1.3) : 1})`, transformOrigin: "100% 50%" })}>{termino ? "✔ " : "⏱ "}{reloj(segNora)}</div>
    </div>
  );

  let capa: React.ReactNode = null;
  let textos: React.ReactNode = null;
  let subTop = 575;

  // sonidos de la carrera
  sonidos.push({ en: 0, sfx: "slam", vol: 0.6 }, { en: 0.02, sfx: "riser", vol: 0.35 });
  [largada - 1.2, largada - 0.6].forEach((x) => sonidos.push({ en: x, sfx: "beep", vol: 0.5 }));
  sonidos.push({ en: largada, sfx: "slam", vol: 0.8 }, { en: largada + 0.02, sfx: "whoosh", vol: 0.5 });
  golpes.push([0.01, 7], [largada, 10]);
  for (let x = largada + 0.3; x < a5 + D(5); x += 0.5) sonidos.push({ en: x, sfx: "tic", vol: 0.16 });
  sonidos.push({ en: a2 + D(2) * 0.6, sfx: "buzz", vol: 0.4 }, { en: a2 + D(2) * 0.3, sfx: "hoja", vol: 0.35 });
  sonidos.push({ en: a3 - 0.05, sfx: "whoosh", vol: 0.45 }, { en: llega, sfx: "ding", vol: 0.65 }, { en: llega + 0.05, sfx: "coins", vol: 0.5 }, { en: llega + 0.1, sfx: "slam", vol: 0.5 }, { en: veinticuatro, sfx: "coins", vol: 0.55 }, { en: veinticuatro, sfx: "slam", vol: 0.5 });
  golpes.push([llega, 8]);
  sonidos.push({ en: a5 + 0.1, sfx: "thump", vol: 0.6 }, ...Array.from({ length: 5 }, (_, i) => ({ en: a5 + 0.3 + i * 0.25, sfx: "papel", vol: 0.3 })));
  golpes.push([a5 + 0.1, 6]);

  if (escena <= 6 || escena === 8) {
    const c = camara(tl, [{ t: -9, x: 180, y: 320, z: 1.06, r: -1 }, { t: largada, x: 180, y: 320, z: 1.0, r: 0, d: largada }, { t: largada + 0.25, x: 180, y: 320, z: 1.04, r: 1.5, d: 0.25 }, { t: a3, x: 180, y: 320, z: 1.02, r: -1, d: a3 - largada - 0.25 }, { t: llega, x: 180, y: 330, z: 1.06, r: 0, d: llega - a3 }, { t: a6, x: 180, y: 320, z: 1.0, r: 0, d: a6 - llega }]);
    const y = corte;
    capa = (
      <Mundo c={c}>
        <div style={S({ left: 0, top: 0, width: 360, height: 640 })}>
          {carrilRuben(y)}
          <div style={S({ left: 0, top: y, width: 360, height: 640 - y })}>{carrilNora(640 - y)}</div>
          {franja(y)}
          {tl >= largada && <Impacto t={tl} en={largada} x={180} y={y - 70} texto="¡LARGARON!" r={56} />}
          {termino && <Impacto t={tl} en={llega} x={250} y={y + 120} texto="¡LISTO!" r={50} />}
          {tl >= a5 && <Impacto t={tl} en={a5 + 0.1} x={220} y={Math.min(y - 120, 260)} texto="¡SIN TINTA!" r={50} />}
        </div>
      </Mundo>
    );
    if (escena === 1 || escena === 8) {
      textos = (
        <>
          <Golpe t={tl} desde={-0.1} hasta={largada} texto={<>¿QUIÉN CIERRA<br />LA CAJA PRIMERO?</>} top={56} size={28} color={AMARILLO} fondo={O} sombra="#0008" rot={-3} />
          <div style={S({ left: 14, top: 18, padding: "4px 10px", borderRadius: 8, background: ROJO, font: `900 14px ${BODY}`, color: BLANCO, letterSpacing: "0.08em" })}>
            <span style={{ position: "relative", opacity: Math.sin(tl * 8) > 0 ? 1 : 0.3 }}>● </span>EN VIVO
          </div>
        </>
      );
    }
    if (escena === 4) textos = <Golpe t={t} desde={veinticuatro} texto="$24.000" top={58} size={52} color={AMARILLO} fondo={O} sombra="#0008" rot={-3} />;
    if (escena === 6) textos = <Chip t={t} desde={a6 + 0.3} hasta={a7} texto="HABLÁS · LA APP HACE LA CUENTA" top={50} fondo={VERDE} color={BLANCO} size={17} />;
    subTop = escena === 4 || escena === 6 ? 590 : y < 330 ? 575 : 205;
    if (escena === 2) subTop = 470;
    if (escena === 5) subTop = 470;
  }

  // ===== 7 · Podio + WhatsApp =====
  sonidos.push({ en: a7 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a7 + 0.15, sfx: "slam", vol: 0.5 }, { en: a7 + D(7) * 0.45, sfx: "ding", vol: 0.5 }, { en: loop - 0.05, sfx: "whoosh", vol: 0.5 });
  golpes.push([a7 + 0.15, 5]);
  if (escena === 7) {
    const c = camara(t, [...latigo(a7, 180, 340, 1.0), { t: a7 + D(7), x: 180, y: 340, z: 1.04, r: 0, d: D(7) }]);
    const sube = entra((t - a7 - 0.1) / 0.4);
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "radial-gradient(circle at 50% 40%, #3B2A8A, #110A33 72%)" })} />
        <Rayas t={t} x={180} y={260} color="#FFE21A" op={0.18} />
        {/* podio */}
        <div style={S({ left: 120, top: lerp(640, 330, sube), width: 120, height: 300, background: "linear-gradient(#FFD23F, #E0A800)", border: `5px solid ${O}`, borderRadius: "10px 10px 0 0", textAlign: "center", font: `900 54px/90px ${DISP}`, color: O })}>1</div>
        <div style={S({ left: 240, top: lerp(640, 400, sube), width: 100, height: 240, background: "linear-gradient(#d9d9e3, #a7a7b8)", border: `5px solid ${O}`, borderRadius: "10px 10px 0 0", textAlign: "center", font: `900 40px/70px ${DISP}`, color: O })}>2</div>
        <Pj x={180} y={lerp(640, 336, sube)} w={140} sx={sp(t - a7 - 0.3, 1.1)}><Nora expr="gana" t={t} /></Pj>
        <div style={S({ left: 120, top: lerp(640, 330, sube) + 95, width: 120, textAlign: "center", font: `900 20px ${DISP}`, color: O })}>⏱ 0:10</div>
        {/* Rubén dormido sobre su pila de tickets */}
        <div style={S({ left: 290, top: lerp(700, 406, sube) })}>
          {Array.from({ length: 12 }, (_, i) => <div key={i} style={S({ left: -40 + rnd(i) * 80, top: -10 - (i / 12) * 50 })}><Ticket rot={rnd(i * 3) * 80 - 40} w={26} /></div>)}
        </div>
        <Pj x={290} y={lerp(700, 380, sube)} w={86} rot={-12}><Ruben expr="llora" t={t} /></Pj>
        <div style={S({ left: 300, top: lerp(700, 300, sube) - 40 - ((t * 0.8) % 1) * 30, font: `900 22px ${DISP}`, color: BLANCO, opacity: 1 - ((t * 0.8) % 1) })}>zzz</div>
        <div style={S({ left: 240, top: lerp(640, 400, sube) + 76, width: 100, textAlign: "center", font: `900 14px ui-monospace, monospace`, color: ROJO })}>{reloj(segRuben)}</div>
      </Mundo>
    );
    textos = (
      <>
        <Golpe t={t} desde={a7 + 0.15} texto={<>¿Y VOS<br />CUÁNTO TARDÁS?</>} top={52} size={36} color={AMARILLO} sombra={O} rot={-3} />
        <BarraWA t={t} desde={a7 + D(7) * 0.45} top={410} />
        <Chip t={t} desde={a7 + D(7) * 0.6} hasta={999} texto="7 días gratis · $12.900 por mes" top={600} fondo={VERDE} color={BLANCO} size={17} />
      </>
    );
    subTop = 500;
  }

  const tramo = escena === 8 ? null : tramoGenerico(t, T, d, IDS, TXT);
  const grano = (
    <svg width={360} height={640} style={{ position: "absolute", left: 0, top: 0, opacity: 0.07, mixBlendMode: "multiply" }}>
      <filter id="grano29"><feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={frame % 7} /></filter>
      <rect width={360} height={640} filter="url(#grano29)" />
    </svg>
  );
  const fondo = (
    <>
      {capa}
      {textos}
      <Subtitulo t={t} tramo={tramo} top={subTop} />
      <div style={S({ inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 58%, #0007 100%)" })} />
      {grano}
      {[largada, llega, a5 + 0.1, a7].map((x, k) => (t >= x && t < x + 0.12 ? <div key={k} style={S({ inset: 0, background: "#fff", opacity: 0.45 * (1 - (t - x) / 0.12) })} /> : null))}
    </>
  );
  const hs = temblor(t, golpes);
  return (
    <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos.filter((x) => x.en >= 0 && x.en < total)} ocultos={[]} fondo={fondo} frente={null}
      sobre={<><Voces carpeta="tt-29" T={T} ids={IDS} fps={fps} /><Pulso fps={fps} fin={total} silencios={[]} vol={0.12} /></>} />
  );
};
