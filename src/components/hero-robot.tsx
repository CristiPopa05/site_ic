"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

// Three.js se încarcă doar în browser și abia după ce restul paginii e gata.
const RobotArmScene = dynamic(() => import("./three/robot-arm-scene"), { ssr: false });

export function HeroRobot({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  // Oprește randarea când hero-ul nu se mai vede (economie de baterie / GPU).
  const inView = useInView(ref, { margin: "120px" });
  const reduce = useReducedMotion();

  return (
    <motion.div
      ref={ref}
      aria-hidden
      className={className}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.4, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <RobotArmScene active={inView} animate={!reduce} />
    </motion.div>
  );
}
