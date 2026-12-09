import clsx from "clsx";
import Image from "next/image";
import { useId } from "react";

const RING = "CAMPEÓN BSN  ·  CAMPEÓN BSN  ·  CAMPEÓN BSN  ·  ";

export function ChampionshipSeal({ className }: { className?: string }) {
  const id = `seal-${useId().replace(/:/g, "")}`;
  const ticks = Array.from({ length: 32 }, (_, i) => {
    const a = (i / 32) * Math.PI * 2 - Math.PI / 2;
    const inner = 51;
    const outer = i % 4 === 0 ? 56.5 : 54.5;
    return {
      x1: 60 + Math.cos(a) * inner,
      y1: 60 + Math.sin(a) * inner,
      x2: 60 + Math.cos(a) * outer,
      y2: 60 + Math.sin(a) * outer,
    };
  });

  return (
    <svg viewBox="0 0 120 120" aria-hidden className={clsx("pointer-events-none text-bone", className)}>
      <defs>
        <path id={id} d="M60 16.5a43.5 43.5 0 1 1 -0.01 0" />
      </defs>
      <circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="60" cy="60" r="48.5" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.7" />
      {ticks.map((t, i) => (
        <line key={i} {...t} stroke="currentColor" strokeWidth={i % 4 === 0 ? 1.1 : 0.6} />
      ))}
      <text
        fill="currentColor"
        fontSize="8.25"
        letterSpacing="1.6"
        className="font-heritage"
        style={{ fontFamily: "var(--font-heritage), 'Times New Roman', serif" }}
      >
        <textPath href={`#${id}`} startOffset="0%">
          {RING}
        </textPath>
      </text>
      <text
        x="60"
        y="62"
        textAnchor="middle"
        dominantBaseline="central"
        fill="currentColor"
        fontSize="26"
        letterSpacing="1.5"
        className="font-heritage"
        style={{ fontFamily: "var(--font-heritage), 'Times New Roman', serif" }}
      >
        XIV
      </text>
    </svg>
  );
}




/** Escudo de armas de Ponce. */
export function PonceShield({ className, decorative = false }: { className?: string; decorative?: boolean }) {
  return (
    <Image
      src="/brand/ponce-shield.png"
      alt={decorative ? "" : "Escudo de Ponce"}
      width={300}
      height={401}
      aria-hidden={decorative || undefined}
      // Size comes from className alone: a default h-auto here would compete with it, and which one wins depends on CSS order in the build.
      className={clsx("object-contain", className ?? "h-auto w-auto")}
    />
  );
}



