import { TitleBanner } from "@/components/ciudad/RetiredBanner";
import { RetiredStage } from "@/components/ciudad/RetiredStage";
import { Tx } from "@/components/ciudad/T";
import type { Legend } from "@/lib/retired-shared";

/** Historia's "Números retirados": the banners on a dark stage. Not shown until the Panel has at least one. */
export function RetiredNumbers({ list }: { list: Legend[] }) {
  if (!list.length) return null;
  return (
    <section id="retirados" aria-labelledby="retirados-title" className="cd-dark relative scroll-mt-16 overflow-hidden bg-ink text-bone lg:scroll-mt-20">
      <h2 id="retirados-title" className="sr-only">
        <Tx es="Números retirados" en="Retired numbers" />
      </h2>
      {/* Spotlight from the rafters, and the court floor fading in below. */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-[85%] bg-[radial-gradient(ellipse_55%_70%_at_50%_0%,rgb(255_255_255/0.2),transparent_70%)]" />
      <div
        aria-hidden
        className="absolute inset-x-[-25%] bottom-0 h-56 origin-bottom [transform:perspective(420px)_rotateX(58deg)] bg-[linear-gradient(90deg,transparent_49.8%,rgb(255_255_255/0.35)_49.8%,rgb(255_255_255/0.35)_50.2%,transparent_50.2%),radial-gradient(circle_at_50%_100%,transparent_17%,rgb(255_255_255/0.3)_17.3%,transparent_17.8%),repeating-linear-gradient(90deg,#6b4423_0_38px,#5e3b1e_38px_76px)] [mask-image:linear-gradient(to_top,rgb(0_0_0/0.55),transparent)]"
      />
      <div className="relative container-x pt-14 pb-28 sm:pt-20 lg:pt-24 lg:pb-36">
        <RetiredStage legends={list} title={<TitleBanner />} />
      </div>
    </section>
  );
}

/** The jump menu under Historia's title: one link per section that is on the page. */
export function HistoryJumpNav({ items }: { items: { id: string; es: string; en: string }[] }) {
  return (
    <nav aria-label="En esta página" className="container-x pb-8 lg:pb-10">
      <ol className="scrollbar-hide -mx-5 flex gap-x-6 overflow-x-auto border-y-[3px] border-ink px-5 sm:mx-0 sm:flex-wrap sm:px-0 lg:gap-x-10">
        {items.map((item, i) => (
          <li key={item.id} className="shrink-0">
            <a
              href={`#${item.id}`}
              className="inline-flex min-h-14 items-center gap-2 text-sm font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline"
            >
              <span className="font-display text-lg text-crimson tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <Tx es={item.es} en={item.en} />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
