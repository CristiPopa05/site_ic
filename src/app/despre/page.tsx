import type { Metadata } from "next";
import { Factory, Layers, Users } from "lucide-react";
import { Reveal, Stagger, StaggerItem, TiltCard } from "@/components/motion";
import { CtaBanner, PageHero, SectionHeading } from "@/components/sections";
import { brands, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Despre noi",
  description: `${site.legalName} activează în România din ${site.since}: comercializare echipamente, integrare și programare PLC.`,
};

const values = [
  {
    icon: Users,
    title: "Echipă tânără și eficientă",
    text: `Din ${site.since} lucrăm în noua formulă, cu o echipă care se mișcă repede și duce proiectele la capăt.`,
  },
  {
    icon: Factory,
    title: "Experiență în industrie",
    text: "Avem experiență acumulată în proiecte din diverse arii ale industriei și o punem la dispoziția clienților.",
  },
  {
    icon: Layers,
    title: "Japonez și european",
    text: "Integrăm și programăm PLC-uri de producție atât japoneză, cât și europeană, în același sistem.",
  },
];

// TODO: completează cu repere reale (primul proiect mare, parteneriate, extinderi).
const timeline = [
  { year: String(site.since), text: "I.C. Automatizări pornește în noua formulă, la Sibiu." },
  { year: "Azi", text: "Comercializare echipamente, integrare și programare PLC pentru clienți din industrie." },
];

export default function DesprePage() {
  return (
    <>
      <PageHero
        eyebrow="Despre noi"
        title="Automatizări industriale, din Sibiu, din 2008"
        intro={`${site.legalName} activează în România din anul ${site.since}. Comercializăm echipamente pentru automatizări și le integrăm în liniile de producție ale clienților noștri.`}
      />

      <section className="mx-auto grid max-w-6xl gap-16 px-6 pb-24 md:grid-cols-[1fr_1.1fr]">
        <Reveal>
          <div className="space-y-5 text-lg leading-relaxed text-muted">
            <p>
              Activitatea firmei cuprinde comercializarea de echipamente pentru automatizări:{" "}
              <span className="text-fg">automate programabile (PLC)</span>,{" "}
              <span className="text-fg">interfețe om–mașină (HMI)</span>, surse de tensiune în comutație,
              elemente de servoacționare și altele.
            </p>
            <p>
              Punem la dispoziția clienților experiența acumulată în proiecte din diverse arii ale
              industriei. Executăm integrare și programare de PLC-uri de producție atât japoneză, cât și
              europeană.
            </p>
          </div>
        </Reveal>

        <div className="relative pl-8">
          <div className="absolute top-2 bottom-2 left-[7px] w-px bg-gradient-to-b from-accent via-line to-transparent" />
          <Stagger className="space-y-10">
            {timeline.map((t) => (
              <StaggerItem key={t.year} className="relative">
                <span className="absolute top-1.5 -left-8 h-[15px] w-[15px] rounded-full border-2 border-accent bg-bg" />
                <div className="font-mono text-sm text-accent">{t.year}</div>
                <p className="mt-1.5 text-lg">{t.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="border-t border-line bg-surface/30">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <SectionHeading eyebrow="Ce ne definește" title="De ce să lucrați cu noi" />
          <Stagger className="mt-12 grid gap-5 md:grid-cols-3">
            {values.map((v) => (
              <StaggerItem key={v.title}>
                <TiltCard className="h-full rounded-2xl border border-line bg-surface p-7">
                  <div className="relative">
                    <v.icon className="text-accent" size={24} />
                    <h3 className="mt-6 text-lg font-semibold">{v.title}</h3>
                    <p className="mt-2 leading-relaxed text-muted">{v.text}</p>
                  </div>
                </TiltCard>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-24">
        <SectionHeading
          eyebrow="Branduri"
          title="Cele mai folosite echipamente"
          intro="Lucrăm cu producătorii consacrați din automatizări, și nu numai cu ei."
        />
        <Stagger className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
          {brands.map((b) => (
            <StaggerItem
              key={b}
              className="flex h-28 items-center justify-center bg-bg text-xl font-semibold text-fg/50 transition-colors hover:bg-surface hover:text-fg"
            >
              {b}
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <CtaBanner />
    </>
  );
}
