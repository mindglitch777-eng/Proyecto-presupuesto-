import React, { useEffect, useMemo, useState } from "react";
import { useThree } from "@react-three/fiber";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as clonarEsqueleto } from "three/examples/jsm/utils/SkeletonUtils.js";

// Modelos 3D libres (Kenney, CC0) de videos/assets/3d (servidos en public/assets/3d).
// Carga con delayRender, clon por instancia (esqueleto incluido) y animación por tiempo: mixer.setTime(t), nada depende del cuadro anterior.
// Render por software (swangle): las texturas con mipmaps salen negras → sin mipmaps.

const cache = new Map<string, Promise<GLTF>>();

function arreglar(o: THREE.Object3D) {
  o.traverse((n) => {
    const m = n as THREE.Mesh;
    if (!m.isMesh) return;
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    for (const mat of mats as THREE.MeshStandardMaterial[]) {
      if (mat.map) {
        mat.map.generateMipmaps = false;
        mat.map.minFilter = THREE.LinearFilter;
        mat.map.magFilter = THREE.LinearFilter;
        mat.map.needsUpdate = true;
      }
      if ("roughness" in mat) mat.roughness = Math.min(mat.roughness ?? 1, 0.62);
    }
  });
}

function cargar(src: string) {
  if (!cache.has(src)) {
    cache.set(src, new Promise<GLTF>((ok, mal) => new GLTFLoader().load(staticFile(src), (g) => { arreglar(g.scene); ok(g); }, undefined, mal)));
  }
  return cache.get(src)!;
}

export function useGLB(src: string) {
  const advance = useThree((st) => st.advance);
  const [g, setG] = useState<GLTF | null>(null);
  const [h] = useState(() => delayRender(`glb ${src}`, { timeoutInMilliseconds: 60000 }));
  useEffect(() => {
    cargar(src).then(setG).catch((e) => { console.error(e); continueRender(h); });
  }, [src, h]);
  useEffect(() => {
    if (!g) return;
    advance(performance.now());
    continueRender(h);
  }, [g, h, advance]);
  return g;
}

type Brazos = { izq?: [number, number, number]; der?: [number, number, number]; k: number };

/** Un modelo .glb. `anim` + `t` (segundos dentro de la animación, en loop) lo posan; `brazos` gira los brazos encima de la pose. */
export const Modelo: React.FC<{
  src: string; anim?: string; t?: number; loop?: boolean; brazos?: Brazos; cabeza?: [number, number, number]; color?: string;
  position?: [number, number, number]; rotation?: [number, number, number]; scale?: number | [number, number, number];
}> = ({ src, anim, t = 0, loop = true, brazos, cabeza, color, position, rotation, scale }) => {
  const g = useGLB(src);
  const obj = useMemo(() => {
    if (!g) return null;
    const o = clonarEsqueleto(g.scene);
    if (color) o.traverse((n) => { const m = n as THREE.Mesh; if (m.isMesh) m.material = new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, metalness: 0.5, clearcoat: 1 }); });
    return o;
  }, [g, color]);
  const mixer = useMemo(() => (obj && g && g.animations.length ? new THREE.AnimationMixer(obj) : null), [obj, g]);
  if (mixer && g && anim) {
    mixer.stopAllAction();
    const clip = THREE.AnimationClip.findByName(g.animations, anim);
    if (clip) {
      const a = mixer.clipAction(clip);
      a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
      a.clampWhenFinished = true;
      a.play();
      mixer.setTime(loop ? t % clip.duration : Math.min(t, clip.duration - 0.001));
    }
  }
  if (obj && (brazos || cabeza)) {
    const gira = (nombre: string, r: [number, number, number] | undefined, k: number) => {
      if (!r) return;
      const b = obj.getObjectByName(nombre);
      if (!b) return;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...r));
      b.quaternion.slerp(b.quaternion.clone().multiply(q), k);
    };
    if (brazos) { gira("arm-left", brazos.izq, brazos.k); gira("arm-right", brazos.der, brazos.k); }
    if (cabeza) gira("head", cabeza, 1);
  }
  if (!obj) return null;
  return <primitive object={obj} position={position ?? [0, 0, 0]} rotation={rotation ?? [0, 0, 0]} scale={scale ?? 1} />;
};
