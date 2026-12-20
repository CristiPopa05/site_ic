"use client";

/**
 * Robot real: Mitsubishi Electric MELFA RV-7FRL.
 * Geometria vine din repo-ul oficial Mitsubishi Electric `melfa_ros2_driver`
 * (Apache-2.0, vezi public/models/LICENSE-melfa_ros2_driver.txt), convertită
 * din STL în GLB comprimat (public/models/rv7frl.glb). Lanțul de articulații
 * respectă fișierul URDF oficial (rv7frl.urdf). Unitățile modelului sunt metri,
 * axa Z în sus. Scalăm robotul ×S ca să se potrivească în scenă.
 */

import { useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { Part, WORKPIECE, type RobotApi, type RobotMaterials, type RobotPose } from "./industrial-robot";

export const MODEL_URL = "/models/rv7frl.glb";
export const S = 2.6; // scara robotului în scenă

// Din rv7frl.urdf (metri)
const J2_Z = 0.4; // bază → umăr (J2)
const L_UPPER = 0.435; // J2 → J3
const FORE_OFFSET_X = -0.05; // J3 → J4 (decalajul antebrațului)
const FORE_LEN = 0.47; // J4 → J5
const FLANGE = 0.085; // J5 → flanșă (J6)
const GRIP_TCP = 0.09; // flanșă → centrul degetelor (cleștele nostru)

// Pentru IK, în unități de scenă
const SH = J2_Z * S;
const L1 = L_UPPER * S;
const L2 = Math.hypot(FORE_OFFSET_X, FORE_LEN) * S; // J3 → J5, linie dreaptă
const DELTA = Math.atan2(FORE_OFFSET_X, FORE_LEN); // unghiul acestei linii față de axa J3
export const TOOL = (FLANGE + GRIP_TCP) * S;

/**
 * IK plan (cot sus). Unghiurile sunt față de verticală, pozitive spre înainte,
 * exact convenția din URDF (rotație în jurul lui Y).
 */
export function solveMelfa(p: RobotPose) {
  const wx = p.r - TOOL * Math.sin(p.a);
  const wz = p.h - TOOL * Math.cos(p.a);
  const dx = wx;
  const dz = wz - SH;
  const d = Math.min(Math.hypot(dx, dz), L1 + L2 - 1e-3);
  const c = (d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2);
  const e = Math.acos(Math.min(1, Math.max(-1, c)));
  const j2 = Math.atan2(dx, dz) - Math.atan2(L2 * Math.sin(e), L1 + L2 * Math.cos(e));
  const j3 = e - DELTA;
  const j5 = p.a - j2 - j3;
  return { j2, j3, j5 };
}

export function applyMelfaPose(api: RobotApi, p: RobotPose) {
  const { j2, j3, j5 } = solveMelfa(p);
  api.j1!.rotation.z = p.yaw;
  api.j2!.rotation.y = j2;
  api.j3!.rotation.y = j3;
  api.j4!.rotation.z = p.j4;
  api.j5!.rotation.y = j5;
  api.j6!.rotation.z = p.j6;
  const fx = WORKPIECE / 2 / S + 0.007 + (1 - p.g) * 0.025;
  api.fingerL!.position.x = -fx;
  api.fingerR!.position.x = fx;
}

/** Scoate geometria unei piese din GLB: decuantizează, aplică transformarea nodului, normale cu muchii. */
function extract(root: THREE.Object3D, name: string) {
  const mesh = root.getObjectByName(name) as THREE.Mesh | undefined;
  if (!mesh?.geometry) throw new Error(`Piesa „${name}” lipsește din ${MODEL_URL}`);
  mesh.updateMatrix();
  const src = mesh.geometry.getAttribute("position");
  const arr = new Float32Array(src.count * 3);
  for (let i = 0; i < src.count; i++) {
    arr[i * 3] = src.getX(i);
    arr[i * 3 + 1] = src.getY(i);
    arr[i * 3 + 2] = src.getZ(i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  if (mesh.geometry.index) g.setIndex(mesh.geometry.index.clone());
  g.applyMatrix4(mesh.matrix);
  return toCreasedNormals(g, Math.PI / 5);
}

const LINKS = ["base", "shoulder", "upper_arm", "elbow", "forearm", "wrist", "hand_flange"] as const;

export function MelfaRobot({
  api,
  mats,
  workpiece,
}: {
  api: React.RefObject<RobotApi>;
  mats: RobotMaterials;
  workpiece: React.ReactNode;
}) {
  const { scene } = useGLTF(MODEL_URL);
  const geo = useMemo(() => Object.fromEntries(LINKS.map((n) => [n, extract(scene, n)])) as Record<(typeof LINKS)[number], THREE.BufferGeometry>, [scene]);
  const grip = useMemo(
    () => ({
      body: new THREE.BoxGeometry(0.11, 0.045, 0.05),
      finger: new THREE.BoxGeometry(0.014, 0.04, 0.06),
      led: new THREE.TorusGeometry(0.041, 0.003, 8, 48),
    }),
    [],
  );
  const set = <K extends keyof RobotApi>(k: K) => (el: RobotApi[K]) => {
    api.current[k] = el;
  };
  const { line, lineRed } = mats;
  const t = 30; // prag pentru liniile de contur (grade)

  return (
    // URDF are Z în sus → rotim ca Z să devină Y-ul scenei.
    <group rotation-x={-Math.PI / 2} scale={S}>
      <Part geo={geo.base} mat={mats.paint} line={line} threshold={t} />
      <group ref={set("j1")}>
        <Part geo={geo.shoulder} mat={mats.paint} line={line} threshold={t} />
        <group ref={set("j2")} position={[0, 0, J2_Z]}>
          <Part geo={geo.upper_arm} mat={mats.paint} line={line} threshold={t} />
          <group ref={set("j3")} position={[0, 0, L_UPPER]}>
            <Part geo={geo.elbow} mat={mats.paint} line={line} threshold={t} />
            <group ref={set("j4")} position={[FORE_OFFSET_X, 0, 0]}>
              <Part geo={geo.forearm} mat={mats.paint} line={line} threshold={t} />
              <group ref={set("j5")} position={[0, 0, FORE_LEN]}>
                <Part geo={geo.wrist} mat={mats.paint} line={line} threshold={t} />
                <group ref={set("j6")} position={[0, 0, FLANGE]}>
                  <Part geo={geo.hand_flange} mat={mats.alu} line={line} threshold={t} />
                  {/* Inel LED + clește (al nostru, montat pe flanșa robotului) */}
                  <mesh geometry={grip.led} material={mats.led} position={[0, 0, -0.012]} />
                  <Part geo={grip.body} mat={mats.graphite} line={line} position={[0, 0, 0.0225]} />
                  <group ref={set("fingerL")} position={[-0.05, 0, 0.075]}>
                    <Part geo={grip.finger} mat={mats.red} line={lineRed} />
                  </group>
                  <group ref={set("fingerR")} position={[0.05, 0, 0.075]}>
                    <Part geo={grip.finger} mat={mats.red} line={lineRed} />
                  </group>
                  <group ref={set("carried")} position={[0, 0, GRIP_TCP]} scale={1 / S} visible={false}>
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

useGLTF.preload(MODEL_URL);
