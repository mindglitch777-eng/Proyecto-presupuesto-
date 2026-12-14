import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useFrame } from "@react-three/fiber";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import dialogo from "../../public/voces/an-01/dialogo.json";
import { BODY, DISP } from "../lib/fuentes";
import { dibujarBillete, useLienzo } from "../v8/estudio3d";
import { Registradora3D } from "../v8/modelos3d";
import { Texto3D } from "../vnc/cine";
import { Pulso, Voces } from "../tt/motion";
import { Modelo } from "./glb";
import { Cam, CamaraSimple, CartelCTA, Celular, Chip, Chispas, Golpe, Kiosco, Luces, MOD, ZONA } from "./SinTecla";

// Anuncio AN-01 "El ladrón de tu kiosco" (palabra clave CAJA). Mismo sistema que el AN-02 con las reglas del dueño:
// luz clara y pareja, objetos de frente, celular grande (~70% del alto) y subtítulos en franja fija arriba.
// Historia: cámara de seguridad → la caja escupe billetes → el ladrón es un "?" gigante que se los chupa (la caja a ojo)
// → se lo decís al celular (demo an-01: vendí 180 lucas, 60 al proveedor → ganancia $45.000) → el "?" estalla y la plata vuelve.

const CIELO = "#eef2f7";
const ROJO = "#E11D2E", VERDE = "#16A34A", WA = "#25D366", BLANCO = "#ffffff", AZUL = "#2F6BFF";
const K3 = "assets/3d";

// ---------- tiempos (atados a la voz) ----------
const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6", "f7"];
const DEF: Record<string, number> = { f1: 3.8, f2: 3.3, f3: 2.2, f4: 4.0, f5: 3.2, f6: 5.2, f7: 4.3 };
const dur = (id: string) => FR[id]?.dur ?? DEF[id];
export function tiemposAN01() {
  const T: Record<string, number> = {};
  T.f1 = 0.08;
  const s2 = Math.max(3.5, T.f1 + dur("f1") + 0.08);
  T.f2 = s2 + 0.08;
  const s3 = Math.max(7.2, T.f2 + dur("f2") + 0.2);
  T.f3 = s3 + 0.35;
  T.f4 = T.f3 + dur("f3") + 0.15;
  T.f5 = T.f4 + dur("f4") + 0.2;
  const s4 = Math.max(18.5, T.f5 + dur("f5") + 1.5);
  T.f6 = s4 + 0.15;
  const s5 = Math.max(24.4, T.f6 + dur("f6") + 0.3);
  T.f7 = s5 + 0.3;
  const fin = Math.max(29.5, T.f7 + dur("f7") + 0.7);
  return { T, s2, s3, s4, s5, fin };
}
export const durAN01 = () => tiemposAN01().fin;
type TT = ReturnType<typeof tiemposAN01>;

const TXT: Record<string, string> = {
  f1: "¡Kiosquero, hay un ladrón en tu kiosco, y lo ves todos los días!",
  f2: "No es tu empleado: es la caja que cerrás a ojo.",
  f3: "Con En Claro, se lo decís al celular:",
  f4: "Vendí 180 lucas, le pagué 60 al proveedor.",
  f5: "Y en un minuto, tenés cuánto te quedó de verdad.",
  f6: "Sin cargar productos, sin computadora: le hablás y listo.",
  f7: "Escribime CAJA, y te la dejo andando yo: 7 días gratis.",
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
function caida(x: number, h: number, e = 0.35, g = 22) {
  if (x <= 0) return h;
  const tt = Math.sqrt((2 * h) / g);
  if (x < tt) return h - 0.5 * g * x * x;
  let v = g * tt * e, t0 = tt;
  for (let n = 0; n < 6; n++) {
    const d = (2 * v) / g;
    if (x < t0 + d) { const s = x - t0; return v * s - 0.5 * g * s * s; }
    t0 += d; v *= e;
  }
  return 0;
}

// ---------- escena: posiciones ----------
const TAPA = 1.06;
const REG = [0.42, TAPA, 0.32]; // registradora sobre el mostrador
const ESC_REG = 2.0;
const BOCA = [REG[0], TAPA + 0.2, REG[2] + 0.62]; // boca del cajón abierto
const Q = [-0.2, 2.3, -1.75]; // el signo de pregunta gigante (el ladrón)
const P3 = [0.1, 1.95, 1.3]; // celular grande
const MOVIL_CEL = [0.72, 2.05, 1.35]; // celular corrido a la derecha en el plano general
const BOCA_K = [-0.4, 1.75, -0.55]; // boca del kiosquero
const ESC = 6.4;

/** Momentos clave. */
function claves(k: TT) {
  const { T, s2, s3, s4 } = k;
  const qSube = tPalabra(T, "f2", 5) - 0.1; // "caja"
  const tR = tPalabra(T, "f5", 8); // "verdad": el ? estalla
  const tCierra = tR + 1.35;
  return { qSube, tR, tCierra, golpe: 0.05, s2, s3, s4, tEmpl: tPalabra(T, "f2", 1) };
}

// ---------- cámara ----------
function camara(t: number, k: TT): Cam {
  const { s2, s3, s4, s5 } = k;
  const c = claves(k);
  const telefono = { pos: [P3[0] + 0.03, P3[1] + 0.18, P3[2] + 1.95], target: [P3[0], P3[1] + 0.13, P3[2]] };
  const general = { pos: [0.2, 2.25, 5.7], target: [0.05, 1.85, -0.6] };
  if (t < s2) { // cámara de seguridad en la esquina, empuja despacio
    const a = eIO(ip(t, 0, s2));
    return { pos: V([2.5, 3.3, 3.7], [2.15, 3.0, 3.2], a), target: [0.15, 1.25, -0.2], fov: 48 };
  }
  if (t < c.qSube - 0.15) { // "no es tu empleado": primer plano del empleado
    const a = eOut(ip(t, s2, s2 + 0.4));
    return { pos: V([1.7, 2.4, 3.6], [1.0, 1.95, 2.9], a), target: [0.85, 1.45, -0.9], fov: 42, roll: lerp(0.08, 0, a) };
  }
  if (t < s3) { // plano general: el ? sube detrás del mostrador
    const a = eOut(ip(t, c.qSube - 0.15, c.qSube + 0.3));
    const b = eIO(ip(t, c.qSube, s3));
    return { pos: V([0.4, 2.0, 4.2], V([0.3, 2.1, 4.8], general.pos, b), a), target: V([0.4, 1.6, -0.5], general.target, a), fov: 42 };
  }
  if (t < s4) {
    const entra = eIO(ip(t, s3, s3 + 0.6));
    const ang = Math.sin((t - s3) * 0.5) * 0.12;
    const tel = { pos: [telefono.pos[0] + Math.sin(ang) * 1.95, telefono.pos[1], P3[2] + Math.cos(ang) * 1.95], target: telefono.target };
    const atras = eIO(ip(t, c.tR - 0.2, c.tR + 0.35)) * (1 - eIO(ip(t, c.tCierra + 0.35, s4)));
    const base = { pos: V(general.pos, tel.pos, entra), target: V(general.target, tel.target, entra) };
    return { pos: V(base.pos, general.pos, atras), target: V(base.target, general.target, atras), fov: 38 + 4 * atras };
  }
  if (t < s5) {
    const d = Math.sin((t - s4) * 0.6) * 0.08;
    return { pos: [telefono.pos[0] + d, telefono.pos[1], telefono.pos[2] + 0.05], target: telefono.target, fov: 38 };
  }
  const a = eOut(ip(t, s5, s5 + 0.6));
  return { pos: V([0.9, 2.3, 4.0], [P3[0], P3[1] + 0.12, P3[2] + 1.95], a), target: [P3[0], P3[1] + 0.12, P3[2]], fov: 36, roll: lerp(0.12, 0, a) };
}

// ---------- piezas 3D ----------
const N_BIL = 150;
/** Billetes: salen del cajón como de una manguera, el ? se los chupa y al final vuelven en remolino al cajón. */
const Billetes: React.FC<{ t: number; k: TT }> = ({ t, k }) => {
  const c = claves(k);
  const tex = useLienzo("billete", 512, 228, dibujarBillete);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.75 }), [tex]);
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const pose = () => {
    const im = ref.current;
    if (!im) return;
    const q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
    const fin = c.s3 - 0.5;
    for (let i = 0; i < N_BIL; i++) {
      const li = 0.02 + (i / N_BIL) * fin; // cuándo sale
      const x = t - li;
      let px = 0, py = 0, pz = 0, esc = 1, gx = 0, gy = 0, gz = 0;
      if (x <= 0 && t < c.tR) { esc = 0; }
      else if (t < c.tR) {
        // tiro con rozamiento (los billetes flotan)
        const v = [(rnd(i) - 0.5) * 2.4, 2.6 + rnd(i + 1) * 2.2, 1.6 + rnd(i + 2) * 1.6];
        const kd = 1.3, xd = (1 - Math.exp(-kd * x)) / kd;
        px = BOCA[0] + v[0] * xd; pz = BOCA[2] + v[2] * xd;
        py = Math.max(0.02, BOCA[1] + v[1] * xd - 2.2 * x * x);
        gx = x * (3 + rnd(i + 3) * 5); gy = x * (2 + rnd(i + 4) * 4); gz = Math.sin(x * 6 + i) * 0.6;
        // el ? se chupa todo: los que salen después de que sube van directo, los demás se despegan del piso
        const desde = li > c.qSube ? li + 0.15 : c.qSube + 0.25 + rnd(i + 5) * 0.9;
        const a = eIO(ip(t, desde, desde + 0.9));
        const giro = a * Math.PI * 3 + rnd(i) * 6;
        const destino = [Q[0] + Math.cos(giro) * 0.35 * (1 - a), Q[1] + Math.sin(giro) * 0.35 * (1 - a), Q[2]];
        px = lerp(px, destino[0], a); py = lerp(py, destino[1], a); pz = lerp(pz, destino[2], a);
        esc = 1 - eIO(ip(a, 0.8, 1));
      } else {
        // vuelven: salen del ? para afuera y entran al cajón en espiral
        const u = eIO(ip(t, c.tR + rnd(i) * 0.25, c.tR + 0.95 + rnd(i + 1) * 0.3));
        const ang = rnd(i + 2) * Math.PI * 2;
        const B = [Q[0] + Math.cos(ang) * 1.6, Q[1] + Math.sin(ang) * 1.1, Q[2] + 1.4 + rnd(i + 3)];
        const a1 = V(Q, B, u), a2 = V(B, BOCA, u);
        const pp = V(a1, a2, u);
        const r = (1 - u) * 0.25;
        px = pp[0] + Math.cos(u * 12 + i) * r; py = pp[1] + Math.sin(u * 12 + i) * r; pz = pp[2];
        gx = u * 9 + i; gy = u * 6; gz = i;
        esc = u >= 1 ? 0 : 1;
      }
      p.set(px, py, pz);
      e.set(gx, gy, gz);
      q.setFromEuler(e);
      s.setScalar(Math.max(0.0001, esc * 1.9));
      m.compose(p, q, s);
      im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  };
  pose();
  useFrame(pose, -1);
  return (
    <instancedMesh ref={ref} args={[undefined, mat, N_BIL]} castShadow frustumCulled={false}>
      <planeGeometry args={[0.156, 0.07]} />
    </instancedMesh>
  );
};

/** El ladrón: un signo de pregunta rojo de 2 m que sube detrás del mostrador; al final estalla en pedazos. */
const Ladron: React.FC<{ t: number; k: TT }> = ({ t, k }) => {
  const c = claves(k);
  if (t < c.qSube - 0.05) return null;
  if (t < c.tR) {
    const sube = resorte(t, c.qSube, 8, 4.5);
    const late = 1 + 0.04 * Math.sin(t * 6);
    return (
      <group position={[Q[0], lerp(-1.6, Q[1], cl(sube, 0, 1.2)), Q[2]]} rotation={[0, Math.sin(t * 1.3) * 0.12, Math.sin(t * 2.1) * 0.04]} scale={late}>
        <Texto3D texto="?" size={2.1} fondo={0.35} color={ROJO} metal={0.15} />
      </group>
    );
  }
  // pedazos
  const x = t - c.tR;
  if (x > 1.6) return null;
  return (
    <group>
      {Array.from({ length: 46 }, (_, i) => {
        const o = [(rnd(i) - 0.5) * 1.1, (rnd(i + 1) - 0.5) * 2.0, (rnd(i + 2) - 0.5) * 0.3];
        const v = [o[0] * 4 + (rnd(i + 3) - 0.5) * 2, 1.5 + rnd(i + 4) * 3, 2 + rnd(i + 5) * 3];
        const p = [Q[0] + o[0] + v[0] * x, Q[1] + o[1] + v[1] * x - 4.5 * x * x, Q[2] + o[2] + v[2] * x];
        const s = (0.08 + rnd(i + 6) * 0.14) * (1 - ip(x, 1.0, 1.6));
        return (
          <mesh key={i} position={p as [number, number, number]} rotation={[x * 8 + i, x * 6, i]} scale={s}>
            <tetrahedronGeometry args={[1, 0]} />
            <meshPhysicalMaterial color={ROJO} roughness={0.3} clearcoat={0.8} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Ondas de voz que salen de la boca del kiosquero y entran al celular. */
const Ondas: React.FC<{ t: number; desde: number; hasta: number; a: number[]; b: number[] }> = ({ t, desde, hasta, a, b }) => {
  if (t < desde || t > hasta + 0.9) return null;
  const n = Math.floor((hasta - desde) / 0.32);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const x = (t - desde - i * 0.32) / 0.9;
        if (x < 0 || x > 1) return null;
        const p = V(a, b, eOut(x));
        return (
          <mesh key={i} position={p as [number, number, number]} scale={0.08 + x * 0.18}>
            <torusGeometry args={[1, 0.09, 8, 40]} />
            <meshBasicMaterial color={VERDE} transparent opacity={0.85 * (1 - x)} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Cruz roja de "no" (dos barras). */
const Cruz: React.FC<{ s: number }> = ({ s }) => (
  <group scale={s}>
    {[0.785, -0.785].map((r, i) => (
      <mesh key={i} rotation-z={r}><boxGeometry args={[0.62, 0.09, 0.05]} /><meshPhysicalMaterial color={ROJO} roughness={0.35} clearcoat={0.6} /></mesh>
    ))}
  </group>
);

/** Lo que no hace falta: cajas de productos y computadora. Caen junto al celular, se tachan y salen volando. */
const NoHace: React.FC<{ t: number; k: TT }> = ({ t, k }) => {
  const { T } = k;
  const vuela = tPalabra(T, "f6", 7) - 0.1; // "hablás"
  if (t < k.s4 || t > vuela + 0.8) return null;
  const piezas = [
    { cae: tPalabra(T, "f6", 2) - 0.25, pos: [P3[0] - 0.17, 1.62, P3[2] + 0.62], lado: -1, cosa: "cajas" },
    { cae: tPalabra(T, "f6", 4) - 0.25, pos: [P3[0] + 0.19, 1.66, P3[2] + 0.45], lado: 1, cosa: "compu" },
  ];
  return (
    <group>
      {piezas.map((p, i) => {
        if (t < p.cae) return null;
        const y = p.pos[1] + lerp(1.2, 0, cl(resorte(t, p.cae, 11, 6), 0, 1.15));
        const v = eIO(ip(t, vuela, vuela + 0.6));
        const pos = [p.pos[0] + p.lado * v * 1.6, y + v * 0.6, p.pos[2] - v * 0.4];
        const cruz = eOut(ip(t, p.cae + 0.55, p.cae + 0.75));
        return (
          <group key={i} position={pos as [number, number, number]} rotation={[0, p.lado * -0.35 + v * 4 * p.lado, v * 2 * p.lado]}>
            {p.cosa === "cajas" ? (
              <>
                <Modelo src={`${K3}/furniture-kit/cardboardBoxClosed.glb`} position={[-0.12, 0, -0.1]} scale={0.7} />
                <Modelo src={`${K3}/furniture-kit/cardboardBoxClosed.glb`} position={[-0.08, 0.2, -0.08]} rotation={[0, 0.4, 0]} scale={0.6} />
              </>
            ) : (
              <>
                <Modelo src={`${K3}/furniture-kit/computerScreen.glb`} position={[-0.12, 0, -0.06]} scale={0.85} />
                <Modelo src={`${K3}/furniture-kit/computerKeyboard.glb`} position={[-0.12, 0, 0.04]} scale={0.85} />
              </>
            )}
            {cruz > 0 ? <group position={[0, 0.16, 0.2]}><Cruz s={cruz * 0.42} /></group> : null}
          </group>
        );
      })}
    </group>
  );
};

/** Cuadro de la grabación an-01 (15 por segundo, c000–c156). */
const cuadro = (seg: number) => `tomas/an-01/cuadros/c${String(Math.max(0, Math.min(156, Math.floor(seg * 15)))).padStart(3, "0")}.jpg`;

// ---------- la escena ----------
const Escena: React.FC<{ t: number; k: TT; temblor: number[] }> = ({ t, k, temblor }) => {
  const { T, s3, s4, s5 } = k;
  const c = claves(k);
  const cam = camara(t, k);
  const camT = { ...cam, pos: [cam.pos[0] + temblor[0], cam.pos[1] + temblor[1], cam.pos[2]] };

  // cajón: se abre de golpe en el cuadro 0 y se cierra con un portazo cuando vuelve la plata
  const cajon = t < c.tCierra ? cl(resorte(t, 0, 14, 7), 0, 1.15) : 1 - cl(resorte(t, c.tCierra, 16, 8), 0, 1.1);
  const tiembla = t < c.s3 ? Math.sin(t * 38) * 0.012 : 0;

  // celular
  const celVisible = t >= s3 - 0.05;
  const celPos = (() => {
    if (t < s4) {
      const sube = resorte(t, s3, 9, 5);
      const corre = eIO(ip(t, c.tR - 0.2, c.tR + 0.35)) * (1 - eIO(ip(t, c.tCierra + 0.35, s4)));
      const p = V([P3[0], lerp(0.2, P3[1], cl(sube, 0, 1.1)), P3[2]], MOVIL_CEL, corre);
      return { p, r: [0, lerp(0.5, 0, cl(sube)) - corre * 0.35 + Math.sin(t * 1.3) * 0.04, 0], esc: lerp(ESC, ESC * 0.62, corre) };
    }
    if (t < s5) return { p: P3, r: [0, Math.sin(t * 1.1) * 0.05, 0], esc: ESC };
    const a = resorte(t, s5, 10, 6);
    return { p: P3, r: [0, lerp(-Math.PI * 1.1, 0, a), lerp(0.3, 0, a)], esc: ESC };
  })();
  const pantalla: string | null = (() => {
    if (t < T.f4) return cuadro(1.3);
    if (t < T.f4 + dur("f4")) return cuadro(lerp(1.75, 4.6, ip(t, T.f4, T.f4 + dur("f4"))));
    if (t < s4) return cuadro(lerp(4.6, 6.95, ip(t, T.f4 + dur("f4"), T.f5 + 1.1)));
    if (t < s5) return cuadro(lerp(7.5, 10.3, ip(t, s4, s5)));
    return null;
  })();
  const habla = t >= T.f4 && t < T.f4 + dur("f4");

  return (
    <>
      <Luces />
      <CamaraSimple c={camT} />
      <Kiosco t={t} />
      {/* mostrador */}
      <Modelo src={MOD.caja} position={[-0.05, 0, 0]} scale={1.8} />
      <mesh position={[-0.35, 0.17, -1.15]} receiveShadow castShadow><boxGeometry args={[1.6, 0.34, 0.9]} /><meshStandardMaterial color="#232838" roughness={0.6} /></mesh>
      <mesh position={[1.25, 0.17, -1.15]} receiveShadow castShadow><boxGeometry args={[1.0, 0.34, 0.9]} /><meshStandardMaterial color="#232838" roughness={0.6} /></mesh>
      {/* kiosquero y empleado */}
      <Modelo src={MOD.empleado} anim={habla ? "interact-right" : "idle"} t={habla ? t * 1.3 : t} position={[-0.4, 0.34, -1.1]} scale={2.0}
        cabeza={habla ? [Math.sin(t * 9) * 0.08, Math.sin(t * 3) * 0.12, 0] : undefined} />
      <Modelo src={`${K3}/mini-characters/character-male-b.glb`} anim={t > c.tEmpl && t < c.qSube ? "emote-no" : "idle"} t={t} position={[0.95, 0.34, -1.0]} rotation={[0, -0.25, 0]} scale={2.0} />
      {/* caja registradora que escupe billetes */}
      <group position={REG as [number, number, number]} scale={ESC_REG} rotation={[0, -0.12 + tiembla, tiembla]}>
        <Registradora3D cajon={cajon} />
      </group>
      <Billetes t={t} k={k} />
      <Ladron t={t} k={k} />
      <Chispas t={t} t0={c.tR} centro={Q} n={50} />
      <Chispas t={t} t0={c.tCierra} centro={[BOCA[0], BOCA[1], BOCA[2] - 0.3]} n={30} />
      <Ondas t={t} desde={T.f4} hasta={T.f4 + dur("f4")} a={BOCA_K} b={[P3[0], P3[1], P3[2] - 0.05]} />
      {celVisible ? (
        <group position={celPos.p as [number, number, number]} rotation={celPos.r as [number, number, number]} scale={celPos.esc}>
          <Celular src={pantalla} cartel={t >= s5 ? <CartelCTA t={t} desde={s5 + 0.25} palabra="CAJA" /> : null} />
        </group>
      ) : null}
      <NoHace t={t} k={k} />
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
    const acento = id === "f4" ? VERDE : "#5CB8FF";
    return (
      <div style={{ position: "absolute", left: ZONA.izq, width: ZONA.der - ZONA.izq, top, textAlign: "center", opacity: entra, transform: `translateY(${(1 - entra) * 6}px)` }}>
        <span style={{ display: "inline-block", padding: "6px 12px 7px", borderRadius: 12, background: "#0B1430d9", boxShadow: "0 6px 18px #0B143033", font: `700 21px/1.15 ${DISP}`, letterSpacing: "-.01em" }}>
          {id === "f4" ? <span style={{ color: "#9fe8b5", marginRight: 6 }}>🎙</span> : null}
          {tramo.map((w, j) => (
            <span key={j} style={{ color: desde + j === i ? acento : BLANCO, opacity: desde + j <= i ? 1 : 0.45, marginRight: j < tramo.length - 1 ? 6 : 0 }}>{w.replace(/[¡!¿?,.:]/g, "")}</span>
          ))}
        </span>
      </div>
    );
  }
  return null;
};

/** Marco de cámara de seguridad (claro: esquinas, REC, hora). */
const HudCamara: React.FC<{ t: number; op: number }> = ({ t, op }) => {
  if (op <= 0) return null;
  const seg = 7 + Math.floor(t);
  const esquina = (st: React.CSSProperties) => <div style={{ position: "absolute", width: 26, height: 26, borderColor: "#ffffffcc", borderStyle: "solid", borderWidth: 0, ...st }} />;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: op }}>
      {esquina({ left: 12, top: 12, borderLeftWidth: 2, borderTopWidth: 2 })}
      {esquina({ right: 12, top: 12, borderRightWidth: 2, borderTopWidth: 2 })}
      {esquina({ left: 12, bottom: 12, borderLeftWidth: 2, borderBottomWidth: 2 })}
      {esquina({ right: 12, bottom: 12, borderRightWidth: 2, borderBottomWidth: 2 })}
      <div style={{ position: "absolute", left: 22, top: 18, display: "flex", alignItems: "center", gap: 5, font: `700 10px ${BODY}`, color: BLANCO, letterSpacing: ".1em", textShadow: "0 1px 3px #0008" }}>
        <span style={{ width: 8, height: 8, borderRadius: 9, background: ROJO, opacity: Math.floor(t * 2.5) % 2 ? 0.25 : 1 }} />REC · CAM 1
      </div>
      <div style={{ position: "absolute", right: 66, top: 18, font: `700 10px ${BODY}`, color: BLANCO, letterSpacing: ".06em", textShadow: "0 1px 3px #0008" }}>21:47:{String(seg).padStart(2, "0")}</div>
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, #00000008 0 1px, transparent 1px 3px)" }} />
    </div>
  );
};

/** Sello rojo de "no" sobre el empleado. */
const Sello: React.FC<{ t: number; desde: number; hasta: number }> = ({ t, desde, hasta }) => {
  const x = t - desde;
  if (x < 0 || t > hasta) return null;
  const s = 1 + 0.9 * Math.exp(-x * 12) * Math.cos(x * 26);
  return (
    <div style={{ position: "absolute", left: 60, width: 240, top: 236, textAlign: "center", transform: `scale(${s}) rotate(-8deg)`, opacity: 1 - ip(t, hasta - 0.15, hasta) }}>
      <span style={{ display: "inline-block", padding: "6px 14px", border: `4px solid ${ROJO}`, borderRadius: 10, color: ROJO, background: "#ffffffd9", font: `800 30px/1 ${DISP}`, letterSpacing: ".02em" }}>NO ES ÉL</span>
    </div>
  );
};

export const LadronKiosco: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const k = tiemposAN01();
  const { T, s2, s3, s4, s5, fin } = k;
  const c = claves(k);
  const caenNo = [tPalabra(T, "f6", 2) - 0.25, tPalabra(T, "f6", 4) - 0.25];
  const vuela = tPalabra(T, "f6", 7) - 0.1;
  const sacudones: [number, number][] = [[c.golpe, 0.06], [c.qSube + 0.1, 0.05], [c.tR, 0.08], [c.tCierra, 0.07], ...caenNo.map((a) => [a + 0.27, 0.025] as [number, number]), [s5 + 0.05, 0.03]];
  const tem = sacudones.reduce((s, [a, f]) => { const x = t - a; if (x < 0 || x > 0.5) return s; const e = f * Math.exp(-x * 9); return [s[0] + Math.sin(x * 70) * e, s[1] + Math.cos(x * 83) * e]; }, [0, 0]);

  const sonidos: { en: number; sfx: string; vol?: number }[] = [
    { en: 0, sfx: "slam", vol: 1 }, { en: 0.02, sfx: "cajon", vol: 0.9 }, { en: 0.05, sfx: "caja", vol: 0.7 }, { en: 0.1, sfx: "coins", vol: 0.6 },
    ...Array.from({ length: 9 }, (_, i) => ({ en: 0.3 + i * 0.4, sfx: "papel", vol: 0.35 })),
    { en: 0.15, sfx: "beep", vol: 0.35 }, { en: 0.95, sfx: "beep", vol: 0.35 }, { en: 1.75, sfx: "beep", vol: 0.35 },
    { en: s2 - 0.08, sfx: "whoosh", vol: 0.5 }, { en: c.tEmpl + 0.1, sfx: "sello", vol: 0.7 },
    { en: c.qSube - 0.35, sfx: "riser", vol: 0.4 }, { en: c.qSube + 0.05, sfx: "thump", vol: 0.9 }, { en: c.qSube + 0.15, sfx: "aspiradora", vol: 0.45 },
    { en: s3 - 0.08, sfx: "whoosh", vol: 0.55 }, { en: s3 + 0.2, sfx: "click", vol: 0.5 },
    ...Array.from({ length: 6 }, (_, i) => ({ en: T.f4 + 0.2 + i * 0.64, sfx: "tic", vol: 0.25 })),
    { en: T.f5 + 1.0, sfx: "ding", vol: 0.55 },
    { en: c.tR - 0.03, sfx: "slam", vol: 0.9 }, { en: c.tR, sfx: "vidrio", vol: 0.75 }, { en: c.tR + 0.25, sfx: "whoosh", vol: 0.55 }, { en: c.tR + 0.45, sfx: "coins", vol: 0.7 },
    { en: c.tCierra - 0.02, sfx: "cajon", vol: 0.9 }, { en: c.tCierra, sfx: "thump", vol: 0.9 }, { en: c.tCierra + 0.05, sfx: "caja", vol: 0.6 },
    { en: s4 - 0.1, sfx: "whoosh", vol: 0.45 },
    ...caenNo.flatMap((a) => [{ en: a + 0.25, sfx: "thump", vol: 0.7 }, { en: a + 0.56, sfx: "sello", vol: 0.55 }]),
    { en: vuela, sfx: "whoosh", vol: 0.65 }, { en: vuela + 0.3, sfx: "ding", vol: 0.45 },
    { en: s5 - 0.1, sfx: "whoosh", vol: 0.6 }, { en: s5 + 0.1, sfx: "thump", vol: 0.7 }, { en: s5 + 0.35, sfx: "ding", vol: 0.5 },
    ...Array.from({ length: 5 }, (_, i) => ({ en: s5 + 0.9 + i * 0.84, sfx: "heart", vol: 0.35 })),
  ];

  const enS1 = t < s2;
  const frente = (
    <div style={{ position: "absolute", left: 0, top: 0, width: 360, height: 640, transform: "scale(3)", transformOrigin: "0 0" }}>
      <HudCamara t={t} op={enS1 ? 1 : 0} />
      {enS1 ? <Golpe t={t} desde={-0.06} texto="HAY UN LADRÓN" top={38} size={40} fondo="#B91C1Cf0" /> : null}
      {t >= s2 && t < c.qSube - 0.1 ? <Chip texto="NO ES TU EMPLEADO" top={66} fondo="#5a5f6e" op={ip(t, s2 + 0.15, s2 + 0.3)} /> : null}
      <Sello t={t} desde={c.tEmpl + 0.1} hasta={c.qSube - 0.15} />
      {t >= c.qSube - 0.1 && t < s3 ? <Chip texto="LA CAJA A OJO" top={66} fondo={ROJO} op={ip(t, c.qSube, c.qSube + 0.15)} /> : null}
      {t >= s3 && t < s4 ? <Chip texto={t < T.f5 ? "SE LO DECÍS AL CELULAR" : "TE QUEDÓ DE VERDAD"} top={66} fondo={VERDE} op={ip(t, s3 + 0.2, s3 + 0.4)} /> : null}
      {t >= s4 && t < s5 ? <Chip texto={t < vuela ? "SIN CARGAR NADA" : "LE HABLÁS Y LISTO"} top={66} fondo={t < vuela ? "#5a5f6e" : VERDE} op={ip(t, s4 + 0.2, s4 + 0.4)} /> : null}
      {t >= s5 ? <Chip texto="7 DÍAS GRATIS" top={66} fondo={WA} op={ip(t, s5 + 0.9, s5 + 1.1)} /> : null}
      <SubTramo t={t} T={T} top={104} />
    </div>
  );

  return (
    <AbsoluteFill style={{ background: CIELO }}>
      <AbsoluteFill style={{ filter: enS1 ? "saturate(0.8) contrast(1.04)" : undefined }}>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true }} camera={{ fov: 40, near: 0.05, far: 200 }}>
          <Escena t={t} k={k} temblor={tem} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill>{frente}</AbsoluteFill>
      <Voces carpeta="an-01" T={T} ids={IDS} fps={fps} />
      <Pulso fps={fps} fin={fin} silencios={[[c.tR - 0.05, c.tR + 0.5]]} vol={0.1} />
      {sonidos.filter((s) => s.en >= 0).map((s, i) => (
        <Sequence key={i} from={Math.round(s.en * fps)} durationInFrames={Math.round(3 * fps)} layout="none">
          <Html5Audio src={staticFile(`sfx/${s.sfx}.wav`)} volume={(s.vol ?? 0.6) * 0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export { AZUL };
