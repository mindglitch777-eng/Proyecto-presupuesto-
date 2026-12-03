import { useThree } from "@react-three/fiber";
import React from "react";
import { Audio, Img, OffthreadVideo, Sequence, getStaticFiles, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import dialogo from "../../public/voces/tt-15/dialogo.json";
import { clamp, eIO } from "../lib/anim";
import { BODY, DISP } from "../lib/fuentes";
import { guionSchema } from "../lib/guion";
import type { VideoProps } from "../Video";
import { Marco, temblor } from "../v6/comun";
import { entra, sp } from "../v8/comun";
import { Pulso } from "./motion";

// TT-15 "KIOSQUERO: vendiste $120.000. ¿Cuánto ganaste?" (03/12/2026). Torre 3D de 12 fajos de $10.000 que se desarma
// (proveedor ~8, alquiler y luz ~2, gastos ½) y quedan menos de 2 ($19.000, demo fb-01). Comparación loca: de 6 clientes,
// solo 1 te paga a vos (19/120 ≈ 1/6). Después la app real de frente.

const FR = dialogo.frases as Record<string, { dur: number }>;
const dur = (id: string) => FR[id]?.dur ?? 2;
const IDS = ["g1", "g2", "g3", "g4", "g5", "g6", "g7"];
const AIRE: Record<string, number> = { g1: 0.3, g2: 0.2, g3: 0.3, g4: 0.35, g5: 0.3, g6: 0.3 };
const TXT: Record<string, string> = {
  g1: "Kiosquero: vendiste $120.000. ¿Cuánto ganaste?", g2: "Mirá la torre: 12 fajos de $10.000.", g3: "El proveedor se lleva casi 8. Alquiler y luz, casi 2. Los gastos, medio.",
  g4: "Te quedan menos de 2: $19.000.", g5: "Es como si de 6 clientes, solo 1 te pagara a vos.", g6: "En Claro te lo dice cada noche, con un audio de 20 segundos.",
  g7: "Probala 7 días gratis. Comentá KIOSCO y te la paso.",
};
function linea() {
  const T: Record<string, number> = {};
  let c = 0.06;
  for (const id of IDS) { T[id] = c; c += dur(id) + (AIRE[id] ?? 0.2); }
  return { T, total: c + 0.7 };
}
export const durTT15 = () => linea().total;
const g = guionSchema.parse({ id: "tt-15", titulo: "La torre", duracionSeg: 25, voz: null, ganchos: [{ lineas: ["", "", ""], voz: "" }], lineas: [], sonidos: [] });

const VIOLETA = "#1A0B3D", VIOLETA2 = "#07031A", NEON = "#3DFF8F", AMARILLO = "#FFE21A", ROJO = "#FF2E4D", NOCHE = "#0F1628", CREMA = "#F5EFE4", VERDE = "#00B36B";
const ap = (t: number, a: number, d = 0.35) => entra((t - a) / d);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- 3D ----------
const Camara: React.FC<{ p: [number, number, number]; mira: [number, number, number] }> = ({ p, mira }) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  cam.position.set(...p);
  cam.lookAt(...mira);
  cam.updateProjectionMatrix();
  return null;
};

const Fajo: React.FC<{ pos: [number, number, number]; rot?: number; alto?: number; brillo?: number; escala?: number }> = ({ pos, rot = 0, alto = 1, brillo = 0, escala = 1 }) => (
  <group position={pos} rotation={[0, rot, 0]} scale={[escala, escala * alto, escala]}>
    <mesh castShadow receiveShadow position={[0, 0.15, 0]}>
      <boxGeometry args={[1.56, 0.3, 0.66]} />
      <meshStandardMaterial color="#7FD39A" roughness={0.55} metalness={0.05} emissive={NEON} emissiveIntensity={brillo * 0.6} />
    </mesh>
    {[-0.6, 0.6].map((x) => (
      <mesh key={x} position={[x, 0.15, 0]}>
        <boxGeometry args={[0.16, 0.32, 0.68]} />
        <meshStandardMaterial color={AMARILLO} roughness={0.4} emissive={AMARILLO} emissiveIntensity={brillo * 0.3} />
      </mesh>
    ))}
    <mesh position={[0, 0.305, 0]}>
      <boxGeometry args={[0.5, 0.01, 0.3]} />
      <meshStandardMaterial color="#2E8B57" />
    </mesh>
  </group>
);

// 12 fajos: 3 columnas × 4 de alto. Grupos: 0-7 proveedor (vuelan a la izquierda), 8-9 alquiler y luz (arriba),
// 10 gastos (medio fajo que se encoge a la mitad y se va), 11 + medio fajo → vos.
const POS: [number, number, number][] = Array.from({ length: 12 }, (_, i) => [((i % 2) - 0.5) * 1.7, Math.floor(i / 2) * 0.31, 0]);

const Torre3D: React.FC<{ t: number; T: Record<string, number>; d: (k: string) => number }> = ({ t, T, d }) => {
  const sale1 = ap(t, T.g3 + 0.2, 0.9), sale2 = ap(t, T.g3 + d("g3") * 0.45, 0.8), sale3 = ap(t, T.g3 + d("g3") * 0.78, 0.7);
  const gira = t < T.g4 ? t * 0.35 : T.g4 * 0.35 + (t - T.g4) * 0.12;
  const brilla = t >= T.g4 ? 0.6 + 0.4 * Math.sin(t * 6) : 0;
  const caer = (i: number) => clamp((t + 0.75 - i * 0.03) / 0.3, 0, 1);
  const cp: [number, number, number] = t < T.g4 ? [0, lerp(3.2, 2.6, eIO(clamp(t / 3, 0, 1))), lerp(7.6, 6.6, eIO(clamp(t / 3, 0, 1)))] : [0, lerp(2.6, 1.6, eIO(clamp((t - T.g4) / 0.8, 0, 1))), lerp(6.6, 3.6, eIO(clamp((t - T.g4) / 0.8, 0, 1)))];
  return (
    <>
      <Camara p={cp} mira={[0, t < T.g4 ? 1.0 : 0.25, 0]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 6, 4]} intensity={1.6} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <pointLight position={[-3, 2, 2]} intensity={14} color="#8A5CFF" />
      <pointLight position={[3, 1.5, -1]} intensity={10} color={NEON} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#120830" roughness={0.25} metalness={0.4} />
      </mesh>
      <group rotation={[0, gira, 0]}>
        {POS.map((p, i) => {
          const c = caer(i);
          let [x, y, z] = p;
          y += (1 - eIO(c)) * 1.5;
          let esc = 1, alto = 1;
          if (i < 8) { x -= sale1 * (7 + i); y += sale1 * (i % 3); z -= sale1 * 2; }
          else if (i < 10) { y += sale2 * 7; x += (i - 8.5) * sale2 * 2; }
          else if (i === 10) { alto = 1 - 0.5 * sale3; x += sale3 * 8; y += sale3 * 0.5; }
          else { x = lerp(x, 0, sale1); y = lerp(y, 0, sale1); }
          if (i === 10 && sale1 > 0 && sale3 === 0) { x = lerp(p[0], 0, sale1); y = lerp(p[1], 0.31, sale1); }
          if (i === 10 && sale3 > 0) { y = 0.31 + sale3 * 0.5; }
          if (i === 9) alto = 1 - 0.2 * sale2; // "casi dos"
          if (i < 8) esc = 1 - sale1 * 0.2;
          return <Fajo key={i} pos={[x, Math.max(0, y), z]} escala={esc} alto={alto} brillo={i >= 10 ? brilla : 0} />;
        })}
        {/* medio fajo de "vos" (el 11 es entero; este completa 1,9) */}
        {sale3 > 0 ? <Fajo pos={[0, 0.31, 0]} alto={0.9 * ap(t, T.g3 + d("g3") * 0.78 + 0.2, 0.4)} brillo={brilla} /> : null}
      </group>
    </>
  );
};

// ---------- 2D ----------
const Etiqueta: React.FC<{ t: number; desde: number; hasta: number; x: number; y: number; texto: string; monto: string; color: string }> = ({ t, desde, hasta, x, y, texto, monto, color }) => (t < desde || t > hasta ? null : (
  <div style={{ left: x, top: y, transform: `scale(${sp(t - desde, 1.1, 18, 0.5)}) rotate(-3deg)`, opacity: 1 - clamp((t - hasta + 0.25) / 0.25, 0, 1) }}>
    <div style={{ position: "relative", padding: "6px 12px", borderRadius: 12, background: color, boxShadow: "0 10px 24px rgba(0,0,0,.45)" }}>
      <div style={{ position: "relative", font: `800 11px ${BODY}`, letterSpacing: 1.4, color: "#fff", opacity: 0.85 }}>{texto}</div>
      <div style={{ position: "relative", font: `800 26px/1 ${DISP}`, color: "#fff" }}>{monto}</div>
    </div>
  </div>
));

const Cliente: React.FC<{ x: number; color: string; t: number; desde: number }> = ({ x, color, t, desde }) => {
  const s = sp(t - desde, 1.05, 16, 0.55);
  return (
    <svg viewBox="0 0 50 90" width={50} height={90} style={{ left: x, top: 250, transform: `translateY(${(1 - s) * 80}px)`, opacity: clamp(s * 2, 0, 1) }}>
      <circle cx={25} cy={18} r={13} fill={color} />
      <path d="M5 88 Q5 40 25 38 Q45 40 45 88 Z" fill={color} />
    </svg>
  );
};

export const LaTorre: React.FC<VideoProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { T, total } = linea();
  const d = dur;
  const fin3d = T.g5 - 0.05;
  const cierre = T.g7 - 0.1;
  const vos = 120000 - 78000 * ap(t, T.g3 + 0.2, 0.9) - 18000 * ap(t, T.g3 + d("g3") * 0.45, 0.8) - 5000 * ap(t, T.g3 + d("g3") * 0.78, 0.7);

  const fondo = <div style={{ inset: 0, background: `radial-gradient(100% 70% at 50% 55%, ${VIOLETA}, ${VIOLETA2})` }} />;
  const tres = t < fin3d + 0.4 ? <Torre3D t={t} T={T} d={d} /> : null;

  // comparación: 6 clientes
  const clientes = t >= fin3d ? (
    <div style={{ inset: 0, background: `radial-gradient(100% 70% at 50% 45%, #2A0F5C, ${VIOLETA2})`, clipPath: `circle(${lerp(0, 760, eIO(ap(t, fin3d, 0.5)))}px at 180px 330px)` }}>
      <div style={{ left: 0, right: 0, top: 120, textAlign: "center", transform: `scale(${sp(t - fin3d - 0.1, 1.05)})` }}>
        <div style={{ position: "relative", font: `800 36px/1 ${DISP}`, color: "#fff" }}>De 6 clientes…</div>
      </div>
      {Array.from({ length: 6 }, (_, i) => {
        const x = 16 + i * 56;
        const va = ap(t, T.g5 + 0.9 + i * 0.12, 0.6);
        const esVos = i === 5;
        return (
          <React.Fragment key={i}>
            <Cliente x={x} color={esVos ? NEON : "#9C8CD6"} t={t} desde={fin3d + 0.15 + i * 0.07} />
            <div style={{ left: x + 13 + (esVos ? 0 : -x - 13 + 20 + (i % 3) * 120) * va, top: 236 + (esVos ? va * 170 : -va * 120), width: 24, height: 24, borderRadius: 12, background: AMARILLO, border: "2px solid #b08a00", font: `800 13px/20px ${DISP}`, textAlign: "center", color: "#6a5300", opacity: t > fin3d + 0.4 ? 1 - (esVos ? 0 : va * 0.8) : 0 }}>$</div>
          </React.Fragment>
        );
      })}
      {t >= T.g5 + 1.4 ? (
        <div style={{ left: 0, right: 0, top: 410, textAlign: "center", transform: `scale(${sp(t - T.g5 - 1.4, 1.12, 16, 0.5)})` }}>
          <span style={{ position: "relative", display: "inline-block", padding: "8px 18px", borderRadius: 14, background: NEON, color: VIOLETA2, font: `800 30px ${DISP}`, boxShadow: "0 8px 0 #1a9c55" }}>solo 1 te paga a VOS</span>
        </div>
      ) : null}
      {t >= T.g5 + 0.9 ? <div style={{ left: 0, right: 0, top: 170, textAlign: "center", font: `700 13px ${BODY}`, color: "#cfc6f5", opacity: ap(t, T.g5 + 0.9) }}>proveedor · alquiler · luz · tarjeta…</div> : null}
    </div>
  ) : null;

  // la app
  const app = t >= T.g6 - 0.1 ? (
    <div style={{ inset: 0, background: `radial-gradient(110% 80% at 50% 40%, #FFFFFF, ${CREMA})`, clipPath: `circle(${lerp(0, 760, eIO(ap(t, T.g6 - 0.1, 0.5)))}px at 180px 460px)` }}>
      {(() => {
        const z = t >= cierre ? 1 - 0.42 * eIO(ap(t, cierre, 0.6)) : 1;
        const res = t >= T.g6 + 2.2;
        const zz = res && t < cierre ? 1 + 0.25 * eIO(ap(t, T.g6 + 2.2, 0.5)) : z;
        return (
          <div style={{ left: 62, top: 120, width: 236, height: 404, borderRadius: 30, padding: 9, background: "linear-gradient(145deg,#232b3c,#06080d)", boxShadow: "0 30px 60px rgba(15,22,40,.3)", transform: `scale(${zz}) translateY(${t >= cierre ? 40 * eIO(ap(t, cierre, 0.6)) : 0}px)`, transformOrigin: "50% 30%" }}>
            <div style={{ left: 9, top: 9, right: 9, bottom: 9, borderRadius: 22, overflow: "hidden", background: "#fff" }}>
              {!res ? (
                <Sequence from={Math.round((T.g6 - 0.1) * fps)} layout="none">
                  <OffthreadVideo src={staticFile("tomas/fb-01/app.mp4")} startFrom={Math.round(3.6 * 30)} playbackRate={3.6} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0" }} />
                </Sequence>
              ) : <Img src={staticFile("tomas/fb-01/resultado.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 8%" }} />}
            </div>
          </div>
        );
      })()}
      {t < cierre ? (
        <div style={{ left: 0, right: 0, top: 50, textAlign: "center", transform: `scale(${sp(t - T.g6, 1.08)})` }}>
          <span style={{ position: "relative", display: "inline-block", padding: "7px 16px", borderRadius: 999, background: NOCHE, color: AMARILLO, font: `800 20px ${DISP}` }}>{t < T.g6 + 2.2 ? "UN AUDIO DE 20 s" : "TU GANANCIA, CADA NOCHE"}</span>
        </div>
      ) : (
        <>
          <div style={{ left: 0, right: 0, top: 30, textAlign: "center", opacity: ap(t, cierre + 0.2) }}>
            <div style={{ position: "relative", font: `800 42px ${DISP}`, color: NOCHE, letterSpacing: -1 }}>En Claro</div>
            <div style={{ position: "relative", font: `700 15px ${BODY}`, color: VERDE }}>Tené claro tu negocio</div>
          </div>
          <div style={{ left: 0, right: 0, top: 470, textAlign: "center", transform: `scale(${t > cierre + 0.5 ? sp(t - cierre - 0.5, 1.1) : 0}) rotate(-2deg)` }}>
            <span style={{ position: "relative", display: "inline-block", padding: "9px 20px", borderRadius: 999, background: AMARILLO, color: NOCHE, font: `800 22px ${DISP}`, boxShadow: `0 6px 0 ${ROJO}` }}>7 DÍAS GRATIS</span>
          </div>
          <div style={{ left: 28, right: 28, top: 526, height: 62, borderRadius: 31, background: NOCHE, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${t > cierre + 0.9 ? sp(t - cierre - 0.9, 1.08) * (1 + 0.03 * Math.sin(t * 7)) : 0})` }}>
            <span style={{ position: "relative", font: `800 23px ${DISP}`, color: "#fff" }}>{"Comentá "}<span style={{ position: "relative", color: AMARILLO }}>KIOSCO</span></span>
          </div>
        </>
      )}
    </div>
  ) : null;

  const hook = t < T.g2 + 0.2 ? (
    <>
      <div style={{ left: 0, right: 0, top: 30, textAlign: "center", transform: `scale(${t < 0.03 ? 1.3 : sp(t + 0.1, 1.0, 24, 0.45)}) rotate(-3deg)` }}>
        <span style={{ position: "relative", display: "inline-block", padding: "4px 16px 8px", background: AMARILLO, borderRadius: 10, font: `800 42px ${DISP}`, color: VIOLETA2, letterSpacing: -1, boxShadow: `0 8px 0 ${NEON}` }}>KIOSQUERO:</span>
      </div>
      <div style={{ left: 0, right: 0, top: 106, textAlign: "center", font: `800 28px/1.1 ${DISP}`, color: "#fff", whiteSpace: "nowrap" }}>{"vendiste\u00a0"}<span style={{ position: "relative", color: NEON }}>$120.000</span></div>
      <div style={{ left: 0, right: 0, top: 146, textAlign: "center", font: `800 40px/1.05 ${DISP}`, color: "#fff", letterSpacing: -1.5, whiteSpace: "nowrap", textShadow: `0 6px 0 ${ROJO}`, transform: `scale(${t >= T.g1 + d("g1") * 0.45 ? sp(t - T.g1 - d("g1") * 0.45, 1.15, 18, 0.45) : 0.001})` }}>¿cuánto ganaste?</div>
    </>
  ) : null;

  const marcador = t >= T.g2 && t < fin3d ? (
    <div style={{ left: 0, right: 0, top: 26, textAlign: "center" }}>
      <span style={{ position: "relative", display: "inline-block", padding: "6px 16px", borderRadius: 14, background: "rgba(0,0,0,.5)", border: `2px solid ${vos < 30000 ? NEON : "#8A5CFF"}`, font: `800 12px ${BODY}`, letterSpacing: 2, color: "#d9ceff" }}>{vos < 30000 ? "TE QUEDA" : "EN LA TORRE"} <span style={{ position: "relative", font: `800 24px ${DISP}`, color: vos < 30000 ? NEON : "#fff", marginLeft: 8, letterSpacing: 0 }}>${Math.round(vos).toLocaleString("es-AR")}</span></span>
    </div>
  ) : null;
  const torreTxt = t >= T.g2 && t < T.g3 ? (
    <div style={{ left: 0, right: 0, top: 470, textAlign: "center", transform: `scale(${sp(t - T.g2 - 0.2, 1.1, 18, 0.5)})` }}>
      <span style={{ position: "relative", display: "inline-block", padding: "6px 14px", borderRadius: 12, background: "#8A5CFF", color: "#fff", font: `800 24px ${DISP}` }}>12 fajos × $10.000</span>
    </div>
  ) : null;
  const vosTxt = t >= T.g4 + 0.2 && t < fin3d ? (
    <div style={{ left: 0, right: 0, top: 440, textAlign: "center", transform: `scale(${sp(t - T.g4 - 0.2, 1.15, 16, 0.45)})` }}>
      <span style={{ position: "relative", display: "inline-block", padding: "10px 20px", borderRadius: 16, background: NEON, color: VIOLETA2, font: `800 40px ${DISP}`, boxShadow: "0 8px 0 #1a9c55" }}>VOS: $19.000</span>
    </div>
  ) : null;

  const hablando = IDS.find((id) => t >= T[id] && t < T[id] + d(id) + 0.1);
  const sub = hablando && !["g1", "g7"].includes(hablando) ? (
    <div style={{ left: 14, right: 14, top: 600, textAlign: "center" }}>
      <span style={{ position: "relative", display: "inline-block", padding: "5px 12px", borderRadius: 10, background: "rgba(0,0,0,.6)", font: `600 12.5px/1.3 ${BODY}`, color: "#fff" }}>{TXT[hablando]}</span>
    </div>
  ) : null;

  const frente = (
    <>
      <Etiqueta t={t} desde={T.g3 + 0.4} hasta={T.g4} x={14} y={200} texto="PROVEEDOR" monto="−$78.000" color={ROJO} />
      <Etiqueta t={t} desde={T.g3 + d("g3") * 0.45 + 0.2} hasta={T.g4} x={196} y={120} texto="ALQUILER Y LUZ" monto="−$18.000" color="#8A5CFF" />
      <Etiqueta t={t} desde={T.g3 + d("g3") * 0.78 + 0.1} hasta={T.g4} x={206} y={330} texto="GASTOS" monto="−$5.000" color="#D9731E" />
      {hook}{marcador}{torreTxt}{vosTxt}
      {clientes}{app}
      {sub}
      <div style={{ inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,.35) 100%)" }} />
      
    </>
  );

  const sonidos: { en: number; sfx: string; vol?: number }[] = [
    { en: 0, sfx: "slam", vol: 0.6 }, ...Array.from({ length: 12 }, (_, i) => ({ en: 0.02 + i * 0.035 + 0.3, sfx: "tic", vol: 0.25 })),
    { en: T.g1 + d("g1") * 0.45, sfx: "thump", vol: 0.5 }, { en: T.g2 + 0.2, sfx: "ding", vol: 0.35 },
    { en: T.g3 + 0.2, sfx: "whoosh", vol: 0.5 }, { en: T.g3 + 0.4, sfx: "coins", vol: 0.4 }, { en: T.g3 + d("g3") * 0.45, sfx: "whoosh", vol: 0.45 }, { en: T.g3 + d("g3") * 0.78, sfx: "whoosh", vol: 0.4 },
    { en: T.g4 + 0.2, sfx: "ding", vol: 0.5 }, { en: fin3d, sfx: "whoosh", vol: 0.45 }, ...Array.from({ length: 6 }, (_, i) => ({ en: T.g5 + 0.9 + i * 0.12, sfx: "tic", vol: 0.3 })),
    { en: T.g5 + 1.4, sfx: "thump", vol: 0.45 }, { en: T.g6 - 0.1, sfx: "whoosh", vol: 0.45 }, { en: T.g6 + 2.2, sfx: "ding", vol: 0.45 },
    { en: cierre, sfx: "whoosh", vol: 0.4 }, { en: cierre + 0.5, sfx: "thump", vol: 0.45 }, { en: cierre + 0.9, sfx: "ding", vol: 0.4 },
  ];
  const archivos = getStaticFiles().map((f) => f.name);
  const voces = IDS.filter((id) => archivos.includes(`voces/tt-15/${id}.mp3`)).map((id) => (
    <Sequence key={id} from={Math.round(T[id] * fps)} durationInFrames={Math.round((d(id) + 0.6) * fps)} layout="none"><Audio src={staticFile(`voces/tt-15/${id}.mp3`)} /></Sequence>
  ));
  const hs = temblor(t, [[0.02, 6], [T.g1 + d("g1") * 0.45, 5], [T.g3 + 0.2, 4], [T.g4 + 0.2, 5], [T.g5 + 1.4, 4]]);
  return <Marco g={g} voz={null} pal={[]} cam={{ z: 1, rot: 0, tx: 0, ty: 0, blur: 0 }} hs={hs} wf={0} red={0} frame={frame} t={t} sonidos={sonidos} ocultos={[]} fondo={fondo} tres={tres} frente={frente} sobre={<>{voces}<Pulso fps={fps} fin={total} silencios={[]} vol={0.11} /></>} />;
};
