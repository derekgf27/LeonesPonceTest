import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowIcon } from "@/components/icons";

export type HeadingSize = "lg" | "md";

/**
 * Newspaper-style section head: Cinzel kicker, slab title, hairline rules.
 * `lg` for home sections (no page title above them); `md` (default) under an inner-page title.
 */
export function CiudadHeading({
  id,
  as: Tag = "h2",
  kicker,
  title,
  href,
  linkLabel,
  tone = "paper",
  aside,
  size = "md",
  rule = true,
}: {
  id: string;
  as?: "h1" | "h2";
  kicker: ReactNode;
  title: ReactNode;
  href?: string;
  linkLabel?: ReactNode;
  tone?: "paper" | "crimson";
  aside?: ReactNode;
  size?: HeadingSize;
  /** Hairline under the title. */
  rule?: boolean;
}) {
  const onCrimson = tone === "crimson";
  // Beside the kicker on wider screens; under the title on phones, so the kicker keeps its line.
  const link =
    href && linkLabel ? (
      <Link
        href={href}
        className="group inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline"
      >
        {linkLabel}
        <ArrowIcon className="size-4 transition group-hover:translate-x-1" />
      </Link>
    ) : null;
  return (
    <header className={size === "lg" ? "mb-10 lg:mb-14" : "mb-8 lg:mb-10"}>
      <div
        className={clsx(
          "flex items-center justify-between gap-4 border-t-[3px] pt-3",
          onCrimson ? "border-white" : "border-ink",
        )}
      >
        <p className="font-heritage text-xs tracking-[0.28em] uppercase sm:text-[0.8125rem]">
          {kicker}
        </p>
        {link ? <span className="hidden sm:contents">{link}</span> : null}
      </div>
      <div
        className={clsx(
          "mt-2.5 flex flex-wrap items-end sm:mt-1 justify-between gap-x-8 gap-y-4",
          rule && "border-b pb-4",
          rule && (onCrimson ? "border-white/60" : "border-ink/30"),
        )}
      >
        <Tag
          id={id}
          className={clsx(
            "font-wordmark tracking-[-0.02em] uppercase",
            size === "lg" ? "text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.85]" : "text-[clamp(2rem,4.5vw,3.25rem)] leading-[0.95]",
          )}
        >
          {title}
        </Tag>
        {aside}
      </div>
      {link ? <div className="mt-2 sm:hidden">{link}</div> : null}
    </header>
  );
}

/**
 * Full-colour photo filling its parent (slight zoom on hover/focus). Parent decides the shape.
 * `whole`: never crop. The full image sits on a blurred copy of itself, so a square or tall graphic
 * (most news art is made for Instagram) fits a wide frame without losing its text or faces.
 */
export function DuoImage({
  src,
  alt,
  sizes,
  className,
  imgClassName,
  quality = 75,
  preload = false,
  whole = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  quality?: 60 | 75 | 90;
  /** Above-the-fold hero image: fetch early instead of lazy. */
  preload?: boolean;
  whole?: boolean;
}) {
  return (
    <div className={clsx("cd-duo", className)}>
      {whole ? (
        // Tiny and blurred: only its colours show, so it costs almost nothing to load.
        <Image src={src} alt="" aria-hidden fill sizes="96px" quality={60} className="scale-125 object-cover opacity-70 blur-2xl" />
      ) : null}
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        quality={quality}
        preload={preload}
        className={clsx(whole ? "object-contain" : "object-cover", imgClassName)}
      />
    </div>
  );
}

/** Decorative claw used where a photo is missing. */
export function ClawFill({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/claw.png"
      alt=""
      aria-hidden
      width={612}
      height={612}
      className={clsx("pointer-events-none select-none brightness-0 invert", className)}
    />
  );
}
