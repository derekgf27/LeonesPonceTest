"use client";

import clsx from "clsx";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import { sendInquiry, type InquiryState } from "@/app/actions";
import { useTx } from "@/components/ciudad/T";
import { LIMITS, SPONSOR_INTERESTS, type InquiryKind } from "@/lib/inquiries";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const initial: InquiryState = { status: "idle", code: "" };

const LABEL = "block text-xs font-bold tracking-[0.14em] uppercase";
const FIELD =
  "mt-1.5 block min-h-12 w-full border-2 border-ink bg-white px-3 py-2 text-base text-ink placeholder:text-ink/50 focus:outline-none focus-visible:ring-4 focus-visible:ring-crimson/40 aria-[invalid=true]:border-crimson";

/**
 * "¿Quieres ser auspiciador?" / "¿Te interesa ser abonado?": a short request form. Saved for staff in the Panel
 * (Solicitudes) and emailed to them; on success the form is replaced by a thank-you note.
 */
export function InquiryForm({ kind, idPrefix }: { kind: InquiryKind; idPrefix: string }) {
  const [state, action, pending] = useActionState(sendInquiry, initial);
  const tx = useTx();
  const { locale } = useLocale();
  // When the form appeared (set in the browser); very fast submissions are treated as bots (see looksAutomated).
  const startedRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now());
  }, []);
  const statusRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (state.status !== "idle") statusRef.current?.focus();
  }, [state]);

  // Submitted by hand rather than <form action>, which would clear every field after an error.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };

  const id = (f: string) => `${idPrefix}-${f}`;
  const bad = (f: string) => (state.code === f ? true : undefined);
  const describe = (f: string) => (state.code === f ? id("status") : undefined);

  const messages: Record<InquiryState["code"], string> = {
    "": "",
    ok: "",
    kind: tx("Algo salió mal. Recarga la página e intenta de nuevo.", "Something went wrong. Reload the page and try again."),
    name: tx("Escribe tu nombre.", "Enter your name."),
    company: tx("Escribe el nombre de tu empresa.", "Enter your company's name."),
    email: tx("Escribe un email válido.", "Enter a valid email."),
    seats: tx(`Escoge entre 1 y ${LIMITS.seatsMax} asientos.`, `Choose between 1 and ${LIMITS.seatsMax} seats.`),
    busy: tx("Recibimos varias solicitudes seguidas. Espera unos minutos e intenta de nuevo.", "We got several requests in a row. Wait a few minutes and try again."),
    unavailable: tx("El formulario no está disponible ahora. Llámanos o escríbenos mientras tanto.", "The form isn't available right now. Call or email us meanwhile."),
    failed: tx("No pudimos enviar tu solicitud. Intenta de nuevo.", "We couldn't send your request. Please try again."),
  };

  if (state.status === "ok") {
    return (
      <div className="border-[3px] border-ink bg-white p-6 sm:p-8">
        <p ref={statusRef} tabIndex={-1} role="status" className="font-wordmark text-3xl uppercase outline-none">
          {tx("¡Recibido!", "Got it!")}
        </p>
        <p className="mt-3 text-lg text-ink/85">
          {kind === "sponsor"
            ? tx("Gracias. Nuestro equipo de mercadeo te contactará pronto.", "Thank you. Our marketing team will be in touch soon.")
            : tx("Gracias. Te contactaremos con los planes de abonados.", "Thank you. We'll reach out with season ticket plans.")}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="border-[3px] border-ink bg-white p-5 text-ink sm:p-8">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="locale" value={locale} />
      <input ref={startedRef} type="hidden" name="started" defaultValue="" />
      {/* Honeypot: hidden from people and screen readers; bots fill it. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={id("website")}>Website</label>
        <input id={id("website")} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={id("name")} className={LABEL}>
            {tx("Nombre", "Name")} <span aria-hidden className="text-crimson">*</span>
          </label>
          <input
            id={id("name")}
            name="name"
            required
            maxLength={LIMITS.name}
            autoComplete="name"
            aria-invalid={bad("name")}
            aria-describedby={describe("name")}
            className={FIELD}
          />
        </div>
        {kind === "sponsor" ? (
          <div>
            <label htmlFor={id("company")} className={LABEL}>
              {tx("Empresa", "Company")} <span aria-hidden className="text-crimson">*</span>
            </label>
            <input
              id={id("company")}
              name="company"
              required
              maxLength={LIMITS.company}
              autoComplete="organization"
              aria-invalid={bad("company")}
              aria-describedby={describe("company")}
              className={FIELD}
            />
          </div>
        ) : (
          <div>
            <label htmlFor={id("seats")} className={LABEL}>
              {tx("¿Cuántos asientos?", "How many seats?")} <span aria-hidden className="text-crimson">*</span>
            </label>
            <input
              id={id("seats")}
              name="seats"
              type="number"
              inputMode="numeric"
              min={1}
              max={LIMITS.seatsMax}
              defaultValue={2}
              required
              aria-invalid={bad("seats")}
              aria-describedby={describe("seats")}
              className={FIELD}
            />
          </div>
        )}
        <div>
          <label htmlFor={id("email")} className={LABEL}>
            Email <span aria-hidden className="text-crimson">*</span>
          </label>
          <input
            id={id("email")}
            name="email"
            type="email"
            required
            maxLength={LIMITS.email}
            autoComplete="email"
            aria-invalid={bad("email")}
            aria-describedby={describe("email")}
            className={FIELD}
          />
        </div>
        <div>
          <label htmlFor={id("phone")} className={LABEL}>
            {tx("Teléfono (opcional)", "Phone (optional)")}
          </label>
          <input id={id("phone")} name="phone" type="tel" maxLength={LIMITS.phone} autoComplete="tel" className={FIELD} />
        </div>
      </div>

      {kind === "sponsor" ? (
        <fieldset className="mt-6">
          <legend className={LABEL}>{tx("¿Qué te interesa? (opcional)", "What are you interested in? (optional)")}</legend>
          <div className="mt-2 grid gap-x-5 sm:grid-cols-2">
            {SPONSOR_INTERESTS.map((i) => (
              <label key={i.key} className="flex min-h-11 cursor-pointer items-center gap-3">
                <input type="checkbox" name="interests" value={i.key} className="size-5 shrink-0 accent-crimson" />
                <span>{tx(i.es, i.en)}</span>
              </label>
            ))}
          </div>
          <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 border-t border-ink/20 pt-2 font-semibold">
            <input type="checkbox" name="wantsDeck" className="size-5 shrink-0 accent-crimson" />
            <span>{tx("Envíenme la presentación de auspicios 2027", "Send me the 2027 sponsorship deck")}</span>
          </label>
        </fieldset>
      ) : null}

      <div className="mt-6">
        <label htmlFor={id("message")} className={LABEL}>
          {tx("Mensaje (opcional)", "Message (optional)")}
        </label>
        <textarea
          id={id("message")}
          name="message"
          rows={4}
          maxLength={LIMITS.message}
          placeholder={
            kind === "sponsor"
              ? tx("Cuéntanos sobre tu marca y lo que buscas.", "Tell us about your brand and what you're looking for.")
              : tx("Sección preferida, preguntas…", "Preferred section, questions…")
          }
          className={clsx(FIELD, "min-h-28")}
        />
      </div>

      <p
        ref={statusRef}
        id={id("status")}
        tabIndex={-1}
        aria-live="polite"
        className={clsx("mt-4 min-h-6 font-semibold outline-none", state.status === "error" && "text-crimson")}
      >
        {messages[state.code]}
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center bg-crimson px-7 font-bold tracking-[0.12em] text-white uppercase shadow-[4px_4px_0_var(--color-ink)] transition hover:-translate-y-0.5 disabled:opacity-60"
        >
          {pending ? tx("Enviando…", "Sending…") : tx("Enviar", "Send")}
        </button>
        <p className="max-w-sm text-sm text-ink/75">
          {tx(
            "Usamos estos datos solo para responderte sobre esta solicitud.",
            "We only use this information to reply about this request.",
          )}{" "}
          <Link href="/privacidad" className="font-semibold underline underline-offset-4 hover:text-ink">
            {tx("Política de privacidad", "Privacy policy")}
          </Link>
        </p>
      </div>
    </form>
  );
}
