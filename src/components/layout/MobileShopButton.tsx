"use client";

import clsx from "clsx";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BagIcon } from "@/components/icons";
import { useLocale } from "@/lib/i18n/LocaleProvider";

/** Floating shop shortcut on phones; sits above the sponsor ribbon (follows --ribbon-h; drops down when the ribbon slides away). */
export function MobileShopButton({ href }: { href: string }) {
  const { t } = useLocale();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <Link
      href={href}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={clsx(
        "fixed right-4 bottom-[calc(var(--ribbon-float,var(--ribbon-h))+0.75rem+env(safe-area-inset-bottom))] z-40 inline-flex min-h-12 items-center gap-2 bg-crimson px-5 py-3.5 font-bold tracking-[0.12em] text-white uppercase shadow-[4px_4px_0_var(--color-ink)] transition duration-300 md:hidden",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}
    >
      <BagIcon className="size-5" />
      {t.nav.buy}
    </Link>
  );
}
