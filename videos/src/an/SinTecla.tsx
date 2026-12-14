import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import dialogo from "../../public/voces/an-02/dialogo.json";
import { BODY, DISP } from "../lib/fuentes";
import { Estudio, cajaR, useImagen, useLienzo } from "../v8/estudio3d";
import { Reloj3D } from "../v8/modelos3d";
import { Cine, Texto3D } from "../vnc/cine";
import { Pulso, Voces, lineaDeVoz } from "../tt/motion";
import { Modelo } from "./glb";

// Anuncio AN-02 "Cerró la caja sin tocar una tecla" (13/12/2026): piloto del estilo premium de anuncios.
// Fondo casi negro, acento azul eléctrico, 3D con @remotion/three y modelos libres de Kenney (CC0, videos/assets/3d),
// luz con sombras, fondo desenfocado y física exagerada (todo calculado desde el tiempo). Pantalla real de la app: demo an-02.
// Voces: guiones/dialogos/an-02.json (Orus). Variante 0 = el teclado cae del cielo; variante 1 = el celular cae sobre el teclado.

const CIELO = "#eef2f7";
const AZUL = "#2F6BFF", CELESTE = "#5CB8FF", NEGRO = "#04060B", WA = "#25D366", BLANCO = "#ffffff";
const K3 = "assets/3d";
export const MOD = {
  teclado: `${K3}/furniture-kit/computerKeyboard.glb`,
  caja: `${K3}/mini-market/cash-register.glb`,
  empleado: `${K3}/mini-characters/character-male-f.glb`,
  oficinista: `${K3}/mini-characters/character-male-d.glb`,
  estante: `${K3}/mini-market/shelf-boxes.glb`,
  latas: `${K3}/mini-market/display-cans.glb`,
  heladera: `${K3}/mini-market/freezers-standing.glb`,
  escritorio: `${K3}/furniture-kit/desk.glb`,
  silla: `${K3}/furniture-kit/chairDesk.glb`,
  monitor: `${K3}/furniture-kit/computerScreen.glb`,
  gaseosa: `${K3}/food-kit/soda-bottle.glb`,
  lata: `${K3}/food-kit/soda-can.glb`,
};

// ---------- tiempos (atados a la voz) ----------
const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f2", "f3", "f4", "f5"];
const DEF: Record<string, number> = { f1: 2.9, f2: 6.6, f3: 3.6, f4: 5.3, f5: 3.6 };
const dur = (id: string) => FR[id]?.dur ?? DEF[id];
export function tiemposAN02() {
  const T: Record<string, number> = {};
  T.f1 = 0.08;
  const s2 = Math.max(3.0, T.f1 + dur("f1") + 0.05);
  T.f2 = s2 + 0.15;
  const s3 = Math.max(12, T.f2 + dur("f2") + 0.35);
  T.f3 = s3 + 0.2;
  const s4 = Math.max(20, T.f3 + dur("f3") + 0.5);
  T.f4 = s4 + 0.15;
  const s5 = Math.max(26, T.f4 + dur("f4") + 0.25);
  T.f5 = s5 + 0.3;
  const fin = Math.max(30, T.f5 + dur("f5") + 0.7);
  return { T, s2, s3, s4, s5, fin };
}
export const durAN02 = () => tiemposAN02().fin;

const TXT: Record<string, string> = {
  f1: "¡Este kiosquero cerró la caja sin tocar una sola tecla!",
  f2: "Hoy vendí 120 mil, 40 en gaseosas, le pagué 30 a la distribuidora, y le fié 8 lucas al Tano.",
  f3: "Entiende lucas, palos, todo: te arma el día solo.",
  f4: "Los otros sistemas te hacen cargar todo. Acá lo decís como se lo contarías a tu señora.",
  f5: "Escribime VOZ por WhatsApp, y probala 7 días gratis.",
};
/** Segundo en que se dice la palabra `i` de la frase (repartido por letras: la voz no trae tiempos por palabra). */
function tPalabra(T: Record<string, number>, id: string, i: number) {
  const pal = TXT[id].split(/\s+/);
  const pesos = pal.map((p) => p.replace(/[^\p{L}\p{N}]/gu, "").length + 1.5);
  const tot = pesos.reduce((a, b) => a + b, 0);
  const antes = pesos.slice(0, i).reduce((a, b) => a + b, 0);
  return T[id] + 0.05 + (antes / tot) * dur(id) * 0.94;
}

// ---------- utilidades ----------
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ip = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const eOut = (k: number) => 1 - Math.pow(1 - cl(k), 3);
const eIO = (k: number) => { const x = cl(k); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const V = (a: number[], b: number[], k: number) => a.map((x, i) => lerp(x, b[i], k));
/** Resorte amortiguado que arranca en `t0` (0 → 1 con rebote). */
const resorte = (t: number, t0: number, f = 9, z = 5) => { const x = t - t0; return x <= 0 ? 0 : 1 - Math.exp(-z * x) * Math.cos(f * x); };
/** Caída con gravedad y rebotes: altura sobre el piso a los `x` s de soltarse desde `h` (rebote e). */
function caida(x: number, h: number, e = 0.35, g = 22) {
  if (x <= 0) return h;
  let tt = Math.sqrt((2 * h) / g);
  if (x < tt) return h - 0.5 * g * x * x;
  let v = g * tt * e;
  let t0 = tt;
  for (let n = 0; n < 6; n++) {
    const d = (2 * v) / g;
    if (x < t0 + d) { const s = x - t0; return v * s - 0.5 * g * s * s; }
    t0 += d; v *= e;
  }
  return 0;
}
/** Tiro balístico con rebotes contra el piso (y = piso) y rozamiento: devuelve [x, y, z, girando 0-1]. */
function tiro(x: number, p0: number[], v0: number[], piso: number, e = 0.42, g = 16): [number, number, number, number] {
  if (x <= 0) return [p0[0], p0[1], p0[2], 1];
  let px = p0[0], py = p0[1], pz = p0[2], vx = v0[0], vy = v0[1], vz = v0[2], t = 0;
  for (let n = 0; n < 7; n++) {
    const dy = py - piso;
    const tc = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, dy))) / g;
    if (x < t + tc) { const s = x - t; return [px + vx * s, py + vy * s - 0.5 * g * s * s, pz + vz * s, 1 - n / 7]; }
    px += vx * tc; pz += vz * tc; py = piso; t += tc;
    vy = (g * tc - vy) * e; vx *= 0.6; vz *= 0.6;
    if (vy < 0.4) break;
  }
  return [px, piso, pz, 0];
}

// ---------- escena: posiciones ----------
const TAPA = 1.06; // alto del mostrador (caja registradora de Kenney × 1,8)
const P_CEL2 = [0.78, 2.0, 0.45]; // celular en la toma 2
const P_CEL3 = [0.1, 1.95, 0.9]; // celular centrado (tomas 3 y 5)
const BOCA = [-0.4, 1.75, -0.55];
const OF = -30; // oficina de la pantalla partida
const MON = [-0.35, 0.3, 0.12]; // pantalla del monitor respecto del modelo

export type Cam = { pos: number[]; target: number[]; fov: number; roll?: number };
type TT = ReturnType<typeof tiemposAN02>;

function camara(t: number, k: TT, variante: number): Cam {
  const { s2, s3, s4, s5 } = k;
  if (t < s2) {
    if (variante === 1) {
      const a = eOut(ip(t, 0, s2));
      return { pos: V([0.0, 2.5, 5.2], [0.15, 2.3, 6.4], a), target: [0, 1.3, 0], fov: lerp(44, 40, a), roll: Math.sin(t * 40) * 0.02 * Math.exp(-t * 4) };
    }
    const a = eOut(ip(t, 0.12, s2));
    return { pos: V([0.0, 1.6, 5.0], [0.15, 2.3, 6.4], a), target: V([0, 1.3, 0], [0.1, 1.45, 0], a), fov: lerp(44, 40, a), roll: lerp(-0.06, 0, a) };
  }
  if (t < s3) {
    const a = eIO(ip(t, s2, s2 + 0.5));
    const b = ip(t, s2 + 0.5, s3);
    const ini = { pos: [0.15, 2.3, 6.4], target: [0.1, 1.45, 0] };
    return { pos: V(ini.pos, V([0.55, 2.2, 5.3], [0.45, 2.1, 4.5], b), a), target: V(ini.target, [0.25, 1.62, 0], a), fov: 40 };
  }
  if (t < s4) {
    const a = eIO(ip(t, s3, s3 + 0.55));
    const ang = lerp(-0.35, 0.3, eIO(ip(t, s3 + 0.3, s4 - 1.6)));
    const r = lerp(2.35, 1.95, eIO(ip(t, s3, s4 - 1.2)));
    const orb = [P_CEL3[0] + Math.sin(ang) * r, P_CEL3[1] + 0.2, P_CEL3[2] + Math.cos(ang) * r];
    const cerca = eIO(ip(t, s4 - 1.4, s4 - 0.2));
    const fin = [P_CEL3[0] + 0.03, P_CEL3[1] + 0.18, P_CEL3[2] + 1.75];
    return { pos: V(V([0.45, 2.1, 4.5], orb, a), fin, cerca), target: V([0.25, 1.62, 0], [P_CEL3[0], P_CEL3[1] + 0.13, P_CEL3[2]], a), fov: 38 };
  }
  if (t < s5) return { pos: [0, 2, 4], target: [0, 1.5, 0], fov: 40 }; // pantalla partida: cámaras propias
  const a = eOut(ip(t, s5, s5 + 0.6));
  return { pos: V([0.9, 2.3, 4.0], [P_CEL3[0], P_CEL3[1] + 0.12, P_CEL3[2] + 1.95], a), target: [P_CEL3[0], P_CEL3[1] + 0.12, P_CEL3[2]], fov: 36, roll: lerp(0.12, 0, a) };
}

// ---------- piezas 3D ----------

/** Celular: cuerpo, pantalla con un cuadro de la grabación real (o el cartel final) y vidrio. Pantalla 360 × 640 (barra + 616). */
const W_P = 0.074, H_P = W_P * (640 / 360);
const Pantalla: React.FC<{ src: string }> = ({ src }) => {
  const tex = useImagen(src);
  return (
    <mesh position={[0, -H_P * (12 / 640), 0.0046]}>
      <planeGeometry args={[W_P, W_P * (616 / 360)]} />
      {tex ? <meshBasicMaterial key="f" map={tex} color="#d2d2d2" toneMapped={false} /> : <meshBasicMaterial key="v" color="#cfcfcb" />}
    </mesh>
  );
};
export const Celular: React.FC<{ src: string | null; cartel?: React.ReactNode; brillo?: number }> = ({ src, cartel, brillo = 0 }) => (
  <group>
    <mesh geometry={cajaR(0.082, H_P + 0.012, 0.0085, 0.01, 4)} castShadow>
      <meshPhysicalMaterial color="#14171c" metalness={0.9} roughness={0.22} clearcoat={1} />
    </mesh>
    <mesh position={[0, 0, 0.0043]}><planeGeometry args={[W_P + 0.002, H_P + 0.002]} /><meshBasicMaterial color="#030303" /></mesh>
    <mesh position={[0, H_P / 2 - H_P * (12 / 640), 0.0045]}><planeGeometry args={[W_P, H_P * (24 / 640)]} /><meshBasicMaterial color="#0d0f12" /></mesh>
    <mesh position={[0.0425, 0.03, 0]}><boxGeometry args={[0.003, 0.018, 0.004]} /><meshStandardMaterial color="#2a2e36" metalness={0.9} roughness={0.3} /></mesh>
    <mesh position={[-0.0425, 0.04, 0]}><boxGeometry args={[0.003, 0.012, 0.004]} /><meshStandardMaterial color="#2a2e36" metalness={0.9} roughness={0.3} /></mesh>
    {src ? <Pantalla key={src} src={src} /> : null}
    <mesh position={[0, H_P / 2 - 0.0045, 0.0049]} geometry={cajaR(0.018, 0.0045, 0.0004, 0.002, 2)}><meshBasicMaterial color="#000" /></mesh>
    {cartel}
    <mesh position={[0, 0, 0.0052]}><planeGeometry args={[W_P, H_P]} /><meshPhysicalMaterial transparent opacity={0.05} roughness={0.02} color="#ffffff" depthWrite={false} /></mesh>
  </group>
);

/** Cuadro de la grabación an-02 (15 por segundo). */
const cuadro = (seg: number) => `tomas/an-02/cuadros/c${String(Math.max(0, Math.min(283, Math.floor(seg * 15)))).padStart(3, "0")}.jpg`;

/** Pantalla final dibujada: ESCRIBIME / VOZ y botón de WhatsApp (el botón es aparte para que lata). */
export const CartelCTA: React.FC<{ t: number; desde: number; palabra?: string; dm?: boolean }> = ({ t, desde, palabra = "VOZ", dm = false }) => {
  const tex = useLienzo(`cta-${palabra}${dm ? "-dm" : ""}`, 720, 1280, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0A1A4A"); g.addColorStop(1, "#071030"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = AZUL; x.lineWidth = 10; x.strokeRect(24, 24, w - 48, h - 48);
    x.fillStyle = BLANCO; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = `800 92px "Space Grotesk", sans-serif`; x.fillText("ESCRIBIME", w / 2, 300);
    x.fillStyle = CELESTE; x.font = `800 300px "Space Grotesk", sans-serif`; const an = x.measureText(palabra).width; if (an > 620) x.font = `800 ${Math.floor(300 * 620 / an)}px "Space Grotesk", sans-serif`; x.fillText(palabra, w / 2, 540);
    x.fillStyle = "#cfe0ff"; x.font = `600 48px "Inter", sans-serif`; x.fillText(dm ? "por mensaje, acá" : "por WhatsApp", w / 2, 730);
  });
  const k = eOut(ip(t, desde, desde + 0.35));
  const late = 1 + 0.12 * Math.max(0, Math.sin((t - desde) * 7.5)) * ip(t, desde + 0.5, desde + 0.8);
  return (
    <group position={[0, 0, 0.0047]} scale={[1, k, 1]}>
      <mesh><planeGeometry args={[W_P, H_P]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <group position={[0, -H_P * 0.28, 0.0006]} scale={late}>
        <mesh geometry={cajaR(W_P * 0.78, H_P * 0.1, 0.001, 0.006, 3)}><meshBasicMaterial color={dm ? "#FE2C55" : WA} toneMapped={false} /></mesh>
        {dm ? <BotonDM /> : <BotonWA />}
      </group>
    </group>
  );
};
const BotonDM: React.FC = () => {
  const tex = useLienzo("dm-boton", 512, 96, (x, w, h) => {
    x.fillStyle = BLANCO; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `800 50px "Space Grotesk", sans-serif`; x.fillText("ENVIAR MENSAJE", w / 2 + 30, h / 2 + 3);
    x.beginPath(); x.ellipse(62, h / 2 - 2, 28, 22, 0, 0, Math.PI * 2); x.moveTo(44, h / 2 + 14); x.lineTo(38, h / 2 + 30); x.lineTo(58, h / 2 + 18); x.fillStyle = BLANCO; x.fill();
  });
  return <mesh position={[0, 0, 0.0007]}><planeGeometry args={[W_P * 0.74, W_P * 0.74 * (96 / 512)]} /><meshBasicMaterial map={tex} transparent toneMapped={false} /></mesh>;
};
const BotonWA: React.FC = () => {
  const tex = useLienzo("wa-num", 512, 96, (x, w, h) => {
    x.fillStyle = BLANCO; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `800 54px "Space Grotesk", sans-serif`; x.fillText("3756 43-2246", w / 2 + 30, h / 2 + 3);
    x.beginPath(); x.arc(70, h / 2, 30, 0, Math.PI * 2); x.lineWidth = 7; x.strokeStyle = BLANCO; x.stroke();
  });
  return <mesh position={[0, 0, 0.0007]}><planeGeometry args={[W_P * 0.74, W_P * 0.74 * (96 / 512)]} /><meshBasicMaterial map={tex} transparent toneMapped={false} /></mesh>;
};

/** Tarjeta 3D brillante con un dato del dictado. */
const Tarjeta: React.FC<{ id: string; rot: string; num: string; color?: string }> = ({ id, rot, num, color = CELESTE }) => {
  const tex = useLienzo(`tarjeta-${id}`, 512, 256, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#0F2A73"); g.addColorStop(1, "#081536"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = "#9fc3ff"; x.font = `700 40px "Inter", sans-serif`; x.textAlign = "left"; x.textBaseline = "alphabetic"; x.fillText(rot, 34, 78);
    x.fillStyle = color; x.font = `800 104px "Space Grotesk", sans-serif`; x.fillText(num, 30, 196);
  });
  return (
    <group>
      <mesh geometry={cajaR(0.5, 0.25, 0.02, 0.025, 3)}><meshStandardMaterial color={AZUL} roughness={0.5} /></mesh>
      <mesh position={[0, 0, 0.0105]}><planeGeometry args={[0.48, 0.23]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
  );
};
const TARJETAS = [
  { id: "a", rot: "VENDISTE", num: "$120.000", palabra: 4 },
  { id: "b", rot: "GASEOSAS", num: "$40.000", palabra: 7 },
  { id: "c", rot: "DISTRIBUIDORA", num: "−$30.000", palabra: 13, color: "#ff8a8a" },
  { id: "d", rot: "FIADO · TANO", num: "$8.000", palabra: 20 },
];

/** Teclas con letras (QWERTY, ENTER, espacio): en el teclado hasta que revientan y rebotan por el kiosco. */
type TeclaDef = { ch: string; x: number; z: number; w: number };
const TECLAS: TeclaDef[] = (() => {
  const L: TeclaDef[] = [];
  ["1234567890", "QWERTYUIOP", "ASDFGHJKLÑ", "ZXCVBNM,.-"].forEach((f, r) => [...f].forEach((ch, c) => L.push({ ch, x: -0.92 + r * 0.05 + c * 0.152, z: -0.36 + r * 0.152, w: 0.135 })));
  L.push({ ch: "ENTER", x: 0.86, z: -0.13, w: 0.27 }, { ch: "", x: -0.02, z: 0.25, w: 0.92 }, { ch: "CTRL", x: -0.86, z: 0.25, w: 0.22 }, { ch: "ALT", x: -0.6, z: 0.25, w: 0.2 }, { ch: "ESC", x: 0.78, z: -0.36, w: 0.2 }, { ch: "⇧", x: 0.78, z: 0.1, w: 0.27 });
  return L;
})();
const Tecla: React.FC<{ ch: string; w: number }> = ({ ch, w }) => {
  const ancho = Math.round((w / 0.135) * 128);
  const tex = useLienzo(`tecla-${ch}-${ancho}`, ancho, 128, (x, cw, chh) => {
    x.fillStyle = "#eef1f6"; x.fillRect(0, 0, cw, chh);
    x.fillStyle = "#1a2030"; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = `800 ${ch.length > 1 ? 40 : 70}px "Space Grotesk", sans-serif`; x.fillText(ch, cw / 2, chh / 2 + 4);
  });
  return (
    <group>
      <mesh geometry={cajaR(w - 0.012, 0.07, 0.13, 0.022, 2)} castShadow receiveShadow><meshPhysicalMaterial color="#d6dbe5" roughness={0.42} clearcoat={0.5} /></mesh>
      <mesh position={[0, 0.0352, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[w - 0.04, 0.1]} /><meshStandardMaterial map={tex} roughness={0.5} /></mesh>
    </group>
  );
};
const TecladoLetras: React.FC<{ t: number; golpe: number; revienta: number; base: number[]; impacto: number[] }> = ({ t, golpe, revienta, base, impacto }) => (
  <group>
    {TECLAS.map((k, i) => {
      const salta = rnd(i + 77) < 0.22; // las que salta el celular al caer
      const t0 = salta ? golpe : revienta;
      const p0 = [base[0] + k.x, base[1], base[2] + k.z];
      const dx = p0[0] - impacto[0], dz = p0[2] - impacto[2], dd = Math.hypot(dx, dz) + 0.2;
      const f = salta ? 1.4 + rnd(i + 9) * 1.8 : 2.2 + rnd(i + 9) * 3.0;
      const v0 = salta ? [(dx / dd) * f, 2.6 + rnd(i + 3) * 2.6, (dz / dd) * f + 0.6] : [Math.cos(rnd(i) * 6.28) * f, 4.5 + rnd(i + 3) * 4.5, Math.sin(rnd(i) * 6.28) * f * 0.8 + 1.3];
      const x = t - t0 - rnd(i + 7) * 0.05;
      const [px, py, pz, gira] = tiro(x, p0, v0, 0.035);
      const w = Math.max(0, x) * (5 + rnd(i + 5) * 9) * (0.3 + 0.7 * gira);
      const ancha = k.w > 0.5 ? 0.35 : 1;
      return (
        <group key={i} position={[px, py, pz]} rotation={[w * (rnd(i + 1) - 0.5) * 2 * ancha, w * ancha, w * (rnd(i + 2) - 0.5) * ancha]}>
          <Tecla ch={k.ch} w={k.w} />
        </group>
      );
    })}
  </group>
);

/** Montaña de facturas que sepulta al oficinista (cae desde arriba y se apila en cono). */
const N_PAPEL = 420;
const Papeles: React.FC<{ t: number; t0: number; t1: number; centro: number[] }> = ({ t, t0, t1, centro }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const pose = () => {
    const im = ref.current;
    if (!im) return;
    const q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
    for (let i = 0; i < N_PAPEL; i++) {
      const k = i / N_PAPEL;
      const ti = t0 + (t1 - t0) * Math.pow(k, 0.8);
      const r = 0.9 * Math.sqrt(rnd(i + 3)) * (1.05 - k * 0.55);
      const a = rnd(i) * Math.PI * 2;
      const yFin = 0.02 + 2.0 * k * (1 - r / 1.05) + rnd(i + 4) * 0.05;
      const x = t - ti;
      const y = x <= 0 ? 9 : Math.max(yFin, 5 - 0.5 * 18 * x * x + 4);
      p.set(centro[0] + Math.cos(a) * r, y, centro[2] + Math.sin(a) * r * 0.8);
      const vol = x > 0 && y > yFin ? x * 9 : 0;
      q.setFromEuler(new THREE.Euler((rnd(i + 5) - 0.5) * 0.7 + vol, rnd(i + 6) * 6, (rnd(i + 7) - 0.5) * 0.7 + vol * 0.5));
      s.setScalar(x > 0 ? 1 : 0.0001);
      m.compose(p, q, s);
      im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  };
  pose();
  useFrame(pose, -1);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N_PAPEL]} castShadow receiveShadow frustumCulled={false}>
      <boxGeometry args={[0.21, 0.004, 0.29]} />
      <MaterialFactura />
    </instancedMesh>
  );
};

const MaterialFactura: React.FC = () => {
  const tex = useLienzo("factura", 256, 352, (x, w, h) => {
    x.fillStyle = "#f4f1e8"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#c0392b"; x.font = `800 34px "Space Grotesk", sans-serif`; x.fillText("FACTURA", 22, 46);
    x.fillStyle = "#555"; for (let i = 0; i < 11; i++) { x.fillRect(22, 80 + i * 22, 140 + ((i * 37) % 60), 6); x.fillRect(200, 80 + i * 22, 34, 6); }
    x.fillStyle = "#222"; x.fillRect(150, 330 - 14, 84, 10);
  });
  return <meshStandardMaterial map={tex} roughness={0.8} />;
};

/** Pantalla del monitor de la oficina: planilla llena de números. */
const Planilla: React.FC = () => {
  const tex = useLienzo("planilla", 512, 340, (x, w, h) => {
    x.fillStyle = "#f7f8fb"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#2b5fd9"; x.fillRect(0, 0, w, 30);
    x.strokeStyle = "#c9ced8"; x.lineWidth = 1;
    for (let r = 0; r < 14; r++) { x.beginPath(); x.moveTo(0, 30 + r * 22); x.lineTo(w, 30 + r * 22); x.stroke(); }
    for (let c = 0; c < 6; c++) { x.beginPath(); x.moveTo(c * 86, 30); x.lineTo(c * 86, h); x.stroke(); }
    x.fillStyle = "#1c2230"; x.font = `600 14px "Inter", sans-serif`;
    for (let r = 1; r < 14; r++) for (let c = 1; c < 6; c++) x.fillText(String(((r * 7919 + c * 104729) % 90000) + 1000), c * 86 + 8, 30 + r * 22 - 6);
    x.fillStyle = "#e5383b"; x.fillRect(86 * 3 + 2, 30 + 6 * 22 + 2, 82, 18);
  });
  return <meshBasicMaterial map={tex} toneMapped={false} color="#dfe3ea" />;
};

/** Polvo y chispas azules del golpe. */
export const Chispas: React.FC<{ t: number; t0: number; centro: number[]; n?: number }> = ({ t, t0, centro, n = 40 }) => {
  const x = t - t0;
  if (x < 0 || x > 1.2) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(i + 40) * Math.PI * 2, v = 2 + rnd(i + 41) * 4;
        const px = centro[0] + Math.cos(a) * v * x, pz = centro[2] + Math.sin(a) * v * x * 0.6, py = centro[1] + (2 + rnd(i + 42) * 3) * x - 6 * x * x;
        const s = (1 - x / 1.2) * 0.025;
        return <mesh key={i} position={[px, py, pz]} scale={s}><sphereGeometry args={[1, 6, 6]} /><meshBasicMaterial color={i % 3 ? CELESTE : BLANCO} toneMapped={false} /></mesh>;
      })}
    </group>
  );
};

/** Kiosco de fondo (pared, cartel KIOSCO de neón, estantes con gaseosas, heladeras) + piso. */
export const Kiosco: React.FC<{ t: number; lampara?: boolean }> = ({ t, lampara = true }) => (
  <group>
    <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#cdb894" roughness={0.85} /></mesh>
    <mesh position={[0, 3, -3.6]} receiveShadow><planeGeometry args={[14, 6]} /><meshStandardMaterial color="#f1e9dc" roughness={0.95} /></mesh>
    {[-2.4, -0.8, 0.8, 2.4].map((x, i) => (
      <group key={i}>
        <Modelo src={MOD.estante} position={[x, 0, -3.0]} scale={2.0} />
        {[-0.5, -0.17, 0.17, 0.5].map((dx, j) => <Modelo key={j} src={(i + j) % 2 ? MOD.lata : MOD.gaseosa} position={[x + dx, 1.6, -3.0]} scale={(i + j) % 2 ? 0.75 : 0.9} />)}
      </group>
    ))}
    <Modelo src={MOD.heladera} position={[-3.6, 0, -2.4]} rotation={[0, 0.6, 0]} scale={2.2} />
    <Modelo src={MOD.latas} position={[2.9, 0, -1.6]} scale={2.0} />
    {/* lámpara colgante sobre el mostrador */}
    {lampara ? <>
    <mesh position={[0.1, 4.1, 0.3]}><cylinderGeometry args={[0.008, 0.008, 1.6, 6]} /><meshStandardMaterial color="#111" /></mesh>
    <mesh position={[0.1, 3.3, 0.3]}><coneGeometry args={[0.32, 0.26, 32, 1, true]} /><meshStandardMaterial color="#1d1f24" metalness={0.7} roughness={0.35} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0.1, 3.22, 0.3]}><sphereGeometry args={[0.08, 16, 16]} /><meshStandardMaterial color="#fff6e6" emissive="#fff1d6" emissiveIntensity={0.6} /></mesh>
    </> : null}
  </group>
);

/** Golosinas sobre el mostrador: frasco de chupetines y chocolates. */
const Golosinas: React.FC = () => (
  <group>
    <group position={[0.55, TAPA, 0.55]}>
      <mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.13, 0.13, 0.34, 24]} /><meshPhysicalMaterial color="#ffffff" transparent opacity={0.22} roughness={0.05} transmission={0} clearcoat={1} /></mesh>
      {[0, 1, 2, 3].map((i) => <Modelo key={i} src={`${K3}/food-kit/lollypop.glb`} position={[Math.cos(i * 1.6) * 0.05, 0.08, Math.sin(i * 1.6) * 0.05]} rotation={[0.25 * Math.cos(i), i, 0.25 * Math.sin(i)]} scale={1.1} />)}
    </group>
    {[0, 1, 2].map((i) => <Modelo key={i} src={`${K3}/food-kit/chocolate-wrapper.glb`} position={[0.2 + i * 0.02, TAPA + i * 0.045, 0.68]} rotation={[0, 0.3 + i * 0.25, 0]} scale={0.8} />)}
  </group>
);

/** Luces: estudio + contraluces azules (máximo ~6 puntuales: con más, swangle da negro). */
export const Luces: React.FC = () => (
  <>
    <Estudio fondo={CIELO} niebla={[12, 30]} luz={1.05} calida={0.3} exposicion={1.0} principal={[2.5, 7, 6]} />
    <ambientLight intensity={0.35} color="#ffffff" />
    <pointLight position={[0.1, 3.0, 0.35]} intensity={5} distance={6} decay={1.6} color="#fff1dc" />
  </>
);

// ---------- pantalla partida izquierda/derecha (dos cámaras, sin posproceso) ----------
const PartidaLR: React.FC<{ a: Cam; b: Cam; r: number }> = ({ a, b, r }) => {
  const camA = useMemo(() => new THREE.PerspectiveCamera(40, 1, 0.05, 200), []);
  const camB = useMemo(() => new THREE.PerspectiveCamera(40, 1, 0.05, 200), []);
  useFrame(({ gl, scene, size }) => {
    const W = size.width, H = size.height, wA = Math.round(W * cl(r)), wB = W - wA;
    const poner = (c: THREE.PerspectiveCamera, v: Cam, ancho: number) => {
      c.fov = v.fov; c.aspect = Math.max(1, ancho) / H;
      c.position.set(v.pos[0], v.pos[1], v.pos[2]); c.lookAt(v.target[0], v.target[1], v.target[2]); c.updateProjectionMatrix();
    };
    gl.setScissorTest(true);
    if (wA > 1) { poner(camA, a, wA); gl.setViewport(0, 0, wA, H); gl.setScissor(0, 0, wA, H); gl.render(scene, camA); }
    if (wB > 1) { poner(camB, b, wB); gl.setViewport(wA, 0, wB, H); gl.setScissor(wA, 0, wB, H); gl.render(scene, camB); }
    gl.setScissorTest(false);
    gl.setViewport(0, 0, W, H);
  }, 1);
  return null;
};

export const CamaraSimple: React.FC<{ c: Cam }> = ({ c }) => {
  const cam = useThree((st) => st.camera) as THREE.PerspectiveCamera;
  cam.fov = c.fov; cam.near = 0.05; cam.far = 200;
  cam.position.set(c.pos[0], c.pos[1], c.pos[2]);
  cam.lookAt(c.target[0], c.target[1], c.target[2]);
  cam.rotateZ(c.roll ?? 0);
  cam.updateProjectionMatrix();
  return null;
};

// ---------- la escena ----------
const Escena: React.FC<{ t: number; k: TT; variante: number; temblor: number[] }> = ({ t, k, variante, temblor }) => {
  const { T, s2, s3, s4, s5 } = k;
  const cam = camara(t, k, variante);
  const camT = { ...cam, pos: [cam.pos[0] + temblor[0], cam.pos[1] + temblor[1], cam.pos[2]] };
  const partida = t >= s4 && t < s5;

  // teclado: variante 0 cae del cielo (golpe en 0,12 s); variante 1 ya está y le cae el celular encima
  const golpe = 0.06;
  const yTec = variante === 0 ? TAPA + caida(t + 0.462, 3, 0.3) : TAPA;
  const aplastado = variante === 1 ? 1 - 0.55 * Math.exp(-(t - golpe) * 7) * Math.cos((t - golpe) * 22) * (t > golpe ? 1 : 0) : 1 - (t > golpe ? 0.4 * Math.exp(-(t - golpe) * 9) * Math.cos((t - golpe) * 24) : 0);
  const revienta = s2 + 0.35;
  const tecladoVivo = t < revienta;
  const latido = t > s2 && t < revienta ? Math.sin((t - s2) * 60) * 0.03 * ip(t, s2, revienta) : 0;

  // celular: dónde está en cada toma
  const celPos = (() => {
    if (variante === 1 && t < s2) {
      const y = TAPA + 0.1 + caida(t + 0.25, 1.4, 0.45) + ip(t, 0.9, s2) * 0.8;
      return { p: V([0.15, y, 0.1], [P_CEL2[0], P_CEL2[1], P_CEL2[2]], eIO(ip(t, 0.9, s2))), r: [lerp(-Math.PI / 2, -0.15, eIO(ip(t, 0.5, s2))), lerp(0.4, -0.3, eIO(ip(t, 0.5, s2))), 0] };
    }
    if (t < s2) { const a = eOut(ip(t, 1.5, s2)); return { p: [P_CEL2[0], lerp(0.6, P_CEL2[1], a), P_CEL2[2]], r: [-0.15, -0.3 + (1 - a) * 3, 0] }; }
    if (t < s3) {
      const golpes = TARJETAS.map((c) => tPalabra(T, "f2", c.palabra) + 0.55);
      const sacude = golpes.reduce((s, g) => s + (t > g && t < g + 0.5 ? Math.sin((t - g) * 40) * 0.06 * (1 - (t - g) / 0.5) : 0), 0);
      return { p: [P_CEL2[0], P_CEL2[1] + Math.sin(t * 2) * 0.03, P_CEL2[2]], r: [-0.15 + sacude * 0.5, -0.3 + sacude, sacude * 0.3] };
    }
    if (t < s4) { const a = eIO(ip(t, s3, s3 + 0.6)); return { p: V(P_CEL2, P_CEL3, a), r: [lerp(-0.15, 0, a), lerp(-0.3, 0, a) + Math.sin(t * 1.4) * 0.05, 0] }; }
    if (t < s5) return { p: [0.22, 1.85, 0.35], r: [0, -0.35, 0] };
    const a = resorte(t, s5, 10, 6);
    return { p: P_CEL3, r: [0, lerp(-Math.PI * 1.1, 0, a), lerp(0.3, 0, a)] };
  })();
  const ESC = 6.4;
  const pantalla: string | null = (() => {
    if (t < s2) return variante === 1 ? cuadro(0) : t > 1.6 ? cuadro(1.6) : null;
    if (t < s3) { // dictado: palabras de la grabación al ritmo de la voz (w0 1,817 … w19 8,086)
      const k2 = ip(t, T.f2, T.f2 + dur("f2"));
      return cuadro(t < T.f2 ? 1.5 : lerp(1.82, 8.4, k2));
    }
    if (t < s4) return cuadro(lerp(9.0, 18.7, ip(t, s3 + 0.4, s4 - 0.3)));
    if (t < s5) return cuadro(lerp(1.4, 8.6, ip(t, T.f4, s5)));
    return null;
  })();
  const ctaDesde = s5 + 0.25;

  // persona: el kiosquero detrás del mostrador
  const habla = (t >= T.f2 && t < T.f2 + dur("f2")) || (partida && t >= T.f4 + 2.6 && t < T.f4 + 4.5);
  const cruzado = partida ? eOut(ip(t, T.f4 + dur("f4") - 0.6, T.f4 + dur("f4"))) : 0;

  const foco = (() => {
    const c = camT;
    const obj = t < s2 ? [0, TAPA + 0.2, 0] : t < s3 ? [0.4, 1.9, 0.2] : P_CEL3;
    return Math.hypot(c.pos[0] - obj[0], c.pos[1] - obj[1], c.pos[2] - obj[2]);
  })();
  const impactos = [golpe, revienta, ...TARJETAS.map((c) => tPalabra(T, "f2", c.palabra) + 0.55), s3, s5 + 0.05];
  const zoom = impactos.reduce((s, a) => s + (t >= a && t < a + 0.22 ? 0.1 * (1 - (t - a) / 0.22) : 0), 0);
  const flash = impactos.slice(0, 2).reduce((s, a) => s + (t >= a && t < a + 0.12 ? 0.3 * (1 - (t - a) / 0.12) : 0), 0);

  if (variante === 9) {
    return (
      <>
        <Luces />
        <CamaraSimple c={{ pos: [0, 1.0, 6.5], target: [0, 0.7, 0], fov: 40 }} />
        <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#334" /></mesh>
        {["a", "b", "c", "d", "e", "f", "g"].map((c, i) => <Modelo key={c} src={`${K3}/mini-characters/character-male-${c}.glb`} anim="idle" t={0} position={[-1.5 + (i % 4) * 1.0, i < 4 ? 0.9 : 0, i < 4 ? -1 : 0.5]} scale={1.3} />)}
      </>
    );
  }
  return (
    <>
      <Luces />
      {partida ? null : <CamaraSimple c={camT} />}
      <Kiosco t={t} />
      {/* mostrador (caja registradora de Kenney) */}
      <Modelo src={MOD.caja} position={[-0.05, 0, 0]} scale={1.8} />
      <mesh position={[-0.35, 0.17, -1.15]} receiveShadow castShadow><boxGeometry args={[1.6, 0.34, 0.9]} /><meshStandardMaterial color="#232838" roughness={0.6} /></mesh>
      <Modelo src={MOD.gaseosa} position={[-0.62, TAPA, 0.5]} scale={0.8} />
      <Modelo src={MOD.lata} position={[-0.42, TAPA, 0.62]} scale={0.55} />
      {/* kiosquero */}
      <Modelo src={MOD.empleado} anim={habla ? "interact-right" : partida && cruzado > 0 ? "idle" : "idle"} t={habla ? t * 1.3 : t} position={[-0.4, 0.34, -1.1]} scale={2.0}
        brazos={cruzado > 0 ? { izq: [-1.3, 0, -1.0], der: [-1.3, 0, 1.0], k: cruzado } : undefined}
        cabeza={habla ? [Math.sin(t * 9) * 0.08, Math.sin(t * 3) * 0.12, 0] : undefined} />
      {/* teclado gigante */}
      {tecladoVivo ? (
        <group position={[0, yTec + latido, 0.1]} scale={[8, 8 * aplastado, 8]} rotation={[variante === 0 ? Math.max(0, 0.25 - t) * 1.2 : 0, 0.0, latido * 4]}>
          <Modelo src={MOD.teclado} position={[-0.14, 0, 0.06]} color="#10141d" />
          <mesh position={[0, 0.031, 0]}><boxGeometry args={[0.27, 0.002, 0.11]} /><meshBasicMaterial color={AZUL} toneMapped={false} /></mesh>
        </group>
      ) : null}
      <TecladoLetras t={t} golpe={variante === 1 ? golpe : -99} revienta={revienta} base={[0, (tecladoVivo ? yTec + latido : TAPA) + 0.24 * aplastado + 0.035, 0.1]} impacto={[0.15, 0, 0.1]} />
      <Chispas t={t} t0={variante === 0 ? golpe : golpe + 0.02} centro={[0, TAPA + 0.1, 0.2]} />
      <Chispas t={t} t0={revienta} centro={[0, TAPA + 0.2, 0.1]} n={60} />
      {/* celular gigante */}
      <group position={celPos.p as [number, number, number]} rotation={celPos.r as [number, number, number]} scale={ESC}>
        <Celular src={pantalla} brillo={t >= s2 && t < s3 ? 0.6 : 0.25} cartel={t >= s5 ? <CartelCTA t={t} desde={ctaDesde} /> : null} />
      </group>
      {/* tarjetas que salen de la boca y se clavan en el celular como dardos */}
      {t >= s2 && t < s3 + 0.6
        ? TARJETAS.map((c, i) => {
            const nace = tPalabra(T, "f2", c.palabra) - 0.2, llega = nace + 0.75;
            if (t < nace) return null;
            const slot = [P_CEL2[0] - 0.02, P_CEL2[1] + 0.36 - i * 0.25, P_CEL2[2] + 0.14];
            const a = ip(t, nace + 0.15, llega);
            const vuelo = V(BOCA, slot, eIO(a));
            vuelo[1] += Math.sin(a * Math.PI) * 0.7;
            const tiembla = t > llega ? Math.exp(-(t - llega) * 6) * Math.sin((t - llega) * 30) * 0.25 : 0;
            const sale = ip(t, s3 + 0.05, s3 + 0.5);
            const esc = Math.min(1, eOut(ip(t, nace, nace + 0.2)) * 1.2) * (1 - sale);
            const gira = (1 - eOut(a)) * Math.PI * 4;
            return (
              <group key={c.id} position={V(vuelo, [P_CEL2[0], P_CEL2[1], P_CEL2[2]], sale) as [number, number, number]} rotation={[tiembla * 0.6, -0.3 + gira, tiembla]} scale={esc * 1.15}>
                <Tarjeta id={c.id} rot={c.rot} num={c.num} color={c.color} />
              </group>
            );
          })
        : null}
      {/* palabras que se vuelven números (toma 3) */}
      {t >= s3 && t < s4
        ? [
            { w: "8 LUCAS", n: "$8.000", desde: tPalabra(T, "f3", 1) - 0.1, pos: [P_CEL3[0], 1.88, 1.12] },
            { w: "2 PALOS", n: "$2.000.000", desde: tPalabra(T, "f3", 2) - 0.05, pos: [P_CEL3[0], 1.75, 1.12] },
          ].map((p, i) => {
            const nace = eOut(ip(t, p.desde, p.desde + 0.25));
            const giro = eIO(ip(t, p.desde + 0.55, p.desde + 0.95)) * Math.PI;
            const sale = ip(t, p.desde + 1.7, p.desde + 2.05);
            if (nace <= 0) return null;
            return (
              <group key={i} position={p.pos as [number, number, number]} rotation={[0, giro + Math.sin(t * 1.5 + i) * 0.1, 0]} scale={0.72 * nace * (1 - sale)}>
                <mesh geometry={cajaR(p.n.length > 7 ? 0.74 : 0.56, 0.15, 0.012, 0.03, 3)}><meshPhysicalMaterial color="#071030" emissive={AZUL} emissiveIntensity={0.25} metalness={0.4} roughness={0.25} clearcoat={1} /></mesh>
                <group position={[0, 0, 0.035]}><Texto3D texto={p.w} size={0.07} fondo={0.03} color="#ffffff" brillo={0.4} metal={0.2} /></group>
                <group position={[0, 0, -0.035]} rotation={[0, Math.PI, 0]}><Texto3D texto={p.n} size={0.07} fondo={0.03} color={CELESTE} brillo={1.0} metal={0.2} /></group>
              </group>
            );
          })
        : null}
      {/* oficina (pantalla partida, a la izquierda) */}
      {partida ? <Oficina t={t} t0={s4} t1={s5} /> : null}
      {partida ? (
        <PartidaLR r={0.5}
          a={{ pos: [OF + 0.4, 4.2, 4.6], target: [OF, 0.95, 0.1], fov: 42 }}
          b={{ pos: [-0.05, 2.15, 6.2 - 0.6 * ip(t, s4, s5)], target: [-0.05, 1.55, 0], fov: 40 }} />
      ) : (
        null
      )}
    </>
  );
};

/** El de los "otros sistemas": escritorio, monitor, teclado, reloj de 14 minutos y la montaña de facturas que lo tapa. */
const Oficina: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => {
  const min = lerp(0, 14, eIO(ip(t, t0, t1 - 0.4)));
  return (
    <group>
      <mesh position={[OF, 0.002, 0]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[14, 14]} /><meshStandardMaterial color="#c9c3b8" roughness={0.85} /></mesh>
      <mesh position={[OF, 2.5, -2.2]}><planeGeometry args={[14, 6]} /><meshStandardMaterial color="#e4e8ee" roughness={0.95} /></mesh>
      <Modelo src={MOD.oficinista} anim={t < t1 - 1.6 ? "interact-left" : "die"} t={t < t1 - 1.6 ? t * 2 : t - (t1 - 1.6)} loop={t < t1 - 1.6} position={[OF, 0, -0.1]} scale={1.9} />
      <Modelo src={MOD.escritorio} position={[OF + 0.86, 0, 0.84]} rotation={[0, Math.PI, 0]} scale={2.4} />
      <Modelo src={MOD.monitor} position={[OF - 0.4, 0.92, 0.95]} rotation={[0, Math.PI, 0]} scale={1.8} />
      <mesh position={[OF + MON[0], 0.92 + MON[1], 0.95 + MON[2]]}><planeGeometry args={[0.6, 0.4]} /><Planilla /></mesh>
      <Modelo src={MOD.teclado} position={[OF + 0.34, 0.92, 0.5]} rotation={[0, Math.PI, 0]} scale={2.4} />
      <Papeles t={t} t0={t0 + 0.3} t1={t1 - 0.5} centro={[OF, 0, 0.25]} />
      <group position={[OF + 0.85, 2.55, -1.6]} scale={1.6}><Reloj3D hora={9 + min / 60} /></group>
      <pointLight position={[OF + 1.5, 3.5, 3]} intensity={8} distance={12} color="#ffffff" />
    </group>
  );
};

// ---------- capa 2D (lienzo 360 × 640; nada en el 20% de abajo ni pegado a la derecha) ----------
export const ZONA = { izq: 18, der: 300 }; // ancho útil (la derecha queda para los botones de TikTok)
export const Golpe: React.FC<{ t: number; desde: number; texto: string; top: number; size: number; color?: string; fondo?: string; izq?: number; der?: number }> = ({ t, desde, texto, top, size, color = BLANCO, fondo = "#0B1A3Ae6", izq = ZONA.izq, der = ZONA.der }) => {
  const x = t - desde;
  if (x < -0.12) return null;
  const s = x < 0 ? 1.6 : 1 + 0.6 * Math.exp(-x * 14) * Math.cos(x * 30);
  const blur = 0;
  return (
    <div style={{ position: "absolute", left: izq, width: der - izq, top, textAlign: "center", transform: `scale(${s})`, filter: `blur(${blur}px)` }}>
      <span style={{ display: "inline-block", padding: fondo ? "4px 12px" : 0, borderRadius: 10, background: fondo, color, font: `800 ${size}px/1 ${DISP}`, letterSpacing: "-.02em", whiteSpace: "nowrap", textShadow: "0 2px 6px #0006" }}>{texto}</span>
    </div>
  );
};
export const Chip: React.FC<{ texto: string; top: number; color?: string; fondo?: string; op?: number; izq?: number; der?: number }> = ({ texto, top, color = BLANCO, fondo = AZUL, op = 1, izq = ZONA.izq, der = ZONA.der }) => (
  <div style={{ position: "absolute", left: izq, width: der - izq, top, textAlign: "center", opacity: op }}>
    <span style={{ display: "inline-block", padding: "4px 11px", borderRadius: 999, background: fondo, color, font: `700 11px ${BODY}`, letterSpacing: ".14em", boxShadow: "0 4px 12px #0B143026" }}>{texto}</span>
  </div>
);
/** Subtítulo en franja fija arriba (nunca sobre el celular): tramos de hasta 4 palabras, la que se dice en celeste. */
const SubTramo: React.FC<{ t: number; T: Record<string, number>; top: number }> = ({ t, T, top }) => {
  for (const id of IDS) {
    const pal = TXT[id].split(/\s+/);
    if (t < T[id] - 0.05 || t > T[id] + dur(id) + 0.15) continue;
    let i = 0;
    for (let j = 0; j < pal.length; j++) if (t >= tPalabra(T, id, j) - 0.04) i = j;
    const n = Math.ceil(pal.length / 4), tam = Math.ceil(pal.length / n);
    const g = Math.floor(i / tam), desde = g * tam;
    const tramo = pal.slice(desde, desde + tam);
    const entra = eOut(ip(t, tPalabra(T, id, desde) - 0.06, tPalabra(T, id, desde) + 0.12));
    return (
      <div style={{ position: "absolute", left: ZONA.izq, width: ZONA.der - ZONA.izq, top, textAlign: "center", opacity: entra, transform: `translateY(${(1 - entra) * 6}px)` }}>
        <span style={{ display: "inline-block", padding: "6px 12px 7px", borderRadius: 12, background: "#0B1430d9", boxShadow: "0 6px 18px #0B143033", font: `700 21px/1.15 ${DISP}`, letterSpacing: "-.01em" }}>
          {tramo.map((w, j) => {
            const act = desde + j === i;
            const vis = desde + j <= i;
            return <span key={j} style={{ color: act ? CELESTE : BLANCO, opacity: vis ? 1 : 0.45, marginRight: j < tramo.length - 1 ? 6 : 0 }}>{w.replace(/[¡!¿?,.:]/g, "")}</span>;
          })}
        </span>
      </div>
    );
  }
  return null;
};

export const SinTecla: React.FC<{ variante?: number }> = ({ variante = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const k = tiemposAN02();
  const { T, s2, s3, s4, s5, fin } = k;
  const golpe = 0.06, revienta = s2 + 0.35;
  const darts = TARJETAS.map((c) => tPalabra(T, "f2", c.palabra) + 0.55);
  const sacudones: [number, number][] = [[golpe, 0.07], [revienta, 0.08], ...darts.map((d) => [d, 0.025] as [number, number]), [s5 + 0.05, 0.03]];
  const tem = sacudones.reduce((s, [a, f]) => { const x = t - a; if (x < 0 || x > 0.5) return s; const e = f * Math.exp(-x * 9); return [s[0] + Math.sin(x * 70) * e, s[1] + Math.cos(x * 83) * e]; }, [0, 0]);

  const partida = t >= s4 && t < s5;
  const sonidos: { en: number; sfx: string; vol?: number }[] = [
    { en: 0, sfx: "whoosh", vol: 0.5 }, { en: golpe - 0.02, sfx: "slam", vol: 1 }, { en: golpe, sfx: "thump", vol: 0.9 }, { en: golpe + 0.05, sfx: variante ? "vidrio" : "metal", vol: 0.5 },
    ...(variante ? [{ en: golpe + 0.1, sfx: "rattle", vol: 0.5 }] : []),
    { en: 1.55, sfx: "riser", vol: 0.35 }, { en: s2 - 0.1, sfx: "whoosh", vol: 0.5 },
    { en: revienta - 0.05, sfx: "slam", vol: 0.9 }, { en: revienta, sfx: "vidrio", vol: 0.55 }, { en: revienta + 0.05, sfx: "rattle", vol: 0.8 },
    ...[0.45, 0.62, 0.8, 1.0, 1.25, 1.5, 1.8].map((d, i) => ({ en: revienta + d, sfx: i % 2 ? "tic" : "click", vol: 0.35 })),
    ...TARJETAS.flatMap((c, i) => [{ en: tPalabra(T, "f2", c.palabra) - 0.15, sfx: "whoosh", vol: 0.45 }, { en: darts[i], sfx: "thump", vol: 0.7 }, { en: darts[i] + 0.02, sfx: "ding", vol: 0.35 }]),
    { en: s3 - 0.1, sfx: "whoosh", vol: 0.6 }, { en: s3 + 0.3, sfx: "glitch", vol: 0.3 },
    { en: tPalabra(T, "f3", 1) + 0.45, sfx: "click", vol: 0.5 }, { en: tPalabra(T, "f3", 2) + 0.5, sfx: "click", vol: 0.5 }, { en: s3 + 2.4, sfx: "coins", vol: 0.55 }, { en: s4 - 1.4, sfx: "whoosh", vol: 0.45 },
    { en: s4 - 0.05, sfx: "slam", vol: 0.7 }, { en: s4 + 0.1, sfx: "reloj", vol: 0.45 }, ...Array.from({ length: 8 }, (_, i) => ({ en: s4 + 0.5 + i * 0.6, sfx: "papel", vol: 0.4 })),
    { en: T.f4 + dur("f4") - 0.55, sfx: "ding", vol: 0.55 }, { en: s5 - 0.1, sfx: "whoosh", vol: 0.6 }, { en: s5 + 0.1, sfx: "thump", vol: 0.7 }, { en: s5 + 0.35, sfx: "ding", vol: 0.5 },
    ...Array.from({ length: 5 }, (_, i) => ({ en: s5 + 0.9 + i * 0.84, sfx: "heart", vol: 0.35 })),
  ];

  const frente = (
    <div style={{ position: "absolute", left: 0, top: 0, width: 360, height: 640, transform: "scale(3)", transformOrigin: "0 0" }}>
      {/* toma 1: 0 TECLAS */}
      {t < s2 ? <Golpe t={t} desde={-0.06} texto="0 TECLAS" top={34} size={54} /> : null}
      {t >= s2 && t < s3 ? <Chip texto="SOLO HABLANDO" top={66} op={ip(t, s2 + 0.3, s2 + 0.5)} /> : null}
      {t >= s3 && t < s4 ? <Chip texto={t < tPalabra(T, "f3", 4) ? "ENTIENDE COMO HABLÁS" : "TE ARMA EL DÍA SOLO"} top={66} op={ip(t, s3 + 0.2, s3 + 0.4)} /> : null}
      {partida ? (
        <>
          <div style={{ position: "absolute", left: 179, top: 0, width: 2, height: 640, background: AZUL, boxShadow: `0 0 12px ${AZUL}`, transform: `scaleY(${eOut(ip(t, s4, s4 + 0.35))})` }} />
          <Chip texto="LOS OTROS" top={66} izq={0} der={180} fondo="#5a5f6e" op={ip(t, s4 + 0.2, s4 + 0.4)} />
          <Chip texto="EN CLARO" top={66} izq={180} der={300} op={ip(t, s4 + 0.2, s4 + 0.4)} />
          <Golpe t={t} desde={s4 + 0.6} texto={`${Math.round(lerp(0, 14, eIO(ip(t, s4, s5 - 0.4))))} MIN`} top={96} size={36} color="#ff6b6b" izq={0} der={180} />
          <Golpe t={t} desde={T.f4 + 2.6} texto={t < T.f4 + dur("f4") - 0.55 ? `${Math.min(10, Math.max(0, Math.round((t - T.f4 - 2.6) * 5)))} SEG` : "LISTO ✓"} top={96} size={t < T.f4 + dur("f4") - 0.55 ? 36 : 24} color={CELESTE} izq={180} der={300} />
        </>
      ) : null}
      {t >= s5 ? <Chip texto="7 DÍAS GRATIS" top={66} fondo={WA} op={ip(t, s5 + 0.9, s5 + 1.1)} /> : null}
      <SubTramo t={t} T={T} top={partida ? 148 : 104} />
    </div>
  );

  return (
    <AbsoluteFill style={{ background: CIELO }}>
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true }} camera={{ fov: 40, near: 0.05, far: 200 }}>
          <Escena t={t} k={k} variante={variante} temblor={tem} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill>{frente}</AbsoluteFill>
      <Voces carpeta="an-02" T={T} ids={IDS} fps={fps} />
      <Pulso fps={fps} fin={fin} silencios={[[s4 - 0.05, s4 + 0.4]]} vol={0.1} />
      {sonidos.filter((s) => s.en >= 0).map((s, i) => (
        <Sequence key={i} from={Math.round(s.en * fps)} durationInFrames={Math.round(3 * fps)} layout="none">
          <Html5Audio src={staticFile(`sfx/${s.sfx}.wav`)} volume={(s.vol ?? 0.6) * 0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
