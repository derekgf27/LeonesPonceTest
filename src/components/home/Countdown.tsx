"use client";

import { useSyncExternalStore } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";

let current = 0;
/** Real time when the shared ticker started (client only); anchors preview clocks. */
let startedAt = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    current = Date.now();
    startedAt = current;
    timer = setInterval(() => {
      current = Date.now();
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

const getSnapshot = () => current || Date.now();
const getServerSnapshot = () => null;

function parts(ms: number, labels: { days: string; hours: string; minutes: string; seconds: string }) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [
    { label: labels.days, value: Math.floor(s / 86400) },
    { label: labels.hours, value: Math.floor((s % 86400) / 3600) },
    { label: labels.minutes, value: Math.floor((s % 3600) / 60) },
    { label: labels.seconds, value: s % 60 },
  ];
}

/** `startAt` (epoch ms) runs the clock from a preview "now" instead of real time. */
export function Countdown({ target, startAt }: { target: string; startAt?: number }) {
  const real = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const now = real == null ? null : startAt == null ? real : startAt + (real - startedAt);
  const { t } = useLocale();
  const items = parts(now == null ? 0 : new Date(target).getTime() - now, t.gameday);

  return (
    <div className="flex gap-2" role="timer" aria-label={t.gameday.countdown}>
      {items.map((item) => (
        <div key={item.label} className="min-w-16 border-2 border-ink px-3 py-2 text-center">
          <span className="block font-display text-4xl leading-none tabular-nums">{now == null ? "--" : String(item.value).padStart(2, "0")}</span>
          <span className="mt-1 block text-xs font-bold tracking-[0.14em] text-ink/75 uppercase">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
