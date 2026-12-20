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
| [Three.js](https://threejs.org) + React Three Fiber + drei | Brațul robotic 3D din hero |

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

## Brațul robotic 3D (branch `v2_animatie3d`)

Hero-ul de pe Acasă conține un braț robotic industrial 3D, randat în browser cu **Three.js**, prin [React Three Fiber](https://r3f.docs.pmnd.rs) și [drei](https://drei.docs.pmnd.rs).

- **Model:** construit din forme simple direct în cod, fără model descărcat, deci fără probleme de licență și fără fișiere grele.
- **Animație:** brațul ia o cutie de pe o bandă transportoare, o mută pe cealaltă și revine, în buclă. Mișcarea folosește cinematică inversă: pentru fiecare cadru se calculează unde trebuie să fie cleștele, iar unghiurile încheieturilor rezultă din geometrie.
- **Interacțiune:** scena se rotește ușor după mouse și se întoarce când derulezi pagina.
- **Performanță:** Three.js se încarcă separat, după restul paginii, și numai în browser. Randarea se oprește când hero-ul iese din ecran. Cu „reduce motion” activat, brațul stă nemișcat.
- **Fișiere:** [`components/three/robot-arm-scene.tsx`](src/components/three/robot-arm-scene.tsx) (scena, traiectoria, IK) și [`components/hero-robot.tsx`](src/components/hero-robot.tsx) (încărcarea scenei).
- **Ajustări rapide:** constantele din capul fișierului scenei: dimensiunile brațului (`L1`, `L2`), pozițiile benzilor (`PICK_YAW`, `PLACE_YAW`), traiectoria (`KEYFRAMES`), unghiul scenei (`BASE_ROT`) și camera.

## Design

Culorile vin din logo-ul ICA: **negru, roșu și alb**.

| Token | Culoare | Unde |
| --- | --- | --- |
| `bg` | `#0a0b0d` | fundal |
| `accent` | `#e31b23` | roșul din „C”: butoane, titluri evidențiate, linii |
| `signal` | `#d2d4d9` | argintiul din „I” și „A”: detalii, iconițe |
| `fg` / `muted` | `#f1f2f4` / `#9ba0a8` | text |

Toate sunt definite în [`src/app/globals.css`](src/app/globals.css). Fontul e Geist, iar etichetele tehnice folosesc Geist Mono. Brațul robotic folosește aceleași culori: corp alb, turelă și clește roșii, articulații negre.

**Logo:** [`components/logo.tsx`](src/components/logo.tsx) e logo-ul ICA refăcut ca SVG, ca să fie clar la orice mărime. Originalul primit e în [`public/brand/ica-logo.png`](public/brand/ica-logo.png).

## Conținut: de unde vine

Toate textele sunt preluate de pe site-ul vechi și rescrise cu diacritice:

- **Despre:** activă din 2008 „în noua formulă, cu o echipă tânără și eficientă”. Comercializează PLC, HMI, surse în comutație și elemente de servoacționare. Face integrare și programare de PLC-uri japoneze și europene.
- **Slogan:** „Cu noi creșteți producția și reduceți costurile.”
- **Branduri:** Mitsubishi, Omron, Siemens, Bosch, Schneider – Telemecanique.
- **Echipamente:** PLC (Alpha, FX, A & Q), HMI (GOT 1000, MAC E, IPC), roboți (RP, RH, RV), convertizoare de frecvență, servo, regulatoare de temperatură, senzori.
- **Contact:** office@ic-automatizari.ro, telefon 0751 017 859. Pe site-ul vechi prefixul apărea greșit ca „(+4)”; acum e corectat la +40.

Secțiunea „Cum lucrăm” și textele scurte de pe carduri sunt **provizorii**, scrise de noi. Trebuie confirmate de firmă.

## De făcut / date lipsă

- [ ] Logo oficial în format vectorial (SVG/AI/PDF) de la firmă. Acum folosim o reconstrucție SVG după PNG.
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
- `v1`: prima versiune a redesign-ului
- `v2_animatie3d`: v1 + brațul robotic 3D în hero (lucrul curent)
