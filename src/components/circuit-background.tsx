"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";

/** Trasee de circuit desenate, cu un spot de lumină care urmărește mouse-ul. */
const traces = [
  "M0 120 H220 L260 160 H520 L560 120 H900",
  "M0 300 H140 L180 260 H420 L470 310 H760 L800 270 H1200",
  "M1200 80 H980 L940 120 H700 L660 80 H520",
  "M1200 420 H1020 L980 380 H760 L720 420 H480 L440 460 H0",
  "M300 0 V90 L340 130 V240",
  "M860 520 V400 L900 360 V200 L940 160 V0",
  "M620 520 V470 L580 430 V360",
];

const nodes = [
  [220, 120], [520, 160], [900, 120], [420, 260], [760, 310], [980, 120],
  [720, 420], [340, 240], [900, 360], [580, 360], [140, 300], [1020, 420],
];

export function CircuitBackground() {
  const mx = useMotionValue(600);
  const my = useMotionValue(200);
  const sx = useSpring(mx, { stiffness: 80, damping: 20 });
  const sy = useSpring(my, { stiffness: 80, damping: 20 });
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${sx}px ${sy}px, rgb(255 122 26 / 0.13), transparent 70%)`;

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
    >
      <div className="bg-grid mask-fade-b absolute inset-0" />
      <motion.div className="absolute inset-0" style={{ background: spotlight }} />

      <svg
        className="mask-fade-b absolute inset-0 h-full w-full"
        viewBox="0 0 1200 520"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <defs>
          <linearGradient id="trace" x1="0" x2="1">
            <stop offset="0%" stopColor="#38e1ff" stopOpacity="0" />
            <stop offset="50%" stopColor="#38e1ff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ff7a1a" stopOpacity="0" />
          </linearGradient>
        </defs>

        {traces.map((d, i) => (
          <g key={d}>
            <motion.path
              d={d}
              fill="none"
              stroke="rgb(255 255 255 / 0.09)"
              strokeWidth="1.2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.2, delay: 0.2 + i * 0.12, ease: "easeInOut" }}
            />
            {/* Puls de „semnal” care aleargă pe traseu. */}
            <motion.path
              d={d}
              fill="none"
              stroke="url(#trace)"
              strokeWidth="1.6"
              strokeLinecap="round"
              initial={{ pathLength: 0.12, pathOffset: 0, opacity: 0 }}
              animate={{ pathOffset: [0, 1], opacity: [0, 1, 1, 0] }}
              transition={{
                duration: 3.2 + (i % 3),
                delay: 2 + i * 0.6,
                repeat: Infinity,
                repeatDelay: 2.5 + (i % 4),
                ease: "easeInOut",
              }}
            />
          </g>
        ))}

        {nodes.map(([cx, cy], i) => (
          <motion.circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="3"
            fill="#0d1117"
            stroke={i % 3 === 0 ? "#ff7a1a" : "#38e1ff"}
            strokeWidth="1.4"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: [0, 1, 0.5, 1] }}
            transition={{ delay: 1.2 + i * 0.08, duration: 1.2 }}
          />
        ))}
      </svg>
    </div>
  );
}
