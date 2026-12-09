"use client";

import clsx from "clsx";
import { ChevronDown, ChevronUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Suspense,
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { Sponsor } from "@/lib/types";

const MIN_LOOP_ITEMS = 8;
const COLLAPSE_EVENT = "leones-sponsors-collapsed";

/**
 * In memory only: sponsors open on every page (sponsor visibility). Collapsing hides
 * them for the current page; any navigation or reload opens them again.
 */
let collapsedNow = false;

function subscribeCollapsed(onChange: () => void) {
  window.addEventListener(COLLAPSE_EVENT, onChange);
  return () => window.removeEventListener(COLLAPSE_EVENT, onChange);
}

const readCollapsed = () => collapsedNow;

/** Expanded on the server, on hydration and on every page load. */
function useRibbonCollapsed() {
  const collapsed = useSyncExternalStore(
    subscribeCollapsed,
    readCollapsed,
    () => false,
  );
  function setCollapsed(next: boolean) {
    collapsedNow = next;
    window.dispatchEvent(new Event(COLLAPSE_EVENT));
    // keep keyboard focus on the control that replaces the one just pressed
    requestAnimationFrame(() =>
      document
        .getElementById(next ? "cd-ribbon-open" : "cd-ribbon-close")
        ?.focus(),
    );
  }
  return [collapsed, setCollapsed] as const;
}

/** Re-opens the ribbon whenever the route changes. Isolated in Suspense because usePathname suspends on routes with unknown params. */
let lastPathname: string | null = null;

function ReopenOnNavigate() {
  const pathname = usePathname();
  useEffect(() => {
    // Compare with the last page seen (module-level), so remounting this component never counts as navigation.
    const navigated = lastPathname !== null && lastPathname !== pathname;
    lastPathname = pathname;
    if (navigated && collapsedNow) {
      collapsedNow = false;
      window.dispatchEvent(new Event(COLLAPSE_EVENT));
    }
  }, [pathname]);
  return null;
}

/**
 * Phones only: slide the ribbon away while the reader scrolls down and bring it back when they
 * scroll up (or reach the top or the end of the page), so it doesn't sit over the content.
 */
function useHideOnScroll() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 47.99rem)");
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const dy = y - lastY;
      const atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 4;
      if (!phone.matches || y < 120 || atEnd) setHidden(false);
      else if (dy > 8) setHidden(true);
      else if (dy < -8) setHidden(false);
      else return; // small jitter: keep the last direction
      lastY = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    phone.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      phone.removeEventListener("change", update);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return hidden;
}

function Chip({ sponsor, hidden }: { sponsor: Sponsor; hidden?: boolean }) {
  return (
    <Link
      href="/auspiciadores"
      tabIndex={hidden ? -1 : undefined}
      aria-hidden={hidden || undefined}
      className={clsx(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-sm bg-white ring-1 ring-bone/20 transition hover:ring-2 hover:ring-gold",
        // Logos are 4:3, so a 4:3 card lets them fill it edge to edge.
        "aspect-[4/3] h-16 sm:h-20",
      )}
    >
      {sponsor.logo ? (
        <Image
          src={sponsor.logo}
          alt={hidden ? "" : sponsor.name}
          fill
          sizes="(min-width: 640px) 107px, 86px"
          quality={75}
          // Small logos: let each page's main photo load first.
          fetchPriority="low"
          className="object-cover"
        />
      ) : (
        <span className="px-1.5 text-center text-xs leading-tight font-bold text-ink uppercase">
          {sponsor.name}
        </span>
      )}
    </Link>
  );
}

/** Fixed bottom sponsor ribbon for the Ciudad home: every sponsor on one slow marquee, in the Panel's order. */
export function SponsorRibbon({ sponsors }: { sponsors: Sponsor[] }) {
  const { t } = useLocale();
  const [collapsed, setCollapsed] = useRibbonCollapsed();
  const scrollHidden = useHideOnScroll();
  if (!sponsors.length) return null;
  const reopen = (
    <Suspense fallback={null}>
      <ReopenOnNavigate />
    </Suspense>
  );
  if (collapsed) {
    return (
      <>
        {reopen}
        <aside
          data-ciudad-ribbon
          data-collapsed
          aria-label={t.ciudad.ribbonRegion}
          className="cd-dark fixed bottom-0 left-3 z-[45] mb-[env(safe-area-inset-bottom)]"
        >
          <button
            id="cd-ribbon-open"
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label={t.sponsors.expand}
            className="inline-flex min-h-11 items-center gap-2 border-t-[3px] border-crimson bg-ink px-4 font-heritage text-xs tracking-[0.2em] text-gold uppercase shadow-[0_-4px_16px_rgb(0_0_0/0.15)] transition hover:text-bone"
          >
            {t.sponsors.rail}
            <ChevronUp aria-hidden className="size-4" />
          </button>
        </aside>
      </>
    );
  }
  // Every sponsor scrolls: nobody is pinned (no tiers in the ribbon).
  const rolling = sponsors;
  const repeat = rolling.length
    ? Math.max(1, Math.ceil(MIN_LOOP_ITEMS / rolling.length))
    : 0;
  const group = Array.from({ length: repeat }, () => rolling).flat();

  return (
    <>
      {reopen}
      <aside
        data-ciudad-ribbon
        data-scroll-hidden={scrollHidden || undefined}
        aria-label={t.ciudad.ribbonRegion}
        className={clsx(
          "cd-dark fixed inset-x-0 bottom-0 z-[45] border-t-[3px] border-crimson bg-ink text-bone pb-[env(safe-area-inset-bottom)] motion-safe:transition-transform motion-safe:duration-300",
          // Slid away, but focusing a control inside brings it back.
          scrollHidden && "translate-y-full focus-within:translate-y-0",
        )}
      >
        <div className="mx-auto flex h-20 max-w-[100rem] sm:h-24 items-center gap-3 px-3 sm:gap-4 sm:px-5">
          <p className="hidden shrink-0 font-heritage text-xs leading-tight tracking-[0.2em] text-gold uppercase sm:block lg:text-[0.8125rem]">
            {t.ciudad.ribbonLabel}
          </p>


          {group.length ? (
            <div className="cd-marquee min-w-0 flex-1 border-l border-bone/20 pl-2 sm:pl-3">
              <div
                className="cd-marquee-track"
                style={
                  {
                    "--cd-marquee-duration": `${Math.max(30, group.length * 5)}s`,
                  } as CSSProperties
                }
              >
                {[0, 1].map((copy) => (
                  <ul
                    key={copy}
                    className={clsx(
                      "flex shrink-0 items-center gap-2 pr-2 sm:gap-3 sm:pr-3",
                      copy === 1 && "cd-marquee-dup",
                    )}
                    aria-hidden={copy === 1 || undefined}
                  >
                    {group.map((s, i) => (
                      <li
                        key={`${s.name}-${i}`}
                        className={
                          i >= rolling.length ? "cd-marquee-dup" : undefined
                        }
                      >
                        <Chip
                          sponsor={s}
                          hidden={copy === 1 || i >= rolling.length}
                        />
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          ) : null}

          <button
            id="cd-ribbon-close"
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label={t.sponsors.collapse}
            title={t.sponsors.collapse}
            className="grid size-11 shrink-0 place-items-center border border-bone/30 text-bone transition hover:border-bone hover:bg-bone hover:text-ink"
          >
            <ChevronDown aria-hidden className="size-5" />
          </button>

          <Link
            href="/auspiciadores"
            className="sr-only focus:not-sr-only focus:shrink-0 focus:rounded-full focus:bg-bone focus:px-3 focus:py-2 focus:text-xs focus:font-bold focus:text-ink focus:uppercase"
          >
            {t.ciudad.ribbonAll}
          </Link>
        </div>
      </aside>
    </>
  );
}
