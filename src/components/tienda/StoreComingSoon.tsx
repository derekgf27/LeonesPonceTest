import Link from "next/link";
import { Tx } from "@/components/ciudad/T";
import { ArrowIcon, FacebookIcon, InstagramIcon } from "@/components/icons";
import type { SiteSettings } from "@/lib/types";

const BUTTON =
  "group inline-flex min-h-11 items-center gap-2 border-2 px-4 text-sm font-bold tracking-[0.14em] uppercase transition";

/** /tienda while the store is closed: says it opens soon and points to the team's socials for the launch. */
export function StoreComingSoon({ social }: { social: SiteSettings["social"] }) {
  return (
    <section aria-labelledby="tienda-pronto" className="container-x pb-16 lg:pb-24">
      <div className="mx-auto max-w-3xl border-[3px] border-ink bg-white px-6 py-12 text-center shadow-[8px_8px_0_var(--color-crimson)] sm:px-12 sm:py-16">
        <p className="text-sm font-bold tracking-[0.2em] text-crimson uppercase">
          <Tx es="Muy pronto" en="Coming soon" />
        </p>
        <h2 id="tienda-pronto" className="mt-3 font-wordmark text-5xl uppercase sm:text-6xl">
          <Tx es="La tienda abre pronto" en="The store opens soon" />
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-ink/80">
          <Tx
            es="Estamos preparando los jerseys y la mercancía oficial de la temporada. Síguenos para enterarte primero cuando abra."
            en="We're getting the season's official jerseys and gear ready. Follow us to be the first to know when it opens."
          />
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href={social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className={`${BUTTON} border-ink bg-ink text-bone hover:bg-crimson hover:border-crimson`}
          >
            <InstagramIcon className="size-5" />
            Instagram
            <span className="sr-only">
              <Tx es="(abre en otra pestaña)" en="(opens in a new tab)" />
            </span>
          </a>
          <a
            href={social.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className={`${BUTTON} border-ink bg-ink text-bone hover:bg-crimson hover:border-crimson`}
          >
            <FacebookIcon className="size-5" />
            Facebook
            <span className="sr-only">
              <Tx es="(abre en otra pestaña)" en="(opens in a new tab)" />
            </span>
          </a>
          <Link href="/calendario" className={`${BUTTON} border-ink hover:bg-ink hover:text-bone`}>
            <Tx es="Ver el calendario" en="See the schedule" />
            <ArrowIcon className="size-4 transition group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
