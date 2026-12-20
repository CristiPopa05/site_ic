"use client";

import { useActionState, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { sendContact } from "@/app/contact/actions";
import { initialContactState, LIMITS, type ContactField, type ContactState } from "@/lib/contact";

const inputClass =
  "mt-2 w-full rounded-xl border bg-bg px-4 py-3 outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15";

/**
 * Formular de contact: trimite la o acțiune pe server (src/app/contact/actions.ts),
 * care validează datele, le salvează în Neon și trimite emailul de notificare.
 */
export function ContactForm() {
  const [state, formAction, pending] = useActionState(sendContact, initialContactState);
  // Starea de succes pe care vizitatorul a închis-o cu „Trimite alt mesaj”.
  const [dismissed, setDismissed] = useState<ContactState | null>(null);
  const sent = state.status === "ok" && state !== dismissed;
  const err = (f: ContactField) => (state.status === "error" ? state.errors?.[f] : undefined);
  const v = state.values;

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
            role="status"
          >
            <motion.div
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
            >
              <CheckCircle2 size={56} className="text-signal" />
            </motion.div>
            <h3 className="mt-6 text-2xl font-semibold">Mulțumim!</h3>
            <p className="mt-2 max-w-sm text-muted">Am primit mesajul dumneavoastră. Vă răspundem cât mai repede.</p>
            <button
              type="button"
              onClick={() => setDismissed(state)}
              className="mt-6 text-sm text-muted underline underline-offset-4 hover:text-fg"
            >
              Trimite alt mesaj
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            action={formAction}
            className="grid gap-5 sm:grid-cols-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <Field name="name" label="Nume" required autoComplete="name" minLength={LIMITS.name.min} maxLength={LIMITS.name.max} defaultValue={v?.name} error={err("name")} />
            <Field name="email" label="Email" type="email" required autoComplete="email" maxLength={LIMITS.email.max} defaultValue={v?.email} error={err("email")} />
            <Field name="phone" label="Telefon" type="tel" autoComplete="tel" maxLength={LIMITS.phone.max} defaultValue={v?.phone} error={err("phone")} />
            <Field name="subject" label="Subiect" maxLength={LIMITS.subject.max} defaultValue={v?.subject} error={err("subject")} />

            <label className="sm:col-span-2">
              <span className="font-mono text-xs uppercase tracking-widest text-muted">Mesaj *</span>
              <textarea
                name="message"
                required
                rows={5}
                minLength={LIMITS.message.min}
                maxLength={LIMITS.message.max}
                defaultValue={v?.message}
                aria-invalid={Boolean(err("message"))}
                className={`${inputClass} resize-none ${err("message") ? "border-accent" : "border-line"}`}
              />
              <FieldError text={err("message")} />
            </label>

            {/* Capcană pentru roboți: ascunsă pentru oameni și cititoare de ecran. */}
            <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="flex items-start gap-3 text-sm text-muted">
                <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 accent-accent" />
                {/* TODO: link către politica de confidențialitate după ce există. */}
                Sunt de acord ca datele mele să fie folosite pentru a primi un răspuns la această solicitare.
              </label>
              <FieldError text={err("consent")} />
            </div>

            <AnimatePresence>
              {state.status === "error" && state.message && (
                <motion.p
                  key={state.message}
                  role="alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-2 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-fg sm:col-span-2"
                >
                  <AlertCircle size={18} className="mt-px shrink-0 text-accent" />
                  {state.message}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              disabled={pending}
              whileHover={pending ? undefined : { scale: 1.02 }}
              whileTap={pending ? undefined : { scale: 0.97 }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 font-medium text-white disabled:cursor-wait disabled:opacity-70 sm:col-span-2 sm:justify-self-start"
            >
              {pending ? (
                <>
                  Se trimite…
                  <Loader2 size={16} className="animate-spin" />
                </>
              ) : (
                <>
                  Trimite mesajul
                  <Send size={16} />
                </>
              )}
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
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <label>
      <span className="font-mono text-xs uppercase tracking-widest text-muted">
        {label}
        {required && " *"}
      </span>
      <input
        {...props}
        required={required}
        aria-invalid={Boolean(error)}
        className={`${inputClass} ${error ? "border-accent" : "border-line"}`}
      />
      <FieldError text={error} />
    </label>
  );
}

function FieldError({ text }: { text?: string }) {
  if (!text) return null;
  return <span className="mt-1.5 block text-sm text-accent-soft">{text}</span>;
}
