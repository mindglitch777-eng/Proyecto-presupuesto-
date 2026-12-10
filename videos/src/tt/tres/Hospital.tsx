import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import dialogo from "../../../public/voces/tt-24/dialogo.json";
import { clamp } from "../../lib/anim";
import { BODY, DISP } from "../../lib/fuentes";
import { guionSchema } from "../../lib/guion";
import type { VideoProps } from "../../Video";
import { Marco, temblor } from "../../v6/comun";
import { entra, sp } from "../../v8/comun";
import { aGrabacion } from "../../fb/DemoFB";
import { Pulso, Voces, lineaDeVoz } from "../motion";
import { Chip, Golpe, Mundo, S, Subtitulo, Tel, camara, ip, latigo, lerp, rnd } from "../MiBarrio";
import { Nora, O, Ruben, Tito } from "./personajes";
import { Pj } from "./TresKiosqueros";
import { Papelito } from "./Carteles";

// TT-24 "Vendía bien y cerró igual" (10/12/2026). H9 de guiones/TT-HUMOR-10-VIRALES.md (referencia #9: la kiosquera que cerró).
// Parodia de serie de hospital: el kiosco es el paciente, Rubén y Tito los médicos que diagnostican mal ("¡que venda más!"),
// Nora lo salva con el celular como desfibrilador (pantalla real tt-18). Guion: guiones/TT-24-VENDIA-BIEN.md. Voces: guiones/dialogos/tt-24.json.

const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9", "f10", "f11"];
const AIRE: Record<string, number> = { f1: 0.2, f2: 0.1, f3: 0.12, f4: 0.12, f5: 0.12, f6: 0.1, f7: 0.05, f8: 0.35, f9: 0.6, f10: 0.15, f11: 0.1 };
const linea = () => lineaDeVoz(FR, IDS, AIRE, 0.2);
export const durTT24 = () => linea().fin + 1.2;
const g = guionSchema.parse({ id: "tt-24", titulo: "Vendía bien y cerró igual", duracionSeg: 40, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const TXT: Record<string, string> = {
  f1: "¡Este kiosco vendía bien… y se murió igual! ¿Qué le pasó?",
  f2: "¡Tranquilos, doctores! ¡Vendía re bien, vendía un montón!",
  f3: "¡Hemorragia de fiados! ¡Se le va la plata por el cuaderno!",
  f4: "¡Y anemia de precios! ¡Vendía todo al precio del año pasado!",
  f5: "¡Coágulo de stock! ¡Tiene el depósito lleno de plata dormida!",
  f6: "Y los doctores recetaron lo de siempre…",
  f7: "¡Que venda más! ¡Que venda más!",
  f8: "¡Lo perdemos!",
  f9: "¡Despejen!",
  f10: "No le faltaban ventas: le faltaba saber cuánto le quedaba.",
  f11: "Mandáselo al que dice que vende bien… ¿conocés un kiosco que vendía bien y cerró?",
};

const ROJO = "#E5262F", VERDE = "#16C172", AMARILLO = "#FFE21A", BLANCO = "#fff", CELESTE = "#BFE6E0";

// ---------- piezas ----------
/** El kiosco paciente: cajita con toldo, cara, curita y termómetro. Centro abajo en (0, 0). */
const KioscoPaciente: React.FC<{ t: number; w: number; muerto?: number; palido?: number; feliz?: boolean }> = ({ t, w, muerto = 0, palido = 0, feliz = false }) => {
  const ojo = muerto > 0.5 ? "x" : feliz ? "feliz" : "triste";
  return (
    <svg viewBox="0 0 200 220" width={w} height={(w * 220) / 200} style={{ left: -w / 2, top: (-w * 220) / 200, overflow: "visible", filter: palido > 0 ? `saturate(${1 - palido * 0.8}) brightness(${1 + palido * 0.15})` : undefined }}>
      <rect x={20} y={60} width={160} height={150} rx={8} fill="#F3E6CF" stroke={O} strokeWidth={5} />
      <path d={`M8 60 L192 60 L184 84 ${Array.from({ length: 6 }, (_, i) => `Q${172 - i * 28} 96 ${158 - i * 28} 84`).join(" ")} L16 84 Z`} fill={ROJO} stroke={O} strokeWidth={5} />
      {[1, 3, 5].map((i) => <rect key={i} x={i * 28 - 6} y={60} width={14} height={24} fill="#fff" opacity={0.6} />)}
      {[70, 130].map((x, i) =>
        ojo === "x" ? (
          <g key={i} stroke={O} strokeWidth={6} strokeLinecap="round"><path d={`M${x - 12} 112 L${x + 12} 136 M${x + 12} 112 L${x - 12} 136`} /></g>
        ) : ojo === "feliz" ? (
          <path key={i} d={`M${x - 14} 128 Q${x} 110 ${x + 14} 128`} fill="none" stroke={O} strokeWidth={6} strokeLinecap="round" />
        ) : (
          <g key={i}>
            <ellipse cx={x} cy={124} rx={16} ry={18} fill="#fff" stroke={O} strokeWidth={4} />
            <circle cx={x + Math.sin(t * 2) * 3} cy={128} r={7} fill={O} />
            <path d={`M${x - 18} ${i ? 100 : 106} L${x + 18} ${i ? 106 : 100}`} stroke={O} strokeWidth={5} strokeLinecap="round" />
          </g>
        ),
      )}
      <path d={feliz ? "M72 166 Q100 192 128 166" : "M76 178 Q100 164 124 178"} fill="none" stroke={O} strokeWidth={6} strokeLinecap="round" />
      {!feliz && muerto < 0.5 && <rect x={112} y={160} width={50} height={8} rx={4} fill="#eee" stroke={O} strokeWidth={3} transform={`rotate(-14 112 164)`} />}
      {!feliz && muerto < 0.5 && <circle cx={160} cy={152} r={6} fill={ROJO} stroke={O} strokeWidth={3} />}
      <g transform="rotate(-20 52 90)"><rect x={30} y={84} width={44} height={14} rx={3} fill="#fff" stroke={O} strokeWidth={3} /><path d="M52 84 V98 M38 91 H66" stroke={ROJO} strokeWidth={4} /></g>
    </svg>
  );
};

/** Monitor de signos vitales: línea de latidos y porcentaje de salud. */
const Monitor: React.FC<{ t: number; salud: number; plano?: boolean }> = ({ t, salud, plano = false }) => {
  const col = salud > 60 ? VERDE : salud > 30 ? AMARILLO : ROJO;
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = i * 2.6, fase = (i / 60 + t * 0.9) % 1;
    const pico = !plano && fase > 0.42 && fase < 0.5 ? Math.sin(((fase - 0.42) / 0.08) * Math.PI * 2) * (14 + salud * 0.22) : 0;
    pts.push(`${x},${40 - pico}`);
  }
  return (
    <div style={S({ left: -88, top: -70, width: 176, height: 120, borderRadius: 10, background: "#10161c", border: `5px solid ${O}`, boxShadow: "0 6px 0 #0006" })}>
      <svg width={160} height={80} viewBox="0 0 160 80" style={{ left: 3, top: 6 }}>
        <polyline points={pts.join(" ")} fill="none" stroke={col} strokeWidth={3} />
      </svg>
      <div style={S({ left: 8, bottom: 4, font: `900 13px ${BODY}`, color: "#8aa" })}>SALUD</div>
      <div style={S({ right: 8, bottom: 0, font: `900 26px ${DISP}`, color: col })}>{Math.round(salud)}%</div>
    </div>
  );
};

/** Gorro de cirujano para poner sobre la cabeza de un personaje (Pj de ancho w con los pies en x, y). */
const Gorro: React.FC<{ x: number; y: number; w: number; color?: string }> = ({ x, y, w, color = "#3FA796" }) => (
  <div style={S({ left: x - w * 0.27, top: y - w * 1.53, width: w * 0.54, height: w * 0.2, borderRadius: `${w * 0.27}px ${w * 0.27}px 6px 6px`, background: color, border: `3px solid ${O}` })} />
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

export const Hospital: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, fin, d } = linea();
  const total = fin + 1.2;
  const A = IDS.map((id) => T[id] - 0.1);
  const [, a2, a3, a4, a5, a6, a7, a8, a9, a10, a11] = A;
  const D = (n: number) => d(`f${n}`);
  const loop = total - 0.75;
  const escena = t >= loop ? 12 : A.reduce((e, a, i) => (t >= a ? i + 1 : e), 1);
  const sonidos: { en: number; sfx: string; vol?: number }[] = [];
  const golpes: [number, number][] = [];
  let capa: React.ReactNode = null;
  let textos: React.ReactNode = null;
  let subTop = 470;
  let barra = true;

  // salud del kiosco a lo largo del video
  const zap = a9 + D(9) * 0.6;
  const salud = (tt: number) => {
    if (tt < a3) return 88;
    if (tt < a4) return lerp(88, 68, ip(tt, a3 + 0.3, a3 + 1));
    if (tt < a5) return lerp(68, 46, ip(tt, a4 + 0.3, a4 + 1));
    if (tt < a7) return lerp(46, 24, ip(tt, a5 + 0.3, a5 + 1));
    if (tt < zap) return lerp(24, 0, ip(tt, a7 + 0.2, a8));
    return lerp(0, 100, ip(tt, zap, zap + 0.6));
  };
  const s = salud(t);
  const plano = t >= a8 - 0.1 && t < zap;
  sonidos.push(...Array.from({ length: Math.floor(a8) }, (_, i) => ({ en: i + 0.45, sfx: "heart", vol: 0.25 })));
  sonidos.push({ en: a8 - 0.1, sfx: "flatline", vol: 0.5 });
  [a3, a4, a5].forEach((a) => sonidos.push({ en: a + 0.3, sfx: "beep", vol: 0.45 }, { en: a + 0.55, sfx: "beep", vol: 0.45 }));

  const sala = (k: number, paciente: React.ReactNode, extra?: React.ReactNode) => (
    <>
      <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: `linear-gradient(${CELESTE}, #9ED4CB)` })} />
      {plano && <div style={S({ left: -300, top: -300, width: 960, height: 1240, background: ROJO, opacity: 0.25 + 0.2 * Math.sin(t * 14) })} />}
      <div style={S({ left: -300, top: 470, width: 960, height: 500, background: "#E8EEF0", borderTop: `5px solid ${O}` })} />
      {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={S({ left: -100 + i * 110, top: 470, width: 4, height: 200, background: "#cfd8dc" })} />)}
      <div style={S({ left: 250, top: 70 + k * 0, width: 0, height: 0 })}><div style={S({ left: 0, top: 100 })}><Monitor t={t} salud={s} plano={plano} /></div></div>
      <div style={S({ left: 50, top: 400, width: 260, height: 40, borderRadius: 8, background: "#fff", border: `5px solid ${O}` })} />
      <div style={S({ left: 50, top: 440, width: 10, height: 70, background: "#9aa", border: `3px solid ${O}` })} />
      <div style={S({ left: 300, top: 440, width: 10, height: 70, background: "#9aa", border: `3px solid ${O}` })} />
      <div style={S({ left: 180, top: 410 })}>{paciente}</div>
      <div style={S({ left: 60, top: 370, width: 240, height: 64, borderRadius: "12px 12px 4px 4px", background: "#7FB7E8", border: `5px solid ${O}` })} />
      {extra}
    </>
  );
  const paciente = (opts: { muerto?: number; palido?: number; feliz?: boolean; salto?: number } = {}) => (
    <div style={S({ left: 0, top: -(opts.salto ?? 0) * 80, transform: `rotate(${Math.sin(t * 3) * 2}deg)` })}>
      <KioscoPaciente t={t} w={150} muerto={opts.muerto} palido={opts.palido} feliz={opts.feliz} />
    </div>
  );
  const medicos = (rubenExpr: "feliz" | "llora" | "shock", titoExpr: "manija" | "panico" | "aplastado", sacude = 0) => (
    <>
      <Pj x={40} y={600} w={150} rot={Math.sin(t * 20) * sacude}><Ruben expr={rubenExpr} t={t} /></Pj>
      <Gorro x={40} y={600} w={150} />
      <Pj x={320} y={600} w={150} rot={Math.sin(t * 22 + 1) * sacude}><Tito expr={titoExpr} t={t} cajas={false} /></Pj>
      <Gorro x={320} y={600} w={150} color="#5B8DEF" />
    </>
  );

  // ===== 1 · GANCHO =====
  sonidos.push({ en: 0, sfx: "slam", vol: 0.8 }, { en: 0.03, sfx: "flatline", vol: 0.35 }, { en: a2 - 0.05, sfx: "whoosh", vol: 0.5 });
  golpes.push([0.01, 12]);
  if (escena === 1) {
    const c = camara(t, [{ t: -9, x: 190, y: 320, z: 1.55, r: -4 }, { t: 0.35, x: 180, y: 340, z: 1.05, r: 0, d: 0.5 }, { t: a2 - 0.3, x: 180, y: 360, z: 1.15, r: 0, d: 1.5 }]);
    capa = <Mundo c={c}>{sala(0, paciente({ muerto: t < 0.8 ? 1 : 0 }))}</Mundo>;
    textos = <Golpe t={t} desde={-0.1} texto={<>VENDÍA BIEN…<br />Y SE MURIÓ IGUAL</>} top={20} size={36} color={AMARILLO} sombra={O} />;
  }

  // ===== 2 · Tito: "¡vendía re bien!" (ticket largo) =====
  if (escena === 2) {
    const c = camara(t, [...latigo(a2, 230, 380, 1.15), { t: a2 + D(2) * 0.5, x: 210, y: 380, z: 1.05, r: 0, d: 0.6 }]);
    const largo = lerp(20, 260, entra((t - a2 - 0.2) / 1.2));
    capa = (
      <Mundo c={c}>
        {sala(0, paciente(), (
          <>
            {medicos("feliz", "manija")}
            <div style={S({ left: 250, top: 300, width: 70, height: largo, background: "#FFFDF4", border: `3px solid ${O}`, transform: `rotate(${Math.sin(t * 3) * 3}deg)`, transformOrigin: "50% 0" })}>
              <div style={S({ left: 0, right: 0, top: 8, textAlign: "center", font: `900 10px ${BODY}`, color: O })}>VENDISTE</div>
              <div style={S({ left: 0, right: 0, top: 22, textAlign: "center", font: `900 14px ${DISP}`, color: VERDE })}>$120.000</div>
            </div>
          </>
        ))}
      </Mundo>
    );
    sonidos.push({ en: a2 + 0.2, sfx: "papel", vol: 0.4 });
  }

  // ===== 3 · Hemorragia de fiados =====
  if (escena === 3) {
    const c = camara(t, [...latigo(a3, 160, 380, 1.3, -1), { t: a3 + D(3) * 0.6, x: 170, y: 360, z: 1.1, r: 0, d: 0.6 }]);
    capa = (
      <Mundo c={c}>
        {sala(0, paciente(), (
          <>
            {medicos("shock", "panico", 3)}
            <div style={S({ left: 150, top: 330, width: 60, height: 40, background: "#1F1F1F", border: `3px solid ${O}`, borderRadius: 4, font: `10px/40px ${BODY}`, color: "#fff", textAlign: "center" })}>FIADOS</div>
            {Array.from({ length: 16 }, (_, i) => {
              const q = ((t - a3) * 1.1 + rnd(i)) % 1;
              const ang = -Math.PI / 2 + (rnd(i + 3) - 0.5) * 1.6;
              return <div key={i} style={S({ left: 180 + Math.cos(ang) * q * 200, top: 340 + Math.sin(ang) * q * 220 + q * q * 260, opacity: 1 - q * 0.3 })}><Papelito rot={q * 500 + i * 30} /></div>;
            })}
          </>
        ))}
      </Mundo>
    );
    sonidos.push(...Array.from({ length: 6 }, (_, i) => ({ en: a3 + 0.2 + i * 0.3, sfx: "papel", vol: 0.3 })));
    textos = <Chip t={t} desde={a3 + 0.3} hasta={a4} texto="HEMORRAGIA DE FIADOS" top={190} fondo={ROJO} color={BLANCO} size={18} />;
  }

  // ===== 4 · Anemia de precios =====
  if (escena === 4) {
    const c = camara(t, [...latigo(a4, 200, 360, 1.25), { t: a4 + D(4) * 0.6, x: 190, y: 360, z: 1.1, r: 0, d: 0.6 }]);
    const pal = ip(t, a4 + 0.2, a4 + 1);
    capa = (
      <Mundo c={c}>
        {sala(0, paciente({ palido: pal }), (
          <>
            {medicos("shock", "panico", 2)}
            {[0, 1, 2].map((i) => {
              const en = a4 + 0.4 + i * 0.35;
              return t >= en ? <div key={i} style={S({ left: 90 + i * 70, top: 250 + (i % 2) * 20, padding: "3px 8px", background: "#FFF6C8", border: `3px solid ${O}`, borderRadius: 4, font: `900 14px ${DISP}`, color: "#999", transform: `scale(${sp(t - en, 1.2)}) rotate(${(i - 1) * 8}deg)`, whiteSpace: "nowrap" })}>PRECIO VIEJO</div> : null;
            })}
          </>
        ))}
      </Mundo>
    );
    textos = <Chip t={t} desde={a4 + 0.3} hasta={a5} texto="ANEMIA DE PRECIOS" top={190} fondo={ROJO} color={BLANCO} size={18} />;
  }

  // ===== 5 · Coágulo de stock (cajas dormidas sobre el pecho) =====
  if (escena === 5) {
    const c = camara(t, [...latigo(a5, 170, 360, 1.25, -1), { t: a5 + D(5) * 0.6, x: 180, y: 360, z: 1.1, r: 0, d: 0.6 }]);
    capa = (
      <Mundo c={c}>
        {sala(0, paciente(), (
          <>
            {medicos("shock", "panico", 2)}
            {Array.from({ length: 6 }, (_, i) => {
              const en = a5 + 0.2 + i * 0.18, q = entra((t - en) / 0.3);
              if (t < en) return null;
              return <div key={i} style={S({ left: 120 + (i % 3) * 42, top: lerp(-100, 320 - Math.floor(i / 3) * 34, q), width: 40, height: 32, background: "#C99457", border: `3px solid ${O}`, borderRadius: 3, boxShadow: "inset 0 6px 0 #B07C42" })} />;
            })}
            {t >= a5 + 1.3 && [0, 1, 2].map((k) => <div key={k} style={S({ left: 260 + k * 14, top: 270 - k * 22 - ((t * 20) % 10), font: `900 ${16 + k * 4}px ${DISP}`, color: "#557", opacity: 0.8 })}>Z</div>)}
          </>
        ))}
      </Mundo>
    );
    sonidos.push(...Array.from({ length: 6 }, (_, i) => ({ en: a5 + 0.45 + i * 0.18, sfx: "thump", vol: 0.3 })));
    textos = <Chip t={t} desde={a5 + 0.3} hasta={a6} texto="COÁGULO DE STOCK" top={190} fondo={ROJO} color={BLANCO} size={18} />;
  }

  // ===== 6-8 · La receta: "¡que venda más!" → "¡lo perdemos!" =====
  sonidos.push({ en: a6 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a7, sfx: "slam", vol: 0.6 }, { en: a8 - 0.05, sfx: "whoosh", vol: 0.5 });
  golpes.push([a7 + 0.05, 8], [a8, 6]);
  if (escena >= 6 && escena <= 8) {
    const c = escena === 6
      ? camara(t, [...latigo(a6, 180, 360, 1.0), { t: a6 + D(6), x: 180, y: 380, z: 1.3, r: 0, d: D(6) }])
      : escena === 7
        ? camara(t, [{ t: -9, x: 180, y: 380, z: 1.3, r: 0 }, { t: a7 + 0.1, x: 180, y: 420, z: 1.0, r: 3, d: 0.15 }])
        : camara(t, [{ t: -9, x: 180, y: 380, z: 1.0, r: 0 }, { t: a8 + 0.1, x: 250, y: 220, z: 1.6, r: -4, d: 0.2 }]);
    capa = (
      <Mundo c={c}>
        {sala(0, paciente({ muerto: escena === 8 ? 1 : 0 }), (
          <>
            {medicos(escena >= 7 ? "shock" : "feliz", escena >= 7 ? "panico" : "manija", escena >= 7 ? 4 : 0)}
            {escena === 6 && t >= a6 + 0.4 && (
              <div style={S({ left: 120, top: 230, width: 120, height: 150, background: "#fff", border: `4px solid ${O}`, borderRadius: 4, transform: `rotate(-6deg) scale(${sp(t - a6 - 0.4, 1.15)})` })}>
                <div style={S({ left: 0, right: 0, top: 6, textAlign: "center", font: `900 14px ${BODY}`, color: "#3FA796" })}>RECETA</div>
                <div style={S({ left: 10, top: 40, font: `22px "Permanent Marker", ${BODY}`, color: O, transform: "rotate(-4deg)", opacity: ip(t, a6 + 0.8, a6 + 1.4) })}>vender<br />MÁS</div>
              </div>
            )}
          </>
        ))}
      </Mundo>
    );
    textos = escena === 7 ? <Golpe t={t} desde={a7 + 0.05} texto="¡QUE VENDA MÁS!" top={190} size={40} color={AMARILLO} sombra={O} rot={-3} /> : escena === 8 ? <Golpe t={t} desde={a8} texto="¡LO PERDEMOS!" top={190} size={44} color={ROJO} sombra={O} /> : null;
  }

  // ===== 9 · ¡Despejen! Nora con el celular de desfibrilador =====
  sonidos.push({ en: a9 - 0.15, sfx: "slam", vol: 0.5 }, { en: zap - 0.05, sfx: "desfibrilador", vol: 0.8 }, { en: zap + 0.6, sfx: "heart", vol: 0.5 }, { en: zap + 0.9, sfx: "ding", vol: 0.5 });
  golpes.push([zap, 16]);
  if (escena === 9) {
    const c = camara(t, [...latigo(a9, 200, 360, 1.15), { t: zap, x: 180, y: 360, z: 1.35, r: 4, d: 0.1 }, { t: zap + 0.3, x: 180, y: 360, z: 1.05, r: 0, d: 0.4 }]);
    const salto = t >= zap ? Math.sin(clamp((t - zap) / 0.5, 0, 1) * Math.PI) : 0;
    capa = (
      <Mundo c={c}>
        {sala(0, paciente({ muerto: t < zap ? 1 : 0, salto, feliz: t >= zap + 0.4 }), (
          <>
            <Pj x={lerp(430, 290, entra((t - a9) / 0.3))} y={600} w={160}><Nora expr="gana" t={t} /></Pj>
            {[0, 1].map((i) => (
              <div key={i} style={S({ left: 150 + i * 50, top: 300 + (t < zap ? -30 + Math.sin(t * 30) * 4 : 0), width: 34, height: 60, borderRadius: 8, background: "#0b0d14", border: `3px solid #3a3f55`, boxShadow: t >= zap && t < zap + 0.3 ? "0 0 30px 10px #fff59d" : undefined, transform: `rotate(${i ? 12 : -12}deg)` })}>
                <div style={S({ left: 3, top: 4, right: 3, bottom: 4, borderRadius: 4, background: VERDE })} />
              </div>
            ))}
            {t >= zap && t < zap + 0.35 && Array.from({ length: 8 }, (_, i) => <div key={i} style={S({ left: 180, top: 330, width: 160, height: 4, background: "#FFF59D", transformOrigin: "0 50%", transform: `rotate(${i * 45 + t * 200}deg)` })} />)}
          </>
        ))}
      </Mundo>
    );
    textos = <Golpe t={t} desde={a9} texto="¡DESPEJEN!" top={190} size={48} color={AMARILLO} sombra={O} rot={-4} />;
  }

  // ===== 10 · Comparación: VENDER MÁS ↓ vs SABER CUÁNTO TE QUEDA ↑ (app real) =====
  sonidos.push({ en: a10 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: a10 + 0.1, sfx: "thump", vol: 0.4 }, { en: a10 + D(10) * 0.85, sfx: "ding", vol: 0.5 });
  if (escena === 10) {
    const kk = entra((t - a10) / 0.3);
    const r = aGrabacion(t, [[a10, 4.0], [a10 + D(10) * 0.7, 6.4]], 12.1);
    barra = false;
    capa = (
      <>
        <div style={S({ inset: 0, background: O })} />
        <div style={S({ left: 8 - (1 - kk) * 200, top: 90, width: 168, height: 390, borderRadius: 16, overflow: "hidden", background: "linear-gradient(#3a0a10, #160407)", border: `4px solid ${ROJO}` })}>
          <div style={S({ left: 0, right: 0, top: 14, textAlign: "center", font: `900 24px/1.05 ${DISP}`, color: ROJO })}>VENDER<br />MÁS</div>
          <div style={S({ left: 74, top: 110, width: 20, height: 220, background: "#333", borderRadius: 6 })}>
            <div style={S({ left: 0, right: 0, bottom: 0, height: `${lerp(80, 8, ip(t, a10, a10 + 1.5))}%`, background: ROJO, borderRadius: 6 })} />
          </div>
          <div style={S({ left: 0, right: 0, top: 340, textAlign: "center", font: `900 32px ${DISP}`, color: ROJO })}>↓</div>
        </div>
        <div style={S({ left: 184 + (1 - kk) * 200, top: 90, width: 168, height: 390, borderRadius: 16, overflow: "hidden", background: "linear-gradient(#0d3a26, #041a10)", border: `4px solid ${VERDE}` })}>
          <div style={S({ left: 0, right: 0, top: 14, textAlign: "center", font: `900 20px/1.05 ${DISP}`, color: VERDE })}>SABER CUÁNTO<br />TE QUEDA</div>
          <div style={S({ left: 84, top: 250 })}><Tel src="tomas/tt-18/app.mp4" r={r} w={118} alto={616 / 360} barra /></div>
        </div>
      </>
    );
    subTop = 500;
  }

  // ===== 11 · CTA: el kiosco sano bailando, los médicos con vergüenza =====
  const cta = a11 + D(11) * 0.5;
  sonidos.push({ en: a11 - 0.05, sfx: "whoosh", vol: 0.5 }, { en: cta, sfx: "ding", vol: 0.5 }, ...Array.from({ length: 6 }, (_, i) => ({ en: cta + 0.12 + i * 0.07, sfx: "tic", vol: 0.25 })), { en: loop - 0.05, sfx: "whoosh", vol: 0.55 }, { en: loop, sfx: "slam", vol: 0.6 });
  golpes.push([loop, 8]);
  if (escena === 11) {
    const c = camara(t, [...latigo(a11, 180, 380, 1.0), { t: a11 + 0.4, x: 180, y: 380, z: 1.05, r: 0, d: 3 }]);
    const tipeo = "KIOSCO".slice(0, Math.floor(clamp((t - cta - 0.1) / 0.42, 0, 1) * 6));
    capa = (
      <Mundo c={c}>
        {sala(0, <div style={S({ left: 0, top: -Math.abs(Math.sin(t * 6)) * 30, transform: `rotate(${Math.sin(t * 6) * 10}deg)` })}><KioscoPaciente t={t} w={150} feliz /></div>, (
          <>
            {medicos("llora", "aplastado")}
            <Pj x={290} y={640} w={130}><Nora expr="gana" t={t} /></Pj>
          </>
        ))}
      </Mundo>
    );
    barra = t < cta;
    textos = (
      <>
        {t >= cta && (
          <div style={S({ left: 30, right: 30, top: 40, height: 60, borderRadius: 30, background: BLANCO, border: `3px solid ${O}`, transform: `scale(${sp(t - cta, 1.1)})`, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", boxShadow: "0 8px 0 #0006" })}>
            <span style={{ position: "relative", font: `600 18px ${BODY}`, color: "#888" }}>Comentá:</span>
            <span style={{ position: "relative", font: `900 30px ${DISP}`, color: O }}>{tipeo}<span style={{ position: "relative", opacity: Math.sin(t * 12) > 0 ? 1 : 0, color: "#FE2C55" }}>|</span></span>
          </div>
        )}
        <Chip t={t} desde={a11 + D(11) + 0.1} hasta={999} texto="7 días gratis · $12.900 por mes" top={116} fondo={VERDE} color={BLANCO} size={17} />
      </>
    );
  }

  // ===== 12 · Loop =====
  if (escena === 12) {
    const c = camara(t, [{ t: -9, x: 190, y: 320, z: 1.55, r: -4 }]);
    capa = <Mundo c={c}>{sala(0, paciente({ muerto: 1 }))}</Mundo>;
    textos = <Golpe t={t} desde={loop} texto={<>VENDÍA BIEN…<br />Y SE MURIÓ IGUAL</>} top={20} size={36} color={AMARILLO} sombra={O} />;
  }

  const tramo = tramoSub(t, T, d);
  const col = s > 60 ? VERDE : s > 30 ? AMARILLO : ROJO;
  const fondo = (
    <>
      {capa}
      {false && barra && (
        <div style={S({ left: 40, right: 40, top: 122, height: 40 })}>
          <div style={S({ left: 0, right: 0, top: 0, font: `900 12px ${BODY}`, color: O, textAlign: "center", textShadow: "0 1px 0 #fff" })}>SALUD DEL KIOSCO</div>
          <div style={S({ left: 0, right: 0, top: 16, height: 18, borderRadius: 9, background: "#0006", border: `3px solid ${O}`, overflow: "hidden" })}>
            <div style={S({ left: 0, top: 0, bottom: 0, width: `${s}%`, background: col })} />
          </div>
        </div>
      )}
      {textos}
      <Subtitulo t={t} tramo={tramo} top={subTop} />
      <div style={S({ inset: 0, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, #0008 100%)" })} />
      {t >= zap && t < zap + 0.3 && <div style={S({ inset: 0, background: "#fff", opacity: 0.9 * (1 - (t - zap) / 0.3) })} />}
      {[0.01, a2, a6, a10, a11, loop].map((x, k) => (t >= x && t < x + 0.14 ? <div key={k} style={S({ inset: 0, background: "#fff", opacity: (k === 0 ? 0.7 : 0.4) * (1 - (t - x) / 0.14) })} /> : null))}
    </>
  );
  const hs = temblor(t, golpes);
  return (
    <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos.filter((x) => x.en >= 0 && x.en < total)} ocultos={[]} fondo={fondo} frente={null}
      sobre={<><Voces carpeta="tt-24" T={T} ids={IDS} fps={fps} /><Pulso fps={fps} fin={total} silencios={[[a8 - 0.1, zap + 0.2]]} vol={0.1} /></>} />
  );
};
