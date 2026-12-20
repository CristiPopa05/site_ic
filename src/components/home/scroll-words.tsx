"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Eyebrow } from "@/components/sections";

const TEXT =
  "Imaginați-vă linia de producție ca un singur sistem inteligent: automate, interfețe, acționări și roboți care lucrează împreună, programați și integrați de aceeași echipă.";
const HIGHLIGHT = new Set(["singur", "sistem", "inteligent", "aceeași", "echipă"]);

function Word({ progress, range, children }: { progress: MotionValue<number>; range: [number, number]; children: string }) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  const bare = children.replace(/[.,:;]/g, "");
  return (
    <motion.span style={{ opacity }} className={HIGHLIGHT.has(bare) ? "text-accent" : undefined}>
      {children}{" "}
    </motion.span>
  );
}

/** Secțiune albă: textul se „aprinde” cuvânt cu cuvânt pe măsură ce derulezi. */
export function ScrollWords() {
  const section = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  // Fundalul trece din negru în alb la intrare și înapoi în negru la ieșire.
  const { scrollYProgress: pass } = useScroll({ target: section, offset: ["start end", "end start"] });
  const background = useTransform(pass, [0.05, 0.3, 0.88, 1], ["#0a0b0d", "#f1f2f4", "#f1f2f4", "#0a0b0d"]);
  const { scrollYProgress } = useScroll({ target: textRef, offset: ["start 0.8", "end 0.45"] });
  const words = TEXT.split(" ");

  return (
    <motion.section ref={section} style={{ backgroundColor: background }} className="relative py-40 text-[#0a0b0d] sm:py-56">
      <div className="mx-auto max-w-6xl px-6">
        <Eyebrow>Viziune</Eyebrow>
        <p ref={textRef} className="mt-8 max-w-5xl text-3xl leading-[1.18] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
          {words.map((w, i) => (
            <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
              {w}
            </Word>
          ))}
        </p>
      </div>
    </motion.section>
  );
}
