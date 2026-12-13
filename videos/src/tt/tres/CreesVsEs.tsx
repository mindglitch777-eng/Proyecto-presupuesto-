import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../../public/voces/tt-31/dialogo.json";
import { clamp } from "../../lib/anim";
import { BODY, DISP } from "../../lib/fuentes";
import { guionSchema } from "../../lib/guion";
import type { VideoProps } from "../../Video";
import { Marco, temblor } from "../../v6/comun";
import { entra, sp } from "../../v8/comun";
import { Billete } from "../../v8/iconos";
import { aGrabacion } from "../../fb/DemoFB";
import { Pulso, Voces, lineaDeVoz } from "../motion";
import { Chip, Golpe, Mundo, S, Subtitulo, Tel, camara, ip, latigo, lerp, rnd } from "../MiBarrio";
import { Nora, O, Ruben } from "./personajes";
import { Pj, Vecino } from "./TresKiosqueros";
import { Impacto, Rayas, SOMBRA, rebote } from "./Alquiler";
import { Marta } from "./Fiado";
import { BarraWA, tramoGenerico } from "./Carrera";

// TT-31 "Lo que creés que te deben vs. lo que te deben de verdad" (12/12/2026). V5 de guiones/TT-IDEAS-VENTA.md: video para vender (fiado).
// Formato "expectativa / realidad" en pantalla partida: arriba lo que Rubén cree (Marta poquito, Juan unos pesitos, Rosa nada = $8.000),
// abajo lo que es (pantalla real p3: Marta $32.000, Juan $24.000, Rosa $18.000 … total $96.000 tapado con cinta hasta el final).
// Nora los tiene anotados y les manda el recordatorio por WhatsApp (p3). Guion: guiones/TT-31-CREES-VS-ES.md. Voces: guiones/dialogos/tt-31.json.

const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7"];
const AIRE: Record<string, number> = { f1: 0.1, f2: 0.25, f3: 1.0, f4: 1.0, f5: 1.0, f6: 0.3, f7: 0.15 };
const linea = () => lineaDeVoz(FR, IDS, AIRE, 0.2);
export const durTT31 = () => linea().fin + 1.2;
const g = guionSchema.parse({ id: "tt-31", titulo: "Lo que creés vs. lo que es", duracionSeg: 30, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const TXT: Record<string, string> = {
  f1: "Lo que creés que te deben, contra lo que te deben de verdad.",
  f2: "Marta me debe poquito.",
  f3: "Juan, unos pesitos.",
  f4: "¿Rosa? ¡Nada!",
  f5: "Noventa y seis mil, y él creía que eran ocho.",
  f6: "Yo los tengo a todos anotados, y les mando el recordatorio por WhatsApp con un toque.",
  f7: "¿Cuánto creés que te deben a vos? Escribime por WhatsApp y probala gratis.",
};

const ROJO = "#E5262F", VERDE = "#16C172", AMARILLO = "#FFE21A", BLANCO = "#fff";
const CORTE = 320;
// [nombre, lo que cree, lo que es, días] — lo que es sale de la pantalla real p3
const DEUDA: [string, number, number, number][] = [["MARTA", 5000, 32000, 34], ["JUAN", 3000, 24000, 21], ["ROSA", 0, 18000, 15]];
const fmt = (v: number) => "$" + Math.round(v).toLocaleString("es-AR");

const Persona: React.FC<{ i: number; t: number; x: number; y: number; s: number; triste?: boolean }> = ({ i, t, x, y, s }) =>
  i === 0 ? (
    <div style={S({ left: x - 50 * s, top: y - 160 * s, width: 100 * s, height: 160 * s })}><Marta t={t} expr="dulce" saluda={1} style={{ width: 100 * s, height: 160 * s }} /></div>
  ) : (
    <div style={S({ left: x, top: y, transform: `scale(${s * 1.9})`, transformOrigin: "0 0" })}><Vecino color={i === 1 ? "#2F6FD6" : "#E5383B"} paso={t * 2} bolsa={i === 2} /></div>
  );

/** Bolsa de plata pesada con el monto. */
const Bolsa: React.FC<{ monto: string; w: number; t: number }> = ({ monto, w, t }) => (
  <div style={S({ left: -w / 2, top: -w, width: w, height: w, transform: `rotate(${Math.sin(t * 3) * 3}deg)`, filter: SOMBRA })}>
    <svg viewBox="0 0 100 100" width={w} height={w} style={{ position: "absolute", left: 0, top: 0 }}>
      <path d="M38 18 Q50 8 62 18 L58 28 Q86 40 88 72 Q88 96 50 96 Q12 96 12 72 Q14 40 42 28 Z" fill="#C99457" stroke={O} strokeWidth={4} />
      <path d="M40 28 Q50 33 60 28" fill="none" stroke={O} strokeWidth={4} />
    </svg>
    <div style={S({ left: 0, right: 0, top: w * 0.48, textAlign: "center", font: `900 ${w * 0.2}px ${DISP}`, color: O, letterSpacing: "-0.03em" })}>{monto}</div>
  </div>
);

export const CreesVsEs: React.FC<VideoProps> = () => {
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
  let capa: React.ReactNode = null;
  let textos: React.ReactNode = null;
  let subTop = 588;
  const tl = t >= loop ? 0 : t;

  // la realidad cae como un sello cuando Rubén termina cada frase
  const golpeReal = [a2 + D(2) + 0.1, a3 + D(3) + 0.1, a4 + D(4) + 0.1];
  const revela = T.f5 + 0.05; // arranca la cinta: $96.000
  const ocho = T.f5 + 3.2; // "…que eran ocho" (medido en public/voces/tt-31/f5)
  const cae = ocho + 0.1; // Rubén se cae de su nube

  const deudor = escena >= 2 && escena <= 4 ? escena - 2 : -1;
  const creido = DEUDA.reduce((s, [, c], i) => s + (tl >= A[i + 1] + 0.4 && escena < 8 ? c : 0), 0);

  // ===== arriba: lo que creés (nube rosa) =====
  const arriba = (k: number) => (
    <div style={S({ left: 0, top: 0, width: 360, height: CORTE, overflow: "hidden" })}>
      <div style={S({ inset: 0, background: "linear-gradient(#BFE6FF, #FFD3E8)" })} />
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} style={S({ left: ((rnd(i) * 420 + tl * (8 + i * 3)) % 460) - 60, top: 40 + rnd(i * 3) * 220, width: 90 + rnd(i * 5) * 60, height: 34, borderRadius: 30, background: "#fff", opacity: 0.85 })} />
      ))}
      {Array.from({ length: 10 }, (_, i) => <div key={`b${i}`} style={S({ left: rnd(i * 7) * 360, top: rnd(i * 11) * 300, font: `900 ${12 + rnd(i) * 10}px ${DISP}`, color: "#fff", opacity: 0.5 + Math.sin(tl * 4 + i) * 0.5 })}>✦</div>)}
      <div style={S({ left: 0, top: 0, width: 360, height: CORTE, transform: `scale(${k})`, transformOrigin: "50% 50%" })}>
        {/* Rubén soñando tranquilo, con la nube */}
        {escena !== 5 || tl < cae ? (
          <Pj x={292} y={300} w={110} rot={Math.sin(tl * 1.5) * 2}><Ruben expr="feliz" t={tl} /></Pj>
        ) : null}
        <div style={S({ left: 20, top: 40, width: 210, height: 190, borderRadius: "50%", background: "#ffffffd0", border: `4px solid ${O}` })} />
        {[[230, 230, 18], [252, 252, 11]].map(([x, y, r], i) => <div key={i} style={S({ left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: "#ffffffd0", border: `3px solid ${O}` })} />)}
        {deudor >= 0 && (
          <>
            <Persona i={deudor} t={tl} x={85} y={210} s={0.85} />
            <div style={S({ left: 128, top: 92, width: 90, textAlign: "center", transform: `scale(${sp(tl - A[deudor + 1] - 0.3, 1.2)})` })}>
              <div style={S({ left: 22, top: 0, width: 46, height: 46, borderRadius: "50%", background: "#FFD23F", border: `4px solid ${O}`, font: `900 22px/38px ${DISP}`, color: O })}>$</div>
              <div style={S({ left: 0, right: 0, top: 52, font: `900 22px ${DISP}`, color: O })}>{DEUDA[deudor][1] ? fmt(DEUDA[deudor][1]) : "$0"}</div>
              <div style={S({ left: 0, right: 0, top: 80, font: `700 13px ${BODY}`, color: "#7a5b7a" })}>{["“poquito”", "“unos pesitos”", "“nada”"][deudor]}</div>
            </div>
          </>
        )}
        {(escena === 1 || escena >= 5) && (
          <div style={S({ left: 40, top: 90, width: 170, textAlign: "center" })}>
            <div style={S({ left: 0, right: 0, top: 0, font: `800 14px ${BODY}`, color: "#7a5b7a", letterSpacing: "0.08em" })}>ME DEBEN…</div>
            <div style={S({ left: 0, right: 0, top: 20, font: `900 44px ${DISP}`, color: O, letterSpacing: "-0.03em", transform: `scale(${escena === 5 && tl >= ocho ? sp(tl - ocho, 1.3) : 1})` })}>{escena === 1 || escena === 8 ? "poquito" : "$8.000"}</div>
          </div>
        )}
      </div>
    </div>
  );

  // ===== abajo: lo que es (rojo oscuro, sellos) =====
  const abajo = (k: number) => {
    const rasgo = escena === 5 ? ip(tl, revela - 0.05, revela + 0.3) : 0;
    const montana = escena >= 5 && escena < 8 ? entra((tl - revela) / 0.6) : 0;
    return (
      <div style={S({ left: 0, top: CORTE, width: 360, height: 640 - CORTE, overflow: "hidden" })}>
        <div style={S({ inset: 0, background: "radial-gradient(circle at 50% 40%, #6A0E17, #1A0306 75%)" })} />
        <Rayas t={tl} x={180} y={150} color="#ff4d5a" op={deudor >= 0 && tl >= golpeReal[deudor] ? 0.25 : 0.1} />
        <div style={S({ left: 0, top: 0, width: 360, height: 640 - CORTE, transform: `scale(${k})`, transformOrigin: "50% 50%" })}>
          {deudor >= 0 && (
            <>
              <Persona i={deudor} t={tl} x={92} y={292} s={1} />
              {tl >= golpeReal[deudor] && (
                <>
                  <div style={S({ left: 236, top: lerp(-120, 236, entra((tl - golpeReal[deudor]) / 0.14)) })}><Bolsa monto={fmt(DEUDA[deudor][2])} w={132 * (1 + Math.max(0, 0.15 - (tl - golpeReal[deudor])) * 2)} t={tl} /></div>
                  <div style={S({ left: 160, right: 10, top: 250, textAlign: "center", font: `800 15px ${BODY}`, color: "#ffb3b8", opacity: ip(tl, golpeReal[deudor] + 0.2, golpeReal[deudor] + 0.4) })}>debe hace {DEUDA[deudor][3]} días</div>
                </>
              )}
            </>
          )}
          {(escena === 1 || escena >= 5) && (
            <>
              {montana > 0 && Array.from({ length: 30 }, (_, i) => (
                <div key={i} style={S({ left: 40 + rnd(i) * 260, top: 310 - (i / 30) * 110 * montana - rnd(i * 3) * 20, transform: `rotate(${rnd(i * 5) * 60 - 30}deg)` })}><Billete w={56} /></div>
              ))}
              <div style={S({ left: 30, right: 30, top: 40, height: 110, borderRadius: 16, background: "#111", border: `4px solid ${O}`, textAlign: "center", boxShadow: "0 8px 0 #0008" })}>
                <div style={S({ left: 0, right: 0, top: 10, font: `900 15px ${BODY}`, color: "#aaa", letterSpacing: "0.12em" })}>TE DEBEN DE VERDAD</div>
                <div style={S({ left: 0, right: 0, top: 32, font: `900 60px/1 ${DISP}`, color: ROJO, letterSpacing: "-0.03em", transform: `scale(${escena === 5 && tl >= revela ? sp(tl - revela, 1.35) : 1})` })}>{escena >= 5 && escena < 8 && tl >= revela ? "$96.000" : "$ ??.???"}</div>
                {/* cinta que se arranca */}
                {rasgo < 1 && (
                  <div style={S({ left: 20 + rasgo * 400, top: 36, width: 260, height: 56, background: "repeating-linear-gradient(45deg, #FFD23F 0 16px, #111 16px 32px)", border: `3px solid ${O}`, transform: `rotate(${-4 + rasgo * 40}deg)`, opacity: 1 - rasgo * 0.5 })} />
                )}
              </div>
              {escena === 5 && tl >= revela && <div style={S({ left: 0, right: 0, top: 160, textAlign: "center", font: `800 15px ${BODY}`, color: "#ffb3b8" })}>Marta, Juan, Rosa y 2 más</div>}
            </>
          )}
        </div>
      </div>
    );
  };

  const franja = (
    <div style={S({ left: 0, right: 0, top: CORTE - 22, height: 44, background: "#111", borderTop: `3px solid ${AMARILLO}`, borderBottom: `3px solid ${AMARILLO}`, boxShadow: "0 6px 14px #0007" })}>
      <div style={S({ left: 12, top: 9, font: `900 18px ${DISP}`, color: "#BFE6FF" })}>▲ LO QUE CREÉS</div>
      <div style={S({ right: 12, top: 9, font: `900 18px ${DISP}`, color: "#ff8a93" })}>LO QUE ES ▼</div>
    </div>
  );

  // ---- sonidos ----
  sonidos.push({ en: 0, sfx: "slam", vol: 0.7 }, { en: 0.02, sfx: "riser", vol: 0.35 }, { en: T.f1 + D(1) * 0.55, sfx: "piano_grave", vol: 0.4 });
  golpes.push([0.01, 7]);
  [a2, a3, a4].forEach((a, i) => {
    sonidos.push({ en: a - 0.05, sfx: "whoosh", vol: 0.45 }, { en: a + 0.35, sfx: "ding", vol: 0.3 }, { en: golpeReal[i], sfx: "slam", vol: 0.75 }, { en: golpeReal[i] + 0.03, sfx: "coins", vol: 0.45 });
    golpes.push([golpeReal[i], 9]);
  });
  sonidos.push({ en: revela - 0.1, sfx: "cinta_larga", vol: 0.6 }, { en: revela + 0.15, sfx: "slam", vol: 0.7 }, { en: revela + 0.2, sfx: "coins", vol: 0.55 }, { en: cae, sfx: "whoosh", vol: 0.5 }, { en: cae + 0.4, sfx: "thump", vol: 0.7 });
  golpes.push([revela + 0.15, 10], [cae + 0.4, 9]);

  if (escena <= 5 || escena === 8) {
    const kk = escena === 1 || escena === 8 ? 1 : 1.02;
    const punch = [...golpeReal, revela + 0.15, cae + 0.4].reduce((z, x) => z + (tl >= x ? Math.exp(-(tl - x) * 6) * 0.06 : 0), 0);
    const c = camara(tl, [{ t: -9, x: 180, y: 320, z: 1.04 + punch, r: -0.5 }]);
    const caida = escena === 5 && tl >= cae ? ip(tl, cae, cae + 0.4) : 0;
    const [sx, sy] = rebote(tl, cae + 0.4, 0.5);
    capa = (
      <Mundo c={c}>
        {arriba(kk)}
        {abajo(kk)}
        {franja}
        {caida > 0 && <Pj x={lerp(292, 210, caida)} y={lerp(300, 610, caida * caida)} w={110} rot={caida * 200} sx={caida >= 1 ? sx : 1} sy={caida >= 1 ? sy * 0.85 : 1}><Ruben expr="shock" t={tl} /></Pj>}
        {escena === 5 && <Impacto t={tl} en={cae + 0.4} x={210} y={560} texto="¡PUM!" r={44} />}
        {escena === 5 && <Impacto t={tl} en={revela + 0.15} x={290} y={CORTE + 40} texto="¡¿QUÉ?!" r={40} />}
      </Mundo>
    );
    if (escena === 1 || escena === 8) textos = <Golpe t={tl} desde={-0.1} texto={<>¿CUÁNTO TE DEBEN<br />DE VERDAD?</>} top={500} size={30} color={AMARILLO} fondo={O} sombra="#0008" rot={-2} />;
    if (escena === 5) textos = <Golpe t={t} desde={ocho + 0.05} texto="12 VECES MÁS" top={CORTE - 92} size={36} color={AMARILLO} sombra={ROJO} rot={-3} />;
    subTop = escena === 5 ? 592 : 592;
  }

  // ===== 6 · Nora: anotados solos + recordatorio por WhatsApp (pantalla real p3) =====
  const toque = a6 + D(6) * 0.62;
  sonidos.push({ en: a6 - 0.05, sfx: "whoosh", vol: 0.55 }, { en: toque, sfx: "click", vol: 0.5 }, { en: toque + 0.25, sfx: "ding", vol: 0.5 });
  if (escena === 6) {
    const c = camara(t, [...latigo(a6, 180, 330, 1.0), { t: a6 + D(6), x: 180, y: 335, z: 1.05, r: 0, d: D(6) }]);
    const r = aGrabacion(t, [[a6 + 0.2, 0.1], [toque - 0.1, 1.6], [toque + 0.4, 1.95], [a6 + D(6) + 0.3, 4.2]], 4.858);
    capa = (
      <Mundo c={c}>
        <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: "radial-gradient(circle at 60% 40%, #E9FFF2, #8FE3B5 75%)" })} />
        <Rayas t={t * 0.3} x={250} y={380} color="#ffffff" op={0.4} />
        <div style={S({ left: -300, top: 540, width: 960, height: 400, background: "linear-gradient(#C9935A, #8B5A32)", borderTop: `5px solid ${O}` })} />
        <Pj x={86} y={690} w={175} sx={sp(t - a6, 1.15)} sy={sp(t - a6, 1.15)}><Nora expr={t > toque ? "gana" : "calma"} t={t} /></Pj>
        <div style={S({ left: 238, top: 250, transform: `rotate(${lerp(10, 2, entra((t - a6) / 0.5))}deg) scale(${sp(t - a6 - 0.1, 1.12)})` })}>
          <Tel src="tomas/p3/app.mp4" r={r} w={150} alto={780 / 360} />
        </div>
        {t > toque && t < toque + 0.5 && <div style={S({ left: 238 - 26, top: 250 + 150 * (780 / 360) * 0.36 - 26, width: 52, height: 52, borderRadius: "50%", border: `5px solid ${AMARILLO}`, transform: `scale(${1 + (t - toque) * 2})`, opacity: 1 - (t - toque) * 2 })} />}
      </Mundo>
    );
    textos = <Chip t={t} desde={a6 + 0.3} hasta={a7} texto="TODOS ANOTADOS · 1 TOQUE" top={64} fondo={VERDE} color={BLANCO} size={18} />;
    subTop = 590;
  }

  // ===== 7 · CTA: ¿cuánto creés que te deben a vos? =====
  sonidos.push({ en: a7 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a7 + D(7) * 0.5, sfx: "ding", vol: 0.5 }, { en: loop - 0.05, sfx: "whoosh", vol: 0.5 });
  if (escena === 7) {
    const c = camara(t, [...latigo(a7, 180, 320, 1.0), { t: a7 + D(7), x: 180, y: 320, z: 1.03, r: 0, d: D(7) }]);
    capa = (
      <Mundo c={c}>
        <div style={S({ left: 0, top: 0, width: 360, height: CORTE, background: "linear-gradient(#BFE6FF, #FFD3E8)" })} />
        <div style={S({ left: 0, top: CORTE, width: 360, height: 640 - CORTE, background: "radial-gradient(circle at 50% 40%, #6A0E17, #1A0306 75%)" })} />
        {franja}
        <div style={S({ left: 0, right: 0, top: 150, textAlign: "center", font: `900 60px ${DISP}`, color: O })}>$ ?</div>
        <div style={S({ left: 0, right: 0, top: 380, textAlign: "center", font: `900 60px ${DISP}`, color: ROJO, transform: `scale(${1 + Math.sin(t * 6) * 0.04})` })}>$ ??.???</div>
      </Mundo>
    );
    textos = (
      <>
        <Golpe t={t} desde={a7 + 0.05} texto={<>¿Y A VOS<br />CUÁNTO TE DEBEN?</>} top={36} size={32} color={O} sombra="#fff8" rot={-2} />
        <BarraWA t={t} desde={a7 + D(7) * 0.5} top={470} />
        <Chip t={t} desde={a7 + D(7) * 0.65} hasta={999} texto="7 días gratis · $12.900 por mes" top={545} fondo={VERDE} color={BLANCO} size={17} />
      </>
    );
    subTop = 230;
  }

  const tramo = escena === 8 ? null : tramoGenerico(t, T, d, IDS, TXT);
  const grano = (
    <svg width={360} height={640} style={{ position: "absolute", left: 0, top: 0, opacity: 0.07, mixBlendMode: "multiply" }}>
      <filter id="grano31"><feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={frame % 7} /></filter>
      <rect width={360} height={640} filter="url(#grano31)" />
    </svg>
  );
  const fondo = (
    <>
      {capa}
      {textos}
      <Subtitulo t={t} tramo={tramo} top={subTop} />
      <div style={S({ inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 58%, #0007 100%)" })} />
      {grano}
      {[...golpeReal, revela + 0.15].map((x, k) => (t >= x && t < x + 0.12 ? <div key={k} style={S({ inset: 0, background: ROJO, opacity: 0.35 * (1 - (t - x) / 0.12) })} /> : null))}
      {creido < 0 && clamp(0, 0, 0)}
    </>
  );
  const hs = temblor(t, golpes);
  return (
    <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos.filter((x) => x.en >= 0 && x.en < total)} ocultos={[]} fondo={fondo} frente={null}
      sobre={<><Voces carpeta="tt-31" T={T} ids={IDS} fps={fps} /><Pulso fps={fps} fin={total} silencios={[[revela - 0.4, revela + 0.3]]} vol={0.12} /></>} />
  );
};
