"use client";

import { useActionState, useEffect, useRef } from "react";
import { subscribe, type NewsletterState } from "@/app/actions";
import { useTx } from "@/components/ciudad/T";

const initial: NewsletterState = { status: "idle", code: "" };

export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribe, initial);
  const tx = useTx();
  // When the form appeared: a sign-up sent within a couple of seconds is a bot.
  const startedRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now());
  }, []);
  const messages: Record<NewsletterState["code"], string> = {
    "": "",
    ok: tx("¡Casi listo! Revisa tu email y confirma para unirte a la manada.", "Almost done! Check your email and confirm to join the pride."),
    invalid: tx("Escribe un email válido.", "Enter a valid email."),
    unavailable: tx("Las inscripciones abren pronto. Síguenos en redes mientras tanto.", "Sign-ups open soon. Follow us on social media meanwhile."),
    failed: tx("No pudimos inscribirte. Intenta de nuevo.", "We couldn't sign you up. Please try again."),
    busy: tx("Demasiados intentos. Espera unos minutos e intenta de nuevo.", "Too many tries. Please wait a few minutes and try again."),
  };

  return (
    <form action={action} className="relative w-full max-w-md">
      <input ref={startedRef} type="hidden" name="started" defaultValue="" />
      {/* Honeypot: hidden from people and screen readers; bots fill it. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="newsletter-website">Website</label>
        <input id="newsletter-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <label htmlFor="newsletter-email" className="sr-only">
        Email
      </label>
      <div className="flex border border-bone/40 bg-bone/5 p-1 focus-within:border-bone">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={tx("tu@email.com", "you@email.com")}
          className="min-w-0 flex-1 bg-transparent px-4 text-white placeholder:text-bone/60 focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 bg-crimson px-5 py-3 text-sm font-bold tracking-[0.12em] text-white uppercase transition hover:bg-ember disabled:opacity-60"
        >
          {pending ? "…" : tx("Unirme", "Join")}
        </button>
      </div>
      <p aria-live="polite" className={state.status === "error" ? "mt-3 text-sm font-semibold text-bone" : "mt-3 text-sm text-bone/80"}>
        {messages[state.code]}
      </p>
    </form>
  );
}
