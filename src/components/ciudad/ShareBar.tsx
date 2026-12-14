"use client";

import clsx from "clsx";
import { useState, useSyncExternalStore } from "react";
import { Tx } from "@/components/ciudad/T";
import { FacebookIcon, LinkIcon, ShareIcon, WhatsAppIcon, XIcon } from "@/components/icons";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://leonesponcebsn.com").replace(/\/+$/, "");

const noSubscribe = () => () => {};

const btn =
  "inline-flex min-h-11 items-center gap-2 border-2 border-ink px-3 text-sm font-bold tracking-[0.1em] uppercase transition hover:bg-ink hover:text-bone focus-visible:outline-offset-2";

/**
 * Share a story: WhatsApp, Facebook, X and "copy link". Plain links, no third-party scripts.
 * Phones get one "Compartir" button that opens the phone's own share menu (Instagram, Messages…).
 */
export function ShareBar({ path, title }: { path: string; title: string }) {
  const url = `${SITE}${path}`;
  // Only touch devices: desktop browsers that support it open a small system dialog that is less handy than the links.
  const native = useSyncExternalStore(
    noSubscribe,
    () => typeof navigator.share === "function" && matchMedia("(pointer: coarse)").matches,
    () => false,
  );
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copia el enlace:", url);
    }
  };

  const links = [
    { name: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`, Icon: WhatsAppIcon },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, Icon: FacebookIcon },
    { name: "X", href: `https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`, Icon: XIcon },
  ];

  return (
    <div className="mt-6 flex flex-wrap items-center gap-2">
      <p className="mr-2 font-heritage max-sm:w-full text-xs tracking-[0.24em] uppercase sm:text-[0.8125rem]">
        <Tx es="Compartir" en="Share" />
      </p>
      {native ? (
        <button type="button" onClick={() => navigator.share({ title, url }).catch(() => {})} className={btn}>
          <ShareIcon className="size-4" />
          <Tx es="Compartir" en="Share" />
        </button>
      ) : null}
      {links.map(({ name, href, Icon }) => (
        <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className={clsx(btn, "max-sm:w-11 max-sm:justify-center max-sm:px-0")}>
          <Icon className="size-4" />
          {/* Phones: icons only, so the row fits on one line. */}
          <span className={native ? "sr-only" : "max-sm:sr-only"}>{name}</span>
        </a>
      ))}
      <button type="button" onClick={copy} className={btn}>
        <LinkIcon className="size-4" />
        <span aria-live="polite">{copied ? <Tx es="Enlace copiado" en="Link copied" /> : <Tx es="Copiar enlace" en="Copy link" />}</span>
      </button>
    </div>
  );
}
