"use client";

/**
 * Brațul robotic 3D din hero.
 * Construit din forme simple (fără model descărcat), animat cu cinematică inversă:
 * pentru fiecare cadru calculăm unde trebuie să fie cleștele, iar unghiurile
 * încheieturilor rezultă din geometrie. Ciclul: ia o cutie de pe banda din stânga,
 * o duce pe banda din dreapta, se întoarce acasă.
 */

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Edges, Environment, Grid, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

// ── Dimensiuni ──────────────────────────────────────────────────────────────
const SHOULDER_Y = 0.95; // înălțimea axei umărului
const L1 = 1.55; // braț
const L2 = 1.3; // antebraț
const GRIP = 0.45; // de la încheietură la punctul de prindere
const BOX = 0.35;
const BELT_TOP = 0.12;
const BOX_Y = BELT_TOP + BOX / 2;
const REACH = 1.9;
const PICK_YAW = 0.85;
const PLACE_YAW = -0.85;
const BELT_END = 3.3;

// ── Traiectoria ─────────────────────────────────────────────────────────────
type Pose = { yaw: number; r: number; h: number; g: number }; // g: 0 deschis, 1 închis
const HOME: Pose = { yaw: 0, r: 1.2, h: 1.8, g: 0 };
const above = (yaw: number, g: number): Pose => ({ yaw, r: REACH, h: 1.0, g });
const down = (yaw: number, g: number): Pose => ({ yaw, r: REACH, h: BOX_Y, g });

/** [durata până la cadru (s), poziție] */
const KEYFRAMES: [number, Pose][] = [
  [0, HOME],
  [1.3, above(PICK_YAW, 0)],
  [0.7, down(PICK_YAW, 0)],
  [0.35, down(PICK_YAW, 1)], // prinde
  [0.6, above(PICK_YAW, 1)],
  [1.5, above(PLACE_YAW, 1)],
  [0.7, down(PLACE_YAW, 1)],
  [0.35, down(PLACE_YAW, 0)], // lasă
  [0.6, above(PLACE_YAW, 0)],
  [1.1, HOME],
  [0.8, HOME],
];

const TIMES = KEYFRAMES.reduce<number[]>((acc, [d], i) => {
  acc.push((acc[i - 1] ?? 0) + d);
  return acc;
}, []);
const CYCLE = TIMES[TIMES.length - 1];
const GRAB_T = TIMES[2] + KEYFRAMES[3][0] / 2;
const RELEASE_T = TIMES[6] + KEYFRAMES[7][0] / 2;
const RESPAWN_T = TIMES[8];

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const lerp = THREE.MathUtils.lerp;

function sample(t: number): Pose {
  for (let i = 1; i < KEYFRAMES.length; i++) {
    if (t <= TIMES[i]) {
      const [d, to] = KEYFRAMES[i];
      const from = KEYFRAMES[i - 1][1];
      const p = d === 0 ? 1 : easeInOut(clamp01((t - TIMES[i - 1]) / d));
      return {
        yaw: lerp(from.yaw, to.yaw, p),
        r: lerp(from.r, to.r, p),
        h: lerp(from.h, to.h, p),
        g: lerp(from.g, to.g, p),
      };
    }
  }
  return HOME;
}

/** IK plan, 2 segmente + încheietură ținută vertical în jos. Unghiuri față de verticală. */
function solve(r: number, h: number) {
  const dx = r;
  const dy = h + GRIP - SHOULDER_Y;
  const maxD = L1 + L2 - 1e-3;
  const d = Math.min(Math.hypot(dx, dy), maxD);
  const cosE = (d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2);
  const elbow = Math.acos(Math.min(1, Math.max(-1, cosE)));
  const shoulder = Math.atan2(dx, dy) - Math.atan2(L2 * Math.sin(elbow), L1 + L2 * Math.cos(elbow));
  const wrist = Math.PI - shoulder - elbow;
  return { shoulder, elbow, wrist };
}

// ── Componente ──────────────────────────────────────────────────────────────
function useMaterials() {
  return useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({ color: "#e4e6ea", metalness: 0.15, roughness: 0.35 }),
      red: new THREE.MeshStandardMaterial({ color: "#e31b23", metalness: 0.35, roughness: 0.32 }),
      graphite: new THREE.MeshStandardMaterial({ color: "#1b1d21", metalness: 0.85, roughness: 0.28 }),
      base: new THREE.MeshStandardMaterial({ color: "#131518", metalness: 0.6, roughness: 0.45 }),
      belt: new THREE.MeshStandardMaterial({ color: "#0e1013", metalness: 0.2, roughness: 0.8 }),
      rail: new THREE.MeshStandardMaterial({ color: "#3c3f45", metalness: 0.9, roughness: 0.25 }),
      crate: new THREE.MeshStandardMaterial({ color: "#16181c", metalness: 0.3, roughness: 0.55 }),
      led: new THREE.MeshStandardMaterial({ color: "#ff3b33", emissive: "#ff3b33", emissiveIntensity: 3, toneMapped: false }),
    }),
    [],
  );
}

type Mats = ReturnType<typeof useMaterials>;

function Crate({ mats }: { mats: Mats }) {
  return (
    <mesh material={mats.crate} castShadow>
      <boxGeometry args={[BOX, BOX, BOX]} />
      <Edges color="#e31b23" />
    </mesh>
  );
}

function Conveyor({ yaw, mats, children }: { yaw: number; mats: Mats; children?: React.ReactNode }) {
  const len = BELT_END - 1.25;
  const mid = 1.25 + len / 2;
  return (
    <group rotation-y={yaw}>
      <mesh material={mats.belt} position={[mid, BELT_TOP / 2, 0]}>
        <boxGeometry args={[len, BELT_TOP, 0.6]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} material={mats.rail} position={[mid, BELT_TOP + 0.02, s * 0.33]}>
          <boxGeometry args={[len, 0.06, 0.04]} />
        </mesh>
      ))}
      {children}
    </group>
  );
}

function Rig({ animate }: { animate: boolean }) {
  const mats = useMaterials();
  const rig = useRef<THREE.Group>(null);
  const turret = useRef<THREE.Group>(null);
  const upper = useRef<THREE.Group>(null);
  const fore = useRef<THREE.Group>(null);
  const wrist = useRef<THREE.Group>(null);
  const fingerL = useRef<THREE.Mesh>(null);
  const fingerR = useRef<THREE.Mesh>(null);
  const carried = useRef<THREE.Group>(null);
  const pickBox = useRef<THREE.Group>(null);
  const placeBox = useRef<THREE.Group>(null);
  const time = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const BASE_ROT = 0.74; // orientarea scenei față de cameră

  useEffect(() => {
    if (!animate) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [animate]);

  useFrame((_, delta) => {
    // Fără animație (reduce motion): poză fixă, deasupra cutiei.
    const t = animate ? (time.current = (time.current + Math.min(delta, 0.05)) % CYCLE) : TIMES[1];
    const pose = sample(t);
    const { shoulder, elbow, wrist: w } = solve(pose.r, pose.h);

    turret.current!.rotation.y = pose.yaw;
    upper.current!.rotation.z = -shoulder;
    fore.current!.rotation.z = -elbow;
    wrist.current!.rotation.z = -w;
    const fx = BOX / 2 + 0.03 + (1 - pose.g) * 0.12;
    fingerL.current!.position.x = -fx;
    fingerR.current!.position.x = fx;

    // Cutii
    const carrying = t > GRAB_T && t < RELEASE_T;
    carried.current!.visible = carrying;

    const pb = pickBox.current!;
    if (t < GRAB_T) {
      pb.visible = true;
      pb.position.x = REACH;
      pb.scale.setScalar(1);
    } else if (t > RESPAWN_T) {
      const p = easeInOut(clamp01((t - RESPAWN_T) / 1.4));
      pb.visible = true;
      pb.position.x = lerp(BELT_END - 0.2, REACH, p);
      pb.scale.setScalar(clamp01(p * 3));
    } else {
      pb.visible = false;
    }

    const qb = placeBox.current!;
    if (t > RELEASE_T) {
      const p = easeInOut(clamp01((t - RELEASE_T - 0.35) / 1.6));
      qb.visible = p < 1;
      qb.position.x = lerp(REACH, BELT_END - 0.2, p);
      qb.scale.setScalar(clamp01((1 - p) * 3));
    } else {
      qb.visible = false;
    }

    // Parallax după mouse + rotire la scroll.
    const scroll = clamp01(window.scrollY / window.innerHeight);
    const g = rig.current!;
    g.rotation.y = lerp(g.rotation.y, BASE_ROT + pointer.current.x * 0.25 + scroll * 0.9, 0.06);
    g.rotation.x = lerp(g.rotation.x, pointer.current.y * 0.05, 0.06);
    g.position.y = lerp(g.position.y, -scroll * 0.6, 0.1);
  });

  return (
    <group ref={rig} rotation-y={BASE_ROT}>
      {/* Benzi + cutii */}
      <Conveyor yaw={PICK_YAW} mats={mats}>
        <group ref={pickBox} position={[REACH, BOX_Y, 0]}>
          <Crate mats={mats} />
        </group>
      </Conveyor>
      <Conveyor yaw={PLACE_YAW} mats={mats}>
        <group ref={placeBox} position={[REACH, BOX_Y, 0]} visible={false}>
          <Crate mats={mats} />
        </group>
      </Conveyor>

      {/* Bază fixă */}
      <mesh material={mats.base} position={[0, 0.11, 0]} castShadow>
        <cylinderGeometry args={[0.85, 0.95, 0.22, 48]} />
      </mesh>
      <mesh material={mats.led} position={[0, 0.225, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.72, 0.012, 8, 64]} />
      </mesh>

      {/* Turelă (rotire pe verticală) */}
      <group ref={turret}>
        <mesh material={mats.red} position={[0, 0.47, 0]} castShadow>
          <cylinderGeometry args={[0.5, 0.6, 0.5, 48]} />
        </mesh>
        <mesh material={mats.graphite} position={[0, SHOULDER_Y, 0]} rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.32, 0.32, 0.72, 40]} />
        </mesh>

        {/* Braț */}
        <group ref={upper} position={[0, SHOULDER_Y, 0]}>
          <RoundedBox args={[0.34, L1, 0.36]} radius={0.08} smoothness={4} position={[0, L1 / 2, 0]} material={mats.body} castShadow />
          <mesh material={mats.graphite} position={[0, L1, 0]} rotation-x={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.25, 0.25, 0.52, 40]} />
          </mesh>

          {/* Antebraț */}
          <group ref={fore} position={[0, L1, 0]}>
            <RoundedBox args={[0.26, L2, 0.28]} radius={0.07} smoothness={4} position={[0, L2 / 2, 0]} material={mats.body} castShadow />
            <mesh material={mats.graphite} position={[0, L2, 0]} rotation-x={Math.PI / 2} castShadow>
              <cylinderGeometry args={[0.17, 0.17, 0.36, 32]} />
            </mesh>

            {/* Încheietură + clește */}
            <group ref={wrist} position={[0, L2, 0]}>
              <mesh material={mats.graphite} position={[0, 0.1, 0]} castShadow>
                <cylinderGeometry args={[0.12, 0.14, 0.14, 32]} />
              </mesh>
              <mesh material={mats.led} position={[0, 0.17, 0]} rotation-x={Math.PI / 2}>
                <torusGeometry args={[0.125, 0.012, 8, 40]} />
              </mesh>
              <mesh material={mats.graphite} position={[0, 0.22, 0]} castShadow>
                <boxGeometry args={[0.72, 0.08, 0.2]} />
              </mesh>
              <mesh ref={fingerL} material={mats.red} position={[-0.3, 0.4, 0]} castShadow>
                <boxGeometry args={[0.05, 0.3, 0.16]} />
              </mesh>
              <mesh ref={fingerR} material={mats.red} position={[0.3, 0.4, 0]} castShadow>
                <boxGeometry args={[0.05, 0.3, 0.16]} />
              </mesh>
              <group ref={carried} position={[0, GRIP, 0]} visible={false}>
                <Crate mats={mats} />
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

export default function RobotArmScene({ active, animate }: { active: boolean; animate: boolean }) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 2]}
      camera={{ position: [6.6, 4.1, 7.2], fov: 30 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ camera }) => camera.lookAt(0.6, 1.0, -0.4)}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 8, 3]} intensity={2.2} />
      <directionalLight position={[6, 3, 8]} intensity={0.9} />
      <pointLight position={[-3, 2, 2]} intensity={6} color="#e31b23" distance={8} />

      <Environment resolution={256}>
        <Lightformer intensity={2} position={[0, 5, -6]} scale={[10, 3, 1]} />
        <Lightformer intensity={1.5} position={[5, 3, 6]} scale={[6, 4, 1]} />
        <Lightformer intensity={1.4} color="#e31b23" position={[-6, 2, 1]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
        <Lightformer intensity={1.2} color="#ffffff" position={[6, 1, 2]} rotation-y={-Math.PI / 2} scale={[6, 2, 1]} />
      </Environment>

      <Rig animate={animate} />

      <Grid
        position={[0, 0.001, 0]}
        args={[20, 20]}
        cellSize={0.5}
        cellThickness={0.6}
        cellColor="#262a31"
        sectionSize={2}
        sectionThickness={1}
        sectionColor="#3d1614"
        fadeDistance={13}
        fadeStrength={1.6}
        infiniteGrid
      />
      <ContactShadows position={[0, 0.004, 0]} opacity={0.65} scale={10} blur={2.4} far={3.5} resolution={512} />
    </Canvas>
  );
}
