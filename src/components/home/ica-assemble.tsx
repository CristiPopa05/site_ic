"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { LOGO_A, LOGO_C, RED, SILVER } from "@/components/logo";
import { site } from "@/lib/site";

/** O literă care pleacă împrăștiată și ajunge la locul ei din logo. */
function Letter({
  progress,
  from,
  children,
}: {
  progress: MotionValue<number>;
  from: { x: number; y: number; r: number };
  children: React.ReactNode;
}) {
  const x = useTransform(progress, [0, 0.6], [from.x, 0]);
  const y = useTransform(progress, [0, 0.6], [from.y, 0]);
  const rotate = useTransform(progress, [0, 0.6], [from.r, 0]);
  const opacity = useTransform(progress, [0, 0.3], [0.35, 1]);
  return (
    <motion.g style={{ x, y, rotate, opacity, transformBox: "fill-box", transformOrigin: "center" }}>{children}</motion.g>
  );
}

/** Literele I-C-A se adună din colțuri în logo, apoi apare linia roșu-alb-roșu. */
export function IcaAssemble() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const line = useTransform(p, [0.6, 0.8], [0, 1]);
  const textOpacity = useTransform(p, [0.7, 0.85], [0, 1]);
  const textY = useTransform(p, [0.7, 0.85], [24, 0]);

  return (
    <section ref={ref} className="relative h-[260vh]">
      <div className="sticky top-0 flex h-svh flex-col items-center justify-center overflow-hidden px-6">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <svg viewBox="-20 -20 516 234" className="relative w-full max-w-3xl overflow-visible" role="img" aria-label="ICA">
          <Letter progress={p} from={{ x: -260, y: -150, r: -35 }}>
            <rect width="40" height="160" rx="2" fill={SILVER} />
          </Letter>
          <Letter progress={p} from={{ x: 30, y: 210, r: 22 }}>
            <path d={LOGO_C} fill={RED} />
          </Letter>
          <Letter progress={p} from={{ x: 280, y: -130, r: 45 }}>
            <path d={LOGO_A} fill={SILVER} stroke={SILVER} strokeWidth="4" strokeLinejoin="round" fillRule="evenodd" />
          </Letter>
          <motion.g style={{ scaleX: line, transformBox: "fill-box", transformOrigin: "center" }}>
            <rect y="186" width="156" height="5" fill={RED} />
            <rect x="156" y="186" width="162" height="5" fill={SILVER} />
            <rect x="318" y="186" width="156" height="5" fill={RED} />
          </motion.g>
        </svg>
        <motion.div style={{ opacity: textOpacity, y: textY }} className="relative mt-10 text-center">
          <p className="text-sm font-medium tracking-[0.18em] text-signal uppercase sm:text-base">{site.tagline}</p>
          <p className="mt-3 text-muted">
            {site.legalName} · Sibiu · din {site.since}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
