import Image from "next/image";
import Link from "next/link";
import { BagIcon } from "@/components/icons";
import { Tx } from "@/components/ciudad/T";
import { getSettings } from "@/lib/data";

export default async function NotFound() {
  const { storeOpen } = await getSettings();
  return (
    <main className="flex min-h-svh flex-col bg-bone text-ink">
      <div className="container-x flex items-center justify-between gap-4 py-5">
        <Link href="/" aria-label="Leones de Ponce, inicio" className="inline-flex min-h-11 items-center">
          <Image src="/brand/logo-mascot.png" alt="" width={48} height={52} className="h-12 w-auto object-contain" />
        </Link>
        <p className="font-heritage text-xs tracking-[0.3em] uppercase sm:text-[0.8125rem]">Error 404</p>
      </div>

      <div className="flex flex-1 flex-col justify-center">
        <div className="container-x text-center">
          <h1 className="font-wordmark text-[clamp(3.5rem,13vw,10rem)] leading-[0.82] tracking-[-0.03em] uppercase">
            <Tx es="Tiro" en="Missed" /> <span className="text-crimson"><Tx es="fallado" en="shot" /></span>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-lg text-ink/80">
            <Tx es="Esta página no existe o se mudó cuando estrenamos el nuevo sitio." en="This page doesn't exist or moved when we launched the new site." />
          </p>
        </div>

        {/* The city is the main image */}
        <div aria-hidden className="mx-auto mt-10 w-full max-w-[100rem] px-2 sm:mt-14 sm:px-4">
          <Image
            src="/media/skyline-ponce-2026.png"
            alt=""
            width={2149}
            height={528}
            preload
            sizes="(min-width: 1600px) 1568px, 100vw"
            quality={90}
            className="block h-auto w-full"
          />
        </div>
        <div className="border-t-[3px] border-ink" />

        <div className="container-x flex flex-wrap justify-center gap-3 py-10">
          <Link
            href="/"
            className="inline-flex min-h-12 items-center bg-ink px-6 font-bold tracking-[0.12em] text-bone uppercase shadow-[5px_5px_0_var(--color-crimson)] transition hover:-translate-y-0.5"
          >
            <Tx es="Ir al inicio" en="Go home" />
          </Link>
          <Link
            href="/noticias"
            className="inline-flex min-h-12 items-center border-2 border-ink px-6 font-bold tracking-[0.12em] uppercase transition hover:bg-ink hover:text-bone"
          >
            <Tx es="Noticias" en="News" />
          </Link>
          {storeOpen ? (
            <Link
              href="/tienda?utm_content=404"
              className="inline-flex min-h-12 items-center gap-2 bg-crimson px-6 font-bold tracking-[0.12em] text-white uppercase shadow-[5px_5px_0_var(--color-ink)] transition hover:-translate-y-0.5"
            >
              <BagIcon className="size-4" />
              <Tx es="Tienda" en="Shop" />
            </Link>
          ) : null}
        </div>
      </div>
    </main>
  );
}
