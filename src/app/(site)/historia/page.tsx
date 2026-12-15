import type { Metadata } from "next";
import Image from "next/image";
import { CiudadHistory, LegacyStats } from "@/components/ciudad/CiudadHistory";
import { CiudadShop } from "@/components/ciudad/CiudadShop";
import { FranchiseLeaders, RunnerUpFinals } from "@/components/ciudad/FranchiseRecords";
import { HistoryJumpNav, RetiredNumbers } from "@/components/ciudad/RetiredNumbers";
import { CiudadHeading, DuoImage } from "@/components/ciudad/parts";
import { CAMPEONATO_XII_PHOTO } from "@/content/championships";
import { legacyStats } from "@/content/site";
import { runnerUpFinals } from "@/content/franchise-records";
import { toLegend } from "@/lib/retired-numbers";
import { getHistory, getProducts, getRetiredNumbers } from "@/lib/data";
import { cleanLegacyHtml } from "@/lib/html";
import { Tx } from "@/components/ciudad/T";

export const metadata: Metadata = {
  title: "Historia",
  description: "Desde 1946: la historia de los Leones de Ponce, 14 veces campeones del Baloncesto Superior Nacional.",
  alternates: { canonical: "/historia" },
  openGraph: { title: "Historia | Leones de Ponce", images: ["/media/campeonato-xii-2004.jpg"] },
};

export default async function HistoriaPage() {
  const [history, products, retired] = await Promise.all([getHistory(), getProducts(), getRetiredNumbers()]);
  const titles = history.championships.length;
  const stats = legacyStats.map((s) =>
    s.label.startsWith("Campeonatos")
      ? { ...s, value: titles }
      : s.label.startsWith("Finales")
        ? { ...s, value: titles + runnerUpFinals.length }
        : s,
  );
  const sections = [
    { id: "campeonatos", es: "Campeonatos", en: "Championships" },
    ...(retired.length ? [{ id: "retirados", es: "Números retirados", en: "Retired numbers" }] : []),
    { id: "finales", es: "Finales", en: "Finals" },
    { id: "records", es: "Récords", en: "Records" },
    ...(history.eras.length ? [{ id: "eras", es: "Las eras", en: "The eras" }] : []),
  ];

  return (
    <>
      {/* Two-column hero: title + intro | Campeonato XII photo */}
      <header className="container-x grid gap-10 pt-10 pb-12 lg:grid-cols-12 lg:items-center lg:gap-12 lg:pt-14 lg:pb-16">
        <div className="lg:col-span-5">
          <h1 className="cd-rise font-wordmark text-[clamp(3rem,13vw,6rem)] leading-[0.82] lg:text-[clamp(3.25rem,5.5vw,5.25rem)] tracking-[-0.03em] uppercase">
            <span><Tx es="Historia" en="History" /></span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-snug sm:text-xl">
            {history.intro ?? (
              <Tx
                es={`${titles} campeonatos, generaciones de leyendas y una ciudad que vive el baloncesto como ninguna otra. Esta es la historia de la melena.`}
                en={`${titles} championships, generations of legends and a city that lives basketball like no other. This is the story of the mane.`}
              />
            )}
          </p>
        </div>

        <figure className="lg:col-span-7">
          <div className="cd-mount">
            <div className="cd-duo relative aspect-[3/2] w-full">
              <Image
                src={CAMPEONATO_XII_PHOTO.src}
                alt={CAMPEONATO_XII_PHOTO.alt}
                fill
                preload
                sizes="(min-width: 1280px) 700px, (min-width: 1024px) 56vw, 100vw"
                quality={60}
                className="object-cover"
              />
            </div>
          </div>
          <figcaption className="mt-3 text-sm text-ink/80">
            <span className="mr-2 font-heritage text-xs tracking-[0.24em] text-ink uppercase sm:text-[0.8125rem]"><Tx es="Campeonato XII" en="Championship XII" /></span>
            {CAMPEONATO_XII_PHOTO.caption}
          </figcaption>
        </figure>
      </header>

      <HistoryJumpNav items={sections} />

      <CiudadHistory championships={history.championships} stats={[]} details link={false} photo={history.bannersPhoto} />

      <RetiredNumbers list={retired.map(toLegend)} />

      <RunnerUpFinals titles={titles} />

      <FranchiseLeaders />

      {history.eras.length === 0 && (
        <div className="container-x pb-16">
          <LegacyStats stats={stats} ruled={false} />
        </div>
      )}

      {history.eras.length > 0 && (
        <section id="eras" aria-labelledby="eras-title" className="scroll-mt-24 bg-[var(--cd-paper-deep)] py-14 sm:py-20 lg:scroll-mt-32 lg:py-28">
          <div className="container-x">
            <CiudadHeading rule={false} id="eras-title" kicker={<Tx es="Crónica" en="Chronicle" />} title={<Tx es="Las eras de la melena" en="The eras of the mane" />} />
            <ol className="flex flex-col gap-14 lg:gap-16">
              {history.eras.map((era) => {
                const eraTitles = "titles" in era && era.titles ? era.titles : [];
                return (
                  <li key={era.years} className="grid gap-6 lg:grid-cols-12 lg:gap-10">
                    <p className="font-display text-[clamp(2.75rem,6vw,4.5rem)] leading-[0.85] text-crimson tabular-nums lg:col-span-3">
                      {era.years}
                    </p>
                    <div className={era.image ? "lg:col-span-5" : "lg:col-span-9"}>
                      <h3 className="font-wordmark text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1] uppercase">{era.title}</h3>
                      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink/85">{era.text}</p>
                      {eraTitles.length > 0 && (
                        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Campeonatos de esta era">
                          {eraTitles.map((y) => (
                            <li key={y} className="cd-stamp bg-ink text-bone">
                              Campeón {y}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    {era.image ? (
                      <div className="cd-reveal lg:col-span-4">
                        <div className="relative aspect-[4/3] border border-ink p-1.5">
                          <DuoImage src={era.image} alt="" sizes="(min-width: 1024px) 380px, 92vw" className="size-full" />
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
            <LegacyStats stats={stats} ruled={false} className="mt-16 lg:mt-20" />
          </div>
        </section>
      )}

      {history.html && (
        <section className="container-x py-16">
          <details className="group border-y-[3px] border-ink">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 font-wordmark text-3xl uppercase marker:hidden">
              <Tx es="Lee la historia completa" en="Read the full history" />
              <span aria-hidden className="font-display text-4xl text-crimson transition group-open:rotate-45">
                +
              </span>
            </summary>
            <div className="prose-leones max-w-3xl pb-10" dangerouslySetInnerHTML={{ __html: cleanLegacyHtml(history.html) }} />
          </details>
        </section>
      )}

      <CiudadShop headingRule={false} products={products} source="historia" title={<Tx es="Viste la historia" en="Wear the history" />} id="historia-shop-title" />
    </>
  );
}
