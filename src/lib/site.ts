/**
 * Datele firmei, într-un singur loc.
 * Sursa: site-ul vechi https://www.ic-automatizari.ro/ (preluat dec. 2026).
 * Câmpurile marcate cu TODO lipsesc de pe site-ul vechi și trebuie completate.
 */

export const site = {
  name: "I.C. Automatizări",
  legalName: "I.C. Automatizări SRL",
  tagline: "Integrare și consultanță în automatizări industriale",
  slogan: "Cu noi creșteți producția și reduceți costurile.",
  since: 2008,
  email: "office@ic-automatizari.ro",
  // Pe site-ul vechi apărea greșit ca „(+4) 0751 017 859”.
  phone: "+40 751 017 859",
  phoneHref: "tel:+40751017859",
  city: "Sibiu, România",
  address: null as string | null, // TODO: adresa completă (stradă, număr, cod poștal)
  cui: null as string | null, // TODO: CUI
  regCom: null as string | null, // TODO: nr. Registrul Comerțului (J32/…)
  hours: null as string | null, // TODO: program (ex. „Luni–Vineri, 08:00–17:00”)
} as const;

export const nav = [
  { href: "/", label: "Acasă" },
  { href: "/despre", label: "Despre noi" },
  { href: "/servicii", label: "Servicii" },
  { href: "/contact", label: "Contact" },
] as const;

/** Branduri menționate pe pagina „Despre” a site-ului vechi. */
export const brands = [
  "Mitsubishi",
  "Omron",
  "Siemens",
  "Bosch",
  "Schneider Electric",
  "Telemecanique",
] as const;

export type ServiceIcon = "workflow" | "cpu" | "lightbulb" | "package";

export const services: {
  slug: string;
  icon: ServiceIcon;
  title: string;
  short: string;
  body: string;
  points: string[];
}[] = [
  {
    slug: "integrare",
    icon: "workflow",
    title: "Integrare sisteme de automatizare",
    short: "Legăm PLC-uri, HMI-uri, acționări și senzori într-un sistem care merge.",
    body: "Preluăm proiectul de la schemă până la punerea în funcțiune. Integrăm echipamente de la producători diferiți în aceeași linie, astfel încât totul să comunice corect.",
    points: ["Linii de producție noi", "Modernizare utilaje existente", "Punere în funcțiune"],
  },
  {
    slug: "programare-plc",
    icon: "cpu",
    title: "Programare PLC",
    short: "Programăm automate de producție japoneză și europeană.",
    body: "Scriem și modificăm programe pentru automate programabile de la cei mai folosiți producători: Mitsubishi, Omron, Siemens, Bosch, Schneider – Telemecanique și alții.",
    points: ["PLC japoneze și europene", "Interfețe HMI", "Depanare și optimizare"],
  },
  {
    slug: "consultanta",
    icon: "lightbulb",
    title: "Consultanță în automatizări",
    short: "Experiență acumulată în proiecte din diverse arii ale industriei.",
    body: "Vă ajutăm să alegeți soluția potrivită înainte să investiți: ce echipamente, ce arhitectură și ce se poate automatiza ca să crească producția și să scadă costurile.",
    points: ["Analiza procesului", "Alegerea echipamentelor", "Estimare costuri"],
  },
  {
    slug: "echipamente",
    icon: "package",
    title: "Comercializare echipamente",
    short: "PLC, HMI, convertizoare, servo, senzori și roboți industriali.",
    body: "Furnizăm echipamentele pentru automatizare de care aveți nevoie, de la automate programabile și interfețe om–mașină până la surse în comutație și elemente de servoacționare.",
    points: ["Consiliere la alegere", "Branduri consacrate", "Suport după livrare"],
  },
];

export type EquipmentIcon =
  | "cpu"
  | "monitor"
  | "bot"
  | "gauge"
  | "cog"
  | "thermometer"
  | "radar"
  | "zap";

/** Categoriile de produse de pe site-ul vechi (meniul „Produse”). */
export const equipment: { icon: EquipmentIcon; title: string; series?: string[] }[] = [
  { icon: "cpu", title: "Automate programabile (PLC)", series: ["Alpha", "Seria FX", "Seria A & Q"] },
  { icon: "monitor", title: "Panouri operator (HMI)", series: ["GOT 1000 – grafic", "MAC E – mod text", "IPC"] },
  { icon: "bot", title: "Roboți industriali", series: ["Seria RP", "Seria RH (SCARA)", "Seria RV (verticali)"] },
  { icon: "gauge", title: "Convertizoare de frecvență" },
  { icon: "cog", title: "Unități servo" },
  { icon: "thermometer", title: "Regulatoare de temperatură" },
  { icon: "radar", title: "Senzori" },
  { icon: "zap", title: "Surse în comutație" },
];
