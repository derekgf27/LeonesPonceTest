"use client";

import clsx from "clsx";
import { useEffect, useState, type ReactNode } from "react";

const SHOW_MS = 5000;
const FADE_MS = 400;

/**
 * Crimson Panel alert. Always fades in. `autoHide` (success flashes) fades out after
 * a few seconds and drops `?ok=` from the URL so a refresh doesn't repeat it.
 * Errors and setup warnings stay until resolved. Reduced motion: no fade (global CSS).
 */
export function PanelAlert({
  children,
  tone = "status",
  autoHide = false,
  className,
}: {
  children: ReactNode;
  tone?: "status" | "alert";
  autoHide?: boolean;
  className?: string;
}) {
  const [phase, setPhase] = useState<"in" | "out" | "gone">("in");

  useEffect(() => {
    if (!autoHide) return;
    // Next.js syncs the URL in a parent effect after this one runs; strip ?ok= on the next tick so it sticks.
    const strip = window.setTimeout(() => {
      const url = new URL(window.location.href);
      if (url.searchParams.has("ok")) {
        url.searchParams.delete("ok");
        window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
      }
    }, 0);
    const out = window.setTimeout(() => setPhase("out"), SHOW_MS);
    const gone = window.setTimeout(() => setPhase("gone"), SHOW_MS + FADE_MS);
    return () => {
      window.clearTimeout(strip);
      window.clearTimeout(out);
      window.clearTimeout(gone);
    };
  }, [autoHide]);

  if (phase === "gone") return null;

  return (
    <p
      role={tone}
      className={clsx(
        "cd-crimson bg-crimson px-4 py-3 font-semibold text-white shadow-[4px_4px_0_var(--color-ink)]",
        phase === "out" ? "cd-alert-out" : "cd-alert-in",
        className,
      )}
    >
      {children}
    </p>
  );
}
