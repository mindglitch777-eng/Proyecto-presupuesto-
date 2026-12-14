import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useFrame } from "@react-three/fiber";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import dialogo from "../../public/voces/an-03/dialogo.json";
import { DISP } from "../lib/fuentes";
import { cajaR, useLienzo } from "../v8/estudio3d";
import { Registradora3D } from "../v8/modelos3d";
import { Pulso, Voces } from "../tt/motion";
import { Modelo } from "./glb";
import { Cam, CamaraSimple, CartelCTA, Celular, Chip, Golpe, Luces, MOD, ZONA } from "./SinTecla";

// Anuncio AN-03 "Te debe y te saluda" (palabra clave FIADO). Mismo sistema que AN-01/AN-02 con las reglas del dueño:
// luz clara, objetos de frente, celular grande y subtítulos en franja fija arriba.
// Historia: desde la ventanita del kiosco, a la vecina que te saluda le cae un cartel "DEBE $32.000"; el kiosquero no se anima;
// la libreta larga un rollo de deudas que se va por la calle; la app (demo an-03: Fiados, Marta $32.000, Recordale por WhatsApp,
// Me pagó → te deben $64.000) manda el mensaje con un toque; el rollo vuelve a la libreta y las monedas caen en la caja.

const CIELO = "#eef2f7";
const AMARILLO = "#FFC83D", VERDE = "#16A34A", WA = "#25D366", BLANCO = "#ffffff", ROJO = "#E11D2E";
const K3 = "assets/3d";

// ---------- tiempos (atados a la voz) ----------
const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f0", "f2", "f3", "f4", "f5", "f6"];
const DEF: Record<string, number> = { f0: 2.6, f1: 4.9, f2: 2.1, f3: 3.1, f4: 4.3, f5: 3.5, f6: 4.4 };
const dur = (id: string) => FR[id]?.dur ?? DEF[id];
export function tiemposAN03() {
  const T: Record<string, number> = {};
  T.f1 = 0.08;
  T.f0 = T.f1 + dur("f1") + 0.12;
  const s2 = T.f0 + dur("f0") + 0.12;
  T.f2 = s2 + 0.1;
  const s3 = T.f2 + dur("f2") + 1.0;
  T.f3 = s3 + 0.35;
  T.f4 = T.f3 + dur("f3") + 0.1;
  const s4 = T.f4 + dur("f4") + 0.45;
  T.f5 = s4 + 0.1;
  const s5 = Math.max(s4 + 4.2, T.f5 + dur("f5") + 0.9);
  T.f6 = s5 + 0.3;
  const fin = Math.max(29.5, T.f6 + dur("f6") + 0.7);
  return { T, s2, s3, s4, s5, fin };
}
export const durAN03 = () => tiemposAN03().fin;
type TT = ReturnType<typeof tiemposAN03>;

const TXT: Record<string, string> = {
  f0: "¡Buen día, querido! ¿Todo bien?",
  f1: "¡Kiosquero, hay un vecino que te debe plata, y te saluda todos los días como si nada!",
  f2: "Y vos no te animás a cobrarle.",
  f3: "En Claro te muestra quién te debe y cuánto,",
  f4: "y le manda un recordatorio por WhatsApp con un toque: vos no pasás vergüenza.",
  f5: "La plata que estaba en la libreta vuelve a la caja.",
  f6: "Escribime FIADO, y te la configuro yo: 7 días gratis.",
};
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
const resorte = (t: number, t0: number, f = 9, z = 5) => { const x = t - t0; return x <= 0 ? 0 : 1 - Math.exp(-z * x) * Math.cos(f * x); };

// ---------- escena: posiciones (la cámara mira hacia −z: adentro del kiosco en +z, la vereda y la calle en −z) ----------
const TAPA = 1.06;
const Z_MOST = 1.4; // mostrador de la ventanita
const MARTA = [0.35, 0.16, -0.05];
const CARTEL = [0.35, 2.5, 0.0];
const LIB = [-0.45, TAPA, 1.42]; // libreta sobre el mostrador
const REG = [1.0, TAPA, 1.62];
const ESC_REG = 1.25;
const KIOSQ = [-0.85, 0.34, 2.15];
const P3 = [0.0, 1.95, 1.7]; // celular grande (en la mano del kiosquero)
const MOVIL_CEL = [0.62, 2.15, 1.85];
const ESC = 6.4;
const L_ROLLO = 18;

function claves(k: TT) {
  const { T, s2, s3, s4, s5 } = k;
  return {
    golpe: 0.04,
    saluda: tPalabra(T, "f1", 9) - 0.1, // "saluda"
    rollo0: T.f2 + dur("f2") - 0.25, // la libreta larga el rollo
    tocaMarta: T.f4 - 0.05,
    toque: tPalabra(T, "f4", 9), // "toque"
    llega: tPalabra(T, "f4", 11) + 0.1, // el mensaje le llega a Marta ("pasás")
    vuelve: s4 + 0.05, // el rollo vuelve
    monedas: s4 + 1.35,
    paga: s4 + 1.45,
    telFinal: s4 + 2.65,
    s2, s3, s4, s5,
  };
}

/** Cuánto rollo está desenrollado (m). */
function largoRollo(t: number, c: ReturnType<typeof claves>) {
  if (t < c.rollo0) return 0;
  if (t < c.vuelve) return L_ROLLO * eOut(ip(t, c.rollo0, c.s3 - 0.05) * 1.0) ** 0.9;
  return L_ROLLO * (1 - eIO(ip(t, c.vuelve, c.vuelve + 1.25)));
}
/** Punto del camino del rollo a `s` m de la libreta: sobre el mostrador, cae a la vereda y sigue por la calle. */
function camino(s: number): number[] {
  const x0 = LIB[0];
  if (s < 0.3) return [x0, TAPA + 0.07, LIB[2] - s];
  if (s < 1.6) {
    const k = (s - 0.3) / 1.3;
    return [x0 - 0.05 * k, TAPA + 0.07 - (TAPA - 0.1) * k * k, LIB[2] - 0.3 - 0.45 * k];
  }
  const z = LIB[2] - 0.75 - (s - 1.6);
  const y = z > -2.2 ? 0.175 : z > -2.45 ? lerp(0.035, 0.175, (z + 2.45) / 0.25) : 0.035;
  return [x0 - 0.05 + Math.sin(z * 0.35) * 0.35, y, z];
}

// ---------- cámara ----------
function camara(t: number, k: TT): Cam {
  const c = claves(k);
  const { T, s2, s3, s4, s5 } = k;
  const telefono = { pos: [P3[0] + 0.03, P3[1] + 0.18, P3[2] + 1.95], target: [P3[0], P3[1] + 0.13, P3[2]] };
  if (t < c.saluda - 0.1) { // desde adentro, por la ventanita
    const a = eIO(ip(t, 0, c.saluda));
    return { pos: V([0.4, 1.8, 3.6], [0.38, 1.75, 3.15], a), target: [0.3, 2.0, 0.0], fov: 46 };
  }
  if (t < T.f0 - 0.05) { // más cerca: el cartel y el saludo
    const a = eOut(ip(t, c.saluda - 0.1, c.saluda + 0.3));
    return { pos: V([0.38, 1.75, 3.15], [0.4, 1.8, 2.8], a), target: [0.35, 2.0, 0.0], fov: 42 };
  }
  if (t < s2) { // primer plano de Marta sonriente
    const a = eOut(ip(t, T.f0 - 0.05, T.f0 + 0.35));
    return { pos: V([0.4, 1.8, 2.8], [0.38, 1.85, 2.95], a), target: [0.35, 1.85, 0.0], fov: 40 };
  }
  if (t < c.rollo0) { // contraplano: el kiosquero no se anima
    const a = eOut(ip(t, s2, s2 + 0.35));
    return { pos: V([-0.35, 1.95, -1.6], [-0.5, 1.8, -1.25], a), target: [KIOSQ[0], 1.5, KIOSQ[2]], fov: 34, roll: lerp(-0.06, 0, a) };
  }
  if (t < s3) { // dron que persigue el rollo por la calle
    const punta = camino(largoRollo(t, c));
    const entra = eOut(ip(t, c.rollo0, c.rollo0 + 0.35));
    const persigue = { pos: [LIB[0] + 0.7, 1.25, punta[2] - 2.4], target: [LIB[0], 0.35, punta[2] + 2.2] };
    return { pos: V([LIB[0] + 0.6, 1.9, 2.7], persigue.pos, entra), target: V([LIB[0], TAPA, LIB[2]], persigue.target, entra), fov: 48 };
  }
  if (t < c.llega - 0.1) {
    const entra = eIO(ip(t, s3, s3 + 0.5));
    const ang = Math.sin((t - s3) * 0.6) * 0.1;
    const tel = { pos: [telefono.pos[0] + Math.sin(ang) * 1.95, telefono.pos[1], P3[2] + Math.cos(ang) * 1.95], target: telefono.target };
    return { pos: V([LIB[0] - 0.7, 1.9, -15], tel.pos, entra), target: V([LIB[0], 0.1, -20], tel.target, entra), fov: 38 };
  }
  if (t < s4) { // el mensaje le llega a Marta
    const a = eOut(ip(t, c.llega - 0.1, c.llega + 0.25));
    return { pos: V([0.4, 2.0, 3.3], [0.38, 1.8, 2.6], a), target: [0.35, 1.65, 0.0], fov: 40 };
  }
  if (t < c.monedas - 0.1) { // plano alto: el rollo vuelve corriendo a la libreta
    const a = eOut(ip(t, s4, s4 + 0.3));
    return { pos: V([2.6, 3.6, -8.0], [2.2, 3.1, -5.6], a), target: V([-0.4, 0.3, -4.5], [-0.3, 0.9, 0.5], ip(t, s4, c.monedas)), fov: 46 };
  }
  if (t < c.telFinal - 0.15) { // las monedas caen en la caja
    const a = eOut(ip(t, c.monedas - 0.1, c.monedas + 0.25));
    return { pos: V([0.3, 2.6, 3.4], [1.1, 2.15, 3.3], a), target: [0.8, 1.3, 1.1], fov: 42 };
  }
  if (t < s5) {
    const a = eIO(ip(t, c.telFinal - 0.15, c.telFinal + 0.35));
    return { pos: V([1.1, 2.15, 3.3], telefono.pos, a), target: V([0.8, 1.3, 1.1], telefono.target, a), fov: 38 };
  }
  const a = eOut(ip(t, s5, s5 + 0.6));
  return { pos: V([0.9, 2.3, 3.9], [P3[0], P3[1] + 0.12, P3[2] + 1.95], a), target: [P3[0], P3[1] + 0.12, P3[2]], fov: 36, roll: lerp(0.12, 0, a) };
}

// ---------- piezas 3D ----------
/** Vereda, calle y edificios (la calle se va hacia −z). */
const Calle: React.FC = () => {
  const edif = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n"];
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -25]} receiveShadow><planeGeometry args={[60, 90]} /><meshStandardMaterial color="#d9d6cf" roughness={0.9} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[-0.3, 0.004, -16]} receiveShadow><planeGeometry args={[4.6, 34]} /><meshStandardMaterial color="#b9bcc2" roughness={0.9} /></mesh>
      {Array.from({ length: 14 }, (_, i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[-0.3, 0.008, -2 - i * 2.4]}><planeGeometry args={[0.12, 1.1]} /><meshBasicMaterial color="#f5f3ee" /></mesh>)}
      <mesh position={[0, 0.08, -0.6]} receiveShadow castShadow><boxGeometry args={[7, 0.16, 3.2]} /><meshStandardMaterial color="#e6e1d6" roughness={0.9} /></mesh>
      {edif.map((e, i) => (
        <group key={e}>
          <Modelo src={`${K3}/city-kit-commercial/building-${e}.glb`} position={[-4.6, 0, -2 - i * 3.2]} rotation={[0, Math.PI / 2, 0]} scale={2.6} />
          <Modelo src={`${K3}/city-kit-commercial/building-${edif[(i + 4) % edif.length]}.glb`} position={[4.0, 0, -2 - i * 3.2]} rotation={[0, -Math.PI / 2, 0]} scale={2.6} />
        </group>
      ))}
    </group>
  );
};

/** Ventanita del kiosco: mostrador, parantes, dintel, toldo amarillo, golosinas; atrás, el interior con estantes. */
const Ventanita: React.FC = () => (
  <group>
    {/* piso de adentro */}
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 2.9]} receiveShadow><planeGeometry args={[8, 3.2]} /><meshStandardMaterial color="#cdb894" roughness={0.85} /></mesh>
    <mesh position={[0, TAPA / 2, Z_MOST]} castShadow receiveShadow><boxGeometry args={[2.5, TAPA, 0.5]} /><meshStandardMaterial color="#8a5a35" roughness={0.6} /></mesh>
    <mesh position={[0, TAPA + 0.02, Z_MOST - 0.05]} castShadow receiveShadow geometry={cajaR(2.65, 0.05, 0.62, 0.012, 2)}><meshStandardMaterial color="#e9e2d4" roughness={0.45} /></mesh>
    {/* frente de chapa abajo y a los costados */}
    {[-1.95, 1.95].map((x, i) => <mesh key={i} position={[x, 1.6, Z_MOST - 0.15]} castShadow receiveShadow><boxGeometry args={[1.3, 3.2, 0.12]} /><meshStandardMaterial color="#3b6fb6" roughness={0.55} /></mesh>)}
    <mesh position={[0, 2.95, Z_MOST - 0.15]} castShadow><boxGeometry args={[2.6, 0.5, 0.12]} /><meshStandardMaterial color="#3b6fb6" roughness={0.55} /></mesh>
    {/* toldo de rayas */}
    {Array.from({ length: 8 }, (_, i) => (
      <mesh key={i} position={[-1.6 + i * 0.46, 2.62, Z_MOST - 0.55]} rotation-x={0.45} castShadow><boxGeometry args={[0.46, 0.03, 0.85]} /><meshStandardMaterial color={i % 2 ? "#ffffff" : AMARILLO} roughness={0.7} /></mesh>
    ))}
    {/* golosinas y latas sobre el mostrador */}
    {[0, 1, 2].map((i) => <Modelo key={i} src={`${K3}/food-kit/chocolate-wrapper.glb`} position={[-1.05 + i * 0.1, TAPA + 0.05, Z_MOST - 0.15]} rotation={[0, 0.3 + i * 0.4, 0]} scale={0.8} />)}
    {/* interior: pared y estantes detrás del kiosquero */}
    <mesh position={[0, 2, 4.3]} rotation-y={Math.PI} receiveShadow><planeGeometry args={[9, 4]} /><meshStandardMaterial color="#f1e9dc" roughness={0.95} /></mesh>
    {[-1.6, 0, 1.6].map((x, i) => (
      <group key={i} position={[x, 0, 3.75]} rotation-y={Math.PI}>
        <Modelo src={MOD.estante} scale={2.0} />
        {[-0.5, -0.17, 0.17, 0.5].map((dx, j) => <Modelo key={j} src={(i + j) % 2 ? MOD.lata : MOD.gaseosa} position={[dx, 1.6, 0]} scale={(i + j) % 2 ? 0.75 : 0.9} />)}
      </group>
    ))}
    <mesh position={[-0.3, 0.17, KIOSQ[2]]} receiveShadow castShadow><boxGeometry args={[1.6, 0.34, 0.9]} /><meshStandardMaterial color="#232838" roughness={0.6} /></mesh>
  </group>
);

/** Cartel colgante "DEBE $32.000" que cae con cadenas; se da vuelta y dice "PAGÓ ✓". */
const CartelDeuda: React.FC<{ t: number; c: ReturnType<typeof claves> }> = ({ t, c }) => {
  const frente = useLienzo("debe-marta", 512, 200, (x, w, h) => {
    x.fillStyle = AMARILLO; x.fillRect(0, 0, w, h);
    x.strokeStyle = "#1a1a1a"; x.lineWidth = 10; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = "#1a1a1a"; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = `800 44px "Space Grotesk", sans-serif`; x.fillText("DEBE", w / 2, 52);
    x.fillStyle = "#c8102e"; x.font = `800 96px "Space Grotesk", sans-serif`; x.fillText("$32.000", w / 2, 128);
  });
  const dorso = useLienzo("pago-marta", 512, 200, (x, w, h) => {
    x.fillStyle = VERDE; x.fillRect(0, 0, w, h);
    x.strokeStyle = "#ffffff"; x.lineWidth = 10; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = BLANCO; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `800 104px "Space Grotesk", sans-serif`; x.fillText("PAGÓ ✓", w / 2, h / 2 + 6);
  });
  const cae = cl(resorte(t, c.golpe, 13, 6), 0, 1.25);
  const y = lerp(CARTEL[1] + 3, CARTEL[1], cae);
  const hamaca = Math.exp(-(t - c.golpe) * 2.2) * Math.sin((t - c.golpe) * 7) * 0.35 * (t > c.golpe ? 1 : 0) + Math.sin(t * 1.6) * 0.04;
  const vuelta = cl(resorte(t, c.paga, 10, 5), 0, 1.1) * Math.PI;
  return (
    <group position={[CARTEL[0], y + 0.9, CARTEL[2]]} rotation={[hamaca, 0, hamaca * 0.3]}>
      {[-0.42, 0.42].map((x, i) => <mesh key={i} position={[x, -0.45, 0]}><cylinderGeometry args={[0.008, 0.008, 0.9, 6]} /><meshStandardMaterial color="#555" metalness={0.8} roughness={0.3} /></mesh>)}
      <group position={[0, -0.9, 0]} rotation-y={vuelta}>
        <mesh geometry={cajaR(1.1, 0.43, 0.04, 0.02, 2)} castShadow><meshStandardMaterial color="#6b4a2b" roughness={0.6} /></mesh>
        <mesh position={[0, 0, 0.022]}><planeGeometry args={[1.06, 0.41]} /><meshStandardMaterial map={frente} roughness={0.6} /></mesh>
        <mesh position={[0, 0, -0.022]} rotation-y={Math.PI}><planeGeometry args={[1.06, 0.41]} /><meshStandardMaterial map={t < c.paga ? frente : dorso} roughness={0.6} /></mesh>
      </group>
    </group>
  );
};

/** Polvo del golpe. */
const Polvo: React.FC<{ t: number; t0: number; centro: number[] }> = ({ t, t0, centro }) => {
  const x = t - t0;
  if (x < 0 || x > 1.4) return null;
  return (
    <group>
      {Array.from({ length: 26 }, (_, i) => {
        const a = rnd(i) * Math.PI * 2, v = 0.6 + rnd(i + 1) * 1.4;
        const p = [centro[0] + Math.cos(a) * v * x, centro[1] + 0.2 * x + rnd(i + 2) * 0.2, centro[2] + Math.sin(a) * v * x * 0.5];
        return <mesh key={i} position={p as [number, number, number]} scale={(0.05 + x * 0.12) * (1 - x / 1.4)}><sphereGeometry args={[1, 8, 8]} /><meshStandardMaterial color="#e8e1d3" transparent opacity={0.8 * (1 - x / 1.4)} /></mesh>;
      })}
    </group>
  );
};

/** Libreta de fiados abierta sobre el mostrador. */
const Libreta: React.FC<{ t: number; c: ReturnType<typeof claves> }> = ({ t, c }) => {
  const hoja = useLienzo("libreta-hoja", 256, 320, (x, w, h) => {
    x.fillStyle = "#fbf7ea"; x.fillRect(0, 0, w, h);
    x.strokeStyle = "#9cc3e6"; x.lineWidth = 2; for (let i = 1; i < 12; i++) { x.beginPath(); x.moveTo(0, i * 26); x.lineTo(w, i * 26); x.stroke(); }
    x.strokeStyle = "#e8a1a1"; x.beginPath(); x.moveTo(34, 0); x.lineTo(34, h); x.stroke();
    x.fillStyle = "#24346b"; x.font = `italic 600 22px "Inter", sans-serif`;
    [["Marta", "32.000"], ["Juan", "24.000"], ["Rosa", "18.000"], ["Carlos", "14.000"], ["Beto", "8.000"]].forEach(([n, m], i) => { x.fillText(n, 42, 46 + i * 52); x.fillText("$" + m, 150, 46 + i * 52); });
  });
  const tiembla = t > c.rollo0 - 0.3 && t < c.rollo0 + 0.6 ? Math.sin(t * 50) * 0.03 : 0;
  return (
    <group position={LIB as [number, number, number]} rotation={[0, 0.15 + tiembla, tiembla]}>
      {[-1, 1].map((l) => (
        <group key={l} position={[l * 0.135, 0.02, 0]} rotation-z={-l * 0.08}>
          <mesh geometry={cajaR(0.27, 0.025, 0.36, 0.006, 2)} castShadow><meshStandardMaterial color="#7a2e2e" roughness={0.6} /></mesh>
          <mesh position={[0, 0.0135, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.25, 0.34]} /><meshStandardMaterial map={hoja} roughness={0.8} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** El rollo de deudas: una tira de papel que sale de la libreta y se va por la calle (y vuelve enrollándose). */
const N_SEG = 220;
const Rollo: React.FC<{ t: number; c: ReturnType<typeof claves> }> = ({ t, c }) => {
  const tex = useLienzo("rollo-deudas", 256, 512, (x, w, h) => {
    x.fillStyle = "#fbf7ea"; x.fillRect(0, 0, w, h);
    x.strokeStyle = "#9cc3e6"; x.lineWidth = 2; for (let i = 0; i < 10; i++) { x.beginPath(); x.moveTo(0, i * 51 + 25); x.lineTo(w, i * 51 + 25); x.stroke(); }
    x.fillStyle = "#24346b"; x.font = `italic 700 30px "Inter", sans-serif`; x.textBaseline = "middle";
    [["Marta", "$32.000"], ["Juan", "$24.000"], ["Rosa", "$18.000"], ["Carlos", "$14.000"], ["Beto", "$8.000"]].forEach(([n, m], i) => { x.fillText(n, 16, 50 + i * 102); x.fillStyle = "#c8102e"; x.fillText(m, 130, 50 + i * 102); x.fillStyle = "#24346b"; });
  });
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((N_SEG + 1) * 2 * 3), 3));
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array((N_SEG + 1) * 2 * 2), 2));
    const idx: number[] = [];
    for (let i = 0; i < N_SEG; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(idx);
    return g;
  }, []);
  const mat = useMemo(() => {
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.85 });
  }, [tex]);
  const U = largoRollo(t, c);
  const pos = geo.getAttribute("position") as THREE.BufferAttribute, uv = geo.getAttribute("uv") as THREE.BufferAttribute;
  const ancho = 0.24;
  for (let i = 0; i <= N_SEG; i++) {
    const s = (i / N_SEG) * U;
    const p = camino(s);
    const ola = s > 1.6 ? Math.sin(s * 3 - t * 8) * 0.008 : 0;
    pos.setXYZ(i * 2, p[0] - ancho / 2, p[1] + ola, p[2]);
    pos.setXYZ(i * 2 + 1, p[0] + ancho / 2, p[1] + ola, p[2]);
    uv.setXY(i * 2, 1, s / 1.2); uv.setXY(i * 2 + 1, 0, s / 1.2);
  }
  pos.needsUpdate = true; uv.needsUpdate = true;
  geo.computeVertexNormals(); geo.computeBoundingSphere();
  if (U < 0.02) return null;
  const punta = camino(U);
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow receiveShadow frustumCulled={false} />
      <mesh position={[punta[0], punta[1] + 0.05, punta[2]]} rotation={[t * (t < c.vuelve ? -14 : 22), 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, ancho + 0.02, 20]} />
        <meshStandardMaterial color="#f3ecd9" roughness={0.8} />
      </mesh>
    </group>
  );
};

/** Burbuja de WhatsApp que sale del celular como un misil y le llega a Marta. */
const Burbuja: React.FC<{ t: number; c: ReturnType<typeof claves> }> = ({ t, c }) => {
  const tex = useLienzo("burbuja-wa", 512, 220, (x, w, h) => {
    x.fillStyle = "#DCF8C6"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#1b2b1f"; x.font = `600 34px "Inter", sans-serif`; x.textBaseline = "top";
    x.fillText("Hola Marta, te recuerdo", 26, 30); x.fillText("el saldo de $32.000.", 26, 76); x.fillText("Cuando puedas, avisame 🙂", 26, 122);
    x.fillStyle = "#53bdeb"; x.font = `700 30px "Inter", sans-serif`; x.fillText("✓✓", w - 80, h - 50);
  });
  if (t < c.toque || t > c.llega + 0.45) return null;
  const k = eIO(ip(t, c.toque, c.llega));
  const desde = [P3[0], P3[1], P3[2] + 0.1], hasta = [MARTA[0] + 0.05, 1.75, MARTA[2] + 0.25];
  const p = V(desde, hasta, k);
  p[1] += Math.sin(k * Math.PI) * 0.6;
  const pop = ip(t, c.llega, c.llega + 0.45);
  const s = (0.35 + 0.65 * eOut(ip(t, c.toque, c.toque + 0.25))) * (1 + pop * 0.6) * (1 - pop);
  return (
    <group position={p as [number, number, number]} rotation={[0, Math.sin(t * 9) * 0.15, (1 - k) * 0.4]} scale={s}>
      <mesh geometry={cajaR(0.56, 0.25, 0.04, 0.05, 3)}><meshStandardMaterial color="#DCF8C6" roughness={0.5} /></mesh>
      <mesh position={[0, 0, 0.0205]}><planeGeometry args={[0.52, 0.22]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <mesh position={[-0.3, -0.12, 0]} rotation-z={0.8}><coneGeometry args={[0.04, 0.09, 3]} /><meshStandardMaterial color="#DCF8C6" /></mesh>
    </group>
  );
};

/** Monedas que vuelven de la vereda a la caja (como en un tragamonedas). */
const N_MON = 70;
const Monedas: React.FC<{ t: number; c: ReturnType<typeof claves> }> = ({ t, c }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const pose = () => {
    const im = ref.current;
    if (!im) return;
    const q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
    const cajon = [REG[0], TAPA + 0.12, REG[2] + 0.3 * ESC_REG * 0.95];
    for (let i = 0; i < N_MON; i++) {
      const t0 = c.monedas + (i / N_MON) * 1.0;
      const k = ip(t, t0, t0 + 0.55);
      const a = [MARTA[0] - 0.4 + rnd(i) * 0.8, 1.2 + rnd(i + 1) * 0.6, MARTA[2]];
      const b = [cajon[0] + (rnd(i + 2) - 0.5) * 0.45, cajon[1] + 0.02 + Math.floor(i / 14) * 0.012, cajon[2] + (rnd(i + 3) - 0.5) * 0.3];
      const pp = V(a, b, k);
      pp[1] += Math.sin(k * Math.PI) * 0.9;
      p.set(pp[0], pp[1], pp[2]);
      e.set(k < 1 ? t * 9 + i : 0, i, 0);
      q.setFromEuler(e);
      s.setScalar(t < t0 || t > c.telFinal + 0.5 ? 0.0001 : 1);
      m.compose(p, q, s);
      im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  };
  pose();
  useFrame(pose, -1);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, N_MON]} castShadow frustumCulled={false}>
      <cylinderGeometry args={[0.045, 0.045, 0.01, 20]} />
      <meshStandardMaterial color="#e5b53a" metalness={0.8} roughness={0.3} />
    </instancedMesh>
  );
};

/** Gotas de transpiración del kiosquero. */
const Gotas: React.FC<{ t: number; desde: number; hasta: number }> = ({ t, desde, hasta }) => {
  if (t < desde || t > hasta) return null;
  return (
    <group>
      {Array.from({ length: 6 }, (_, i) => {
        const x = ((t - desde + i * 0.17) % 0.9) / 0.9;
        const lado = i % 2 ? 1 : -1;
        return <mesh key={i} position={[KIOSQ[0] + lado * (0.17 + x * 0.12), 1.95 - x * 0.45, KIOSQ[2] - 0.12]} scale={[0.025, 0.035, 0.025]}><sphereGeometry args={[1, 10, 10]} /><meshPhysicalMaterial color="#7cc7ff" roughness={0.05} clearcoat={1} transparent opacity={0.9 * (1 - x)} /></mesh>;
      })}
    </group>
  );
};

/** Cuadro de la grabación an-03 (15 por segundo, c000–c151). */
const cuadro = (seg: number) => `tomas/an-03/cuadros/c${String(Math.max(0, Math.min(151, Math.floor(seg * 15)))).padStart(3, "0")}.jpg`;

// ---------- la escena ----------
const Escena: React.FC<{ t: number; k: TT; temblor: number[]; dm?: boolean }> = ({ t, k, temblor, dm = false }) => {
  const { T, s3, s4, s5 } = k;
  const c = claves(k);
  const cam = camara(t, k);
  const camT = { ...cam, pos: [cam.pos[0] + temblor[0], cam.pos[1] + temblor[1], cam.pos[2]] };

  const celVisible = t >= s3 - 0.05;
  const celPos = (() => {
    const fuera = eIO(ip(t, c.llega - 0.15, c.llega + 0.2)) * (1 - eIO(ip(t, c.telFinal - 0.3, c.telFinal + 0.2)));
    if (t < s5) {
      const sube = resorte(t, s3, 9, 5);
      const p = V([P3[0], lerp(0.3, P3[1], cl(sube, 0, 1.1)), P3[2]], [MOVIL_CEL[0] + 1.6, MOVIL_CEL[1], MOVIL_CEL[2]], fuera);
      return { p, r: [0, lerp(0.5, 0, cl(sube)) + Math.sin(t * 1.2) * 0.04, 0], esc: ESC };
    }
    const a = resorte(t, s5, 10, 6);
    return { p: P3, r: [0, lerp(-Math.PI * 1.1, 0, a), lerp(0.3, 0, a)], esc: ESC };
  })();
  const pantalla: string | null = (() => {
    if (t < T.f4) return cuadro(lerp(0, 1.9, ip(t, s3 + 0.3, T.f4)));
    if (t < c.toque) return cuadro(lerp(2.15, 3.95, ip(t, T.f4 + 0.1, c.toque)));
    if (t < c.telFinal - 0.6) return cuadro(lerp(4.06, 5.5, ip(t, c.toque, c.telFinal - 0.6)));
    if (t < s5) return cuadro(lerp(6.6, 8.6, ip(t, c.telFinal - 0.6, c.telFinal + 0.9)));
    return null;
  })();
  const saluda = (t > c.saluda - 0.2 && t < c.saluda + 1.6) || (t >= T.f0 && t < T.f0 + dur("f0"));
  const habla = t >= T.f0 && t < T.f0 + dur("f0");
  const cajon = t < c.monedas - 0.3 ? 0 : t < c.telFinal ? cl(resorte(t, c.monedas - 0.3, 14, 7), 0, 1.1) : 1 - cl(resorte(t, c.telFinal, 16, 8), 0, 1);

  return (
    <>
      <Luces />
      <CamaraSimple c={camT} />
      <Calle />
      <Ventanita />
      {/* Marta en la vereda */}
      <Modelo src={`${K3}/mini-characters/character-female-b.glb`} anim={saluda ? "interact-right" : "idle"} t={saluda ? t * 1.3 : t} position={MARTA as [number, number, number]} scale={2.9}
        cabeza={habla ? [Math.sin(t * 7) * 0.06, Math.sin(t * 2.5) * 0.15, 0] : undefined} />
      <CartelDeuda t={t} c={c} />
      <Polvo t={t} t0={c.golpe + 0.08} centro={[CARTEL[0], 2.0, CARTEL[2]]} />
      {/* kiosquero adentro */}
      <Modelo src={MOD.empleado} anim="idle" t={t} position={KIOSQ as [number, number, number]} rotation={[0, Math.PI, 0]} scale={2.0}
        cabeza={t >= k.s2 && t < c.rollo0 + 0.6 ? [0.45, Math.sin(t * 2) * 0.1, 0] : undefined} />
      <Gotas t={t} desde={k.s2 + 0.2} hasta={c.rollo0 + 0.4} />
      <Libreta t={t} c={c} />
      <Rollo t={t} c={c} />
      <group position={REG as [number, number, number]} scale={ESC_REG} rotation={[0, Math.PI, 0]}>
        <Registradora3D cajon={cajon} />
      </group>
      <Monedas t={t} c={c} />
      <Burbuja t={t} c={c} />
      {celVisible ? (
        <group position={celPos.p as [number, number, number]} rotation={celPos.r as [number, number, number]} scale={celPos.esc}>
          <Celular src={pantalla} cartel={t >= s5 ? <CartelCTA t={t} desde={s5 + 0.25} palabra="FIADO" dm={dm} /> : null} />
        </group>
      ) : null}
    </>
  );
};

// ---------- capa 2D ----------
const SubTramo: React.FC<{ t: number; T: Record<string, number>; top: number }> = ({ t, T, top }) => {
  for (const id of IDS) {
    const pal = TXT[id].split(/\s+/);
    if (t < T[id] - 0.05 || t > T[id] + dur(id) + 0.15) continue;
    let i = 0;
    for (let j = 0; j < pal.length; j++) if (t >= tPalabra(T, id, j) - 0.04) i = j;
    const n = Math.ceil(pal.length / 4), tam = Math.ceil(pal.length / n);
    const desde = Math.floor(i / tam) * tam;
    const tramo = pal.slice(desde, desde + tam);
    const entra = eOut(ip(t, tPalabra(T, id, desde) - 0.06, tPalabra(T, id, desde) + 0.12));
    const acento = id === "f0" ? "#ffb3c7" : AMARILLO;
    return (
      <div style={{ position: "absolute", left: ZONA.izq, width: ZONA.der - ZONA.izq, top, textAlign: "center", opacity: entra, transform: `translateY(${(1 - entra) * 6}px)` }}>
        <span style={{ display: "inline-block", padding: "6px 12px 7px", borderRadius: 12, background: "#0B1430d9", boxShadow: "0 6px 18px #0B143033", font: `700 21px/1.15 ${DISP}`, letterSpacing: "-.01em" }}>
          {tramo.map((w, j) => (
            <span key={j} style={{ color: desde + j === i ? acento : BLANCO, opacity: desde + j <= i ? 1 : 0.45, marginRight: j < tramo.length - 1 ? 6 : 0 }}>{w.replace(/[¡!¿?,.:]/g, "")}</span>
          ))}
        </span>
      </div>
    );
  }
  return null;
};

export const TeDebe: React.FC<{ dm?: boolean }> = ({ dm = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const k = tiemposAN03();
  const { T, s2, s3, s4, s5, fin } = k;
  const c = claves(k);
  const sacudones: [number, number][] = [[c.golpe + 0.08, 0.07], [c.rollo0, 0.03], [c.llega, 0.03], [c.vuelve + 1.2, 0.04], [c.telFinal, 0.05], [s5 + 0.05, 0.03]];
  const tem = sacudones.reduce((s, [a, f]) => { const x = t - a; if (x < 0 || x > 0.5) return s; const e = f * Math.exp(-x * 9); return [s[0] + Math.sin(x * 70) * e, s[1] + Math.cos(x * 83) * e]; }, [0, 0]);
  const deuda = Math.round(96 * eOut(ip(t, c.rollo0 + 0.1, s3 - 0.2)));

  const sonidos: { en: number; sfx: string; vol?: number }[] = [
    { en: 0, sfx: "whoosh", vol: 0.5 }, { en: c.golpe + 0.06, sfx: "slam", vol: 1 }, { en: c.golpe + 0.08, sfx: "thump", vol: 0.9 }, { en: c.golpe + 0.12, sfx: "metal", vol: 0.5 }, { en: c.golpe + 0.2, sfx: "rattle", vol: 0.4 },
    { en: c.saluda - 0.1, sfx: "whoosh", vol: 0.4 }, { en: c.saluda + 0.1, sfx: "ding", vol: 0.35 },
    { en: T.f0 - 0.1, sfx: "whoosh", vol: 0.35 },
    { en: s2 - 0.05, sfx: "whoosh", vol: 0.5 }, ...[0, 1, 2].map((i) => ({ en: s2 + 0.4 + i * 0.5, sfx: "tic", vol: 0.3 })),
    { en: c.rollo0 - 0.05, sfx: "papel_arrancado", vol: 0.8 }, { en: c.rollo0 + 0.1, sfx: "cinta_larga", vol: 0.7 }, { en: c.rollo0 + 0.15, sfx: "whoosh", vol: 0.6 },
    { en: s3 - 0.1, sfx: "whoosh", vol: 0.55 }, { en: s3 + 0.2, sfx: "click", vol: 0.5 },
    { en: c.tocaMarta, sfx: "click", vol: 0.55 }, { en: c.toque - 0.02, sfx: "click", vol: 0.6 }, { en: c.toque + 0.02, sfx: "whoosh", vol: 0.7 },
    { en: c.llega, sfx: "ding", vol: 0.7 }, { en: c.llega + 0.05, sfx: "thump", vol: 0.4 },
    { en: c.vuelve, sfx: "rebobinado", vol: 0.8 }, { en: c.vuelve + 1.2, sfx: "thump", vol: 0.7 },
    { en: c.monedas - 0.3, sfx: "cajon", vol: 0.8 }, { en: c.monedas + 0.1, sfx: "coins", vol: 0.7 }, { en: c.monedas + 0.5, sfx: "coins", vol: 0.6 }, { en: c.monedas + 0.9, sfx: "coins", vol: 0.5 },
    { en: c.paga + 0.05, sfx: "caja", vol: 0.7 }, { en: c.telFinal - 0.02, sfx: "cajon", vol: 0.7 }, { en: c.telFinal + 0.3, sfx: "ding", vol: 0.5 },
    { en: s5 - 0.1, sfx: "whoosh", vol: 0.6 }, { en: s5 + 0.1, sfx: "thump", vol: 0.7 }, { en: s5 + 0.35, sfx: "ding", vol: 0.5 },
    ...Array.from({ length: 5 }, (_, i) => ({ en: s5 + 0.9 + i * 0.84, sfx: "heart", vol: 0.35 })),
  ];

  const frente = (
    <div style={{ position: "absolute", left: 0, top: 0, width: 360, height: 640, transform: "scale(3)", transformOrigin: "0 0" }}>
      {t < s2 ? (t < c.saluda ? <Golpe t={t} desde={-0.06} texto="TE DEBE." top={38} size={46} color="#1a1a1a" fondo={`${AMARILLO}f2`} />
        : <Golpe t={t} desde={c.saluda} texto="Y TE SALUDA." top={38} size={42} color="#1a1a1a" fondo={`${AMARILLO}f2`} />) : null}
      {t >= s2 && t < c.rollo0 ? <Chip texto="Y NO LE COBRÁS" top={66} fondo="#5a5f6e" op={ip(t, s2 + 0.15, s2 + 0.3)} /> : null}
      {t >= c.rollo0 && t < s3 ? <Chip texto={`LA LIBRETA · TE DEBEN $${deuda}.000`} top={66} fondo={ROJO} op={ip(t, c.rollo0, c.rollo0 + 0.15)} /> : null}
      {t >= s3 && t < s4 ? <Chip texto={t < c.toque ? "QUIÉN TE DEBE Y CUÁNTO" : t < c.llega - 0.1 ? "1 TOQUE → MENSAJE ENVIADO" : "SIN PASAR VERGÜENZA"} top={66} fondo={t < c.toque ? "#5a5f6e" : WA} op={ip(t, s3 + 0.2, s3 + 0.4)} /> : null}
      {t >= s4 && t < s5 ? <Chip texto="LA PLATA VUELVE A LA CAJA" top={66} fondo={VERDE} op={ip(t, s4 + 0.15, s4 + 0.3)} /> : null}
      {t >= s5 ? <Chip texto="7 DÍAS GRATIS" top={66} fondo={WA} op={ip(t, s5 + 0.9, s5 + 1.1)} /> : null}
      <SubTramo t={t} T={T} top={104} />
    </div>
  );

  return (
    <AbsoluteFill style={{ background: CIELO }}>
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true }} camera={{ fov: 40, near: 0.05, far: 200 }}>
          <Escena t={t} k={k} temblor={tem} dm={dm} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill>{frente}</AbsoluteFill>
      <Voces carpeta="an-03" T={T} ids={IDS} fps={fps} />
      <Pulso fps={fps} fin={fin} silencios={[[s2 - 0.05, s2 + 0.35]]} vol={0.1} />
      {sonidos.filter((s) => s.en >= 0).map((s, i) => (
        <Sequence key={i} from={Math.round(s.en * fps)} durationInFrames={Math.round(3 * fps)} layout="none">
          <Html5Audio src={staticFile(`sfx/${s.sfx}.wav`)} volume={(s.vol ?? 0.6) * 0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
