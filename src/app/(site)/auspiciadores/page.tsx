import clsx from "clsx";
import type { Metadata } from "next";
import Image from "next/image";
import { ArrowIcon, MailIcon, PhoneIcon } from "@/components/icons";
import { CiudadHeading } from "@/components/ciudad/parts";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { getSettings, getSponsors } from "@/lib/data";
import { Tx } from "@/components/ciudad/T";

export const metadata: Metadata = {
  title: "Auspiciadores",
  description:
    "Presentación de auspicios 2027 de los Leones de Ponce: la fanaticada, las transmisiones y las formas de poner tu marca con el equipo.",
  alternates: { canonical: "/auspiciadores" },
};

/** The 2027 sponsorship presentation (Ponce Sports & Entertainment), hosted on its own site. */
const DECK_URL = "https://leonesdeponce2027.com/#1";
/** The presentation's cover slide, shown as the page's main image. */
const DECK_COVER = "/media/presentacion-auspicios-2027.jpg";

const BUTTON =
  "group inline-flex min-h-12 items-center gap-2 px-6 font-bold tracking-[0.12em] uppercase transition";

function NewTab() {
  return (
    <span className="sr-only">
      <Tx es="(abre en una pestaña nueva)" en="(opens in a new tab)" />
    </span>
  );
}

function DeckLink({ className }: { className: string }) {
  return (
    <a
      href={DECK_URL}
      target="_blank"
      rel="noopener"
      className={clsx(BUTTON, className)}
    >
      <Tx es="Ver la presentación" en="View the presentation" />
      <ArrowIcon className="size-5 -rotate-45 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      <NewTab />
    </a>
  );
}

function SponsorLink({ className }: { className: string }) {
  return (
    <a href="#auspicio-form" className={clsx(BUTTON, className)}>
      <Tx es="Quiero auspiciar" en="I want to sponsor" />
      <ArrowIcon className="size-5 rotate-90" />
    </a>
  );
}

export default async function AuspiciadoresPage() {
  const [sponsors, settings] = await Promise.all([
    getSponsors(),
    getSettings(),
  ]);
  const tel = `tel:${settings.phone.replace(/[^\d+]/g, "")}`;
  const pitch = [
    // From the 2027 sponsorship deck (Ponce Sports & Entertainment).
    {
      value: "130,000+",
      es: "fanáticos visitaron el Pachín",
      en: "fans visited the Pachín",
    },
    { value: "5.4M", es: "vistas de las transmisiones", en: "broadcast views" },
    { value: "14", es: "campeonatos BSN", en: "BSN championships" },
  ];

  return (
    <>
      {/* The presentation is the page: cover, title and the button to open it, first thing on screen. */}
      <section
        aria-labelledby="deck-title"
        className="cd-dark bg-ink text-bone"
      >
        <div className="container-x grid grid-cols-[minmax(0,1fr)] gap-10 py-12 lg:grid-cols-12 lg:items-center lg:gap-14 lg:py-20">
          <div className="lg:col-span-6">
            <p className="text-sm font-bold tracking-[0.14em] text-bone/85 uppercase">
              <Tx es="Auspicios · Temporada 80" en="Sponsorships · Season 80" />
            </p>
            <h1
              id="deck-title"
              className="cd-rise mt-3 font-wordmark text-[clamp(2rem,10vw,5rem)] leading-[0.85] tracking-[-0.02em] uppercase lg:text-[clamp(2.25rem,3.7vw,4.25rem)]"
            >
              <Tx
                es="Presentación de auspicios 2027"
                en="2027 sponsorship presentation"
              />
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-snug sm:text-xl">
              <Tx
                es="Todo lo que tu marca puede hacer con los Leones: la fanaticada del Sur, las transmisiones, las redes y cada forma de estar en el Pachín."
                en="Everything your brand can do with the Leones: the South's fan base, the broadcasts, social media and every way to be in the Pachín."
              />
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <DeckLink className="bg-crimson text-white shadow-[5px_5px_0_var(--color-bone)] hover:-translate-y-0.5" />
              <SponsorLink className="border-2 border-bone hover:bg-bone hover:text-ink" />
            </div>
            <a
              href={tel}
              className="mt-6 inline-flex min-h-11 items-center gap-3 font-semibold underline-offset-4 hover:underline"
            >
              <PhoneIcon className="size-5 shrink-0" />
              <Tx es="¿Prefieres hablar?" en="Rather talk?" /> {settings.phone}
            </a>
          </div>
          <div className="lg:col-span-6">
            <a
              href={DECK_URL}
              target="_blank"
              rel="noopener"
              className="group block border-[3px] border-bone shadow-[8px_8px_0_var(--color-crimson)] transition hover:-translate-y-1 hover:shadow-[12px_12px_0_var(--color-crimson)]"
            >
              <span className="relative block aspect-video overflow-hidden">
                <Image
                  src={DECK_COVER}
                  alt="Leones de Ponce 2027, Temporada 80"
                  fill
                  priority
                  quality={75}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.02]"
                />
              </span>
              <span className="flex items-center justify-between gap-3 bg-bone px-4 py-3 text-sm font-bold tracking-[0.12em] text-ink uppercase">
                <Tx es="Abrir la presentación" en="Open the presentation" />
                <ArrowIcon className="size-5 -rotate-45 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
              <NewTab />
            </a>
          </div>
        </div>
      </section>

      <section
        aria-label={"Los Leones en números"}
        className="cd-crimson bg-crimson text-white"
      >
        {/* Phones: the big number on its own row, the other two side by side. Wider screens: one row, first column wider for "130,000+". */}
        <dl className="container-x @container grid grid-cols-2 py-6 sm:grid-cols-[1.75fr_1fr_1fr] lg:py-8">
          {pitch.map(({ value, es, en }, i) => (
            <div
              key={value}
              className={clsx(
                "min-w-0",
                i === 0 &&
                  "col-span-2 border-b border-white/60 pb-4 sm:col-span-1 sm:border-b-0 sm:pr-4 sm:pb-0",
                i === 1 &&
                  "pt-4 pr-4 sm:border-l sm:border-white/60 sm:pt-0 sm:pl-4 lg:pl-8",
                i === 2 && "border-l border-white/60 pt-4 pl-4 sm:pt-0 lg:pl-8",
              )}
            >
              <dt className="sr-only">
                <Tx es={es} en={en} />
              </dt>
              <dd className="font-display text-[clamp(2.25rem,8cqi,4.5rem)] leading-[0.85] whitespace-nowrap">
                {value}
              </dd>
              <dd className="mt-2 text-sm leading-snug sm:text-base">
                <Tx es={es} en={en} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section
        aria-labelledby="oportunidades-title"
        className="container-x py-20 lg:py-24"
      >
        <CiudadHeading
          id="oportunidades-title"
          kicker={<Tx es="En la presentación" en="In the presentation" />}
          title={
            <Tx es="Formas de rugir con nosotros" en="Ways to roar with us" />
          }
        />
        <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {OPPORTUNITIES.map((o, i) => (
            <li key={o.key} className="border-t-[3px] border-ink pt-4">
              <p
                aria-hidden
                className="font-display text-3xl leading-none text-crimson tabular-nums"
              >
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2 font-wordmark text-2xl leading-tight uppercase">
                <Tx es={o.es} en={o.en} />
              </h3>
              <p className="mt-2 text-ink/85">
                <Tx es={o.body.es} en={o.body.en} />
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-12">
          <SponsorLink className="bg-crimson text-white shadow-[5px_5px_0_var(--color-ink)] hover:-translate-y-0.5" />
        </p>
      </section>

      <section
        aria-labelledby="auspicio-form-title"
        id="auspicio-form"
        className="scroll-mt-28 border-t-[3px] border-ink bg-white/60 py-20 lg:py-24"
      >
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <CiudadHeading
              id="auspicio-form-title"
              kicker={<Tx es="Auspicios" en="Sponsorships" />}
              title={
                <Tx es="¿Quieres ser auspiciador?" en="Want to be a sponsor?" />
              }
            />
            <p className="text-lg text-ink/85">
              <Tx
                es="Déjanos tus datos y lo que te interesa. Nuestro equipo de mercadeo te contacta con un plan para tu marca."
                en="Leave your details and what interests you. Our marketing team will reach out with a plan for your brand."
              />
            </p>
            <div className="mt-8 border-t border-ink/30 pt-5">
              <p className="text-xs font-bold tracking-[0.14em] uppercase">
                <Tx es="¿Prefieres hablar?" en="Rather talk?" />
              </p>
              <a
                href={tel}
                className="mt-2 flex min-h-11 items-center gap-3 font-semibold underline-offset-4 hover:underline"
              >
                <PhoneIcon className="size-5 shrink-0 text-crimson" />
                {settings.phone}
              </a>
              {settings.contactEmail ? (
                <a
                  href={`mailto:${settings.contactEmail}?subject=Auspicio%20Leones%20de%20Ponce`}
                  className="flex min-h-11 items-center gap-3 font-semibold break-all underline-offset-4 hover:underline"
                >
                  <MailIcon className="size-5 shrink-0 text-crimson" />
                  {settings.contactEmail}
                </a>
              ) : null}
            </div>
          </div>
          <div className="lg:col-span-8">
            <InquiryForm kind="sponsor" idPrefix="auspicio" />
          </div>
        </div>
      </section>

      {/* Current sponsors: one grid in the Panel's order, no tiers. */}
      {sponsors.length ? (
        <section
          aria-labelledby="auspiciadores-title"
          className="container-x py-20 lg:py-24"
        >
          <CiudadHeading
            id="auspiciadores-title"
            kicker={<Tx es="Gracias" en="Thank you" />}
            title={
              <Tx
                es="Ellos ya rugen con nosotros"
                en="They already roar with us"
              />
            }
          />
          <p className="-mt-2 mb-8 max-w-2xl text-lg text-ink/85">
            <Tx
              es="Ninguna melena ruge sola. Gracias a las empresas que hacen posible cada temporada de los Leones."
              en="No mane roars alone. Thank you to the companies that make every Leones season possible."
            />
          </p>
          <ul
            aria-label="Auspiciadores"
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5"
          >
            {sponsors.map((s) => {
              const logo = s.logo ? (
                <Image
                  src={s.logo}
                  alt={s.name}
                  fill
                  sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <span className="grid size-full place-items-center px-4 text-center font-wordmark text-xl uppercase">
                  {s.name}
                </span>
              );
              return (
                <li
                  key={s.name}
                  className="relative aspect-[4/3] border border-ink bg-white p-1.5 transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0_var(--color-crimson)]"
                >
                  <div className="relative size-full border border-ink/20">
                    {s.url ? (
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener"
                        className="block size-full"
                      >
                        {logo}
                      </a>
                    ) : (
                      logo
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </>
  );
}

/** What a company can sponsor, from the 2027 deck. Prices are shared by the marketing team, not on the site. */
const OPPORTUNITIES = [
  {
    key: "uniformes",
    es: "Uniformes",
    en: "Uniforms",
    body: {
      es: "Tu marca en los uniformes: en la cancha, en televisión, en la prensa y en las redes del BSN.",
      en: "Your brand on the uniforms: on court, on TV, in the press and across BSN social media.",
    },
  },
  {
    key: "tv",
    es: "Leones TV",
    en: "Leones TV",
    body: {
      es: "Presenta las transmisiones: el pre-juego, el medio tiempo, el análisis y anuncios en los tiempos.",
      en: "Present the broadcasts: pre-game, half-time, analysis and ads during timeouts.",
    },
  },
  {
    key: "cancha",
    es: "Rótulos en la cancha",
    en: "Court signage",
    body: {
      es: "Pantallas LED en la mesa de anotación y rótulos fijos en el Pachín, a la vista en vivo y por TV.",
      en: "LED boards at the scorer's table and fixed signs in the Pachín, seen live and on TV.",
    },
  },
  {
    key: "asientos",
    es: "Asientos y bancos",
    en: "Seats and benches",
    body: {
      es: "Tu logo en los 1,700 asientos de la planta baja o en las sillas de los bancos.",
      en: "Your logo on the 1,700 lower-level seats or on the bench chairs.",
    },
  },
  {
    key: "ropa",
    es: "Ropa del equipo",
    en: "Team gear",
    body: {
      es: "La ropa de los entrenadores y las camisas de calentamiento de los jugadores.",
      en: "The coaches' gear and the players' shooting shirts.",
    },
  },
  {
    key: "noches",
    es: "Noches temáticas",
    en: "Theme nights",
    body: {
      es: "Noches con música en vivo y DJ antes del juego, en el medio tiempo y después.",
      en: "Nights with live music and a DJ before the game, at half-time and after.",
    },
  },
  {
    key: "digital",
    es: "Redes y digital",
    en: "Social and digital",
    body: {
      es: "Contenido presentado por tu marca en las redes de los Leones, como los líderes del juego o el camino a la final.",
      en: "Content presented by your brand on the Leones' social media, like game leaders or the road to the finals.",
    },
  },
  {
    key: "comunidad",
    es: "Comunidad",
    en: "Community",
    body: {
      es: "Únete a las causas de los Leones con organizaciones como Make-A-Wish, Susan G. Komen y el Centro de Autismo Ponceño.",
      en: "Join the Leones' causes with organizations like Make-A-Wish, Susan G. Komen and the Centro de Autismo Ponceño.",
    },
  },
  {
    key: "medida",
    es: "A la medida",
    en: "Custom",
    body: {
      es: "Un plan que combina cancha, redes, radio y activaciones en tiendas para tu marca.",
      en: "A plan that combines court, social media, radio and retail activations for your brand.",
    },
  },
] as const;
