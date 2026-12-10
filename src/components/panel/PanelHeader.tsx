import Image from "next/image";
import Link from "next/link";
import { logout } from "@/app/publicar/actions";
import { FreshCount, PanelMenu } from "@/components/panel/PanelMenu";

/** The Panel's top bar: every section in a row on desktop; one slim bar with a "Menú" button below lg. */
export function PanelHeader({
  sections,
  current,
  freshRequests,
  user,
}: {
  sections: { key: string; label: string }[];
  current: string;
  freshRequests: number;
  user: { name: string; role: "admin" | "editor" };
}) {
  const roleLabel = user.role === "admin" ? "Administrador" : "Editor";
  return (
    <header className="cd-dark sticky top-0 z-20 border-b-[3px] border-crimson bg-ink text-bone">
      <div className="container-x flex min-h-16 items-center gap-x-3 py-2 lg:flex-wrap lg:gap-x-6 lg:gap-y-2">
        <Link href="/publicar" className="flex min-w-0 items-center gap-3">
          <Image src="/brand/logo-mascot.png" alt="" width={40} height={43} className="h-10 w-auto shrink-0" />
          <span className="min-w-0">
            <span className="block font-wordmark text-sm leading-tight uppercase lg:text-xl">Panel</span>
            <span className="block truncate text-base leading-tight font-semibold lg:hidden">
              {sections.find((s) => s.key === current)?.label}
            </span>
          </span>
        </Link>
        <PanelMenu
          sections={sections}
          current={current}
          freshRequests={freshRequests}
          userName={user.name}
          roleLabel={roleLabel}
        />

        <nav aria-label="Secciones del panel" className="hidden lg:block">
          <ul className="flex flex-wrap gap-1">
            {sections.map(({ key, label }) => (
              <li key={key}>
                <Link
                  href={`/publicar?s=${key}`}
                  aria-current={current === key ? "page" : undefined}
                  className={
                    current === key
                      ? "inline-flex min-h-11 items-center gap-1.5 px-3 text-sm font-bold tracking-[0.12em] uppercase underline decoration-crimson decoration-[3px] underline-offset-8"
                      : "inline-flex min-h-11 items-center gap-1.5 px-3 text-sm font-bold tracking-[0.12em] text-bone/80 uppercase hover:text-white"
                  }
                >
                  {label}
                  {key === "solicitudes" && freshRequests > 0 ? <FreshCount n={freshRequests} /> : null}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto hidden items-center gap-2 lg:flex">
          <Link href="/publicar?s=cuenta" className="flex min-h-11 flex-col justify-center px-2 text-right leading-tight">
            <span className="text-sm font-semibold">{user.name}</span>
            <span className="text-xs tracking-[0.12em] text-bone/75 uppercase">{roleLabel}</span>
          </Link>
          <Link href="/" target="_blank" className="inline-flex min-h-11 items-center px-3 text-sm font-bold tracking-[0.12em] uppercase hover:underline">
            Ver sitio ↗
          </Link>
          <form action={logout}>
            <button type="submit" className="inline-flex min-h-11 items-center border border-bone/40 px-3 text-sm font-bold tracking-[0.12em] uppercase hover:bg-bone hover:text-ink">
              Salir
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
