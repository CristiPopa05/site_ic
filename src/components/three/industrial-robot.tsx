"use client";

/**
 * Robot industrial cu 6 axe, construit procedural (fără model descărcat).
 * Fiecare piesă are două straturi:
 *   - solid (vopsea, metal, cauciuc) – vizibil SUB planul de scanare;
 *   - contur (linii de schemă tehnică) – vizibil DEASUPRA planului.
 * Mutând planul în sus, robotul trece din „schemă” în „real”.
 *
 * Când avem un model 3D real (ex. Mitsubishi RV), îl putem pune în locul pieselor
 * de aici păstrând aceleași articulații (j1…j6).
 */

import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { ThreeElements } from "@react-three/fiber";

// ── Dimensiuni (unități ≈ metri) ────────────────────────────────────────────
export const BASE_H = 0.34; // înălțimea bazei fixe
export const SHOULDER = { x: 0.18, y: 0.95 }; // axa J2 în cadrul J1
export const L_UPPER = 1.25; // J2 → J3
export const L_FORE = 1.1; // J3 → J5
export const J4_AT = 0.45; // unde începe partea care se rotește (J4)
export const J6_AT = 0.17; // J5 → flanșă
export const TOOL = 0.41; // J5 → centrul degetelor
export const WORKPIECE = 0.24; // latura piesei prinse

export type RobotApi = {
  j1: THREE.Group | null;
  j2: THREE.Group | null;
  j3: THREE.Group | null;
  j4: THREE.Group | null;
  j5: THREE.Group | null;
  j6: THREE.Group | null;
  fingerL: THREE.Group | null;
  fingerR: THREE.Group | null;
  carried: THREE.Group | null;
};

export type RobotPose = {
  yaw: number; // J1
  r: number; // distanța radială a vârfului sculei față de axa J1
  h: number; // înălțimea vârfului sculei (lume)
  a: number; // direcția sculei față de verticală (π = în jos, π/2 = orizontal)
  j4: number;
  j6: number;
  g: number; // clește: 0 deschis, 1 închis
};

/** Cinematică inversă plană: din poziția sculei → unghiurile J2, J3, J5 (cot sus). */
export function solveIK(p: RobotPose) {
  const wx = p.r - TOOL * Math.sin(p.a);
  const wy = p.h - TOOL * Math.cos(p.a);
  const dx = wx - SHOULDER.x;
  const dy = wy - (BASE_H + SHOULDER.y);
  const d = Math.min(Math.hypot(dx, dy), L_UPPER + L_FORE - 1e-3);
  const c = (d * d - L_UPPER ** 2 - L_FORE ** 2) / (2 * L_UPPER * L_FORE);
  const elbow = Math.acos(Math.min(1, Math.max(-1, c)));
  const shoulder = Math.atan2(dx, dy) - Math.atan2(L_FORE * Math.sin(elbow), L_UPPER + L_FORE * Math.cos(elbow));
  return { j2: shoulder, j3: elbow, j5: p.a - shoulder - elbow };
}

export function applyPose(api: RobotApi, p: RobotPose) {
  const { j2, j3, j5 } = solveIK(p);
  api.j1!.rotation.y = p.yaw;
  api.j2!.rotation.z = -j2;
  api.j3!.rotation.z = -j3;
  api.j4!.rotation.y = p.j4;
  api.j5!.rotation.z = -j5;
  api.j6!.rotation.y = p.j6;
  const fx = WORKPIECE / 2 + 0.018 + (1 - p.g) * 0.06;
  api.fingerL!.position.x = -fx;
  api.fingerR!.position.x = fx;
}

// ── Materiale ───────────────────────────────────────────────────────────────
export function useRobotMaterials(solidPlane: THREE.Plane, linePlane: THREE.Plane) {
  return useMemo(() => {
    const clip = { clippingPlanes: [solidPlane], clipShadows: true };
    return {
      paint: new THREE.MeshPhysicalMaterial({
        color: "#eef0f3",
        roughness: 0.36,
        metalness: 0.05,
        clearcoat: 0.6,
        clearcoatRoughness: 0.22,
        ...clip,
      }),
      red: new THREE.MeshPhysicalMaterial({ color: "#e31b23", roughness: 0.32, clearcoat: 0.7, ...clip }),
      graphite: new THREE.MeshStandardMaterial({ color: "#2a2d33", metalness: 0.55, roughness: 0.42, ...clip }),
      alu: new THREE.MeshStandardMaterial({ color: "#a6acb4", metalness: 1, roughness: 0.26, ...clip }),
      rubber: new THREE.MeshStandardMaterial({ color: "#0c0d0f", roughness: 0.9, ...clip }),
      led: new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff2a2a").multiplyScalar(3), toneMapped: false, ...clip }),
      line: new THREE.LineBasicMaterial({ color: "#d2d4d9", transparent: true, opacity: 0.55, clippingPlanes: [linePlane] }),
      lineRed: new THREE.LineBasicMaterial({ color: "#e31b23", transparent: true, opacity: 0.9, clippingPlanes: [linePlane] }),
    };
  }, [solidPlane, linePlane]);
}

export type RobotMaterials = ReturnType<typeof useRobotMaterials>;

// ── Piesă: solid + contur ───────────────────────────────────────────────────
export function Part({
  geo,
  mat,
  line,
  edges = true,
  threshold = 15,
  ...props
}: {
  geo: THREE.BufferGeometry;
  mat: THREE.Material;
  line?: THREE.LineBasicMaterial;
  edges?: boolean;
  threshold?: number;
} & ThreeElements["group"]) {
  const edgeGeo = useMemo(() => (edges ? new THREE.EdgesGeometry(geo, threshold) : null), [geo, edges, threshold]);
  return (
    <group {...props}>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      {edgeGeo && line && <lineSegments geometry={edgeGeo} material={line} />}
    </group>
  );
}

// ── Geometrii ───────────────────────────────────────────────────────────────
const lathe = (pts: [number, number][], seg = 64) =>
  new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

/** Cilindru culcat pe axa Z (carcase de motor). */
const cylZ = (r: number, len: number, seg = 48) => {
  const g = new THREE.CylinderGeometry(r, r, len, seg);
  g.rotateX(Math.PI / 2);
  return g;
};

/** Braț turnat: două capete rotunjite unite, extrudat cu teșitură. */
function castLink(len: number, r0: number, r1: number, depth: number) {
  const s = new THREE.Shape();
  s.moveTo(-r0, 0);
  s.lineTo(-r1, len);
  s.absarc(0, len, r1, Math.PI, 0, true);
  s.lineTo(r0, 0);
  s.absarc(0, 0, r0, 0, Math.PI, true);
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 5,
    curveSegments: 40,
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

const tube = (pts: [number, number, number][], r: number) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 48, r, 12, false);

function useGeometries() {
  return useMemo(
    () => ({
      base: lathe([[0, 0], [0.78, 0], [0.78, 0.05], [0.74, 0.09], [0.64, 0.11], [0.6, 0.3], [0.54, 0.34], [0, 0.34]]),
      bolt: new THREE.CylinderGeometry(0.028, 0.028, 0.03, 12),
      turret: lathe([[0, 0], [0.56, 0], [0.56, 0.05], [0.52, 0.09], [0.47, 0.42], [0.43, 0.48], [0, 0.48]]),
      band: (r: number, h: number) => new THREE.CylinderGeometry(r, r, h, 64, 1, true),
      pedestal: new RoundedBoxGeometry(0.62, 0.66, 0.74, 5, 0.09),
      j2Housing: cylZ(0.3, 0.82),
      j2Cap: cylZ(0.325, 0.06),
      j2Ring: cylZ(0.33, 0.025),
      upper: castLink(L_UPPER, 0.26, 0.19, 0.26),
      panel: new RoundedBoxGeometry(0.16, 0.56, 0.012, 3, 0.005),
      elbowHousing: cylZ(0.22, 0.58),
      elbowCap: cylZ(0.235, 0.05),
      elbowCast: new RoundedBoxGeometry(0.44, 0.6, 0.38, 5, 0.1),
      j4Motor: new THREE.CylinderGeometry(0.13, 0.13, 0.36, 40),
      j4MotorCap: new THREE.CylinderGeometry(0.115, 0.13, 0.05, 40),
      foreRoot: lathe([[0, 0.24], [0.2, 0.24], [0.19, 0.3], [0.18, J4_AT], [0, J4_AT]]),
      foreTube: lathe([[0, 0], [0.17, 0], [0.17, 0.04], [0.15, 0.1], [0.125, L_FORE - J4_AT - 0.14], [0, L_FORE - J4_AT - 0.14]]),
      ring: (r: number) => new THREE.CylinderGeometry(r, r, 0.025, 48),
      forkPlate: new RoundedBoxGeometry(0.17, 0.26, 0.05, 3, 0.02),
      forkBridge: new RoundedBoxGeometry(0.22, 0.08, 0.3, 3, 0.02),
      wristHub: cylZ(0.1, 0.2),
      neck: new THREE.CylinderGeometry(0.075, 0.09, 0.14, 40),
      flange: new THREE.CylinderGeometry(0.09, 0.09, 0.025, 40),
      gripBody: new RoundedBoxGeometry(0.3, 0.1, 0.13, 3, 0.02),
      finger: new RoundedBoxGeometry(0.035, 0.16, 0.09, 2, 0.01),
      led: new THREE.TorusGeometry(0.1, 0.008, 8, 48),
      cableUpper: tube([[-0.2, -0.1, 0.21], [-0.32, 0.45, 0.23], [-0.27, 0.95, 0.21], [-0.12, 1.32, 0.17]], 0.026),
      cableFore: tube([[-0.18, -0.12, 0.2], [-0.23, 0.12, 0.21], [-0.2, 0.34, 0.17], [-0.12, 0.44, 0.13]], 0.022),
    }),
    [],
  );
}

// ── Robotul ─────────────────────────────────────────────────────────────────
export function IndustrialRobot({
  api,
  mats,
  workpiece,
}: {
  api: React.RefObject<RobotApi>;
  mats: RobotMaterials;
  workpiece: React.ReactNode;
}) {
  const g = useGeometries();
  const set = <K extends keyof RobotApi>(k: K) => (el: RobotApi[K]) => {
    api.current[k] = el;
  };
  const bands = useMemo(() => ({ turret: g.band(0.565, 0.03), fore: g.ring(0.172) }), [g]);
  const { line, lineRed } = mats;

  return (
    <group>
      {/* Bază fixă + șuruburi */}
      <Part geo={g.base} mat={mats.graphite} line={line} />
      {Array.from({ length: 12 }, (_, i) => {
        const t = (i / 12) * Math.PI * 2;
        return <Part key={i} geo={g.bolt} mat={mats.alu} edges={false} position={[Math.cos(t) * 0.7, 0.115, Math.sin(t) * 0.7]} />;
      })}

      {/* J1 – rotire pe verticală */}
      <group ref={set("j1")} position={[0, BASE_H, 0]}>
        <Part geo={g.turret} mat={mats.paint} line={line} />
        <Part geo={bands.turret} mat={mats.red} line={lineRed} position={[0, 0.03, 0]} />
        <Part geo={g.pedestal} mat={mats.paint} line={line} position={[0.08, 0.62, 0]} />

        {/* Carcasa motorului J2 */}
        <group position={[SHOULDER.x, SHOULDER.y, 0]}>
          <Part geo={g.j2Housing} mat={mats.graphite} line={line} />
          {[-1, 1].map((s) => (
            <group key={s}>
              <Part geo={g.j2Cap} mat={mats.paint} line={line} position={[0, 0, s * 0.43]} />
              <Part geo={g.j2Ring} mat={mats.red} line={lineRed} position={[0, 0, s * 0.39]} />
            </group>
          ))}
        </group>

        {/* J2 – umăr */}
        <group ref={set("j2")} position={[SHOULDER.x, SHOULDER.y, 0]}>
          <Part geo={g.upper} mat={mats.paint} line={line} />
          {[-1, 1].map((s) => (
            <Part key={s} geo={g.panel} mat={mats.red} line={lineRed} position={[0, L_UPPER * 0.5, s * 0.176]} />
          ))}
          <Part geo={g.cableUpper} mat={mats.rubber} edges={false} />

          <group position={[0, L_UPPER, 0]}>
            <Part geo={g.elbowHousing} mat={mats.graphite} line={line} />
            {[-1, 1].map((s) => (
              <Part key={s} geo={g.elbowCap} mat={mats.paint} line={line} position={[0, 0, s * 0.3]} />
            ))}
          </group>

          {/* J3 – cot */}
          <group ref={set("j3")} position={[0, L_UPPER, 0]}>
            <Part geo={g.elbowCast} mat={mats.paint} line={line} position={[0, 0.06, 0]} />
            <Part geo={g.j4Motor} mat={mats.graphite} line={line} position={[0, -0.36, 0]} />
            <Part geo={g.j4MotorCap} mat={mats.alu} line={line} position={[0, -0.56, 0]} rotation-x={Math.PI} />
            <Part geo={g.foreRoot} mat={mats.paint} line={line} />
            <Part geo={g.cableFore} mat={mats.rubber} edges={false} />

            {/* J4 – rotația antebrațului */}
            <group ref={set("j4")} position={[0, J4_AT, 0]}>
              <Part geo={g.foreTube} mat={mats.paint} line={line} />
              <Part geo={bands.fore} mat={mats.red} line={lineRed} position={[0, 0.06, 0]} />
              {[-1, 1].map((s) => (
                <Part key={s} geo={g.forkPlate} mat={mats.paint} line={line} position={[0, L_FORE - J4_AT - 0.05, s * 0.125]} />
              ))}
              <Part geo={g.forkBridge} mat={mats.graphite} line={line} position={[0, L_FORE - J4_AT - 0.17, 0]} />

              {/* J5 – încheietura */}
              <group ref={set("j5")} position={[0, L_FORE - J4_AT, 0]}>
                <Part geo={g.wristHub} mat={mats.graphite} line={line} />
                <Part geo={g.neck} mat={mats.paint} line={line} position={[0, 0.08, 0]} />
                <mesh geometry={g.led} material={mats.led} position={[0, 0.13, 0]} rotation-x={Math.PI / 2} />

                {/* J6 – flanșa + clește */}
                <group ref={set("j6")} position={[0, J6_AT, 0]}>
                  <Part geo={g.flange} mat={mats.alu} line={line} />
                  <Part geo={g.gripBody} mat={mats.graphite} line={line} position={[0, 0.065, 0]} />
                  <group ref={set("fingerL")} position={[-0.15, 0.19, 0]}>
                    <Part geo={g.finger} mat={mats.red} line={lineRed} />
                  </group>
                  <group ref={set("fingerR")} position={[0.15, 0.19, 0]}>
                    <Part geo={g.finger} mat={mats.red} line={lineRed} />
                  </group>
                  <group ref={set("carried")} position={[0, TOOL - J6_AT, 0]} visible={false}>
                    {workpiece}
                  </group>
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
