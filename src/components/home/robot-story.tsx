"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { WordsReveal } from "@/components/motion";
import { services, site } from "@/lib/site";

const StoryScene = dynamic(() => import("@/components/three/story-scene"), { ssr: false });

/** Intervalele (din progresul secțiunii) în care apare fiecare serviciu. */
const SERVICE_RANGES: [number, number, number, number][] = [
  [0.34, 0.38, 0.47, 0.5],
  [0.5, 0.53, 0.6, 0.63],
  [0.63, 0.66, 0.72, 0.75],
  [0.75, 0.78, 0.86, 0.89],
];

function Chapter({
  progress,
  range,
  className,
  children,
}: {
  progress: MotionValue<number>;
  range: [number, number, number, number];
  className?: string;
  children: React.ReactNode;
}) {
  const opacity = useTransform(progress, range, [0, 1, 1, 0]);
  const y = useTransform(progress, [range[0], range[3]], [48, -48]);
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? "auto" : "none"));
  return (
    <motion.div style={{ opacity, y, pointerEvents }} className={`absolute ${className ?? ""}`}>
      {children}
    </motion.div>
  );
}

export function RobotStory() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smoothed = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  // Doar în dezvoltare: ?story=0.5 fixează povestea în acel punct (pentru verificări vizuale).
  const forced = useMotionValue(-1);
  const progress = useTransform(() => (forced.get() >= 0 ? forced.get() : smoothed.get()));
  const inView = useInView(ref, { margin: "200px" });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const s = new URLSearchParams(window.location.search).get("story");
    if (s !== null) forced.set(Number(s));
  }, [forced]);

  const heroOpacity = useTransform(progress, [0, 0.08, 0.12], [1, 1, 0]);
  const heroY = useTransform(progress, [0, 0.12], [0, -60]);
  const hintOpacity = useTransform(progress, [0, 0.04], [1, 0]);
  const bar = useTransform(progress, [0.32, 0.89], [0, 1]);
  const railOpacity = useTransform(progress, [0.3, 0.34, 0.88, 0.92], [0, 1, 1, 0]);

  return (
    <section ref={ref} className="relative h-[700vh]" aria-label="Ce facem">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="absolute inset-0">
          <StoryScene progress={progress} active={inView} animate={!reduce} />
        </div>
        {/* Umbrire în stânga, ca textul să se citească peste scenă */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-bg/90 via-bg/30 to-transparent max-lg:bg-gradient-to-t max-lg:from-bg max-lg:via-bg/40" />

        <div className="relative mx-auto h-full max-w-6xl px-6">
          {/* 0 · Hero */}
          <motion.div
            style={{ opacity: heroOpacity, y: heroY }}
            className="absolute inset-x-6 bottom-[14svh] lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2"
          >
            <span className="font-mono text-xs tracking-[0.2em] text-signal uppercase">Sibiu · din {site.since}</span>
            <h1 className="mt-5 max-w-2xl text-5xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-6xl xl:text-7xl">
              <WordsReveal
                text="Integrare și consultanță în automatizări industriale"
                highlight={["automatizări", "industriale"]}
                delay={0.2}
              />
            </h1>
            <p className="mt-6 max-w-md text-lg text-muted">{site.slogan}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 font-medium text-white transition hover:bg-accent-soft"
              >
                Cere o ofertă
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/servicii"
                className="inline-flex items-center rounded-xl border border-line bg-surface/60 px-6 py-3.5 font-medium backdrop-blur transition hover:border-white/20"
              >
                Vezi serviciile
              </Link>
            </div>
          </motion.div>

          <motion.div
            style={{ opacity: hintOpacity }}
            className="absolute inset-x-0 bottom-6 flex flex-col items-center gap-2 font-mono text-[11px] tracking-[0.25em] text-muted uppercase"
          >
            Derulează
            <motion.span
              className="block h-8 w-px bg-gradient-to-b from-accent to-transparent"
              animate={{ scaleY: [0.3, 1, 0.3], originY: 0 }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
          </motion.div>

          {/* 1 · De la schemă la producție */}
          <Chapter progress={progress} range={[0.12, 0.16, 0.28, 0.32]} className="inset-x-6 bottom-[14svh] lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2">
            <span className="font-mono text-xs tracking-[0.2em] text-accent uppercase">De la schemă</span>
            <h2 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
              …la producție.
            </h2>
            <p className="mt-5 max-w-md text-lg text-muted">
              Proiectăm sistemul, alegem echipamentele, le programăm și le punem în funcțiune pe linia dumneavoastră.
            </p>
          </Chapter>

          {/* 2 · Serviciile, pe rând */}
          {services.map((s, i) => (
            <Chapter
              key={s.slug}
              progress={progress}
              range={SERVICE_RANGES[i]}
              className="inset-x-6 bottom-[12svh] lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2"
            >
              <span className="font-mono text-sm text-accent">{String(i + 1).padStart(2, "0")} / 04</span>
              <h2 className="mt-4 max-w-lg text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{s.title}</h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{s.body}</p>
              <Link href={`/servicii#${s.slug}`} className="group mt-6 inline-flex items-center gap-1.5 text-sm text-fg/80 hover:text-accent">
                Detalii
                <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </Chapter>
          ))}

          {/* 3 · Final */}
          <Chapter progress={progress} range={[0.89, 0.93, 1.1, 1.2]} className="inset-x-6 bottom-[14svh] lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2">
            <h2 className="max-w-xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
              Un singur partener pentru <span className="text-accent">tot proiectul</span>.
            </h2>
          </Chapter>

          {/* Bara de progres a serviciilor */}
          <motion.div
            style={{ opacity: railOpacity }}
            className="absolute top-1/2 right-6 hidden h-48 w-px -translate-y-1/2 bg-line lg:block"
          >
            <motion.div style={{ scaleY: bar, originY: 0 }} className="absolute inset-0 bg-accent" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
