"use client";

import clsx from "clsx";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export type PageTab = { id: string; label: ReactNode; panel: ReactNode };

/**
 * Section tabs under a page masthead (like BSN's team pages: Plantilla · Estadísticas).
 * Every panel is rendered on the server and the inactive ones are hidden, so the page stays static.
 * The open tab lives in the URL hash (#estadisticas) so it can be linked; a hash that points
 * at something inside a panel (e.g. #cuerpo-tecnico) opens that panel and scrolls to it.
 */
export function PageTabs({ tabs, label }: { tabs: PageTab[]; label: string }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const fromHash = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (!hash) return;
      const direct = tabs.find((t) => t.id === hash);
      const inside = direct
        ? null
        : document
            .getElementById(hash)
            ?.closest<HTMLElement>("[data-tab-panel]");
      const id = direct?.id ?? inside?.dataset.tabPanel;
      if (!id) return;
      setActive(id);
      if (inside)
        requestAnimationFrame(() =>
          document.getElementById(hash)?.scrollIntoView(),
        );
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [tabs]);

  const open = (id: string, focus = false) => {
    setActive(id);
    history.replaceState(null, "", `#${id}`);
    if (focus) buttons.current[id]?.focus();
  };

  // Arrow keys move between tabs, Home/End jump to the ends (WAI-ARIA tabs pattern).
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = tabs.length;
    const targets: Record<string, number> = {
      ArrowRight: (i + 1) % n,
      ArrowLeft: (i - 1 + n) % n,
      Home: 0,
      End: n - 1,
    };
    const to = targets[e.key];
    if (to === undefined) return;
    e.preventDefault();
    open(tabs[to].id, true);
  };

  return (
    <>
      <div className="border-b border-ink/25">
        <div
          role="tablist"
          aria-label={label}
          className="container-x flex gap-6 overflow-x-auto overflow-y-hidden sm:gap-10"
        >
          {tabs.map((t, i) => {
            const on = t.id === active;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  buttons.current[t.id] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={on}
                aria-controls={`panel-${t.id}`}
                tabIndex={on ? 0 : -1}
                onClick={() => open(t.id)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={clsx(
                  "min-h-14 shrink-0 border-b-[3px] font-wordmark text-2xl uppercase transition-colors sm:text-3xl",
                  on
                    ? "border-crimson text-ink"
                    : "border-transparent text-ink/70 hover:text-ink",
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>
      {tabs.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`panel-${t.id}`}
          data-tab-panel={t.id}
          aria-labelledby={`tab-${t.id}`}
          hidden={t.id !== active}
          tabIndex={0}
          className="outline-none"
        >
          {t.panel}
        </div>
      ))}
    </>
  );
}
