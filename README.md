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
| [Three.js](https://threejs.org) + React Three Fiber + drei + postprocessing | Robotul industrial 3D de pe Acasă |
| [Lenis](https://lenis.darkroom.engineering) | Scroll fin |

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
| `/` | Acasă | Povestea 3D cu robotul, secțiunea albă, logo-ul animat, cifre, branduri, cum lucrăm |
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

## Pagina de start: povestea 3D (branch `v3`)

Pagina de start funcționează ca o poveste care avansează la scroll, inspirată de site-urile de tip „scrollytelling”:

1. **Robotul ca schemă tehnică.** Un robot industrial cu 6 axe, desenat doar din linii.
2. **Scanarea.** Un inel roșu urcă pe robot și îl transformă din schemă în robot real: „De la schemă… la producție.”
3. **Serviciile, pe rând.** Robotul ia o piesă, o ridică, o întoarce spre cameră și o așază pe cealaltă masă. La fiecare pas apare unul dintre cele 4 servicii.
4. **Secțiunea albă.** Textul se aprinde cuvânt cu cuvânt.
5. **Logo-ul.** Literele I-C-A zboară din colțuri și se adună în logo.
6. **Restul paginii.** Cifre, branduri, cum lucrăm, contact.

**Cum e făcut:**

- **Robotul:** e construit procedural, adică din geometrie generată în cod, în [`three/industrial-robot.tsx`](src/components/three/industrial-robot.tsx). Articulațiile J1–J6 sunt calculate prin cinematică inversă: îi dai poziția sculei, iar codul calculează unghiurile.
  - *Efectul schemă → real:* fiecare piesă are o versiune solidă și una din contururi, tăiate de același plan orizontal (clipping planes).
- **Scena:** e în [`three/story-scene.tsx`](src/components/three/story-scene.tsx).
  - *Imagine:* lumini de studio, podea lucioasă cu reflexii, umbre și efecte de imagine (bloom, granulație, vignetă).
  - *Traiectoria:* poziția robotului (`POSES`) și camera (`CAMERA`) sunt definite în funcție de progresul scroll-ului.
- **Textele de peste scenă:** sunt în [`home/robot-story.tsx`](src/components/home/robot-story.tsx). Secțiunea are 700vh, iar scena rămâne fixată pe ecran cât derulezi.
- **Scroll fin:** [Lenis](https://lenis.darkroom.engineering), în [`smooth-scroll.tsx`](src/components/smooth-scroll.tsx).
- **Test vizual:** în `npm run dev`, adaugă `?story=0.45` la URL ca să fixezi povestea în acel punct.
- **Robotul real (branch `v4_mitsubishi`):** pe acest branch, robotul procedural e înlocuit cu un **Mitsubishi Electric MELFA RV-7FRL** real, în [`three/melfa-robot.tsx`](src/components/three/melfa-robot.tsx).
  - *Sursa modelului:* repo-ul oficial [MitsubishiElectric/melfa_ros2_driver](https://github.com/MitsubishiElectric/melfa_ros2_driver), cu licență **Apache-2.0**.
  - *Conversia:* fișierele STL au fost transformate într-un GLB de 200 KB, [`public/models/rv7frl.glb`](public/models/rv7frl.glb). Detaliile și licența sunt în [`public/models/NOTICE.md`](public/models/NOTICE.md).
  - *Articulațiile:* urmează fișierul URDF oficial. IK-ul ține cont și de decalajul antebrațului RV-7FRL.
  - *Atenție:* **nu folosi fișierele CAD de pe site-ul Mitsubishi.** Condițiile lor permit doar proiectarea tehnică, nu publicarea pe web.
  - *Creditul:* licența Apache cere menționarea sursei, iar creditul apare în footer.

## Design

Culorile vin din logo-ul ICA: **negru, roșu și alb**.

| Token | Culoare | Unde |
| --- | --- | --- |
| `bg` | `#0a0b0d` | fundal |
| `accent` | `#e31b23` | roșul din „C”: butoane, titluri evidențiate, linii |
| `signal` | `#d2d4d9` | argintiul din „I” și „A”: detalii, iconițe |
| `fg` / `muted` | `#f1f2f4` / `#9ba0a8` | text |

Toate sunt definite în [`src/app/globals.css`](src/app/globals.css). Fontul e Geist, iar etichetele tehnice folosesc Geist Mono. Robotul folosește aceleași culori: vopsea albă, accente roșii, carcase de motor grafit.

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
- `v2_animatie3d`: v1 + brațul robotic 3D în hero
- `v3`: pagina de start ca poveste 3D la scroll, cu robot procedural (backup)
- `v4_mitsubishi`: v3 cu robotul real Mitsubishi RV-7FRL (lucrul curent)
