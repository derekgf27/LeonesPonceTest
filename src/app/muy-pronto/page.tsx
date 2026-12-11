import type { Metadata } from "next";
import Image from "next/image";
import { Tx } from "@/components/ciudad/T";
import { FacebookIcon, InstagramIcon } from "@/components/icons";
import { LanguageToggle } from "@/components/layout/LanguageToggle";
import { defaultSettings } from "@/content/site";

export const metadata: Metadata = {
  title: { absolute: "Leones de Ponce | Muy pronto" },
  description: "El nuevo sitio oficial de los Leones de Ponce llega muy pronto.",
};

const SOCIAL = [
  { name: "Instagram", href: defaultSettings.social.instagram, Icon: InstagramIcon },
  { name: "Facebook", href: defaultSettings.social.facebook, Icon: FacebookIcon },
];

/**
 * What visitors see before launch (src/proxy.ts). No links into the site: every page shows this one.
 * The skyline spans the whole width, as on the home page; the name takes what's left of the screen's height
 * (100svh - skyline, 24.6vw - header and the other text, --rest), so everything shows without scrolling.
 * Short laptop screens put "Muy pronto" and the buttons on one line to leave the name more room.
 */
export default function MuyProntoPage() {
  return (
    <main className="flex min-h-svh flex-col overflow-x-clip bg-bone text-ink">
      <header className="cd-dark border-b-[3px] border-crimson bg-ink text-bone">
        <div className="container-x flex min-h-16 items-center justify-between gap-4 py-2">
          <Image src="/brand/logo-mascot.png" alt="" width={48} height={52} preload className="h-11 w-auto" />
          <LanguageToggle />
        </div>
      </header>

      <div className="container-x flex flex-1 flex-col items-center justify-center pt-[clamp(0.75rem,2svh,3rem)] pb-3 [--rest:21rem] lg:[@media(max-height:52rem)]:[--rest:14.5rem] text-center">
        <p className="font-heritage text-xs lg:[@media(max-height:42rem)]:hidden leading-relaxed font-bold tracking-[0.18em] uppercase sm:text-base sm:tracking-[0.24em]">
          <Tx es="Nuevo sitio oficial" en="New official website" />
        </p>
        <h1 className="mt-[clamp(0.5rem,2svh,1.25rem)] font-wordmark text-[clamp(3rem,min(17vw,calc((100svh-24.6vw-var(--rest))/1.64)),9.5rem)] leading-[0.82] tracking-[-0.04em] uppercase">
          <span className="block text-crimson">Leones</span>
          <span className="flex items-baseline justify-center gap-[0.1em]">
            <span className="font-heritage text-[0.26em] tracking-[0.06em] lowercase">de</span>
            <span>Ponce</span>
          </span>
        </h1>

        <div className="flex flex-col items-center lg:[@media(max-height:52rem)]:flex-row lg:[@media(max-height:52rem)]:gap-8">
          <div className="mt-[clamp(0.75rem,2svh,2.5rem)] border-y-[3px] border-ink px-5 py-[clamp(0.5rem,1.4svh,1rem)] sm:px-10">
            <p className="font-wordmark text-[clamp(1.75rem,4.5svh,3rem)] leading-none uppercase">
              <Tx es="Muy pronto" en="Coming soon" />
            </p>
          </div>

          <ul className="mt-[clamp(0.75rem,2svh,2rem)] flex flex-wrap justify-center gap-3">
            {SOCIAL.map(({ name, href, Icon }) => (
              <li key={name}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center gap-2 border-2 border-ink bg-ink px-5 text-sm font-bold tracking-[0.14em] text-bone uppercase transition hover:border-crimson hover:bg-crimson"
                >
                  <Icon className="size-5" />
                  {name}
                  <span className="sr-only">
                    <Tx es="(abre en otra pestaña)" en="(opens in a new tab)" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div aria-hidden className="pointer-events-none w-full border-b-[3px] border-ink select-none">
        <Image
          src="/media/skyline-ponce-2026.png"
          alt=""
          width={2149}
          height={528}
          preload
          sizes="100vw"
          quality={90}
          className="block h-auto w-full"
        />
      </div>
    </main>
  );
}
