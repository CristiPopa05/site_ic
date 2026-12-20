import { RobotStory } from "@/components/home/robot-story";
import { ScrollWords } from "@/components/home/scroll-words";
import { IcaAssemble } from "@/components/home/ica-assemble";
import { Counter, Marquee, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { CtaBanner, SectionHeading } from "@/components/sections";
import { brands, equipment, site } from "@/lib/site";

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
      {/* Povestea 3D: schemă → robot real → serviciile */}
      <RobotStory />

      {/* Secțiunea albă cu text care se aprinde */}
      <ScrollWords />

      {/* Literele ICA se adună în logo */}
      <IcaAssemble />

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

      {/* BRANDURI */}
      <section className="border-b border-line py-14">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <p className="text-center font-mono text-xs tracking-[0.2em] text-muted uppercase">Lucrăm cu echipamente de la</p>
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
