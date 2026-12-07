"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowIcon, CloseIcon } from "@/components/icons";
import { ANNOUNCEMENT } from "@/content/commerce";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const DISMISS_KEY = "leones-announce-dismissed";
const DISMISS_EVENT = "leones-announce-dismissed";

function subscribeDismissed(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(DISMISS_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(DISMISS_EVENT, onChange);
  };
}

function readDismissed() {
  try {
    return window.localStorage.getItem(DISMISS_KEY);
  } catch {
    return null;
  }
}

/** Promo bar — copy from `ANNOUNCEMENT` in content/commerce.ts. */
export function AnnouncementBar({
  text = ANNOUNCEMENT.text,
  href = ANNOUNCEMENT.href,
}: {
  text?: string;
  href?: string | null;
}) {
  const { t } = useLocale();
  // Visible on the server and during hydration; hidden right after if this text was dismissed.
  const dismissedText = useSyncExternalStore(subscribeDismissed, readDismissed, () => null);

  if (!text || dismissedText === text) return null;

  function dismiss() {
    try {
      window.localStorage.setItem(DISMISS_KEY, text);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(DISMISS_EVENT));
  }

  const content = (
    <span className="inline-flex items-center justify-center gap-2 px-10 text-center text-xs font-bold tracking-[0.12em] uppercase sm:text-sm">
      {text}
      {href && <ArrowIcon className="size-3.5 shrink-0 transition group-hover:translate-x-1" />}
    </span>
  );

  return (
    <div data-announcement className="cd-crimson relative z-50 border-b border-ink bg-crimson text-white">
      {href ? (
        <Link
          href={href}
          className="group flex min-h-11 items-center justify-center px-4 py-2.5 hover:bg-ember focus-visible:outline-offset-[-4px]"
        >
          {content}
        </Link>
      ) : (
        <p className="flex min-h-11 items-center justify-center px-4 py-2.5">{content}</p>
      )}
      <button
        type="button"
        onClick={dismiss}
        aria-label={t.announce.dismiss}
        className="absolute top-1/2 right-2 grid size-11 -translate-y-1/2 place-items-center rounded-full hover:bg-black/20 focus-visible:outline-offset-[-2px]"
      >
        <CloseIcon className="size-4" />
      </button>
    </div>
  );
}
