import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useFrame } from "@react-three/fiber";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import dialogo from "../../public/voces/an-04/dialogo.json";
import { DISP } from "../lib/fuentes";
import { cajaR, useLienzo } from "../v8/estudio3d";
import { Barra3D } from "../v8/modelos3d";
import { Pulso, Voces } from "../tt/motion";
import { Modelo } from "./glb";
import { Cam, CamaraSimple, CartelCTA, Celular, Chip, Golpe, Kiosco, Luces, MOD, ZONA } from "./SinTecla";

// Anuncio AN-04 "Lo que más vendés no es lo que más te deja" (palabra clave GANANCIA). Reglas del dueño: luz clara, objetos de frente,
// celular grande y subtítulos en franja fija arriba. Historia: torre de cajones de gaseosa con la flecha de VENTAS que se derrite;
// balanza: muchas gaseosas contra un alfajor y la balanza se va del lado del alfajor (10% vs 42%, los mismos de la app);
// la app (demo an-04: ranking "Lo que te deja cada producto" con la gaseosa en rojo, y el precio sugerido $3.610 cuando aumenta);
// en el mostrador se empuja el alfajor, la gaseosa se remarca y la barra de ganancia crece. Cierre ESCRIBIME GANANCIA.

const CIELO = "#eef2f7";
const NARANJA = "#FF7A1A", VERDE = "#16A34A", WA = "#25D366", BLANCO = "#ffffff", ROJO = "#E11D2E";

// ---------- tiempos (atados a la voz) ----------
const FR = dialogo.frases as Record<string, { dur: number }>;
const IDS = ["f1", "f2", "f3", "f4", "f5", "f6"];
const DEF: Record<string, number> = { f1: 4.6, f2: 3.9, f3: 3.7, f4: 3.5, f5: 6.1, f6: 4.7 };
const dur = (id: string) => FR[id]?.dur ?? DEF[id];
export function tiemposAN04() {
  const T: Record<string, number> = {};
  T.f1 = 0.08;
  const s2 = T.f1 + dur("f1") + 0.25;
  T.f2 = s2 + 0.1;
  const s3 = T.f2 + dur("f2") + 0.2;
  T.f3 = s3 + 0.05;
  const sTel = T.f3 + dur("f3") + 0.15;
  T.f4 = sTel + 0.3;
  const s5 = T.f4 + dur("f4") + 0.6;
  T.f5 = s5 + 0.1;
  const s6 = T.f5 + dur("f5") + 0.4;
  T.f6 = s6 + 0.3;
  const fin = T.f6 + dur("f6") + 0.8;
  return { T, s2, s3, sTel, s5, s6, fin };
}
export const durAN04 = () => tiemposAN04().fin;
type TT = ReturnType<typeof tiemposAN04>;

const TXT: Record<string, string> = {
  f1: "¡Kiosquero, lo que más vendés puede ser lo que menos plata te deja!",
  f2: "Vendés cajones de gaseosa, y a fin de mes no ves la plata.",
  f3: "En Claro te dice qué producto te deja más ganancia,",
  f4: "y te sugiere el precio para no perder con la inflación.",
  f5: "Empujás lo que deja, remarcás lo que hace falta: más ganancia con las mismas ventas.",
  f6: "Escribime GANANCIA, y te muestro tus números: 7 días gratis.",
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

function claves(k: TT) {
  const { T } = k;
  return {
    derrite: tPalabra(T, "f1", 9), // "menos"
    caen0: tPalabra(T, "f2", 1), // "cajones"
    caen1: tPalabra(T, "f2", 5),
    noVes: tPalabra(T, "f2", 9),
    alfajor: tPalabra(T, "f3", 5) - 0.1, // "producto"
    golpe: tPalabra(T, "f3", 9), // "ganancia"
    rojo: T.f4 + 0.15,
    precio: tPalabra(T, "f4", 4), // "precio"
    empuja: tPalabra(T, "f5", 0),
    remarca: tPalabra(T, "f5", 4),
    mas: tPalabra(T, "f5", 9),
  };
}

// ---------- posiciones ----------
const TORRE = [-0.35, 0, -1.2];
const FLECHA = [0.75, 0, -1.0];
const PIVOTE = [0, 1.6, -0.7];
const L_BRAZO = 0.78, CAIDA = 0.62;
const P3 = [0, 1.95, 1.35];
const ESC = 6.4;
const N_BOT = 40;

/** Ángulo del brazo de la balanza (positivo = baja la izquierda, la de las gaseosas). */
function angulo(t: number, c: ReturnType<typeof claves>) {
  const n = cl((t - c.caen0) / (c.caen1 - c.caen0 + 0.5));
  const lleno = 0.26 * eOut(n) + (t > c.caen0 ? Math.sin((t - c.caen0) * 9) * 0.02 * (1 - n) : 0);
  if (t < c.alfajor) return lleno;
  if (t < c.golpe) return lleno - 0.04 * eOut(ip(t, c.alfajor + 0.25, c.alfajor + 0.5));
  return lerp(lleno - 0.04, -0.3, cl(resorte(t, c.golpe, 11, 5), 0, 1.25));
}
function platillo(lado: -1 | 1, th: number) {
  return [PIVOTE[0] + lado * L_BRAZO * Math.cos(th), PIVOTE[1] + (lado === -1 ? -1 : 1) * L_BRAZO * Math.sin(th) - CAIDA, PIVOTE[2]];
}

// ---------- cámara ----------
function camara(t: number, k: TT): Cam {
  const c = claves(k);
  const { s2, s3, sTel, s5, s6 } = k;
  const tel = { pos: [P3[0] + 0.03, P3[1] + 0.18, P3[2] + 1.95], target: [P3[0], P3[1] + 0.13, P3[2]] };
  if (t < c.derrite - 0.2) { // abajo de la torre, mirando para arriba
    const a = eIO(ip(t, 0, c.derrite));
    return { pos: V([1.8, 0.45, 3.4], [1.5, 0.7, 3.0], a), target: V([0.25, 2.2, -1.1], [0.35, 2.6, -1.1], a), fov: 54 };
  }
  if (t < s2) { // la flecha se derrite
    const a = eOut(ip(t, c.derrite - 0.2, c.derrite + 0.3));
    return { pos: V([1.5, 0.7, 3.0], [2.0, 1.7, 3.6], a), target: V([0.35, 2.6, -1.1], [0.45, 1.35, -1.0], a), fov: lerp(54, 48, a) };
  }
  if (t < s3) { // balanza: llueven las gaseosas en el platillo izquierdo
    const a = eOut(ip(t, s2, s2 + 0.4));
    const b = eIO(ip(t, c.noVes - 0.2, c.noVes + 0.4));
    return { pos: V(V([2.4, 2.6, 2.8], [0.05, 1.6, 4.1], a), [-0.45, 1.35, 3.0], b), target: V([0, 1.15, -0.7], [-0.45, 0.9, -0.7], b), fov: 46 };
  }
  if (t < sTel) { // cae el alfajor y la balanza se va de su lado
    const a = eOut(ip(t, s3, s3 + 0.35));
    const b = eOut(ip(t, c.golpe - 0.1, c.golpe + 0.3));
    return { pos: V(V([-0.45, 1.35, 3.0], [0.5, 1.45, 3.2], a), [0, 1.6, 4.3], b), target: V([0.5, 1.0, -0.7], [0, 1.15, -0.7], b), fov: 46 };
  }
  if (t < s5) {
    const a = eIO(ip(t, sTel - 0.05, sTel + 0.45));
    const ang = Math.sin((t - sTel) * 0.5) * 0.08;
    const pt = [tel.pos[0] + Math.sin(ang) * 1.95, tel.pos[1], P3[2] + Math.cos(ang) * 1.95];
    return { pos: V([0, 1.6, 4.3], pt, a), target: V([0, 1.15, -0.7], tel.target, a), fov: 38 };
  }
  if (t < s6) { // el mostrador
    const a = eOut(ip(t, s5, s5 + 0.4));
    const b = eIO(ip(t, c.remarca - 0.2, c.remarca + 0.3));
    const d = eIO(ip(t, c.mas - 0.25, c.mas + 0.35));
    const p0 = V([-1.0, 2.4, 3.2], [-0.25, 1.95, 2.95], a);
    const p1 = V(p0, [0.45, 1.85, 2.6], b);
    const p2 = V(p1, [0.95, 2.0, 3.2], d);
    const g0 = V([-0.25, 1.2, 0.0], [0.5, 1.3, 0.0], b);
    const e = eIO(ip(t, c.mas + 0.35, s6 + 0.1));
    const pd = [p2[0] + 0.15 * e, p2[1] - 0.1 * e, p2[2] - 0.7 * e];
    return { pos: pd, target: V(g0, [0.95, 1.35, -0.25], d), fov: 42 - 4 * e, roll: Math.sin(e * Math.PI) * 0.04 };
  }
  const a = eOut(ip(t, s6, s6 + 0.6));
  return { pos: V([0.9, 2.3, 3.9], [P3[0], P3[1] + 0.12, P3[2] + 1.95], a), target: [P3[0], P3[1] + 0.12, P3[2]], fov: 36, roll: lerp(0.12, 0, a) };
}

// ---------- piezas 3D ----------
/** Torre de cajones de gaseosa (2 columnas × 13), con cuellos de botella asomando. */
const N_CAJ = 26;
const Torre: React.FC<{ t: number }> = ({ t }) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const refB = React.useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const pose = () => {
    if (!ref.current || !refB.current) return;
    const q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), e = new THREE.Euler();
    for (let i = 0; i < N_CAJ; i++) {
      const col = i % 2, fila = Math.floor(i / 2);
      const entra = eOut(ip(t, -0.4 + fila * 0.035, -0.1 + fila * 0.035));
      const bam = Math.sin(t * 1.3 + fila * 0.4) * 0.004 * fila;
      p.set(TORRE[0] + (col - 0.5) * 0.58 + bam, 0.165 + fila * 0.34 + (1 - entra) * 3, TORRE[2] + (rnd(i) - 0.5) * 0.04);
      e.set(0, (rnd(i + 7) - 0.5) * 0.12, 0);
      q.setFromEuler(e);
      m.compose(p, q, s);
      ref.current.setMatrixAt(i, m);
      for (let j = 0; j < 6; j++) {
        const bp = new THREE.Vector3(((j % 3) - 1) * 0.16, 0.17, (Math.floor(j / 3) - 0.5) * 0.17).applyQuaternion(q).add(p);
        m.compose(bp, q, s);
        refB.current.setMatrixAt(i * 6 + j, m);
      }
    }
    ref.current.instanceMatrix.needsUpdate = true;
    refB.current.instanceMatrix.needsUpdate = true;
  };
  pose();
  useFrame(pose, -1);
  const geo = useMemo(() => cajaR(0.55, 0.33, 0.38, 0.03, 2), []);
  return (
    <group>
      <instancedMesh ref={ref} args={[geo, undefined, N_CAJ]} castShadow receiveShadow frustumCulled={false}>
        <meshStandardMaterial color="#d23b2a" roughness={0.55} />
      </instancedMesh>
      <instancedMesh ref={refB} args={[undefined, undefined, N_CAJ * 6]} castShadow frustumCulled={false}>
        <cylinderGeometry args={[0.035, 0.05, 0.1, 10]} />
        <meshPhysicalMaterial color="#5b2a16" roughness={0.15} clearcoat={1} />
      </instancedMesh>
    </group>
  );
};

/** Flecha VENTAS que crece y después se derrite como cera. */
const Flecha: React.FC<{ t: number; c: ReturnType<typeof claves> }> = ({ t, c }) => {
  const rotulo = useLienzo("flecha-ventas", 128, 512, (x, w, h) => {
    x.fillStyle = "rgba(0,0,0,0)"; x.clearRect(0, 0, w, h);
    x.save(); x.translate(w / 2, h / 2); x.rotate(-Math.PI / 2);
    x.fillStyle = "#ffffff"; x.font = `800 84px "Space Grotesk", sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("VENTAS", 0, 4);
    x.restore();
  });
  const crece = eOut(ip(t, -0.5, 0.7));
  const m = eIO(ip(t, c.derrite, c.derrite + 1.4));
  const alto = 4.0 * crece * (1 - 0.72 * m);
  const color = new THREE.Color(VERDE).lerp(new THREE.Color(NARANJA), cl(m * 2)).lerp(new THREE.Color(ROJO), cl(m * 2 - 1));
  const cabeza = -Math.PI * eOut(ip(m, 0.15, 0.75));
  return (
    <group position={FLECHA as [number, number, number]}>
      <group rotation-z={Math.sin(t * 5) * 0.03 * m}>
      <mesh position={[0, alto / 2, 0]} scale={[1 + m * 0.35, Math.max(0.01, alto), 1 + m * 0.35]} castShadow>
        <boxGeometry args={[0.32, 1, 0.22]} />
        <meshPhysicalMaterial color={color} roughness={0.25} clearcoat={0.8} />
      </mesh>
      {alto > 0.8 ? <mesh position={[0, alto / 2, 0.115]} scale={[1, Math.min(1, alto / 2.6), 1]}><planeGeometry args={[0.24, 1.2]} /><meshBasicMaterial map={rotulo} transparent toneMapped={false} /></mesh> : null}
      <group position={[0, alto, 0]} rotation-z={cabeza}>
        <mesh position={[0, 0.25, 0]} rotation-y={Math.PI / 4} castShadow>
          <coneGeometry args={[0.42, 0.5, 4]} />
          <meshPhysicalMaterial color={color} roughness={0.25} clearcoat={0.8} />
        </mesh>
      </group>
      </group>
      {/* gotas y charco */}
      {m > 0 ? Array.from({ length: 12 }, (_, i) => {
        const t0 = c.derrite + 0.1 + rnd(i) * 1.3;
        const x = t - t0;
        if (x < 0) return null;
        const y = Math.max(0.03, alto * 0.9 - 4.9 * x * x);
        return <mesh key={i} position={[(rnd(i + 3) - 0.5) * 0.4, y, (rnd(i + 5) - 0.5) * 0.25]} scale={y <= 0.031 ? [0.09, 0.02, 0.09] : [0.045, 0.07, 0.045]}><sphereGeometry args={[1, 12, 12]} /><meshPhysicalMaterial color={color} roughness={0.2} clearcoat={1} /></mesh>;
      }) : null}
      <mesh position={[0, 0.006, 0]} rotation-x={-Math.PI / 2} scale={0.2 + 0.9 * m}><circleGeometry args={[0.5, 40]} /><meshPhysicalMaterial color={color} roughness={0.15} clearcoat={1} /></mesh>
    </group>
  );
};

/** Balanza de mercado con dos platillos que cuelgan de cadenas. */
const Balanza: React.FC<{ th: number }> = ({ th }) => {
  const izq = platillo(-1, th), der = platillo(1, th);
  const metal = <meshPhysicalMaterial color="#c9a44a" metalness={0.85} roughness={0.25} clearcoat={0.6} />;
  const Plato: React.FC<{ p: number[] }> = ({ p }) => (
    <group position={p as [number, number, number]}>
      <mesh castShadow receiveShadow><cylinderGeometry args={[0.36, 0.31, 0.045, 40]} />{metal}</mesh>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.5;
        const base = [Math.cos(a) * 0.33, 0, Math.sin(a) * 0.33];
        const dir = new THREE.Vector3(-base[0], CAIDA, -base[2]);
        const largo = dir.length();
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        return <mesh key={i} position={[base[0] / 2, CAIDA / 2, base[2] / 2]} quaternion={q}><cylinderGeometry args={[0.006, 0.006, largo, 6]} /><meshStandardMaterial color="#6b6f78" metalness={0.8} roughness={0.3} /></mesh>;
      })}
    </group>
  );
  return (
    <group>
      <mesh position={[PIVOTE[0], 0.05, PIVOTE[2]]} castShadow receiveShadow><cylinderGeometry args={[0.45, 0.55, 0.1, 40]} />{metal}</mesh>
      <mesh position={[PIVOTE[0], PIVOTE[1] / 2, PIVOTE[2]]} castShadow><cylinderGeometry args={[0.055, 0.07, PIVOTE[1], 20]} />{metal}</mesh>
      <mesh position={PIVOTE as [number, number, number]} rotation-z={th} castShadow><boxGeometry args={[L_BRAZO * 2 + 0.1, 0.07, 0.07]} />{metal}</mesh>
      <mesh position={[PIVOTE[0], PIVOTE[1] + 0.08, PIVOTE[2]]}><sphereGeometry args={[0.09, 20, 20]} />{metal}</mesh>
      <Plato p={izq} />
      <Plato p={der} />
    </group>
  );
};

/** Gaseosas que llueven en el platillo y salen volando cuando la balanza se va del lado del alfajor. */
const Botellas: React.FC<{ t: number; c: ReturnType<typeof claves> }> = ({ t, c }) => {
  const refC = React.useRef<THREE.InstancedMesh>(null);
  const refT = React.useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const pose = () => {
    if (!refC.current || !refT.current) return;
    const q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
    const th = angulo(t, c), thG = angulo(c.golpe, c);
    for (let i = 0; i < N_BOT; i++) {
      const t0 = c.caen0 + (i / N_BOT) * (c.caen1 - c.caen0);
      const capa = Math.floor(i / 16), j = i % 16;
      const r = 0.06 + Math.sqrt(j / 16) * 0.22, a = j * 2.399 + capa;
      const local = [Math.cos(a) * r, 0.16 + capa * 0.2, Math.sin(a) * r];
      const plato = platillo(-1, t < c.golpe ? th : thG);
      const sobre = [plato[0] + local[0], plato[1] + local[1], plato[2] + local[2]];
      const k = ip(t, t0, t0 + 0.4);
      let pos = [sobre[0], sobre[1] + (1 - k * k) * 3, sobre[2]];
      let rx = (1 - k) * 2 + (rnd(i) - 0.5) * 0.3, rz = (rnd(i + 1) - 0.5) * 0.3;
      if (t > c.golpe) {
        const x = t - c.golpe;
        const v = [(rnd(i + 2) - 0.6) * 2.4, 3.8 + rnd(i + 3) * 2.5, -(0.6 + rnd(i + 4) * 2.2)];
        pos = [sobre[0] + v[0] * x, sobre[1] + v[1] * x - 4.9 * x * x, sobre[2] + v[2] * x];
        rx += x * (6 + rnd(i) * 8); rz += x * 5;
      }
      p.set(pos[0], pos[1], pos[2]);
      e.set(rx, rnd(i) * 6, rz);
      q.setFromEuler(e);
      s.setScalar(t < t0 || pos[1] < -1 ? 0.0001 : 1);
      m.compose(p, q, s);
      refC.current.setMatrixAt(i, m);
      refT.current.setMatrixAt(i, m);
    }
    refC.current.instanceMatrix.needsUpdate = true;
    refT.current.instanceMatrix.needsUpdate = true;
  };
  pose();
  useFrame(pose, -1);
  const cuerpo = useMemo(() => new THREE.CylinderGeometry(0.055, 0.06, 0.24, 14).translate(0, 0, 0), []);
  const tapa = useMemo(() => new THREE.CylinderGeometry(0.022, 0.03, 0.1, 10).translate(0, 0.17, 0), []);
  return (
    <group>
      <instancedMesh ref={refC} args={[cuerpo, undefined, N_BOT]} castShadow frustumCulled={false}>
        <meshPhysicalMaterial color="#6a2c12" roughness={0.1} clearcoat={1} />
      </instancedMesh>
      <instancedMesh ref={refT} args={[tapa, undefined, N_BOT]} castShadow frustumCulled={false}>
        <meshStandardMaterial color="#d23b2a" roughness={0.4} />
      </instancedMesh>
    </group>
  );
};

/** Alfajor triple gigante. */
const Alfajor: React.FC<{ esc?: number }> = ({ esc = 1 }) => {
  const tapa = useLienzo("alfajor-tapa", 256, 256, (x, w, h) => {
    x.fillStyle = "#4a2414"; x.fillRect(0, 0, w, h);
    x.strokeStyle = "#e7c27a"; x.lineWidth = 10; x.beginPath(); x.arc(w / 2, h / 2, w * 0.36, 0, Math.PI * 2); x.stroke();
    x.fillStyle = "#f3dca2"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `800 40px "Space Grotesk", sans-serif`; x.fillText("ALFAJOR", w / 2, h / 2);
  });
  return (
    <group scale={esc}>
      <mesh castShadow receiveShadow><cylinderGeometry args={[0.22, 0.22, 0.13, 40]} /><meshPhysicalMaterial color="#4a2414" roughness={0.35} clearcoat={0.7} /></mesh>
      <mesh position={[0, 0.0655, 0]} rotation-x={-Math.PI / 2}><circleGeometry args={[0.215, 40]} /><meshPhysicalMaterial map={tapa} roughness={0.35} clearcoat={0.7} /></mesh>
      {[-0.025, 0.025].map((y, i) => <mesh key={i} position={[0, y, 0]}><cylinderGeometry args={[0.223, 0.223, 0.012, 40]} /><meshStandardMaterial color="#f1e2c4" roughness={0.7} /></mesh>)}
    </group>
  );
};

/** Cartelito de porcentaje que flota sobre un platillo. */
const Porcentaje: React.FC<{ texto: string; color: string; p: number[]; k: number }> = ({ texto, color, p, k }) => {
  const tex = useLienzo(`pct-${texto}-${color}`, 384, 192, (x, w, h) => {
    x.fillStyle = color; x.fillRect(0, 0, w, h);
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = `800 44px "Inter", sans-serif`; x.fillText("TE DEJA", w / 2, 44);
    x.font = `800 104px "Space Grotesk", sans-serif`; x.fillText(texto, w / 2, 128);
  });
  if (k <= 0) return null;
  return (
    <group position={p as [number, number, number]} scale={k}>
      <mesh geometry={cajaR(0.62, 0.31, 0.03, 0.04, 3)} castShadow><meshStandardMaterial color={color} roughness={0.4} /></mesh>
      <mesh position={[0, 0, 0.016]}><planeGeometry args={[0.6, 0.3]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
  );
};

/** Mostrador del final: caja de alfajores que se empuja, gaseosas con etiqueta nueva y barras ANTES/AHORA. */
const Mostrador: React.FC<{ t: number; c: ReturnType<typeof claves> }> = ({ t, c }) => {
  const etiqueta = useLienzo("etiqueta-3610", 256, 128, (x, w, h) => {
    x.fillStyle = NARANJA; x.fillRect(0, 0, w, h);
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `800 64px "Space Grotesk", sans-serif`; x.fillText("$3.610", w / 2, h / 2 + 4);
  });
  const rotulo = (txt: string) => useLienzo(`rotulo-${txt}`, 256, 96, (x, w, h) => {
    x.fillStyle = "#1f2430"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `800 52px "Inter", sans-serif`; x.fillText(txt, w / 2, h / 2 + 2);
  });
  const rAntes = rotulo("ANTES"), rAhora = rotulo("AHORA");
  const empuja = cl(resorte(t, c.empuja, 10, 6), 0, 1.15);
  const tag = eOut(ip(t, c.remarca - 0.05, c.remarca + 0.35));
  const tagPos = V([1.6, 2.6, 1.2], [0.4, 1.22, 0.16], tag);
  const crece = cl(resorte(t, c.mas, 9, 5), 0, 1.15);
  const TOPE = 1.0;
  return (
    <group>
      <mesh position={[0, TOPE / 2, -0.1]} castShadow receiveShadow><boxGeometry args={[3.0, TOPE, 0.7]} /><meshStandardMaterial color="#8a5a35" roughness={0.6} /></mesh>
      <mesh position={[0, TOPE + 0.02, -0.1]} geometry={cajaR(3.1, 0.05, 0.8, 0.012, 2)} receiveShadow castShadow><meshStandardMaterial color="#e9e2d4" roughness={0.45} /></mesh>
      {/* caja de alfajores */}
      <group position={[-0.45, TOPE + 0.045, lerp(-0.15, 0.22, empuja)]} scale={lerp(1, 1.22, cl(empuja))}>
        <mesh position={[0, 0.06, 0]} geometry={cajaR(0.62, 0.12, 0.42, 0.01, 2)} castShadow receiveShadow><meshStandardMaterial color="#f2b33d" roughness={0.6} /></mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => <group key={i} position={[((i % 3) - 1) * 0.19, 0.16, (Math.floor(i / 3) - 0.5) * 0.19]}><Alfajor esc={0.38} /></group>)}
        <mesh position={[0, 0.005, 0]} rotation-x={-Math.PI / 2}><ringGeometry args={[0.42, 0.5, 48]} /><meshBasicMaterial color={NARANJA} transparent opacity={0.8 * cl(empuja)} toneMapped={false} /></mesh>
      </group>
      {/* gaseosas */}
      {[0, 1, 2].map((i) => <Modelo key={i} src={MOD.gaseosa} position={[0.25 + i * 0.15, TOPE + 0.045, -0.05 + (i % 2) * 0.06]} scale={1.05} />)}
      <group position={tagPos as [number, number, number]} rotation={[0, (1 - tag) * 3, (1 - tag) * 0.8 + Math.sin(t * 3) * 0.05 * tag]}>
        <mesh geometry={cajaR(0.26, 0.13, 0.01, 0.02, 2)} castShadow><meshStandardMaterial color={NARANJA} roughness={0.5} /></mesh>
        <mesh position={[0, 0, 0.0055]}><planeGeometry args={[0.25, 0.125]} /><meshBasicMaterial map={etiqueta} toneMapped={false} /></mesh>
      </group>
      {/* barras ANTES / AHORA */}
      <group position={[1.05, TOPE + 0.045, -0.3]}>
        <group position={[-0.2, 0, 0]}><Barra3D alto={0.45} color="#9aa3b2" ancho={0.26} /></group>
        <group position={[0.2, 0, 0]} scale={[1 + 0.06 * Math.max(0, Math.sin((t - c.mas) * 9)) * ip(t, c.mas + 0.6, c.mas + 0.8), 1, 1]}><Barra3D alto={lerp(0.45, 0.85, crece) + 0.05 * ip(t, c.mas + 1, c.mas + 3) + 0.02 * Math.sin(t * 6) * ip(t, c.mas + 0.8, c.mas + 1.2)} color={VERDE} ancho={0.26} /></group>
        {Array.from({ length: 14 }, (_, i) => { const t0 = c.mas + 0.5 + i * 0.16; const x = t - t0; if (x < 0 || x > 0.6) return null; return <mesh key={i} position={[0.2 + (rnd(i) - 0.5) * 0.15, 1.6 - x * 2.2, 0]} rotation={[x * 9, i, 0]}><cylinderGeometry args={[0.04, 0.04, 0.008, 18]} /><meshStandardMaterial color="#e5b53a" metalness={0.8} roughness={0.3} /></mesh>; })}
        <mesh position={[-0.2, 0.06, 0.135]}><planeGeometry args={[0.25, 0.09]} /><meshBasicMaterial map={rAntes} toneMapped={false} /></mesh>
        <mesh position={[0.2, 0.06, 0.135]}><planeGeometry args={[0.25, 0.09]} /><meshBasicMaterial map={rAhora} toneMapped={false} /></mesh>
      </group>
    </group>
  );
};

/** Cuadro de la grabación an-04 (15 por segundo, c000–c103). */
const cuadro = (seg: number) => `tomas/an-04/cuadros/c${String(Math.max(0, Math.min(103, Math.floor(seg * 15)))).padStart(3, "0")}.jpg`;

// ---------- la escena ----------
const Escena: React.FC<{ t: number; k: TT; temblor: number[] }> = ({ t, k, temblor }) => {
  const { T, s2, sTel, s5, s6 } = k;
  const c = claves(k);
  const cam = camara(t, k);
  const camT = { ...cam, pos: [cam.pos[0] + temblor[0], cam.pos[1] + temblor[1], cam.pos[2]] };
  const th = angulo(t, c);
  const izq = platillo(-1, th), der = platillo(1, th);
  const alf = cl(resorte(t, c.alfajor, 12, 7), 0, 1.15);
  const pct = cl(resorte(t, c.golpe + 0.15, 10, 6), 0, 1.1);

  const enTorre = t < s2;
  const enBalanza = t >= s2 - 0.05 && t < s5;
  const enMostrador = t >= s5 - 0.05 && t < s6 + 0.7;
  const celVisible = t >= sTel - 0.05 && (t < s5 + 0.3 || t >= s6);
  const celPos = (() => {
    if (t < s6) {
      const sube = resorte(t, sTel, 9, 5);
      const sale = eIO(ip(t, s5 - 0.2, s5 + 0.3));
      return { p: [P3[0] + sale * 1.8, lerp(0.3, P3[1], cl(sube, 0, 1.1)), P3[2]], r: [0, lerp(0.5, 0, cl(sube)) + Math.sin(t * 1.2) * 0.04, 0] };
    }
    const a = resorte(t, s6, 10, 6);
    return { p: P3, r: [0, lerp(-Math.PI * 1.1, 0, a), lerp(0.3, 0, a)] };
  })();
  const pantalla: string | null = (() => {
    if (t >= s6) return null;
    const r = t - sTel;
    if (r < 1.0) return cuadro(lerp(0, 0.6, ip(r, 0, 1.0)));
    if (t < T.f4 + 0.9) return cuadro(lerp(0.6, 2.6, ip(r, 1.0, 2.0)));
    return cuadro(lerp(2.6, 4.6, ip(t, T.f4 + 0.9, T.f4 + 2.6)));
  })();

  return (
    <>
      <Luces />
      <CamaraSimple c={camT} />
      <Kiosco t={t} lampara={false} />
      {enTorre ? <><Torre t={t} /><Flecha t={t} c={c} /></> : null}
      {enBalanza ? (
        <>
          <Balanza th={th} />
          <Botellas t={t} c={c} />
          {t >= c.alfajor ? <group position={[der[0], der[1] + 0.09 + (1 - cl(alf)) * 2.4, der[2]]} rotation={[0.25 * (1 - cl(alf)), 0, 0]}><Alfajor esc={0.9} /></group> : null}
          <Porcentaje texto="10%" color={ROJO} p={[izq[0] + 0.12, izq[1] + 0.62, izq[2] + 0.35]} k={pct * 0.8} />
          <Porcentaje texto="42%" color={VERDE} p={[der[0] + 0.1, der[1] + 0.62, der[2] + 0.35]} k={pct * 0.8} />
        </>
      ) : null}
      {enMostrador ? <Mostrador t={t} c={c} /> : null}
      {celVisible ? (
        <group position={celPos.p as [number, number, number]} rotation={celPos.r as [number, number, number]} scale={ESC}>
          <Celular src={pantalla} cartel={t >= s6 ? <CartelCTA t={t} desde={s6 + 0.25} palabra="GANANCIA" /> : null} />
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
    return (
      <div style={{ position: "absolute", left: ZONA.izq, width: ZONA.der - ZONA.izq, top, textAlign: "center", opacity: entra, transform: `translateY(${(1 - entra) * 6}px)` }}>
        <span style={{ display: "inline-block", padding: "6px 12px 7px", borderRadius: 12, background: "#0B1430d9", boxShadow: "0 6px 18px #0B143033", font: `700 21px/1.15 ${DISP}`, letterSpacing: "-.01em" }}>
          {tramo.map((w, j) => (
            <span key={j} style={{ color: desde + j === i ? "#FFB066" : BLANCO, opacity: desde + j <= i ? 1 : 0.45, marginRight: j < tramo.length - 1 ? 6 : 0 }}>{w.replace(/[¡!¿?,.:]/g, "")}</span>
          ))}
        </span>
      </div>
    );
  }
  return null;
};

export const Ganancia: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const k = tiemposAN04();
  const { T, s2, s3, sTel, s5, s6, fin } = k;
  const c = claves(k);
  const sacudones: [number, number][] = [[0.05, 0.05], [c.derrite + 0.9, 0.025], [c.alfajor + 0.3, 0.03], [c.golpe, 0.08], [c.empuja, 0.03], [c.remarca + 0.35, 0.03], [s6 + 0.05, 0.03]];
  const tem = sacudones.reduce((s, [a, f]) => { const x = t - a; if (x < 0 || x > 0.5) return s; const e = f * Math.exp(-x * 9); return [s[0] + Math.sin(x * 70) * e, s[1] + Math.cos(x * 83) * e]; }, [0, 0]);

  const caidas = Array.from({ length: 10 }, (_, i) => ({ en: c.caen0 + (i / 10) * (c.caen1 - c.caen0) + 0.35, sfx: i % 2 ? "tic" : "vidrio", vol: 0.35 }));
  const sonidos: { en: number; sfx: string; vol?: number }[] = [
    { en: 0, sfx: "slam", vol: 0.9 }, { en: 0.02, sfx: "thump", vol: 0.8 }, { en: 0.1, sfx: "riser", vol: 0.4 },
    { en: c.derrite - 0.05, sfx: "glitch", vol: 0.35 }, { en: c.derrite + 0.1, sfx: "agua", vol: 0.6 }, { en: c.derrite + 0.5, sfx: "burbujas", vol: 0.5 },
    { en: s2 - 0.1, sfx: "whoosh", vol: 0.6 }, ...caidas, { en: c.noVes, sfx: "metal", vol: 0.4 },
    { en: s3 - 0.05, sfx: "whoosh", vol: 0.45 }, { en: c.alfajor + 0.25, sfx: "thump", vol: 0.6 },
    { en: c.golpe - 0.02, sfx: "slam", vol: 1 }, { en: c.golpe, sfx: "metal", vol: 0.6 }, { en: c.golpe + 0.05, sfx: "vidrio", vol: 0.5 }, { en: c.golpe + 0.2, sfx: "ding", vol: 0.5 },
    { en: sTel - 0.1, sfx: "whoosh", vol: 0.55 }, { en: sTel + 0.25, sfx: "click", vol: 0.4 }, { en: T.f4 + 0.9, sfx: "tic", vol: 0.4 },
    ...[0, 1, 2, 3].map((i) => ({ en: T.f4 + 1.2 + i * 0.28, sfx: "click", vol: 0.3 })), { en: T.f4 + 2.5, sfx: "caja", vol: 0.6 },
    { en: s5 - 0.15, sfx: "whoosh", vol: 0.6 }, { en: c.empuja, sfx: "thump", vol: 0.6 }, { en: c.remarca - 0.05, sfx: "whoosh", vol: 0.5 }, { en: c.remarca + 0.35, sfx: "sello", vol: 0.7 },
    { en: c.mas, sfx: "riser", vol: 0.4 }, { en: c.mas + 0.3, sfx: "coins", vol: 0.6 }, { en: c.mas + 1.1, sfx: "coins", vol: 0.5 }, { en: c.mas + 1.9, sfx: "coins", vol: 0.45 }, { en: c.mas + 0.45, sfx: "ding", vol: 0.5 },
    { en: s6 - 0.1, sfx: "whoosh", vol: 0.6 }, { en: s6 + 0.1, sfx: "thump", vol: 0.7 }, { en: s6 + 0.35, sfx: "ding", vol: 0.5 },
    ...Array.from({ length: 5 }, (_, i) => ({ en: s6 + 0.9 + i * 0.84, sfx: "heart", vol: 0.35 })),
  ];

  const telChip = t < T.f4 + 0.9 ? (t < sTel + 1.0 ? "LO QUE TE DEJA CADA PRODUCTO" : "GASEOSA: TE DEJA 10%") : "PRECIO SUGERIDO: $3.610";
  const telFondo = t < sTel + 1.0 ? "#5a5f6e" : t < T.f4 + 0.9 ? ROJO : NARANJA;
  const mosChip = t < c.remarca ? "EMPUJÁS LO QUE DEJA" : t < c.mas ? "REMARCÁS LO QUE HACE FALTA" : "MISMAS VENTAS → MÁS GANANCIA";
  const mosFondo = t < c.remarca ? NARANJA : t < c.mas ? "#5a5f6e" : VERDE;

  const frente = (
    <div style={{ position: "absolute", left: 0, top: 0, width: 360, height: 640, transform: "scale(3)", transformOrigin: "0 0" }}>
      {t < s2 ? (t < c.derrite ? <Golpe t={t} desde={-0.06} texto="LO QUE MÁS VENDÉS" top={38} size={34} color="#1a1a1a" fondo={`${NARANJA}f2`} />
        : <Golpe t={t} desde={c.derrite} texto="¿TE DEJA PLATA?" top={38} size={38} color="#ffffff" fondo={`${ROJO}f0`} />) : null}
      {t >= s2 && t < s3 ? <Chip texto={t < c.noVes ? "MUCHO MOVIMIENTO" : "POCA PLATA"} top={66} fondo={t < c.noVes ? "#5a5f6e" : ROJO} op={ip(t, s2 + 0.15, s2 + 0.3)} /> : null}
      {t >= s3 && t < sTel ? <Chip texto={t < c.golpe ? "¿CUÁL TE DEJA MÁS?" : "GANANCIA POR PRODUCTO"} top={66} fondo={t < c.golpe ? "#5a5f6e" : VERDE} op={ip(t, s3 + 0.1, s3 + 0.25)} /> : null}
      {t >= sTel && t < s5 ? <Chip texto={telChip} top={66} fondo={telFondo} op={ip(t, sTel + 0.2, sTel + 0.4)} /> : null}
      {t >= s5 && t < s6 ? <Chip texto={mosChip} top={66} fondo={mosFondo} op={ip(t, s5 + 0.15, s5 + 0.3)} /> : null}
      {t >= s6 ? <Chip texto="7 DÍAS GRATIS" top={66} fondo={WA} op={ip(t, s6 + 0.9, s6 + 1.1)} /> : null}
      <SubTramo t={t} T={T} top={104} />
    </div>
  );

  return (
    <AbsoluteFill style={{ background: CIELO }}>
      <AbsoluteFill>
        <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: true }} camera={{ fov: 40, near: 0.05, far: 200 }}>
          <Escena t={t} k={k} temblor={tem} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill>{frente}</AbsoluteFill>
      <Voces carpeta="an-04" T={T} ids={IDS} fps={fps} />
      <Pulso fps={fps} fin={fin} silencios={[[c.golpe - 0.15, c.golpe + 0.2]]} vol={0.1} />
      {sonidos.filter((s) => s.en >= 0).map((s, i) => (
        <Sequence key={i} from={Math.round(s.en * fps)} durationInFrames={Math.round(3 * fps)} layout="none">
          <Html5Audio src={staticFile(`sfx/${s.sfx}.wav`)} volume={(s.vol ?? 0.6) * 0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
