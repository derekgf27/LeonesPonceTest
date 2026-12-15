"use client";

import clsx from "clsx";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { LegendCard } from "@/components/ciudad/LegendCard";
import { RetiredBanner } from "@/components/ciudad/RetiredBanner";
import { useTx } from "@/components/ciudad/T";
import type { Legend } from "@/lib/retired-shared";

const noop = () => () => {};

/** One banner per row slot: 2 on phones, 4 on tablets, 5 on desktop, centred. */
const ITEM = "w-[calc(50%-0.5rem)] max-w-48 sm:w-[calc(25%-1.125rem)] lg:w-52 lg:max-w-none";

/** Two cords from the rafters, then the banner. */
function Hanging({ children }: { children: ReactNode }) {
  return (
    <>
      <span aria-hidden className="mx-auto flex h-7 w-[56%] justify-between">
        <span className="w-px bg-bone/50" />
        <span className="w-px bg-bone/50" />
      </span>
      {children}
    </>
  );
}

/**
 * The banners as links to each legend's page; with JavaScript a tap opens the legend's card in a pop-up
 * instead (← → move between legends, Esc closes). A ctrl/⌘-click still opens the page.
 */
export function RetiredStage({ legends, title }: { legends: Legend[]; title: ReactNode }) {
  const tx = useTx();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggers = useRef<(HTMLAnchorElement | null)[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const lastOpen = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  // Once the card scrolls under the floating controls, give them a backing so they don't sit on the text.
  const [scrolled, setScrolled] = useState(false);
  // The pop-up lives at the end of <body>, so the stage (overflow hidden) can never clip it.
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const root = document.documentElement;
    if (open != null) {
      lastOpen.current = open;
      // Open as a real modal (top layer); if something left it open in page flow, reopen it properly.
      if (dialog.open && !dialog.matches(":modal")) dialog.close();
      if (!dialog.open) {
        dialog.showModal();
        closeRef.current?.focus();
      }
      dialog.scrollTop = 0;
      root.style.overflow = "hidden";
    } else {
      if (dialog.open) dialog.close();
      root.style.overflow = "";
    }
  }, [open, mounted]);

  useEffect(() => () => void (document.documentElement.style.overflow = ""), []);

  function show(e: MouseEvent<HTMLAnchorElement>, i: number) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setOpen(i);
  }

  const step = (by: number) => setOpen((i) => (i == null ? i : (i + by + legends.length) % legends.length));
  const current = open != null ? legends[open] : null;
  const many = legends.length > 1;
  const neighbour = (by: number) => legends[((open ?? 0) + by + legends.length) % legends.length];

  return (
    <>
      <ol className="flex flex-wrap justify-center gap-x-4 gap-y-12 sm:gap-x-6 lg:gap-x-8">
        <li className={ITEM}>
          <Hanging>{title}</Hanging>
        </li>
        {legends.map((r, i) => (
          <li key={r.id} className={ITEM}>
            <a
              ref={(el) => {
                triggers.current[i] = el;
              }}
              href={`/historia/retirados/${r.number}`}
              onClick={(e) => show(e, i)}
              aria-haspopup="dialog"
              className="group block focus-visible:outline-offset-8"
            >
              <Hanging>
                <RetiredBanner
                  number={r.number}
                  name={r.name}
                  years={r.years}
                  className="origin-top transition duration-300 ease-out group-hover:-translate-y-1 group-hover:rotate-[0.8deg] group-hover:shadow-[0_24px_50px_-10px_rgb(200_16_46/0.45)]"
                />
              </Hanging>
            </a>
          </li>
        ))}
      </ol>

      {mounted
        ? createPortal(
            <dialog
              ref={dialogRef}
              aria-label={current ? `#${current.number} ${current.name}` : undefined}
              onClose={() => {
                setOpen(null);
                if (lastOpen.current != null) triggers.current[lastOpen.current]?.focus();
              }}
              onClick={(e) => {
                if (e.target === e.currentTarget) setOpen(null);
              }}
              onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 8)}
              onKeyDown={(e) => {
                if (!many) return;
                if (e.key === "ArrowRight") step(1);
                else if (e.key === "ArrowLeft") step(-1);
              }}
              className="cd-dark fixed inset-0 z-[100] m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-transparent p-0 text-bone backdrop:bg-ink/90 sm:m-auto sm:h-auto sm:max-h-[94dvh] sm:w-[min(94vw,64rem)]"
            >
              {current ? (
                <div className="min-h-full bg-ink sm:min-h-0">
                  {/* Floats over the top of the card (no bar of its own); the card leaves room for it. */}
                  <div className={clsx(
                      "pointer-events-none sticky top-0 z-10 -mb-[3.75rem] flex items-center gap-2 p-2 transition-colors sm:-mb-[4.25rem] sm:p-3 [&>button]:pointer-events-auto",
                      scrolled && "bg-ink/90 backdrop-blur",
                    )}>
                    {many ? (
                      <>
                        <button
                          type="button"
                          onClick={() => step(-1)}
                          aria-label={tx(
                            `Anterior: #${neighbour(-1).number} ${neighbour(-1).name}`,
                            `Previous: #${neighbour(-1).number} ${neighbour(-1).name}`,
                          )}
                          className="grid size-11 shrink-0 place-items-center rounded-full border border-bone/40 bg-ink/80 backdrop-blur transition hover:bg-bone hover:text-ink"
                        >
                          <ChevronLeft className="size-5" aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() => step(1)}
                          aria-label={tx(
                            `Siguiente: #${neighbour(1).number} ${neighbour(1).name}`,
                            `Next: #${neighbour(1).number} ${neighbour(1).name}`,
                          )}
                          className="grid size-11 shrink-0 place-items-center rounded-full border border-bone/40 bg-ink/80 backdrop-blur transition hover:bg-bone hover:text-ink"
                        >
                          <ChevronRight className="size-5" aria-hidden />
                        </button>
                      </>
                    ) : null}
                    <button
                      ref={closeRef}
                      type="button"
                      onClick={() => setOpen(null)}
                      aria-label={tx("Cerrar", "Close")}
                      className="ml-auto grid size-11 shrink-0 place-items-center rounded-full border border-bone/40 bg-ink/80 backdrop-blur transition hover:bg-bone hover:text-ink"
                    >
                      <X className="size-5" aria-hidden />
                    </button>
                  </div>
                  <LegendCard key={current.id} legend={current} pageHref={`/historia/retirados/${current.number}`} />
                </div>
              ) : null}
            </dialog>,
            document.body,
          )
        : null}
    </>
  );
}
