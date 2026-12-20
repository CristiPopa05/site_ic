import type { Metadata } from "next";
import { Check } from "lucide-react";
import { icons } from "@/components/icons";
import { Reveal, Stagger, StaggerItem, TiltCard } from "@/components/motion";
import { CtaBanner, Eyebrow, PageHero, SectionHeading } from "@/components/sections";
import { equipment, services } from "@/lib/site";

export const metadata: Metadata = {
  title: "Servicii",
  description:
    "Integrare sisteme de automatizare, programare PLC (Mitsubishi, Omron, Siemens, Bosch, Schneider), consultanță și echipamente: PLC, HMI, convertizoare, servo, senzori, roboți industriali.",
};

export default function ServiciiPage() {
  return (
    <>
      <PageHero
        eyebrow="Servicii"
        title="Tot ce ține de automatizarea producției"
        intro="Consultanță, echipamente, programare și integrare. Le puteți lua pe rând sau tot proiectul, la cheie."
      />

      <section className="mx-auto max-w-6xl space-y-5 px-6 pb-24">
        {services.map((s, i) => {
          const Icon = icons[s.icon];
          return (
            <Reveal key={s.slug}>
              <article
                id={s.slug}
                className="grid scroll-mt-28 gap-8 rounded-3xl border border-line bg-surface p-8 sm:p-10 md:grid-cols-[auto_1fr_auto] md:items-start"
              >
                <div className="flex items-center gap-4 md:flex-col md:items-start">
                  <span className="font-mono text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-line bg-surface-2 text-accent">
                    <Icon size={22} />
                  </div>
                </div>
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{s.title}</h2>
                  <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">{s.body}</p>
                </div>
                <ul className="space-y-2.5 md:min-w-56">
                  {s.points.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 text-sm">
                      <Check size={16} className="shrink-0 text-signal" />
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          );
        })}
      </section>

      <section className="border-t border-line bg-surface/30">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <SectionHeading
            eyebrow="Echipamente"
            title="Ce furnizăm și integrăm"
            intro="Echipamente de la producători consacrați, alese pentru aplicația dumneavoastră."
          />
          <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {equipment.map((e) => {
              const Icon = icons[e.icon];
              return (
                <StaggerItem key={e.title}>
                  <TiltCard className="h-full rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-white/15">
                    <div className="relative">
                      <Icon size={22} className="text-accent" />
                      <h3 className="mt-5 font-semibold">{e.title}</h3>
                      {e.series && (
                        <ul className="mt-3 flex flex-wrap gap-1.5">
                          {e.series.map((x) => (
                            <li key={x} className="rounded-md border border-line px-2 py-0.5 font-mono text-[11px] text-muted">
                              {x}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </TiltCard>
                </StaggerItem>
              );
            })}
          </Stagger>
          <Reveal className="mt-8">
            <Eyebrow>Nu găsiți ce căutați? Întrebați-ne.</Eyebrow>
          </Reveal>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
