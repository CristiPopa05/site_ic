# I.C. Automatizări – site nou

Redesign complet pentru [ic-automatizari.ro](https://www.ic-automatizari.ro/), site-ul firmei **I.C. Automatizări SRL** (Sibiu). Firma face integrare, programare PLC și consultanță în automatizări industriale și vinde echipamente de automatizare. Site-ul vechi nu a mai fost actualizat din 2008.

> Status: **v1 în lucru**, rulează local. Nu are încă hosting.

## Stack

| Ce | De ce |
| --- | --- |
| [Next.js 16](https://nextjs.org) (App Router, TypeScript) | Pagini statice, rapide, bune pentru SEO |
| [Tailwind CSS 4](https://tailwindcss.com) | Stilizare |
| [Motion](https://motion.dev) (fostul Framer Motion), import din `motion/react` | Animații |
| [lucide-react](https://lucide.dev) | Iconițe |

## Pornire

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de producție
npm run lint
```

## Pagini

| Rută | Pagină | Conținut |
| --- | --- | --- |
| `/` | Acasă | Hero cu circuit animat, cifre, servicii, branduri, cum lucrăm |
| `/despre` | Despre noi | Istoric, ce ne definește, branduri |
| `/servicii` | Servicii | 4 servicii + categoriile de echipamente |
| `/contact` | Contact | Date de contact + formular |

## Structură

```
src/
  app/
    layout.tsx          # header, footer, fonturi, SEO de bază, lang="ro"
    template.tsx        # tranziția animată între pagini
    page.tsx            # Acasă
    despre/ servicii/ contact/
    globals.css         # culori (tema), grilă de fundal
  components/
    motion.tsx          # Reveal, Stagger, WordsReveal, Counter, TiltCard, Marquee
    circuit-background.tsx  # fundalul animat din hero
    header.tsx footer.tsx sections.tsx contact-form.tsx logo.tsx icons.tsx
  lib/
    site.ts             # TOATE datele firmei (texte, contact, servicii, echipamente)
```

**Textele și datele de contact se schimbă doar în [`src/lib/site.ts`](src/lib/site.ts).**

## Animații (Motion)

- **Hero:** titlul apare cuvânt cu cuvânt. În spate se desenează trasee de circuit cu „semnale” care circulă pe ele, iar un spot de lumină urmărește mouse-ul.
- **La scroll:** secțiunile și cardurile apar pe rând (`whileInView` + `staggerChildren`).
- **Cifre:** urcă de la 0 când intră în ecran.
- **Carduri:** se înclină 3D după mouse, cu un reflex de lumină.
- **Header:** devine opac la scroll; pagina activă e marcată de o „pastilă” care alunecă între link-uri (`layoutId`). Pe mobil, meniul se deschide animat.
- **Între pagini:** fade cu blur, din `template.tsx`.
- **Branduri:** o bandă care derulează la infinit.
- **Accesibilitate:** `MotionConfig reducedMotion="user"` oprește animațiile pentru cine are „reduce motion” activat în sistem.

## Design

Temă închisă, industrială: fundal aproape negru, grilă de schemă tehnică, accent portocaliu (`#ff7a1a`) și cyan pentru „semnale” (`#38e1ff`). Fontul e Geist, iar etichetele tehnice folosesc Geist Mono. Culorile sunt definite în [`src/app/globals.css`](src/app/globals.css).

## Conținut: de unde vine

Toate textele sunt preluate de pe site-ul vechi și rescrise cu diacritice:

- **Despre:** activă din 2008 „în noua formulă, cu o echipă tânără și eficientă”. Comercializează PLC, HMI, surse în comutație și elemente de servoacționare. Face integrare și programare de PLC-uri japoneze și europene.
- **Slogan:** „Cu noi creșteți producția și reduceți costurile.”
- **Branduri:** Mitsubishi, Omron, Siemens, Bosch, Schneider – Telemecanique.
- **Echipamente:** PLC (Alpha, FX, A & Q), HMI (GOT 1000, MAC E, IPC), roboți (RP, RH, RV), convertizoare de frecvență, servo, regulatoare de temperatură, senzori.
- **Contact:** office@ic-automatizari.ro, telefon 0751 017 859. Pe site-ul vechi prefixul apărea greșit ca „(+4)”; acum e corectat la +40.

Secțiunea „Cum lucrăm” și textele scurte de pe carduri sunt **provizorii**, scrise de noi. Trebuie confirmate de firmă.

## De făcut / date lipsă

- [ ] Logo oficial (SVG). Acum e o monogramă provizorie în `components/logo.tsx`.
- [ ] Adresa completă, CUI, nr. Reg. Com., programul (în `site.ts`; apar automat pe site după ce le completezi)
- [ ] Proiecte / clienți / poze reale din producție
- [ ] Repere reale pentru timeline-ul de pe „Despre noi”
- [ ] Confirmare că pot fi folosite logo-urile brandurilor (acum apar doar numele, ca text)
- [ ] Formular: acum deschide aplicația de email (`mailto:`). La hosting îl legăm la un serviciu de trimitere (Resend, Formspree sau un Route Handler).
- [ ] Politică de confidențialitate (GDPR) + link din formular
- [ ] Hartă pe pagina de contact (după ce avem adresa)
- [ ] Imagini Open Graph, favicon nou, `sitemap.ts` / `robots.ts`
- [ ] Hosting și domeniu
- [ ] (opțional) versiune în engleză

## Git

- `main`: ramura principală
- `v1`: prima versiune a redesign-ului (lucrul curent)
