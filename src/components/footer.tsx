import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { nav, site } from "@/lib/site";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="relative border-t border-line bg-surface/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo height={44} />
          <p className="mt-4 max-w-xs text-xs leading-relaxed font-medium tracking-[0.12em] text-signal uppercase">
            {site.tagline}
          </p>
          <p className="mt-4 text-sm text-muted">
            {site.legalName} · Sibiu · din {site.since}
          </p>
        </div>

        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest text-muted">Pagini</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-fg/80 transition hover:text-accent">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-mono text-xs uppercase tracking-widest text-muted">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-fg/80">
            <li className="flex items-center gap-2.5">
              <Phone size={15} className="text-accent" />
              <a href={site.phoneHref} className="hover:text-accent">{site.phone}</a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail size={15} className="text-accent" />
              <a href={`mailto:${site.email}`} className="hover:text-accent">{site.email}</a>
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin size={15} className="text-accent" />
              <span>{site.address ?? site.city}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-5 text-xs text-muted sm:flex-row sm:justify-between">
          <span>
            © <CurrentYear /> {site.legalName}. Toate drepturile rezervate.
          </span>
          <span>
            Model 3D robot: Mitsubishi Electric MELFA RV-7FRL, din{" "}
            <a
              href="https://github.com/MitsubishiElectric/melfa_ros2_driver"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-fg"
            >
              melfa_ros2_driver
            </a>{" "}
            (Apache-2.0)
          </span>
          {(site.cui || site.regCom) && (
            <span className="font-mono">
              {[site.cui && `CUI ${site.cui}`, site.regCom].filter(Boolean).join(" · ")}
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}

/** Anul curent, calculat la build (cu cacheComponents, `new Date()` trebuie să stea într-o funcție „use cache”). */
async function CurrentYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}
