import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon, PhoneIcon, PinIcon, TicketIcon } from "@/components/icons";
import { CiudadHeading } from "@/components/ciudad/parts";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { LocalDate, Tx } from "@/components/ciudad/T";
import { TeamLogo } from "@/components/ui/TeamLogo";
import { getGames, getNow, getSettings, splitGames } from "@/lib/data";

export const metadata: Metadata = {
  title: "Boletos",
  description: "Compra tus boletos para los juegos de los Leones de Ponce en el Auditorio Juan Pachín Vicéns.",
  alternates: { canonical: "/boletos" },
};

export default async function BoletosPage() {
  const [settings, games, now] = await Promise.all([getSettings(), getGames(), getNow()]);
  const homeGames = splitGames(games, now).upcoming.filter((g) => g.home).slice(0, 2);

  return (
    <>
      {/* Compact header: the purchase frame is the page */}
      <header className="container-x pt-8 pb-6 lg:pt-10">
        <h1 className="font-wordmark text-[clamp(3.25rem,9vw,6.5rem)] leading-[0.82] tracking-[-0.03em] uppercase"><Tx es="Boletos" en="Tickets" /></h1>
      </header>

      {/* Purchase frame */}
      <section aria-labelledby="compra-title" className="container-x pb-16 lg:pb-20">
        <div className="shadow-[8px_8px_0_var(--color-crimson)]">
          <div className="cd-dark flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-[3px] border-b-0 border-ink bg-ink px-4 py-3 text-bone sm:px-5">
            <h2 id="compra-title" className="flex items-center gap-3 font-heritage text-xs tracking-[0.26em] uppercase sm:text-[0.8125rem]">
              <TicketIcon className="size-5 text-gold" />
              <Tx es="Compra oficial · TicketPlus" en="Official sales · TicketPlus" />
            </h2>
            <p className="text-sm text-bone/85">
              ¿No carga la compra?{" "}
              <a href={settings.ticketsUrl} className="font-semibold text-bone underline underline-offset-4">
                <Tx es="Ábrela en la misma pestaña" en="Open it in this tab" />
              </a>
            </p>
          </div>
          <div id="boletos-compra" tabIndex={-1} className="scroll-mt-28 border-[3px] border-ink bg-white outline-none">
            <iframe
              src={settings.ticketsUrl}
              title="Venta de boletos en TicketPlusPR"
              className="block h-[min(85vh,62rem)] min-h-[40rem] w-full"
            />
          </div>
        </div>
      </section>

      {/* Upcoming home games + practical info */}
      <section aria-label="Juegos e información" className="container-x grid gap-14 pb-20 lg:grid-cols-12 lg:gap-12">
        {homeGames.length > 0 ? (
          <div className="lg:col-span-8">
            <CiudadHeading id="home-games-title" kicker={<Tx es="En el Pachín" en="At the Pachín" />} title={<Tx es="Próximos en casa" en="Upcoming home games" />} />
            <ul className="grid gap-5 sm:grid-cols-2">
              {homeGames.map((g) => (
                <li key={g.id} className="flex items-center gap-4 border-b border-ink/30 pb-5">
                  <TeamLogo team={g.opponent} size={52} className="ring-1 ring-ink/20" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-wordmark text-2xl leading-none uppercase">
                      <span className="mr-2 font-sans text-xs font-bold tracking-[0.14em] text-crimson">vs</span>
                      {g.opponent.name}
                    </p>
                    <p className="mt-1.5 font-display text-lg tracking-wide uppercase">
                      <LocalDate iso={g.date} options={{ weekday: "short", day: "numeric", month: "short" }} />
                      <span aria-hidden> · </span>
                      <LocalDate iso={g.date} options={{ hour: "numeric", minute: "2-digit" }} />
                    </p>
                  </div>
                  <Link
                    href={`/boletos/${encodeURIComponent(g.id)}`}
                    className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-bold tracking-[0.12em] text-crimson uppercase underline-offset-4 hover:underline"
                  >
                    <Tx es="Boletos" en="Tickets" />
                    <ArrowIcon className="size-4 transition group-hover:translate-x-1" />
                    <span className="sr-only"> vs {g.opponent.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <aside aria-label="Información" className={homeGames.length > 0 ? "lg:col-span-4" : "lg:col-span-12 lg:max-w-xl"}>
          <div className="border-t-[3px] border-ink py-5">
            <h2 className="font-wordmark text-2xl uppercase"><Tx es="Cómo llegar" en="Getting here" /></h2>
            <p className="mt-3 flex gap-3 whitespace-pre-line text-ink/85">
              <PinIcon className="mt-0.5 size-5 shrink-0 text-crimson" />
              {settings.address}
            </p>
          </div>
          <div className="border-t-[3px] border-ink py-5">
            <h2 className="font-wordmark text-2xl uppercase"><Tx es="Grupos y preguntas" en="Groups & questions" /></h2>
            <a
              href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`}
              className="mt-3 inline-flex min-h-11 items-center gap-3 font-semibold underline-offset-4 hover:underline"
            >
              <PhoneIcon className="size-5 shrink-0 text-crimson" />
              {settings.phone}
            </a>
          </div>
        </aside>
      </section>

      <section aria-labelledby="abonados-title" id="abonados" className="scroll-mt-28 border-t-[3px] border-ink bg-white/60 py-20 lg:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <CiudadHeading
              id="abonados-title"
              kicker={<Tx es="Abonados" en="Season tickets" />}
              title={<Tx es="¿Te interesa ser abonado?" en="Want season tickets?" />}
            />
            <p className="text-lg text-ink/85">
              <Tx
                es="Asegura tu asiento en el Pachín para toda la temporada. Déjanos tus datos y te contactamos con los planes y precios."
                en="Lock in your seat at the Pachín for the whole season. Leave your details and we'll reach out with plans and prices."
              />
            </p>
          </div>
          <div className="lg:col-span-8">
            <InquiryForm kind="season" idPrefix="abonado" />
          </div>
        </div>
      </section>
    </>
  );
}
