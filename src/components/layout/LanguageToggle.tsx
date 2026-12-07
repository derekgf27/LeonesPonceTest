"use client";

import clsx from "clsx";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { Locale } from "@/lib/i18n/dictionaries";

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();

  return (
    <div
      role="group"
      aria-label={t.nav.language}
      className={clsx("inline-flex items-stretch", className)}
    >
      {(["es", "en"] as Locale[]).map((code, i) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            onClick={() => setLocale(code)}
            className={clsx(
              "relative min-h-11 px-2.5 font-display text-sm tracking-[0.18em] uppercase transition-colors",
              i > 0 && "before:absolute before:top-1/2 before:left-0 before:h-3 before:w-px before:-translate-y-1/2 before:bg-white/25",
              active ? "text-ember" : "text-bone/45 hover:text-bone",
            )}
          >
            {code}
            <span
              aria-hidden
              className={clsx(
                "absolute inset-x-2 bottom-2 h-0.5 origin-left bg-crimson transition-transform duration-300",
                active ? "scale-x-100" : "scale-x-0",
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
