import type { ReactNode } from "react";
import { DuoImage } from "@/components/ciudad/parts";

/**
 * Inner-page header in the Ciudad language: giant slab title and intro on bare
 * paper, with an optional framed photo on the right (same layout as Historia).
 */
export function PageMasthead({
  title,
  intro,
  image,
  imageAlt = "",
  children,
}: {
  title: ReactNode;
  intro?: ReactNode;
  image?: string | null;
  imageAlt?: string;
  children?: ReactNode;
}) {
  return (
    <header className="container-x">
      <div
        className={
          image
            ? "grid gap-10 pt-10 pb-10 lg:grid-cols-12 lg:items-center lg:gap-12 lg:pt-14 lg:pb-14"
            : "pt-10 pb-8 lg:pt-14 lg:pb-10"
        }
      >
        <div className={image ? "lg:col-span-6" : undefined}>
          <h1
            className={
              image
                ? "cd-rise font-wordmark text-[clamp(3rem,13vw,6rem)] leading-[0.82] tracking-[-0.03em] break-words uppercase lg:text-[clamp(3.25rem,5.5vw,5.25rem)]"
                : "cd-rise font-wordmark text-[clamp(3.4rem,11vw,8.75rem)] leading-[0.82] tracking-[-0.03em] break-words uppercase"
            }
          >
            <span>{title}</span>
          </h1>
          {intro ? <div className="mt-6 max-w-2xl text-lg leading-snug sm:text-xl">{intro}</div> : null}
          {children ? <div className="mt-7">{children}</div> : null}
        </div>
        {image ? (
          <div className="lg:col-span-6">
            <div className="cd-mount cd-reveal">
              <div className="relative aspect-[3/2]">
                <DuoImage src={image} alt={imageAlt} sizes="(min-width: 1024px) 600px, 92vw" quality={75} className="absolute inset-0" />
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
