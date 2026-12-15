"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { logout } from "@/app/publicar/actions";
import { CloseIcon, MenuIcon } from "@/components/icons";

/** Phone and tablet order: by task. Sections a person can't use are left out, and so are empty groups. */
const GROUPS = [
  { title: "Publicar", keys: ["noticias", "anuncio", "media"] },
  { title: "Equipo", keys: ["plantel", "historia"] },
  { title: "Administración", keys: ["solicitudes", "juegos", "posiciones", "auspiciadores", "usuarios", "actividad", "configuracion"] },
  { title: "Cuenta", keys: ["cuenta"] },
];

const ROW = "flex min-h-12 w-full items-center justify-between gap-3 px-3 text-left text-base font-semibold hover:bg-bone/10";

/** The Panel's menu below lg: a "Menú" button in the slim top bar that opens the sections as a list. */
export function PanelMenu({
  sections,
  current,
  freshRequests,
  userName,
  roleLabel,
}: {
  sections: { key: string; label: string }[];
  current: string;
  freshRequests: number;
  userName: string;
  roleLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="ml-auto shrink-0 lg:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="panel-menu"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex min-h-11 items-center gap-2 border border-bone/40 px-3 text-sm font-bold tracking-[0.12em] uppercase"
      >
        {open ? "Cerrar" : "Menú"}
        {!open && freshRequests > 0 ? <FreshCount n={freshRequests} /> : null}
        {open ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
      </button>

      {open ? (
        <>
          {/* Tapping the page outside the menu closes it. */}
          <div aria-hidden onClick={close} className="absolute inset-x-0 top-full h-svh bg-ink/60" />
          <nav
            id="panel-menu"
            aria-label="Secciones del panel"
            className="absolute inset-x-0 top-full max-h-[calc(100svh-4.25rem)] overflow-y-auto overscroll-contain border-b-[3px] border-crimson bg-ink pb-4"
          >
            <div className="container-x grid gap-x-10 sm:grid-cols-2">
              {GROUPS.map((group) => {
                const items = group.keys.flatMap((k) => sections.find((s) => s.key === k) ?? []);
                if (!items.length) return null;
                const account = group.title === "Cuenta";
                return (
                  <section key={group.title} aria-labelledby={`panel-menu-${group.keys[0]}`} className="pt-4">
                    <h2
                      id={`panel-menu-${group.keys[0]}`}
                      className="border-b border-bone/25 px-3 pb-1.5 text-xs font-bold tracking-[0.16em] text-bone/75 uppercase"
                    >
                      {group.title}
                      {account ? <span className="font-semibold tracking-normal normal-case"> · {userName} ({roleLabel})</span> : null}
                    </h2>
                    <ul>
                      {items.map(({ key, label }) => (
                        <li key={key}>
                          <Link
                            href={`/publicar?s=${key}`}
                            onClick={close}
                            aria-current={current === key ? "page" : undefined}
                            className={`${ROW} ${current === key ? "bg-crimson text-white hover:bg-crimson" : ""}`}
                          >
                            {label}
                            {key === "solicitudes" && freshRequests > 0 ? <FreshCount n={freshRequests} /> : null}
                          </Link>
                        </li>
                      ))}
                      {account ? (
                        <>
                          <li>
                            <Link href="/" target="_blank" onClick={close} className={ROW}>
                              Ver sitio <span aria-hidden>↗</span>
                            </Link>
                          </li>
                          <li>
                            <form action={logout}>
                              <button type="submit" className={ROW}>
                                Salir
                              </button>
                            </form>
                          </li>
                        </>
                      ) : null}
                    </ul>
                  </section>
                );
              })}
            </div>
          </nav>
        </>
      ) : null}
    </div>
  );
}

export function FreshCount({ n }: { n: number }) {
  return (
    <span className="inline-grid min-w-6 place-items-center bg-crimson px-1.5 text-xs leading-6 tracking-normal text-white tabular-nums">
      {n}
      <span className="sr-only"> {n === 1 ? "solicitud nueva" : "solicitudes nuevas"}</span>
    </span>
  );
}
