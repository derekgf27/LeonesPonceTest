"use client";

import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  BagIcon,
  CloseIcon,
  FacebookIcon,
  InstagramIcon,
  MenuIcon,
  TicketIcon,
  XIcon,
  YoutubeIcon,
} from "@/components/icons";
import { LanguageToggle } from "@/components/layout/LanguageToggle";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { shopPath } from "@/lib/store";
import type { SiteSettings } from "@/lib/types";

/** The club's social profiles as icon links (same set and order as the footer). */
function SocialLinks({
  social,
  className,
  itemClassName,
}: {
  social: SiteSettings["social"];
  className?: string;
  itemClassName: string;
}) {
  const { locale } = useLocale();
  const links = [
    { href: social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: social.x, label: "X", Icon: XIcon },
    { href: social.youtube, label: "YouTube", Icon: YoutubeIcon },
  ].filter((l) => l.href);
  if (!links.length) return null;
  return (
    <ul
      aria-label={locale === "en" ? "Social media" : "Redes sociales"}
      className={clsx("flex items-center", className)}
    >
      {links.map(({ href, label, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener"
            aria-label={label}
            className={itemClassName}
          >
            <Icon className="size-[1.125rem]" />
          </a>
        </li>
      ))}
    </ul>
  );
}

const NAV = [
  { href: "/noticias", key: "news" as const },
  { href: "/equipo", key: "team" as const },
  { href: "/calendario", key: "schedule" as const },
  { href: "/historia", key: "history" as const },
  { href: "/boletos", key: "tickets" as const },
  { href: "/auspiciadores", key: "sponsors" as const },
] as const;

/** Desktop nav links. `pathname` null = not known yet (prerender fallback): no active state. */
function NavList({ pathname }: { pathname: string | null }) {
  const { t } = useLocale();
  return (
    <ul className="flex items-center gap-1 xl:gap-4 2xl:gap-6">
      {NAV.map((item) => {
        const active =
          pathname != null &&
          (pathname === item.href || pathname.startsWith(`${item.href}/`));
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              {...(active ? { "aria-current": "page" as const } : {})}
              className={clsx(
                "inline-flex min-h-12 items-center px-2.5 py-2 text-base font-bold tracking-[0.06em] uppercase underline-offset-[12px] transition-colors xl:px-3 xl:text-lg xl:tracking-[0.12em]",
                active
                  ? "text-white underline decoration-crimson decoration-[3px]"
                  : "text-bone/85 hover:text-white hover:underline hover:decoration-bone/40",
              )}
            >
              {t.nav[item.key]}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Reads the URL; isolated so routes with request-time params can still prerender the header. */
function ActiveNavList() {
  return <NavList pathname={usePathname()} />;
}

/** Tickets and Shop buttons in the header (desktop and phone menu). Hidden for now; set to true to bring them back. */
const SHOW_ACTIONS = false;

export function Header({
  storeHref,
  ticketsHref,
  social,
}: {
  storeHref?: string;
  ticketsHref: string;
  social?: SiteSettings["social"];
}) {
  const { t, locale } = useLocale();
  const [open, setOpen] = useState(false);
  const shopHref = storeHref ?? shopPath("header");

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="cd-dark sticky top-0 z-50 border-b-[3px] border-crimson bg-ink text-bone">
      {/* Wider than the page content (container-x) so the bar spans more of the screen. */}
      <div className="mx-auto flex h-16 w-full max-w-[100rem] items-center gap-4 px-5 sm:px-8 lg:h-24 lg:gap-6 xl:px-12">
        <Link
          href="/"
          className="flex min-h-11 shrink-0 items-center gap-3"
          aria-label="Leones de Ponce, inicio"
        >
          <Image
            src="/brand/logo-mascot.png"
            alt=""
            width={59}
            height={64}
            className="h-11 w-auto object-contain lg:h-16"
            preload
          />
          {/* Phones and tablets: the name beside the lion (wide screens show the nav here instead). */}
          <span aria-hidden className="flex flex-col leading-none lg:hidden">
            <span className="font-wordmark text-[1.375rem] tracking-[-0.01em] uppercase">Leones</span>
            <span className="mt-0.5 font-heritage text-[0.6875rem] tracking-[0.3em] text-gold uppercase">de Ponce</span>
          </span>
        </Link>

        <nav
          aria-label={locale === "en" ? "Main" : "Principal"}
          className="mx-auto hidden lg:block"
        >
          <Suspense fallback={<NavList pathname={null} />}>
            <ActiveNavList />
          </Suspense>
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0 xl:gap-4">
          {SHOW_ACTIONS ? (
            <>
              <Link
                href={ticketsHref}
                className="hidden min-h-11 items-center gap-2 border border-bone/40 px-4 py-2.5 text-sm font-bold tracking-[0.12em] uppercase transition hover:border-bone hover:bg-bone hover:text-ink md:inline-flex"
              >
                <TicketIcon className="size-4" />
                {t.nav.tickets}
              </Link>
              <Link
                href={shopHref}
                className="group inline-flex min-h-11 items-center gap-2 bg-crimson px-4 py-2.5 text-sm font-bold tracking-[0.12em] text-white uppercase shadow-[3px_3px_0_var(--color-bone)] transition hover:-translate-y-px hover:bg-ember"
              >
                <BagIcon className="size-4 transition group-hover:-rotate-12" />
                {t.nav.shop}
              </Link>
            </>
          ) : null}
          {social ? (
            <SocialLinks
              social={social}
              className="hidden xl:flex xl:gap-1"
              itemClassName="grid size-12 place-items-center text-bone/85 transition hover:text-gold [&_svg]:size-[1.375rem]"
            />
          ) : null}
          <LanguageToggle className="lg:[&_button]:min-h-12 lg:[&_button]:px-3 lg:[&_button]:text-base" />
          <button
            type="button"
            className="-mr-1 grid size-11 place-items-center rounded-full lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-nav"
          className="fixed inset-x-0 top-16 bottom-0 overflow-y-auto bg-ink px-5 pt-4 pb-24 lg:hidden"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) setOpen(false);
          }}
        >
          <ul className="space-y-1">
            {[
              { href: "/", label: t.nav.home },
              ...NAV.map((n) => ({ href: n.href, label: t.nav[n.key] })),
              { href: "/contacto", label: t.nav.contact },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block border-b border-bone/15 py-4 font-wordmark text-4xl uppercase transition hover:text-gold"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          {SHOW_ACTIONS ? (
            <div className="mt-8 grid gap-3">
              <Link
                href={ticketsHref}
                className="flex min-h-12 items-center justify-center gap-2 border border-bone/40 py-4 font-bold tracking-[0.12em] uppercase"
              >
                <TicketIcon /> {t.nav.buyTickets}
              </Link>
              <Link
                href={shopHref}
                className="flex min-h-12 items-center justify-center gap-2 bg-crimson py-4 font-bold tracking-[0.12em] uppercase"
              >
                <BagIcon /> {t.nav.shopOfficial}
              </Link>
            </div>
          ) : null}
          {social ? (
            <SocialLinks
              social={social}
              className="mt-8 justify-center gap-3"
              itemClassName="grid size-12 place-items-center border border-bone/30 transition hover:border-crimson hover:bg-crimson"
            />
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
