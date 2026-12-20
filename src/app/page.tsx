import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CircuitBackground } from "@/components/circuit-background";
import { HeroRobot } from "@/components/hero-robot";
import { Counter, Marquee, Reveal, Stagger, StaggerItem, TiltCard, WordsReveal } from "@/components/motion";
import { CtaBanner, SectionHeading } from "@/components/sections";
import { icons } from "@/components/icons";
import { brands, equipment, services, site } from "@/lib/site";

/** Anii de experiență, calculați la build. */
async function getYears() {
  "use cache";
  return new Date().getFullYear() - site.since;
}

const steps = [
  { n: "01", title: "Analiză", text: "Vedem procesul, utilajele și ce vreți să obțineți." },
  { n: "02", title: "Proiectare", text: "Alegem echipamentele și arhitectura sistemului." },
  { n: "03", title: "Programare și integrare", text: "Programăm PLC-urile și HMI-urile și legăm totul." },
  { n: "04", title: "Punere în funcțiune", text: "Testăm pe linie, instruim operatorii, rămânem alături." },
];

export default async function Home() {
  const stats = [
    { value: site.since, label: "Pe piață din", plain: true },
    { value: await getYears(), suffix: "+", label: "Ani de experiență" },
    { value: equipment.length, label: "Categorii de echipamente" },
    { value: 5, suffix: "+", label: "Branduri de PLC programate" },
  ];

  return (
    <>
      {/* HERO */}
      <section className="relative flex min-h-[92svh] items-center overflow-hidden pt-28 pb-16">
        <CircuitBackground />
        <div className="pointer-events-none relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-4 px-6 lg:grid-cols-[1.05fr_1fr]">
          <div className="relative z-10">
            <Reveal y={10}>
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1.5 font-mono text-xs text-muted backdrop-blur">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
                </span>
                Sibiu · din {site.since}
              </span>
            </Reveal>

            <h1 className="mt-7 max-w-3xl text-5xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-6xl xl:text-7xl">
              <WordsReveal
                text="Integrare și consultanță în automatizări industriale"
                highlight={["automatizări", "industriale"]}
                delay={0.15}
              />
            </h1>

            <Reveal delay={0.7}>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">{site.slogan}</p>
            </Reveal>

            <Reveal delay={0.85}>
              <div className="pointer-events-auto mt-10 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="group inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 font-medium text-white transition hover:bg-accent-soft"
                >
                  Cere o ofertă
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/servicii"
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface/60 px-6 py-3.5 font-medium backdrop-blur transition hover:border-white/20"
                >
                  Vezi serviciile
                </Link>
              </div>
            </Reveal>
          </div>

          <HeroRobot className="relative -mx-6 h-[380px] [mask-image:radial-gradient(ellipse_60%_55%_at_50%_50%,black_55%,transparent)] sm:h-[460px] lg:mx-0 lg:-mr-28 lg:h-[680px]" />
        </div>
      </section>

      {/* CIFRE */}
      <section className="border-y border-line bg-surface/40">
        <Stagger className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-line md:grid-cols-4">
          {stats.map((s) => (
            <StaggerItem key={s.label} className="bg-bg px-6 py-10">
              <div className="font-mono text-4xl font-semibold tracking-tight sm:text-5xl">
                {s.plain ? s.value : <Counter to={s.value} suffix={s.suffix} />}
              </div>
              <div className="mt-2 text-sm text-muted">{s.label}</div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* SERVICII */}
      <section className="mx-auto max-w-6xl px-6 py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Ce facem"
            title="De la un singur PLC la o linie întreagă de producție"
            intro="Vindem echipamentele, le programăm și le integrăm. Un singur partener pentru tot proiectul."
          />
          <Reveal>
            <Link href="/servicii" className="group inline-flex items-center gap-1.5 text-sm text-accent">
              Toate serviciile
              <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </Reveal>
        </div>

        <Stagger className="mt-14 grid gap-5 sm:grid-cols-2">
          {services.map((s) => {
            const Icon = icons[s.icon];
            return (
              <StaggerItem key={s.slug}>
                <TiltCard className="h-full rounded-2xl border border-line bg-surface p-7 transition-colors hover:border-white/15">
                  <div className="relative [transform:translateZ(30px)]">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface-2 text-accent">
                      <Icon size={20} />
                    </div>
                    <h3 className="mt-6 text-xl font-semibold tracking-tight">{s.title}</h3>
                    <p className="mt-2 leading-relaxed text-muted">{s.short}</p>
                  </div>
                </TiltCard>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      {/* BRANDURI */}
      <section className="border-y border-line py-14">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <p className="text-center font-mono text-xs uppercase tracking-[0.2em] text-muted">
              Lucrăm cu echipamente de la
            </p>
          </Reveal>
        </div>
        <div className="mt-8">
          <Marquee duration={28}>
            {brands.map((b) => (
              <span key={b} className="text-2xl font-semibold whitespace-nowrap text-fg/40 sm:text-3xl">
                {b}
              </span>
            ))}
          </Marquee>
        </div>
      </section>

      {/* PROCES */}
      <section className="mx-auto max-w-6xl px-6 py-28">
        <SectionHeading eyebrow="Cum lucrăm" title="Patru pași, un singur interlocutor" />
        <Stagger className="relative mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
          {steps.map((step) => (
            <StaggerItem key={step.n} className="group bg-bg p-7 transition-colors hover:bg-surface">
              <span className="font-mono text-sm text-accent">{step.n}</span>
              <h3 className="mt-8 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <CtaBanner />
    </>
  );
}
