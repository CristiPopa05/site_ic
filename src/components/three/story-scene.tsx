"use client";

/**
 * Scena 3D din povestea de pe Acasă. Totul e condus de `progress` (0…1),
 * adică cât din secțiunea fixată a fost derulat:
 *   0.00–0.12  robotul ca schemă tehnică (contur)
 *   0.12–0.32  scanarea: din schemă în robot real
 *   0.32–0.88  ciclul de lucru (ia piesa, o ridică, o arată, o așază)
 *   0.88–1.00  revine, camera se retrage
 */

import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Grid, Lightformer, MeshReflectorMaterial } from "@react-three/drei";
import { Bloom, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import type { MotionValue } from "motion/react";
import { applyMelfaPose, MelfaRobot } from "./melfa-robot";
import {
  Part,
  useRobotMaterials,
  WORKPIECE,
  type RobotApi,
  type RobotMaterials,
  type RobotPose,
} from "./industrial-robot";

// ── Celula de lucru ─────────────────────────────────────────────────────────
const TABLE_A = { yaw: 0.8, r: 2.15 }; // de unde ia piesa
const TABLE_B = { yaw: -0.5, r: 2.05 }; // unde o lasă
const TABLE_TOP = 0.82;
const PIECE_Y = TABLE_TOP + WORKPIECE / 2;
const polar = (yaw: number, r: number, y = 0) => new THREE.Vector3(Math.cos(yaw) * r, y, -Math.sin(yaw) * r);

// ── Traiectoria, pe progres ─────────────────────────────────────────────────
const P = (o: Partial<RobotPose>): RobotPose => ({ yaw: 0.35, r: 1.35, h: 2.3, a: 2.3, j4: 0, j6: 0, g: 0, ...o });
const READY = P({});
const PROUD = P({ yaw: 0.15, r: 1.6, h: 2.65, a: 1.85 });
const aboveA = P({ yaw: TABLE_A.yaw, r: TABLE_A.r, h: 1.5, a: Math.PI });
const downA = { ...aboveA, h: PIECE_Y };
const LIFT = P({ yaw: 0.1, r: 1.5, h: 2.45, a: 2.35, j6: 1.4, g: 1 });
const FACE = P({ yaw: -0.85, r: 1.75, h: 2.15, a: Math.PI / 2, j4: 0, j6: 0, g: 1 });
const aboveB = P({ yaw: TABLE_B.yaw, r: TABLE_B.r, h: 1.5, a: Math.PI, g: 1 });
const downB = { ...aboveB, h: PIECE_Y };

const POSES: [number, RobotPose][] = [
  [0.0, READY],
  [0.12, READY],
  [0.32, PROUD],
  [0.38, aboveA],
  [0.44, downA],
  [0.47, { ...downA, g: 1 }],
  [0.53, { ...aboveA, g: 1 }],
  [0.6, LIFT],
  [0.68, FACE],
  [0.73, FACE],
  [0.79, aboveB],
  [0.83, downB],
  [0.855, { ...downB, g: 0 }],
  [0.89, { ...aboveB, g: 0 }],
  [1.0, READY],
];
const GRAB_P = 0.455;
const RELEASE_P = 0.8425;

// Cameră: [progres, poziție, țintă]
const CAMERA: [number, [number, number, number], [number, number, number]][] = [
  [0.0, [6.4, 3.4, 7.4], [0, 1.6, 0]],
  [0.12, [5.8, 3.1, 6.8], [0, 1.6, 0]],
  [0.32, [4.3, 2.5, 5.4], [0.2, 1.8, 0]],
  [0.46, [5.4, 2.7, 2.0], [1.0, 1.1, -0.8]],
  [0.6, [4.8, 3.2, 4.8], [0.2, 2.0, 0]],
  [0.71, [3.9, 2.3, 4.6], [0.4, 2.0, 0.3]],
  [0.84, [5.2, 2.8, 4.2], [1.0, 1.1, 0.6]],
  [1.0, [6.6, 3.6, 7.6], [0, 1.5, 0]],
];

const CAMERA_FRAMES = CAMERA.map(([cp, pos, tgt]) => [cp, { pos, tgt }] as [number, { pos: number[]; tgt: number[] }]);

// Obiecte Three mutabile, refolosite la fiecare cadru (o singură scenă pe pagină).
const SOLID_PLANE = new THREE.Plane(new THREE.Vector3(0, -1, 0), -1); // păstrează ce e SUB scanare
const LINE_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1); // păstrează ce e DEASUPRA
const TMP_POS = new THREE.Vector3();
const TMP_TARGET = new THREE.Vector3();

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

function segment<T>(frames: [number, T][], p: number): [T, T, number] {
  for (let i = 1; i < frames.length; i++) {
    if (p <= frames[i][0]) {
      const [p0, a] = frames[i - 1];
      const [p1, b] = frames[i];
      return [a, b, smooth(clamp01((p - p0) / (p1 - p0)))];
    }
  }
  const last = frames[frames.length - 1][1];
  return [last, last, 1];
}

function poseAt(p: number): RobotPose {
  const [a, b, t] = segment(POSES, p);
  const out = {} as RobotPose;
  for (const k of Object.keys(a) as (keyof RobotPose)[]) out[k] = THREE.MathUtils.lerp(a[k], b[k], t);
  return out;
}

// ── Componente ──────────────────────────────────────────────────────────────
function Workpiece({ mats }: { mats: RobotMaterials }) {
  const geo = useMemo(() => new THREE.BoxGeometry(WORKPIECE, WORKPIECE, WORKPIECE), []);
  return <Part geo={geo} mat={mats.alu} line={mats.lineRed} />;
}

function Table({ yaw, r, mats }: { yaw: number; r: number; mats: RobotMaterials }) {
  const geo = useMemo(
    () => ({
      body: new THREE.BoxGeometry(0.66, TABLE_TOP - 0.03, 0.66),
      top: new THREE.BoxGeometry(0.74, 0.03, 0.74),
      stripe: new THREE.BoxGeometry(0.665, 0.04, 0.665),
    }),
    [],
  );
  return (
    <group position={polar(yaw, r)} rotation-y={yaw}>
      <Part geo={geo.body} mat={mats.graphite} line={mats.line} position={[0, (TABLE_TOP - 0.03) / 2, 0]} />
      <Part geo={geo.stripe} mat={mats.red} line={mats.lineRed} position={[0, 0.12, 0]} />
      <Part geo={geo.top} mat={mats.graphite} line={mats.line} position={[0, TABLE_TOP - 0.015, 0]} />
    </group>
  );
}

function Director({ progress, animate }: { progress: MotionValue<number>; animate: boolean }) {
  const mats = useRobotMaterials(SOLID_PLANE, LINE_PLANE);

  const api = useRef<RobotApi>({ j1: null, j2: null, j3: null, j4: null, j5: null, j6: null, fingerL: null, fingerR: null, carried: null });
  const pieceA = useRef<THREE.Group>(null);
  const pieceB = useRef<THREE.Group>(null);
  const scan = useRef<THREE.Group>(null);
  const camPos = useRef(new THREE.Vector3(...CAMERA[0][1]));
  const camTarget = useRef(new THREE.Vector3(...CAMERA[0][2]));

  useFrame((state) => {
    const { camera, size } = state;
    const p = clamp01(progress.get());
    const t = state.clock.elapsedTime;

    // Robot
    const pose = poseAt(p);
    if (animate) {
      pose.yaw += Math.sin(t * 0.6) * 0.025;
      pose.h += Math.sin(t * 0.9) * 0.02;
    }
    const loaded = Boolean(api.current.j1); // modelul se poate încă încărca
    if (loaded) applyMelfaPose(api.current, pose);

    // Piesa
    const carrying = p > GRAB_P && p < RELEASE_P;
    if (loaded) api.current.carried!.visible = carrying;
    pieceA.current!.visible = p <= GRAB_P;
    pieceB.current!.visible = p >= RELEASE_P;

    // Scanarea: planul urcă de la sol până deasupra robotului
    const reveal = clamp01((p - 0.12) / 0.2);
    const h = THREE.MathUtils.lerp(-0.05, 4.4, smooth(reveal));
    SOLID_PLANE.constant = h;
    LINE_PLANE.constant = -h;
    const s = scan.current!;
    s.position.y = h;
    s.visible = reveal > 0 && reveal < 1;

    // Camera (pe telefon, mai departe)
    const [c0, c1, ct] = segment(CAMERA_FRAMES, p);
    const portrait = size.width < size.height;
    const zoom = portrait ? 1.55 : 1;
    TMP_POS.set(...(c0.pos.map((v, i) => THREE.MathUtils.lerp(v, c1.pos[i], ct)) as [number, number, number]));
    TMP_TARGET.set(...(c0.tgt.map((v, i) => THREE.MathUtils.lerp(v, c1.tgt[i], ct)) as [number, number, number]));
    TMP_POS.sub(TMP_TARGET).multiplyScalar(zoom).add(TMP_TARGET);
    // Pe telefon camera privește mai jos, ca robotul să urce în cadru și textul să stea dedesubt.
    if (portrait) TMP_TARGET.y -= 1.1;
    camPos.current.lerp(TMP_POS, 0.08);
    camTarget.current.lerp(TMP_TARGET, 0.08);
    camera.position.copy(camPos.current);
    camera.lookAt(camTarget.current);

    // Pe desktop, robotul stă în dreapta (textul e în stânga)
    const cam = camera as THREE.PerspectiveCamera;
    const offset = portrait ? 0 : -5;
    if (cam.filmOffset !== offset) {
      cam.filmOffset = offset;
      cam.updateProjectionMatrix();
    }
  });

  return (
    <>
      <Suspense fallback={null}>
        <MelfaRobot api={api} mats={mats} workpiece={<Workpiece mats={mats} />} />
      </Suspense>
      <Table {...TABLE_A} mats={mats} />
      <Table {...TABLE_B} mats={mats} />
      <group ref={pieceA} position={polar(TABLE_A.yaw, TABLE_A.r, PIECE_Y)} rotation-y={TABLE_A.yaw}>
        <Workpiece mats={mats} />
      </group>
      <group ref={pieceB} position={polar(TABLE_B.yaw, TABLE_B.r, PIECE_Y)} rotation-y={TABLE_B.yaw} visible={false}>
        <Workpiece mats={mats} />
      </group>

      {/* Inelul de scanare */}
      <group ref={scan} visible={false}>
        <mesh rotation-x={-Math.PI / 2}>
          <ringGeometry args={[1.55, 1.58, 128]} />
          <meshBasicMaterial color={new THREE.Color("#ff2a2a").multiplyScalar(2.5)} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2}>
          <circleGeometry args={[1.55, 128]} />
          <meshBasicMaterial color="#e31b23" transparent opacity={0.07} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
    </>
  );
}

export default function StoryScene({
  progress,
  active,
  animate,
}: {
  progress: MotionValue<number>;
  active: boolean;
  animate: boolean;
}) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      shadows
      dpr={[1, 1.5]}
      camera={{ position: CAMERA[0][1], fov: 30, near: 0.1, far: 60 }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
      }}
    >
      <color attach="background" args={["#0a0b0d"]} />
      <fog attach="fog" args={["#0a0b0d", 10, 24]} />

      <ambientLight intensity={0.35} />
      <directionalLight
        position={[5, 9, 4]}
        intensity={2.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-6, 4, -5]} intensity={0.9} color="#e31b23" />

      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={2} position={[6, 2, 4]} rotation-y={-Math.PI / 3} scale={[3, 6, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[3, 6, 1]} />
        <Lightformer form="rect" intensity={0.7} color="#e31b23" position={[0, 1.5, -7]} scale={[10, 1, 1]} />
      </Environment>

      <Director progress={progress} animate={animate} />

      {/* Podea lucioasă + grilă */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <MeshReflectorMaterial
          blur={[300, 80]}
          resolution={512}
          mixBlur={1}
          mixStrength={18}
          roughness={0.9}
          depthScale={1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#0d0e11"
          metalness={0.6}
        />
      </mesh>
      <Grid
        position={[0, 0.002, 0]}
        args={[30, 30]}
        cellSize={0.5}
        cellThickness={0.5}
        cellColor="#22252b"
        sectionSize={2.5}
        sectionThickness={0.9}
        sectionColor="#3a1517"
        fadeDistance={16}
        fadeStrength={1.4}
        infiniteGrid
      />

      <EffectComposer multisampling={4}>
        <Bloom luminanceThreshold={1} mipmapBlur intensity={0.7} />
        <Noise opacity={0.035} premultiply />
        <Vignette offset={0.25} darkness={0.75} />
      </EffectComposer>
    </Canvas>
  );
}
