"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useTx } from "@/components/ciudad/T";

export type GameStep = { key: string; label: ReactNode; panel: ReactNode };

const ARROW =
  "inline-grid size-11 shrink-0 place-items-center text-ink transition hover:bg-ink hover:text-bone disabled:pointer-events-none disabled:opacity-30";

/**
 * The hero's game box, one game at a time, oldest to newest: ‹ goes to the previous game, › to the next.
 * Every game's body is server-rendered; only the visible one is shown.
 */
export function GameCardSteps({ steps, initial }: { steps: GameStep[]; initial: number }) {
  const tx = useTx();
  const [i, setI] = useState(initial);
  const step = steps[i];

  return (
    <>
      <div className="flex items-center justify-between gap-2 border-b border-ink/30 py-1">
        <button
          type="button"
          onClick={() => setI(i - 1)}
          disabled={i === 0}
          aria-label={tx("Juego anterior", "Previous game")}
          className={ARROW}
        >
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <p aria-live="polite" className="text-center text-xs font-bold tracking-[0.14em] uppercase sm:text-[0.8125rem]">
          {step.label}
        </p>
        <button
          type="button"
          onClick={() => setI(i + 1)}
          disabled={i === steps.length - 1}
          aria-label={tx("Juego siguiente", "Next game")}
          className={ARROW}
        >
          <ChevronRight aria-hidden className="size-5" />
        </button>
      </div>
      {steps.map((s, n) => (
        <div key={s.key} hidden={n !== i}>
          {s.panel}
        </div>
      ))}
    </>
  );
}
