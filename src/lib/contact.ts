/**
 * Regulile formularului de contact, comune pentru browser și server.
 * Limitele sunt aceleași ca în db/schema.sql.
 */

/** Versiunea textului de acord GDPR. Schimb-o când modifici textul bifat. */
export const CONSENT_VERSION = "2026-12";

export const LIMITS = {
  name: { min: 2, max: 120 },
  email: { min: 5, max: 254 },
  phone: { max: 30 },
  subject: { max: 200 },
  message: { min: 10, max: 5000 },
} as const;

export type ContactField = "name" | "email" | "phone" | "subject" | "message" | "consent";

export type ContactValues = Record<Exclude<ContactField, "consent">, string>;

export type ContactState = {
  status: "idle" | "ok" | "error";
  message?: string;
  errors?: Partial<Record<ContactField, string>>;
  /** Valorile trimise, ca să rămână în formular dacă apare o eroare. */
  values?: ContactValues;
};

export const initialContactState: ContactState = { status: "idle" };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\d\s./-]*$/;

/** Curăță și validează datele din formular. */
export function parseContact(form: FormData) {
  const get = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" ? v.trim() : "";
  };

  const values: ContactValues = {
    name: get("name").replace(/\s+/g, " "),
    email: get("email").toLowerCase(),
    phone: get("phone"),
    subject: get("subject").replace(/\s+/g, " "),
    message: get("message"),
  };
  const consent = form.get("consent") === "on";

  const errors: Partial<Record<ContactField, string>> = {};
  const { name, email, phone, subject, message } = values;

  if (name.length < LIMITS.name.min) errors.name = "Scrieți numele.";
  else if (name.length > LIMITS.name.max) errors.name = "Numele este prea lung.";

  if (!EMAIL_RE.test(email) || email.length > LIMITS.email.max) errors.email = "Adresa de email nu pare corectă.";

  if (phone.length > LIMITS.phone.max || !PHONE_RE.test(phone)) errors.phone = "Numărul de telefon nu pare corect.";

  if (subject.length > LIMITS.subject.max) errors.subject = "Subiectul este prea lung.";

  if (message.length < LIMITS.message.min) errors.message = `Mesajul trebuie să aibă cel puțin ${LIMITS.message.min} caractere.`;
  else if (message.length > LIMITS.message.max) errors.message = `Mesajul poate avea cel mult ${LIMITS.message.max} caractere.`;

  if (!consent) errors.consent = "Avem nevoie de acordul dumneavoastră ca să vă putem răspunde.";

  return { values, consent, errors, ok: Object.keys(errors).length === 0 };
}
