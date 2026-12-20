"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { CONSENT_VERSION, parseContact, type ContactState, type ContactValues } from "@/lib/contact";
import { getSql } from "@/lib/db";
import { site } from "@/lib/site";

/** Câte mesaje acceptăm de la același IP într-o fereastră de timp. */
const RATE_LIMIT = { max: 3, minutes: 10 };

const fallback = `Nu am putut trimite mesajul. Vă rugăm să ne scrieți direct la ${site.email} sau să ne sunați la ${site.phone}.`;

export async function sendContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Capcană pentru roboți: câmpul „website” e ascuns, oamenii nu îl completează.
  if (String(form.get("website") ?? "").length > 0) return { status: "ok" };

  const { values, errors, ok } = parseContact(form);
  if (!ok) {
    return { status: "error", message: "Verificați câmpurile marcate.", errors, values };
  }

  const sql = getSql();
  if (!sql) {
    console.error("[contact] DATABASE_URL lipsește: mesajul nu a fost salvat.");
    return { status: "error", message: fallback, values };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "";
  const ipHash = ip ? createHash("sha256").update(`${process.env.IP_HASH_SALT ?? ""}:${ip}`).digest("hex") : null;
  const userAgent = h.get("user-agent")?.slice(0, 400) ?? null;
  const page = pathOf(h.get("referer"));

  try {
    if (ipHash) {
      const [{ count }] = (await sql`
        select count(*)::int as count from contact_messages
        where ip_hash = ${ipHash}
          and created_at > now() - make_interval(mins => ${RATE_LIMIT.minutes})
      `) as { count: number }[];
      if (count >= RATE_LIMIT.max) {
        return {
          status: "error",
          message: "Ați trimis deja câteva mesaje. Vă rugăm să încercați din nou peste câteva minute.",
          values,
        };
      }
    }

    await sql`
      insert into contact_messages
        (name, email, phone, subject, message, consent, consent_version, ip_hash, user_agent, page)
      values
        (${values.name}, ${values.email}, ${values.phone || null}, ${values.subject || null}, ${values.message},
         true, ${CONSENT_VERSION}, ${ipHash}, ${userAgent}, ${page})
    `;
  } catch (err) {
    console.error("[contact] eroare la salvarea mesajului:", err);
    return { status: "error", message: fallback, values };
  }

  // Emailul de notificare pleacă după răspuns, ca vizitatorul să nu aștepte.
  // Mesajul e deja salvat, deci o eroare aici nu pierde nimic.
  after(() => notify(values));

  return { status: "ok" };
}

function pathOf(referer: string | null) {
  if (!referer) return null;
  try {
    return new URL(referer).pathname.slice(0, 200);
  } catch {
    return null;
  }
}

async function notify(v: ContactValues) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;

  // Unul sau mai mulți destinatari, despărțiți prin virgulă.
  const to = (process.env.CONTACT_NOTIFY_TO || site.email).split(",").map((s) => s.trim()).filter(Boolean);
  const from = process.env.CONTACT_FROM || "Site I.C. Automatizări <onboarding@resend.dev>";
  const subject = `Mesaj nou de pe site: ${v.subject || v.name}`.slice(0, 200);
  const text = [
    `Nume: ${v.name}`,
    `Email: ${v.email}`,
    `Telefon: ${v.phone || "-"}`,
    `Subiect: ${v.subject || "-"}`,
    "",
    v.message,
    "",
    "Răspundeți direct la acest email ca să-i scrieți clientului.",
  ].join("\n");

  // Câte un email pentru fiecare destinatar: dacă unul e refuzat, ceilalți îl primesc tot.
  await Promise.all(
    to.map(async (addr) => {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
          body: JSON.stringify({ from, to: [addr], reply_to: v.email, subject, text }),
        });
        if (!res.ok) console.error(`[contact] Resend a refuzat emailul către ${addr}:`, res.status, await res.text());
      } catch (err) {
        console.error(`[contact] nu am putut trimite emailul către ${addr}:`, err);
      }
    }),
  );
}
