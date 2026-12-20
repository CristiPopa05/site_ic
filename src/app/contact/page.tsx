import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { Stagger, StaggerItem } from "@/components/motion";
import { PageHero } from "@/components/sections";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contactați ${site.legalName}, Sibiu: ${site.phone}, ${site.email}.`,
};

const items = [
  { icon: Phone, label: "Telefon", value: site.phone, href: site.phoneHref },
  { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
  { icon: MapPin, label: "Adresă", value: site.address ?? site.city },
  { icon: Clock, label: "Program", value: site.hours }, // apare doar după ce completezi programul în site.ts
].filter((it): it is typeof it & { value: string } => Boolean(it.value));

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Hai să vorbim despre proiectul dumneavoastră"
        intro="Scrieți-ne pe scurt ce vreți să automatizați. Vă răspundem cât mai repede."
      />

      <section className="mx-auto grid max-w-6xl gap-10 px-6 pb-28 lg:grid-cols-[1fr_1.3fr]">
        <Stagger className="space-y-3">
          {items.map((it) => {
            const inner = (
              <>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-2 text-accent">
                  <it.icon size={19} />
                </div>
                <div>
                  <div className="font-mono text-xs uppercase tracking-widest text-muted">{it.label}</div>
                  <div className="mt-1 text-lg">{it.value}</div>
                </div>
              </>
            );
            return (
              <StaggerItem key={it.label}>
                {it.href ? (
                  <a
                    href={it.href}
                    className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 transition hover:border-accent/50"
                  >
                    {inner}
                  </a>
                ) : (
                  <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5">{inner}</div>
                )}
              </StaggerItem>
            );
          })}
        </Stagger>

        <ContactForm />
      </section>
    </>
  );
}
