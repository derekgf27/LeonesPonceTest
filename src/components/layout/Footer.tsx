import Image from "next/image";
import Link from "next/link";
import { ChampionshipSeal, PonceShield } from "@/components/brand/marks";
import { FacebookIcon, InstagramIcon, XIcon, YoutubeIcon } from "@/components/icons";
import { isNewsletterConfigured } from "@/lib/newsletter";
import type { SiteSettings } from "@/lib/types";
import { NewsletterForm } from "./NewsletterForm";
import { Tx } from "@/components/ciudad/T";

const LINKS = [
  {
    title: <Tx es="El equipo" en="The team" />,
    items: [
      { href: "/equipo", label: <Tx es="Roster 2027" en="2027 roster" /> },
      { href: "/calendario", label: <Tx es="Calendario y resultados" en="Schedule & results" /> },
      { href: "/historia", label: <Tx es="Historia y campeonatos" en="History & championships" /> },
    ],
  },
  {
    title: <Tx es="Fanáticos" en="Fans" />,
    items: [
      { href: "/noticias", label: <Tx es="Noticias" en="News" /> },
      { href: "/boletos", label: <Tx es="Boletos" en="Tickets" /> },
    ],
  },
  {
    title: <Tx es="Organización" en="Organization" />,
    items: [
      { href: "/auspiciadores", label: <Tx es="Auspiciadores" en="Sponsors" /> },
      { href: "/contacto", label: <Tx es="Contacto" en="Contact" /> },
    ],
  },
];

export function Footer({ settings, year }: { settings: SiteSettings; year: number }) {
  const social = [
    { href: settings.social.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: settings.social.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: settings.social.x, label: "X", Icon: XIcon },
    { href: settings.social.youtube, label: "YouTube", Icon: YoutubeIcon },
  ];

  return (
    <footer className="cd-dark relative overflow-hidden bg-ink text-bone">
      <div aria-hidden data-footer-skyline className="bg-bone">
        <div className="container-x">
          <Image
            src="/media/skyline-ponce-2026.png"
            alt=""
            width={2149}
            height={528}
            sizes="(min-width: 1280px) 1024px, 100vw"
            className="pointer-events-none mx-auto -mb-px block h-auto w-full max-w-5xl select-none"
          />
        </div>
      </div>
      <div className="border-t-[3px] border-crimson" />
      <div className="container-x relative grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr] lg:py-20">
        <div className="space-y-6">
          <Link href="/" className="inline-flex items-end gap-4">
            <Image
              src="/brand/logo-leones.png"
              alt="Leones de Ponce"
              width={154}
              height={166}
              className="h-28 w-auto object-contain sm:h-32"
            />
            <PonceShield className="mb-1 h-[4.5rem] w-auto shrink-0 sm:h-[5.25rem]" decorative />
            <ChampionshipSeal className="mb-1 h-[4.75rem] w-[4.75rem] shrink-0" />
          </Link>
          {isNewsletterConfigured() ? (
            <div id="newsletter" className="scroll-mt-28">
              <h2 className="font-wordmark text-3xl uppercase"><Tx es="Únete a la manada" en="Join the pride" /></h2>
              <p className="mt-1 mb-4 text-base text-bone/80"><Tx es="Noticias, preventas de boletos y ofertas exclusivas de la tienda." en="News, ticket presales and exclusive shop offers." /></p>
              <NewsletterForm />
            </div>
          ) : null}
          <ul className="flex gap-2">
            {social.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener"
                  aria-label={label}
                  className="grid size-11 place-items-center border border-bone/30 transition hover:border-crimson hover:bg-crimson"
                >
                  <Icon className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-10 sm:grid-cols-3">
          {LINKS.map((group) => (
            <div key={group.items[0]?.href}>
              <h2 className="mb-4 border-b border-bone/20 pb-2 font-heritage text-xs tracking-[0.24em] text-gold uppercase sm:text-[0.8125rem]">{group.title}</h2>
              <ul>
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="inline-flex min-h-11 items-center text-base text-bone/90 transition hover:text-white hover:underline hover:decoration-crimson hover:decoration-2 hover:underline-offset-4">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="sm:col-span-3">
            <h2 className="mb-3 border-b border-bone/20 pb-2 font-heritage text-xs tracking-[0.24em] text-gold uppercase sm:text-[0.8125rem]"><Tx es="Cancha" en="Arena" /></h2>
            <address className="text-base whitespace-pre-line text-bone/85 not-italic">
              {settings.address}
              {"\n"}
              <a href={`tel:${settings.phone.replace(/\D/g, "")}`} className="inline-flex min-h-11 items-center hover:text-white hover:underline">
                Tel. {settings.phone}
              </a>
              {settings.contactEmail && (
                <>
                  {"\n"}
                  <a href={`mailto:${settings.contactEmail}`} className="inline-flex min-h-11 items-center hover:text-white hover:underline">
                    {settings.contactEmail}
                  </a>
                </>
              )}
            </address>
          </div>
        </div>
      </div>

      <div className="border-t border-bone/20">
        <div className="container-x flex flex-col items-center justify-between gap-4 py-6 text-sm text-bone/75 sm:flex-row">
          {/* Phones: the copyright on its own line and the links spaced out below it; the dots only show on one row. */}
          <p className="flex flex-wrap items-center justify-center gap-x-5 text-center sm:gap-x-3">
            <span className="w-full py-2 sm:w-auto sm:py-0">
              © {year} Leones de Ponce. <Tx es="Todos los derechos reservados." en="All rights reserved." />
            </span>
            <span aria-hidden className="hidden text-bone/40 sm:inline">
              ·
            </span>
            <Link
              href="/privacidad"
              className="inline-flex min-h-11 items-center text-bone/75 underline-offset-4 hover:text-white hover:underline"
            >
              <Tx es="Privacidad" en="Privacy" />
            </Link>
            <span aria-hidden className="hidden text-bone/40 sm:inline">
              ·
            </span>
            <Link
              href="/publicar"
              rel="nofollow"
              className="inline-flex min-h-11 items-center text-bone/75 underline-offset-4 hover:text-white hover:underline"
            >
              Staff
            </Link>
            <span aria-hidden className="hidden text-bone/40 sm:inline">
              ·
            </span>
            <a
              href="https://derekgarcia27.com"
              target="_blank"
              rel="noopener"
              className="group inline-flex min-h-11 items-center gap-[0.3em] text-bone/60"
            >
              <Tx es="Sitio creado por" en="Site created by" />
              {/* Ember, not crimson: crimson is too dark to read as small text on the black footer. */}
              <span className="text-ember underline decoration-1 underline-offset-4 transition group-hover:text-white">
                Derek García Ferrer
              </span>
              <span className="sr-only">
                <Tx es="(abre en otra pestaña)" en="(opens in a new tab)" />
              </span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
