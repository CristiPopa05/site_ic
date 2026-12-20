"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Send } from "lucide-react";
import { site } from "@/lib/site";

/**
 * Formular de contact.
 * Momentan deschide clientul de email cu mesajul precompletat (nu avem încă backend/hosting).
 * TODO: la hosting, trimite prin Formspree / Resend / un Route Handler.
 */
export function ContactForm() {
  const [sent, setSent] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = String(data.get("subject") || "Cerere de pe site");
    const body = [
      `Nume: ${data.get("name")}`,
      `Email: ${data.get("email")}`,
      `Telefon: ${data.get("phone") || "-"}`,
      "",
      String(data.get("message")),
    ].join("\n");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-surface p-7 sm:p-9">
      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div
            key="sent"
            className="flex min-h-96 flex-col items-center justify-center text-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
            >
              <CheckCircle2 size={56} className="text-signal" />
            </motion.div>
            <h3 className="mt-6 text-2xl font-semibold">Mulțumim!</h3>
            <p className="mt-2 max-w-sm text-muted">
              S-a deschis aplicația de email cu mesajul pregătit. Dacă nu, scrieți-ne direct la{" "}
              <a href={`mailto:${site.email}`} className="text-accent">{site.email}</a>.
            </p>
            <button type="button" onClick={() => setSent(false)} className="mt-6 text-sm text-muted underline underline-offset-4 hover:text-fg">
              Trimite alt mesaj
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={onSubmit}
            className="grid gap-5 sm:grid-cols-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <Field name="name" label="Nume" required autoComplete="name" />
            <Field name="email" label="Email" type="email" required autoComplete="email" />
            <Field name="phone" label="Telefon" type="tel" autoComplete="tel" />
            <Field name="subject" label="Subiect" />
            <label className="sm:col-span-2">
              <span className="font-mono text-xs uppercase tracking-widest text-muted">Mesaj *</span>
              <textarea
                name="message"
                required
                rows={5}
                className="mt-2 w-full resize-none rounded-xl border border-line bg-bg px-4 py-3 outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15"
              />
            </label>
            <label className="flex items-start gap-3 text-sm text-muted sm:col-span-2">
              <input type="checkbox" required className="mt-0.5 h-4 w-4 accent-[#ff7a1a]" />
              {/* TODO: link către politica de confidențialitate după ce există. */}
              Sunt de acord ca datele mele să fie folosite pentru a primi un răspuns la această solicitare.
            </label>
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 font-medium text-black sm:col-span-2 sm:justify-self-start"
            >
              Trimite mesajul
              <Send size={16} />
            </motion.button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function Field({
  label,
  required,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label>
      <span className="font-mono text-xs uppercase tracking-widest text-muted">
        {label}
        {required && " *"}
      </span>
      <input
        {...props}
        required={required}
        className="mt-2 w-full rounded-xl border border-line bg-bg px-4 py-3 outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15"
      />
    </label>
  );
}
