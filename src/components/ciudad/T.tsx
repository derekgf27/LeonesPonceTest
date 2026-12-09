"use client";

import type { ReactNode } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { PostCategory } from "@/lib/types";

type CiudadStrings = ReturnType<typeof useLocale>["t"]["ciudad"];
export type CiudadKey = { [K in keyof CiudadStrings]: CiudadStrings[K] extends string ? K : never }[keyof CiudadStrings];

/** Localised text node for server-rendered sections (Spanish on the server, swaps on the client). */
export function T({ k }: { k: CiudadKey }) {
  const { t } = useLocale();
  return <>{t.ciudad[k]}</>;
}

/** Dictionary string with a single `{n}` placeholder. */
export function TCount({ k, n, stack = false }: { k: CiudadKey; n: number; stack?: boolean }) {
  const { t } = useLocale();
  const text = t.ciudad[k].replace("{n}", String(n));
  if (!stack || !text.includes(" · ")) return <>{text}</>;
  // stack: on phones each " · " part gets its own line instead of wrapping mid-phrase.
  return (
    <>
      {text.split(" · ").map((part, i) => (
        <span key={i} className="block whitespace-nowrap sm:inline">
          {i > 0 ? <span className="hidden sm:inline"> · </span> : null}
          {part}
        </span>
      ))}
    </>
  );
}

/** Inline bilingual copy for one-off page text: Spanish on the server, swaps with the ES | EN toggle. */
export function Tx({ es, en }: { es: ReactNode; en: ReactNode }) {
  const { locale } = useLocale();
  return <>{locale === "en" ? en : es}</>;
}

/** Same as Tx for attribute strings in client components. */
export function useTx() {
  const { locale } = useLocale();
  return (es: string, en: string) => (locale === "en" ? en : es);
}

export function CategoryLabel({ category }: { category: PostCategory }) {
  const { t } = useLocale();
  return <>{t.ciudad.categories[category] ?? category}</>;
}

const TZ = "America/Puerto_Rico";

/** Locale-aware date in Puerto Rico time. */
export function LocalDate({
  iso,
  options = { day: "numeric", month: "long", year: "numeric" },
  className,
}: {
  iso: string;
  options?: Intl.DateTimeFormatOptions;
  className?: string;
}) {
  const { locale } = useLocale();
  const value = new Intl.DateTimeFormat(locale === "en" ? "en-US" : "es-PR", { timeZone: TZ, ...options })
    .format(new Date(iso))
    .replace(/[    ]/g, " ");
  return (
    <time dateTime={iso} className={className}>
      {value}
    </time>
  );
}
