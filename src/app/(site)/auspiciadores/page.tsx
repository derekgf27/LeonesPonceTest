import clsx from "clsx";
import type { Metadata } from "next";
import Image from "next/image";
import { ArrowIcon, MailIcon, PhoneIcon } from "@/components/icons";
import { PageMasthead } from "@/components/ciudad/PageMasthead";
import { CiudadHeading } from "@/components/ciudad/parts";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { getSettings, getSponsors } from "@/lib/data";
import { Tx } from "@/components/ciudad/T";

export const metadata: Metadata = {
  title: "Auspiciadores",
  description: "Las empresas que rugen con los Leones de Ponce. Conoce a nuestros auspiciadores y cómo unirte.",
  alternates: { canonical: "/auspiciadores" },
};

export default async function AuspiciadoresPage() {
  const [sponsors, settings] = await Promise.all([getSponsors(), getSettings()]);
  const pitch = [
    // From the 2027 sponsorship deck (Ponce Sports & Entertainment).
    { value: "130,000+", es: "fanáticos visitaron el Pachín", en: "fans visited the Pachín" },
    { value: "5.4M", es: "vistas de las transmisiones", en: "broadcast views" },
    { value: "14", es: "campeonatos BSN", en: "BSN championships" },
  ];

  return (
    <>
      <PageMasthead
        title={<Tx es="Auspiciadores" en="Sponsors" />}
        intro={<Tx es="Ninguna melena ruge sola. Gracias a las empresas que hacen posible cada temporada de los Leones." en="No mane roars alone. Thank you to the companies that make every Leones season possible." />}
      />

      {/* One grid for every sponsor, in the Panel's order: no tiers on this page. */}
      <div className="container-x py-14 lg:py-20">
        <ul aria-label="Auspiciadores" className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {sponsors.map((s) => {
            const logo = s.logo ? (
              <Image src={s.logo} alt={s.name} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" className="object-contain p-5" />
            ) : (
              <span className="grid size-full place-items-center px-4 text-center font-wordmark text-xl uppercase">{s.name}</span>
            );
            return (
              <li
                key={s.name}
                className="relative h-32 border border-ink bg-white p-1.5 transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0_var(--color-crimson)] sm:h-36"
              >
                <div className="relative size-full border border-ink/20">
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noopener" className="block size-full">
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
      </div>

      <section aria-labelledby="join-title" className="cd-crimson bg-crimson py-20 text-white lg:py-24">
        <div className="container-x">
          <CiudadHeading
            id="join-title"
            kicker={<Tx es="Auspicios" en="Sponsorships" />}
            title={<Tx es="Ruge con nosotros" en="Roar with us" />}
            tone="crimson"
          />
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <p className="max-w-xl text-xl leading-snug">
                <Tx es="Pon tu marca frente a la fanaticada más apasionada del BSN: cancha, uniformes, transmisiones, redes y eventos comunitarios." en="Put your brand in front of the BSN's most passionate fan base: court, uniforms, broadcasts, social media and community events." />
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#auspicio-form"
                  className="group inline-flex min-h-12 items-center gap-2 bg-ink px-6 font-bold tracking-[0.12em] text-white uppercase shadow-[5px_5px_0_var(--color-bone)] transition hover:-translate-y-0.5"
                >
                  <Tx es="Quiero auspiciar" en="I want to sponsor" />
                  <ArrowIcon className="size-5 rotate-90" />
                </a>
                <a
                  href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
                  className="inline-flex min-h-12 items-center gap-2 border-2 border-white px-6 font-bold tracking-[0.12em] uppercase transition hover:bg-white hover:text-crimson"
                >
                  <PhoneIcon className="size-5" />
                  {settings.phone}
                </a>
              </div>
            </div>
            {/* First column is wider for "130,000+"; numbers scale with this block's width (cqi), not the window, so they never collide. */}
            <dl className="@container grid grid-cols-[1.75fr_1fr_1fr] border-t-[3px] border-white">
              {pitch.map(({ value, es, en }, i) => (
                <div key={value} className={clsx("min-w-0 py-5", i > 0 ? "border-l border-white/60 pl-4" : "pr-4")}>
                  <dt className="sr-only">
                    <Tx es={es} en={en} />
                  </dt>
                  <dd className="font-display text-[clamp(1.75rem,10cqi,4rem)] leading-[0.85] whitespace-nowrap">{value}</dd>
                  <dd className="mt-2 text-sm leading-snug">
                    <Tx es={es} en={en} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section aria-labelledby="oportunidades-title" className="container-x py-20 lg:py-24">
        <CiudadHeading
          id="oportunidades-title"
          kicker={<Tx es="Temporada 2027" en="2027 season" />}
          title={<Tx es="Formas de rugir con nosotros" en="Ways to roar with us" />}
        />
        <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {OPPORTUNITIES.map((o, i) => (
            <li key={o.key} className="border-t-[3px] border-ink pt-4">
              <p aria-hidden className="font-display text-3xl leading-none text-crimson tabular-nums">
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
      </section>

      <section aria-labelledby="auspicio-form-title" id="auspicio-form" className="scroll-mt-28 border-t-[3px] border-ink bg-white/60 py-20 lg:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <CiudadHeading
              id="auspicio-form-title"
              kicker={<Tx es="Auspicios" en="Sponsorships" />}
              title={<Tx es="¿Quieres ser auspiciador?" en="Want to be a sponsor?" />}
            />
            <p className="text-lg text-ink/85">
              <Tx
                es="Déjanos tus datos y lo que te interesa. Nuestro equipo de mercadeo te contacta con la presentación y un plan para tu marca."
                en="Leave your details and what interests you. Our marketing team will reach out with the deck and a plan for your brand."
              />
            </p>
            <div className="mt-8 border-t border-ink/30 pt-5">
              <p className="text-xs font-bold tracking-[0.14em] uppercase">
                <Tx es="¿Prefieres hablar?" en="Rather talk?" />
              </p>
              <a
                href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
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
